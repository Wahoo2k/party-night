// Medal Rush's penalty shoot-out in live 3D (23 Dec, a speed test Tom said yes to: can the onn 4K Pro draw real 3D
// smoothly?). The TV draws a small stadium itself with WebGL 2 instead of moving pre-rendered pictures about, so the
// camera can go anywhere. Same kicks, same clock and same scoreboard as the picture replay (kickCam in medals.js),
// which stays the fallback: no WebGL, a lost context or too few frames a second and the pictures take over.
// Everything here is made in code: no models or pictures to download. Fetched only by a TV about to show it.
// World: metres, x right, y toward the goal (the goal line is y = 0, the spot y = -11), z up.
import { govern, clock3, SIZES } from './medals-3d-rules.js';
export { govern, clock3, SIZES };

const GW = 3.66, GH = 2.44, SPOT = -11, BR = 0.17, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, q) => a + (b - a) * q;
const smooth = q => { q = clamp(q); return q * q * (3 - 2 * q); };
const rand = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// ---------- 4x4 matrices, column by column ----------
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const T = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const RX = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const RY = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const RZ = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const chain = (...m) => m.reduce(mul);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function camera(eye, at, fov, asp) {
  const f = norm(sub(at, eye)), r = norm(cross(f, [0, 0, 1])), u = cross(r, f), n = 0.25, far = 130, k = 1 / Math.tan((fov * Math.PI) / 360);
  const view = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]);
  return { vp: mul(new Float32Array([k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (far + n) / (n - far), -1, 0, 0, (2 * far * n) / (n - far), 0]), view), r, u, f, eye };
}

// ---------- shapes ----------
class Mesh {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.i = []; }
  vert(p, n, c, tint, bone) { this.p.push(...p); this.n.push(...n); this.c.push(c[0] * 255, c[1] * 255, c[2] * 255, tint ? 255 : 0); this.b.push(bone); return this.p.length / 3 - 1; }
  // A round shape turned about an upright axis: profile of [radius, height], top to bottom or bottom to top.
  lathe(bone, prof, seg, col, tint = 0, [ox, oy, oz] = [0, 0, 0], sx = 1, sy = 1) {
    const base = this.p.length / 3, n = prof.length;
    prof.forEach(([r, z, c2, t2], k) => {
      const a = prof[Math.max(0, k - 1)], b = prof[Math.min(n - 1, k + 1)], dr = b[0] - a[0], dz = b[1] - a[1], sg = Math.sign(prof[n - 1][1] - prof[0][1]) || 1;
      for (let j = 0; j <= seg; j++) { const w = (j / seg) * TAU, cx = Math.cos(w), cy = Math.sin(w); this.vert([ox + cx * r * sx, oy + cy * r * sy, oz + z], norm([(cx * dz * sg) / sx, (cy * dz * sg) / sy, -dr * sg]), c2 || col, c2 ? t2 : tint, bone); }
    });
    const up = prof[n - 1][1] > prof[0][1];
    for (let k = 0; k < n - 1; k++) for (let j = 0; j < seg; j++) { const a = base + k * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; if (up) this.i.push(a, b, d, a, d, c); else this.i.push(a, d, b, a, c, d); }
  }
  ball(bone, at, r, col, tint = 0, seg = 10, rings = 6) {   // r: [x, y, z]
    const prof = []; for (let k = 0; k <= rings; k++) { const w = (k / rings) * Math.PI; prof.push([Math.max(0.001, Math.sin(w)), -Math.cos(w)]); }
    const from = this.p.length; this.lathe(bone, prof, seg, col, tint);
    for (let k = from; k < this.p.length; k += 3) { const v = [this.p[k], this.p[k + 1], this.p[k + 2]], m = norm(v.map((q, j) => q / r[j])); for (let j = 0; j < 3; j++) { this.p[k + j] = at[j] + v[j] * r[j]; this.n[k + j] = m[j]; } }
  }
  limb(bone, len, r0, r1, col, tint = 0) {   // hangs down from its joint, with round ends
    const prof = []; for (let k = 0; k <= 3; k++) { const w = (k / 3) * Math.PI / 2; prof.push([Math.max(0.001, r0 * Math.sin(w)), r0 * Math.cos(w)]); }
    for (let k = 0; k <= 3; k++) { const w = (k / 3) * Math.PI / 2; prof.push([Math.max(0.001, r1 * Math.cos(w)), -len - r1 * Math.sin(w)]); }
    this.lathe(bone, prof, 9, col, tint);
  }
  box(x0, y0, z0, x1, y1, z1, col, shade = [0.62, 0.8, 1, 0.7]) {   // side x, side y, top, other: light baked into the colour
    const q = (a, b, c, d, k) => { const col2 = col.map(v => v * k), at = [a, b, c, d].map(v => this.vert(v, [0, 0, 1], col2, 0, 0)); this.i.push(at[0], at[1], at[2], at[0], at[2], at[3]); };
    q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], shade[2]);
    q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], shade[1]); q([x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], shade[1]);
    q([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], shade[0]); q([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], shade[0]);
  }
}
const SKIN = hex('#e7b08a'), NAVY = hex('#141a36'), WHITE = [0.96, 0.97, 1], GLOVE = hex('#ffd23c'), BOOT = hex('#171a2c');
// Bones: 0 body, 1 head, 2/3 left arm, 4/5 right arm, 6/7 left leg, 8/9 right leg.
function person(keeper) {
  const m = new Mesh(), kit = [1, 1, 1], S = 16;
  m.lathe(0, [[0.001, -0.17, NAVY, 0], [0.2, -0.16, NAVY, 0], [0.262, -0.08, NAVY, 0], [0.262, 0.06, NAVY, 0], [0.25, 0.075, WHITE, 0], [0.25, 0.1, WHITE, 0], [0.268, 0.11, kit, 1], [0.285, 0.25, kit, 1], [0.3, 0.4, kit, 1], [0.285, 0.52, kit, 1], [0.21, 0.61, kit, 1], [0.125, 0.645, kit, 1], [0.12, 0.65, WHITE, 0], [0.1, 0.69, WHITE, 0], [0.085, 0.7, SKIN, 0], [0.08, 0.76, SKIN, 0]], S, kit, 1, [0, 0, 0], 1, 0.76);
  for (const [ua, fa, th, sh] of [[2, 3, 6, 7], [4, 5, 8, 9]]) {
    m.limb(ua, 0.27, 0.105, 0.082, kit, 1); m.limb(fa, 0.24, 0.075, 0.065, keeper ? kit : SKIN, keeper ? 1 : 0);
    if (keeper) m.ball(fa, [0, -0.01, -0.33], [0.13, 0.085, 0.15], GLOVE); else m.ball(fa, [0, 0, -0.29], [0.085, 0.07, 0.095], SKIN);
    m.limb(th, 0.34, 0.125, 0.092, NAVY); m.lathe(sh, [[0.088, -0.32, kit, 1], [0.1, -0.16, kit, 1], [0.09, -0.05, kit, 1], [0.092, -0.045, WHITE, 0], [0.092, 0.0, WHITE, 0], [0.08, 0.03, SKIN, 0], [0.01, 0.06, SKIN, 0]], 9, kit, 1);
    m.ball(sh, [0, -0.06, -0.37], [0.095, 0.185, 0.085], BOOT);
  }
  const body = m.i.length;
  if (keeper) {   // a real head: face, eyes, nose, ears, hair and cap
    m.ball(1, [0, 0, 0], [0.27, 0.26, 0.28], SKIN, 0, 18, 12); m.ball(1, [0, 0.085, 0.05], [0.282, 0.23, 0.25], hex('#3b2417'), 0, 20, 12);
    m.lathe(1, [[0.29, 0.1], [0.285, 0.17], [0.22, 0.27], [0.1, 0.325], [0.001, 0.335]], 22, hex('#0e8a4a')); m.ball(1, [0, -0.25, 0.115], [0.2, 0.17, 0.022], hex('#0b6d3a'), 0, 18, 6);
    for (const s of [-1, 1]) { m.ball(1, [0.095 * s, -0.232, 0.015], [0.052, 0.03, 0.062], WHITE); m.ball(1, [0.092 * s, -0.258, 0.01], [0.028, 0.014, 0.034], BOOT); m.ball(1, [0.27 * s, 0, -0.01], [0.04, 0.06, 0.07], SKIN); }
    m.ball(1, [0, -0.275, -0.06], [0.042, 0.04, 0.038], hex('#d8936c')); m.ball(1, [0, -0.236, -0.145], [0.075, 0.03, 0.016], hex('#8c4a3a'));
  } else m.ball(1, [0, 0, 0], [0.3, 0.27, 0.3], SKIN);   // the shape that casts a player's head shadow; their face is drawn on top
  return { mesh: m, body };
}
// Joint angles (radians). f: swing forward, o: out to the side, b: bend.
function pose(name, t, k = 1) {
  const P = { pitch: 0, roll: 0, z: 0.86, head: 0, a: [[0.1, 0.18, 0.25], [0.1, 0.18, 0.25]], l: [[0, 0.05, 0], [0, 0.05, 0]] };
  if (name === 'run') { const s = Math.sin(t), c = Math.cos(t); P.pitch = 0.22; P.z = 0.86 + Math.abs(c) * 0.06; P.a = [[-s * 1.0, 0.15, 1.3], [s * 1.0, 0.15, 1.3]]; P.l = [[s * 0.95, 0.03, Math.max(0, -c) * 1.4 + 0.15], [-s * 0.95, 0.03, Math.max(0, c) * 1.4 + 0.15]]; }
  else if (name === 'kick') { const q = clamp(k), sw = q < 0.22 ? mix(-1.0, 0.2, q / 0.22) : mix(0.2, 1.45, smooth((q - 0.22) / 0.4)); P.pitch = mix(0.1, -0.22, q); P.a = [[0.6, 1.0, 0.4], [-0.7, 0.7, 0.4]]; P.l = [[-0.12, 0.12, 0.2], [sw, 0.05, q < 0.22 ? 1.2 * (1 - q / 0.22) : 0.1]]; }
  else if (name === 'cheer') { const h = Math.abs(Math.sin(t * 5)); P.z = 0.86 + h * 0.32; P.a = [[0.1, 2.75 + Math.sin(t * 10) * 0.12, 0.15], [0.1, 2.75 - Math.sin(t * 10) * 0.12, 0.15]]; P.l = [[0.25 * h, 0.1, 0.5 * h], [-0.1 * h, 0.1, 0.8 * h]]; P.head = -0.12; }
  else if (name === 'sad') { P.pitch = 0.3; P.a = [[1.9, -0.25, 2.1], [1.9, -0.25, 2.1]]; P.head = 0.35; }
  else if (name === 'idle') { const s = Math.sin(t * 2.2); P.z = 0.855 + s * 0.008; P.a = [[0.05 + s * 0.04, 0.2, 0.3], [0.05 - s * 0.04, 0.2, 0.3]]; }
  else if (name === 'set') { const s = Math.sin(t * 7); P.z = 0.74 + s * 0.02; P.pitch = 0.28; P.a = [[0.5, 0.95, 0.55], [0.5, 0.95, 0.55]]; P.l = [[0.55, 0.3, 0.8], [0.55, 0.3, 0.8]]; }
  else if (name === 'dive') { P.a = [[0.2, 2.95, 0.05], [0.2, 2.95, 0.05]]; P.l = [[0.35, 0.12, 0.9], [-0.15, 0.3, 0.25]]; }
  else if (name === 'low') { P.z = 0.55; P.pitch = 0.55; P.a = [[0.95, 0.05, 0.1], [0.95, 0.05, 0.1]]; P.l = [[1.2, 0.35, 1.7], [1.2, 0.35, 1.7]]; }
  return P;
}
const blend = (A, B, q) => { const m = (a, b) => (Array.isArray(a) ? a.map((v, i) => m(v, b[i])) : mix(a, b, q)); return Object.fromEntries(Object.keys(A).map(k => [k, m(A[k], B[k])])); };
const BONES = new Float32Array(160);
function skeleton(x, y, yaw, P, lift = 0) {
  const M = [], root = chain(T(x, y, P.z + lift), RZ(yaw), RY(P.roll), RX(P.pitch));
  M[0] = root; M[1] = chain(root, T(0, 0, 0.98), RX(P.head));
  [-1, 1].forEach((s, i) => {
    const [f, o, b] = P.a[i], [lf, lo, lb] = P.l[i];
    M[2 + i * 2] = chain(root, T(0.315 * s, 0, 0.5), RY(-o * s), RX(-f)); M[3 + i * 2] = chain(M[2 + i * 2], T(0, 0, -0.27), RX(-b));
    M[6 + i * 2] = chain(root, T(0.135 * s, 0, -0.06), RY(-lo * s), RX(-lf)); M[7 + i * 2] = chain(M[6 + i * 2], T(0, 0, -0.34), RX(lb));
  });
  M.forEach((m, i) => BONES.set(m, i * 16)); return M;
}

// ---------- shaders ----------
const H = '#version 300 es\nprecision highp float;\n', HF = '#version 300 es\nprecision mediump float;\nout vec4 o;\n';
const SH = {
  // People: ten stiff parts, light from the floodlights in front, a cool rim from behind. s.w = 1: their flat shadow.
  body: [H + 'layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 c;layout(location=3) in float b;uniform mat4 B[10];uniform mat4 V;uniform vec4 s;uniform vec3 e,k;out vec3 N,D;out vec3 C;void main(){mat4 m=B[int(b+.5)];vec4 w=m*vec4(p,1.);if(s.w>.5){w.xyz-=s.xyz*(w.z/s.z);}N=mat3(m)*n;D=e-w.xyz;C=mix(c.rgb,k*c.rgb,c.a);gl_Position=V*w;}',
    HF + 'in vec3 N,D,C;uniform float flat_;void main(){if(flat_>0.){o=vec4(0.,.02,.06,1.)*flat_;return;}vec3 n=normalize(N),d=normalize(D);float a=max(0.,dot(n,vec3(-.36,-.62,.7))),b=max(0.,dot(n,vec3(.62,.45,.64))),r=pow(1.-max(0.,dot(n,d)),3.);vec3 h=normalize(vec3(-.36,-.62,.7)+d);float s=pow(max(0.,dot(n,h)),28.);vec3 l=mix(vec3(.2,.27,.3),vec3(.42,.47,.62),n.z*.5+.5)+a*vec3(.72,.69,.62)+b*vec3(.3,.34,.42);o=vec4(C*l+s*.22+r*vec3(.16,.22,.34),1.);}'],
  flat: [H + 'layout(location=0) in vec3 p;layout(location=2) in vec4 c;uniform mat4 V;out vec3 C;void main(){C=c.rgb;gl_Position=V*vec4(p,1.);}', HF + 'in vec3 C;void main(){o=vec4(C,1.);}'],
  // The crowd: one small figure drawn many times; each bounces to its own beat, higher after a goal.
  fan: [H + 'layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 c;layout(location=3) in float b;layout(location=4) in vec4 q;layout(location=5) in vec4 k;uniform mat4 V;uniform vec2 t;out vec3 C;void main(){float h=q.w*6.283,j=abs(sin(t.x*(5.+k.a*3.)+h))*mix(.05,.42,t.y);float a=k.a*4.-2.;vec3 v=p;if(b>.5)v.z=mix(v.z-.42,v.z,clamp(t.y*1.6+step(.86,k.a),0.,1.));float s=sin(q.w*50.)*.0;vec3 w=q.xyz+v+vec3(sin(t.x*2.+h)*.05,0.,j);float l=.5+.5*n.z*.6+.25*max(0.,-n.y);vec3 sk=mix(vec3(.93,.72,.56),vec3(.42,.27,.18),fract(k.a*7.3));C=mix(sk,k.rgb,c.a)*l*mix(.95,.34,clamp((q.z-2.)/12.,0.,1.));gl_Position=V*vec4(w,1.);}', HF + 'in vec3 C;void main(){o=vec4(C,1.);}'],
  grass: [H + 'layout(location=0) in vec3 p;uniform mat4 V;out vec2 u;void main(){u=p.xy;gl_Position=V*vec4(p,1.);}',
    HF + 'in highp vec2 u;uniform sampler2D x;void main(){float w=fwidth(u.y)*.5+.03,f=abs(fract(u.y/5.5)-.5)*5.5,m=smoothstep(1.375-w,1.375+w,f);float a=texture(x,u*.42).r,b=texture(x,u*.031+.3).r;vec3 g=mix(vec3(.115,.36,.15),vec3(.17,.47,.2),m);g*=.72+.42*a+.22*b;float d=length((u-vec2(0.,-6.))*vec2(.8,1.));g*=1.18-smoothstep(4.,42.,d)*.72;o=vec4(g,1.);}'],
  sky: [H + 'uniform vec3 r,u,f;uniform vec2 k;out vec3 d;void main(){vec2 q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);d=f+r*q.x*k.x+u*q.y*k.y;gl_Position=vec4(q,.99999,1.);}', HF + 'in vec3 d;void main(){float z=normalize(d).z;o=vec4(mix(vec3(.12,.2,.42),vec3(.02,.035,.1),clamp(z*1.8,0.,1.)),1.);}'],
  net: [H + 'layout(location=0) in vec3 p;layout(location=1) in vec3 n;uniform mat4 V;uniform vec4 h;out vec2 u;void main(){u=n.xy;vec3 w=p;vec2 d=w.xz-h.xy;w.y+=n.z*h.z*exp(-dot(d,d)*1.1)*step(0.,w.y);gl_Position=V*vec4(w,1.);}',
    HF + 'in highp vec2 u;void main(){highp vec2 g=u/.17,w=fwidth(g);vec2 a=abs(fract(g-.5)-.5);vec2 l=1.-smoothstep(vec2(.05),vec2(.05)+w*1.2,a);float k=max(l.x,l.y),z=clamp(max(w.x,w.y)*1.3-.35,0.,1.);k=mix(k,.3,z);o=vec4(vec3(.93,.96,1.),1.)*k*.62;}'],
  boards: [H + 'layout(location=0) in vec3 p;layout(location=1) in vec3 n;uniform mat4 V;uniform float t;out vec2 u;void main(){u=vec2(n.x+t*.012,n.y);gl_Position=V*vec4(p,1.);}', HF + 'in highp vec2 u;uniform sampler2D x;void main(){o=vec4(texture(x,u).rgb,1.);}'],
  // Faces: a player's own character always turned to the camera; from behind, the same outline as the back of a head.
  face: [H + 'uniform mat4 V;uniform vec3 a,r,u;uniform vec2 z;out vec2 q;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);q=vec2(k.x,1.-k.y);k=(k-.5)*z.x;float c=cos(z.y),s=sin(z.y);k=vec2(k.x*c-k.y*s,k.x*s+k.y*c);gl_Position=V*vec4(a+r*k.x+u*k.y,1.);}',
    HF + 'in vec2 q;uniform sampler2D x;uniform vec4 b;void main(){vec4 c=texture(x,q);if(c.a<.4)discard;vec2 d=q-vec2(.42,.36);vec3 k=b.rgb*(1.05-dot(d,d)*2.6);o=vec4(mix(c.rgb,k*c.a,b.a),c.a);}'],
  ball: [H + 'layout(location=0) in vec3 p;uniform mat4 V,M;uniform vec4 s;out vec3 L,N;void main(){L=p;N=mat3(M)*p;vec3 w=s.xyz+N*s.w;gl_Position=V*vec4(w,1.);}',
    HF + 'in vec3 L,N;void main(){vec3 l=normalize(L),a=abs(l);float g=.8507,h=.5257;float m=max(max(a.y*g+a.z*h,a.z*g+a.x*h),a.x*g+a.y*h);float k=smoothstep(.925,.945,m);vec3 n=normalize(N);float d=.38+.72*max(0.,dot(n,vec3(-.36,-.62,.7)))+.18*n.z;o=vec4(mix(vec3(.97),vec3(.09,.1,.18),k)*d,1.);}'],
  // Soft round lights: floodlights, camera flashes, the ball's trail.
  glow: [H + 'layout(location=4) in vec4 q;layout(location=5) in vec4 k;uniform mat4 V;uniform vec3 r,u;out vec2 c;out vec4 K;void main(){c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;K=k;gl_Position=V*vec4(q.xyz+(r*c.x+u*c.y)*q.w,1.);}', HF + 'in vec2 c;in vec4 K;void main(){float d=max(0.,1.-length(c));o=vec4(K.rgb*K.a*d*d,0.);}'],
  confetti: [H + 'uniform mat4 V;uniform vec4 a;out vec3 C;float R(float n){return fract(sin(n)*43758.5);}void main(){float i=float(gl_InstanceID);vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)-.5;float s=R(i*1.7),t=a.w*(.7+s*.6);vec3 p=a.xyz+vec3((R(i*3.1)-.5)*9.,(R(i*5.3)-.5)*7.,fract(R(i*7.7)-t*.28)*5.5);float w=t*5.+i;p.x+=sin(w*.6)*.25;p+=vec3(cos(w)*k.x,sin(w)*k.x,sin(w*1.3)*k.y+k.y*.3)*vec3(.15,.15,.12);int c=gl_InstanceID%5;C=c==0?vec3(1.,.83,.1):c==1?vec3(1.,.3,.47):c==2?vec3(.31,.78,1.):c==3?vec3(.47,1.,.55):vec3(1.);C*=.75+.35*sin(w);gl_Position=V*vec4(p,1.);if(gl_Position.w<2.2)gl_Position=vec4(2.,2.,2.,1.);}', HF + 'in vec3 C;void main(){o=vec4(C,1.);}'],
};

// ---------- the ground, the goal and the stands ----------
const LINE_W = 0.12;
function pitchLines() {
  const m = new Mesh(), W = [0.93, 0.96, 0.93], q = (x, y, w, h) => { const a = [[x - w / 2, y - h / 2, 0.01], [x + w / 2, y - h / 2, 0.01], [x + w / 2, y + h / 2, 0.01], [x - w / 2, y + h / 2, 0.01]].map(v => m.vert(v, [0, 0, 1], W, 0, 0)); m.i.push(a[0], a[1], a[2], a[0], a[2], a[3]); };
  q(0, 0, 50, LINE_W); q(0, -16.5, 40.3, LINE_W); q(0, -5.5, 18.3, LINE_W); for (const s of [-1, 1]) { q(20.15 * s, -8.25, LINE_W, 16.5); q(9.15 * s, -2.75, LINE_W, 5.5); }
  const ring = (cx, cy, r0, r1, a0, a1, n) => { for (let k = 0; k < n; k++) { const v = [[r0, k], [r1, k], [r1, k + 1], [r0, k + 1]].map(([r, j]) => { const w = mix(a0, a1, j / n); return m.vert([cx + Math.cos(w) * r, cy + Math.sin(w) * r, 0.01], [0, 0, 1], W, 0, 0); }); m.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); } };
  ring(0, SPOT, 0, 0.14, 0, TAU, 14); const a = Math.asin(5.5 / 9.15); ring(0, SPOT, 9.09, 9.21, Math.PI + a, TAU - a, 28);
  return m;
}
// Four banks of seats round the pitch. Each: where row 1 starts, which way it climbs, how wide.
const BANKS = [
  { id: 'goal', o: [0, 9.6], d: [0, 1], half: 33, rows: 17, fill: 0.9 },
  { id: 'far', o: [0, -42], d: [0, -1], half: 30, rows: 12, fill: 0.75 },
  { id: 'left', o: [-26, -16], d: [-1, 0], half: 27, rows: 12, fill: 0.78 },
  { id: 'right', o: [26, -16], d: [1, 0], half: 27, rows: 12, fill: 0.78 },
];
const RUN = 0.95, RISE = 0.6, FOOT = 1.9;
function stands() {
  const m = new Mesh(), a = hex('#1b2547'), b = hex('#141c38'), wall = hex('#0f1630');
  for (const B of BANKS) {
    const box = (u0, v0, z0, u1, v1, z1, c) => { const [dx, dy] = B.d, X = [], Y = []; for (const [u, v] of [[u0, v0], [u1, v1]]) { X.push(B.o[0] + (dy ? u : dx * v)); Y.push(B.o[1] + (dy ? dy * v : u)); } m.box(Math.min(...X), Math.min(...Y), z0, Math.max(...X), Math.max(...Y), z1, c); };
    box(-B.half, -0.35, 0, B.half, 0, FOOT + 0.5, wall);
    for (let r = 0; r < B.rows; r++) { const k = 1 - (r / B.rows) * 0.45; box(-B.half, r * RUN, 0, B.half, (r + 1) * RUN, FOOT + r * RISE, (r % 2 ? a : b).map(v => v * k)); }
    const top = FOOT + B.rows * RISE; box(-B.half, B.rows * RUN, 0, B.half, B.rows * RUN + 0.5, top + 3.4, wall.map(v => v * 0.9)); box(-B.half, B.rows * RUN - 5.5, top + 3.4, B.half, B.rows * RUN + 0.6, top + 3.8, hex('#26335f'));
  }
  // Goal: posts and bar, then the thin frame that holds the net.
  const post = (x0, y0, z0, x1, y1, z1, r) => { const s = new Mesh(), d = sub([x1, y1, z1], [x0, y0, z0]), len = Math.hypot(...d), f = norm(d), u = norm(cross(Math.abs(f[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], f)), v = cross(f, u); s.lathe(0, [[r, 0], [r, len]], 12, [1, 1, 1]); const base = m.p.length / 3; for (let k = 0; k < s.p.length; k += 3) { const P = [0, 1, 2].map(j => [x0, y0, z0][j] + u[j] * s.p[k] + v[j] * s.p[k + 1] + f[j] * s.p[k + 2]), N = [0, 1, 2].map(j => u[j] * s.n[k] + v[j] * s.n[k + 1] + f[j] * s.n[k + 2]), l = clamp(0.62 + 0.42 * dot(N, norm([-0.36, -0.62, 0.7]))); m.vert(P, N, [l, l, Math.min(1, l * 1.04)], 0, 0); } m.i.push(...s.i.map(i => i + base)); };
  for (const s of [-1, 1]) { post(GW * s, 0, 0, GW * s, 0, GH, 0.065); post(GW * s, 0, GH, GW * s, 0.9, GH, 0.025); post(GW * s, 0.9, GH, GW * s, 2.0, 0, 0.025); }
  post(-GW - 0.065, 0, GH, GW + 0.065, 0, GH, 0.065);
  return m;
}
function crowd(B, rnd) {
  const pos = [], col = [], SHIRTS = ['#f2f4f8', '#ffc83c', '#e8443a', '#2f8cff', '#ff8a3d', '#5bd07a', '#b06cff', '#ff6b9a', '#20314f', '#33c4d8'].map(hex);
  for (let r = 0; r < B.rows; r++) for (let u = -B.half + 0.5; u < B.half - 0.4; u += 0.82) {
    if (Math.abs(((u + 100) % 16.4) - 8.2) < 0.55 || rnd() > B.fill) continue;   // stairways and a few empty seats
    const v = (r + 0.45) * RUN, w = u + (rnd() - 0.5) * 0.22, c = SHIRTS[Math.floor(rnd() * SHIRTS.length)];
    pos.push(B.o[0] + (B.d[1] ? w : B.d[0] * v), B.o[1] + (B.d[1] ? B.d[1] * v : w), FOOT + r * RISE, rnd()); col.push(...c.map(q => q * 255), rnd() * 255);
  }
  return { n: pos.length / 4, pos: new Float32Array(pos), col: new Uint8Array(col) };
}
function fanMesh() {
  const m = new Mesh();
  m.lathe(0, [[0.2, 0.05], [0.25, 0.5], [0.1, 0.72]], 5, [1, 1, 1], 1); m.ball(0, [0, 0, 0.86], [0.16, 0.16, 0.18], [1, 1, 1], 0, 5, 3);
  for (const s of [-1, 1]) m.lathe(1, [[0.055, 0.6], [0.05, 1.12]], 3, [1, 1, 1], 0, [0.24 * s, 0, 0]);
  return m;
}
function netMesh() {   // n holds the cloth's own position (u, v) in metres and how much the ball can push it
  const m = new Mesh(), sheet = (nx, ny, f) => { const b = m.p.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const [p, uv, g] = f(i / nx, j / ny); m.vert(p, [uv[0], uv[1], g], [1, 1, 1], 0, 0); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i; m.i.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } };
  const back = v => [mix(2.0, 0.9, v), GH * v];
  sheet(36, 14, (u, v) => { const [y, z] = back(v); return [[mix(-GW, GW, u), y, z], [u * GW * 2, v * 2.68], Math.sin(u * Math.PI) * Math.sin(Math.min(1, v * 1.08 + 0.05) * Math.PI) * 1.2]; });
  sheet(1, 1, (u, v) => [[mix(-GW, GW, u), 0.9 * v, GH], [u * GW * 2, v * 0.9], 0]);
  for (const s of [-1, 1]) sheet(1, 1, (u, v) => [[GW * s, back(v)[0] * u, GH * v], [back(v)[0] * u, v * GH], 0]);
  return m;
}
function boardMesh() {
  const m = new Mesh(), H0 = 0.05, H1 = 0.95, q = (x0, y0, x1, y1, len) => { const u = len / 14, a = [[x0, y0, H0, 0, 1], [x1, y1, H0, u, 1], [x1, y1, H1, u, 0], [x0, y0, H1, 0, 0]].map(v => m.vert([v[0], v[1], v[2]], [v[3], v[4], 0], [1, 1, 1], 0, 0)); m.i.push(a[0], a[1], a[2], a[0], a[2], a[3]); };
  q(-22, 7.4, 22, 7.4, 44); q(22, -39, -22, -39, 44); q(-23, -38, -23, 6, 44); q(23, 6, 23, -38, 44); return m;
}

// ---------- the kick itself: where everything is at a moment q0 (seconds) into it ----------
const FLY0 = 0.12, FLY = 0.38;
export function ballAt(c, tx, ty, q0) {
  const X = tx * GW, Z = Math.max(BR, Math.min(1.25, ty) * GH), fly = clamp((q0 - FLY0) / FLY), e = Math.max(0, q0 - FLY0 - FLY), yEnd = c === 's' ? -0.45 : 0;
  if (!e) return [X * fly, mix(SPOT, yEnd, fly), mix(BR, Z, fly) + Math.sin(fly * Math.PI) * 0.55];
  if (c === 'g') { const d = 1 - Math.exp(-e * 11), yb = mix(1.85, 1.0, clamp(Z / GH)); return [X, Math.min(yb, yb * d), Math.max(BR, Z - 4.2 * e * e)]; }
  if (c === 's') { const s = Math.sign(X) || 1; return [X + s * e * 5, yEnd - e * 6, Math.max(BR, Z + e * 2.2 - 4.9 * e * e)]; }
  return [X + (X / 11) * e * 24, e * 24, Math.max(BR, Z + e * (ty > 1 ? 2.5 : 0.4) - 4.9 * e * e)];
}
// The keeper: gloves meet a saved ball; otherwise they go the way they guessed.
function keeperAt(c, tx, ty, kd, q0, t) {
  const q = clamp((q0 - 0.1) / 0.4), S = pose('set', t); if (q <= 0) return { P: S, x: 0, lift: 0 };
  const save = c === 's', ball = [tx * GW, Math.max(0.25, Math.min(1.1, ty) * GH)];
  if (!kd || (save && Math.abs(ball[0]) < 0.9)) {
    const low = save ? ball[1] < 1.1 : tx * tx + ty < 0.5, D = pose(low ? 'low' : 'dive', t); if (!low) { D.l = [[0.1, 0.08, 0.3], [-0.1, 0.08, 0.5]]; D.z = 0.86; }
    const up = low ? 0 : Math.max(0, (save ? ball[1] : 2.1) - 2.25) + 0.12, k = smooth(q * 1.5); return { P: blend(S, D, k), x: mix(0, save ? ball[0] : 0, k), lift: up * Math.sin(clamp(q0 / 0.8) * Math.PI) };
  }
  const s = Math.sign(save ? ball[0] : kd), hand = save ? ball : [kd * 0.8 * GW + s * 1.15, 1.0], roll = mix(1.42, 0.85, clamp((hand[1] - 0.3) / 1.9)), k = smooth(q * 1.25), e = Math.max(0, q0 - 0.56);
  const D = pose('dive', t); D.roll = roll * s; D.z = Math.max(0.33, hand[1] - 1.32 * Math.cos(roll) - e * 1.6);
  const P = blend(S, D, k); P.z += Math.sin(k * Math.PI) * 0.14; return { P, x: mix(0, hand[0] - s * 1.32 * Math.sin(roll), k), lift: 0 };
}
// The cameras: the picture replay has one, this has five that change every few kicks, plus two only for the winner.
const CAMS = [
  q => [[-2.9 + q * 0.5, -17.2 + q * 0.9, 2.1], [0.25, 0, 1.2], 37],
  q => [[13 - q * 1.5, -10.5, 4.2], [-0.6, -7.2, 0.9], 58],
  q => [[1.7 - q * 1.2, 4.6, 3.7], [-0.1, -8, 0.35], 42],
  q => [[-6.6 + q * 0.8, -6.2, 1.0], [0.9, -0.4, 1.25], 52],
  q => [[1.6, -14.6 + q * 1.2, 0.75], [-0.1, 0, 1.35], 46],
];

export function create({ force = false } = {}) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas'); canvas.className = 'mdcanvas';
  let gl = null; try { gl = canvas.getContext('webgl2', { alpha: false, antialias: true, stencil: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !force }); } catch { /* none here */ }
  if (!gl) return null;
  const R = { canvas, lost: false, tris: 0 }; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); R.lost = true; });
  const prog = {};
  for (const [name, [vs, fs]] of Object.entries(SH)) {
    const p = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); } gl.linkProgram(p); prog[name] = { p, u: {} };
  }
  for (const [name, P] of Object.entries(prog)) {
    if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) { console.warn('3D: ' + name + ' ' + gl.getAttachedShaders(P.p).map(s => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(P.p)); return null; }
    const n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P.p, i), k = a.name.replace('[0]', ''); P.u[k] = gl.getUniformLocation(P.p, a.name); }
  }
  const buf = (data, target = gl.ARRAY_BUFFER, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, use); return b; };
  const attr = (loc, b, size, type = gl.FLOAT, nrm = false, div = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, nrm, 0, 0); gl.vertexAttribDivisor(loc, div); };
  const vao = (m, extra) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); if (m) { attr(0, m.b.p, 3); attr(1, m.b.n, 3); attr(2, m.b.c, 4, gl.UNSIGNED_BYTE, true); attr(3, m.b.b, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.b.i); } extra?.(); gl.bindVertexArray(null); return { v, n: m ? m.i.length : 0 }; };
  const up = m => { m.b = { p: buf(new Float32Array(m.p)), n: buf(new Float32Array(m.n)), c: buf(new Uint8Array(m.c)), b: buf(new Float32Array(m.b)) }; gl.bindVertexArray(null); m.b.i = buf(new Uint16Array(m.i), gl.ELEMENT_ARRAY_BUFFER); return m; };
  const pl = person(false), kp = person(true), PL = vao(up(pl.mesh)), KP = vao(up(kp.mesh)), LINES = vao(up(pitchLines())), WORLD = vao(up(stands())), NET = vao(up(netMesh())), ADS = vao(up(boardMesh()));
  const bm = new Mesh(); bm.ball(0, [0, 0, 0], [1, 1, 1], [1, 1, 1], 0, 24, 16); const BALL = vao(up(bm));
  const gm = new Mesh(); [[-40, -60], [40, -60], [40, 12], [-40, 12]].forEach(([x, y]) => gm.vert([x, y, 0], [0, 0, 1], [0, 0, 0], 0, 0)); gm.i.push(0, 1, 2, 0, 2, 3); const GRASS = vao(up(gm));
  const fm = up(fanMesh()), rnd = rand(20261223), FANS = BANKS.map(B => { const c = crowd(B, rnd), pb = buf(c.pos), cb = buf(c.col); return { ...vao(fm, () => { attr(4, pb, 4, gl.FLOAT, false, 1); attr(5, cb, 4, gl.UNSIGNED_BYTE, true, 1); }), count: c.n, B, pos: c.pos }; });
  const GN = 64, gp = new Float32Array(GN * 4), gc = new Float32Array(GN * 4), gpb = buf(gp, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW), gcb = buf(gc, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW), GLOW = vao(null, () => { attr(4, gpb, 4, gl.FLOAT, false, 1); attr(5, gcb, 4, gl.FLOAT, false, 1); }), EMPTY = vao(null);
  const tex = (src, wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t; };
  const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d', { willReadFrequently: true })); return c; };
  // Grass: short random blades, softened by the picture's own smaller copies further away.
  const blades = tex(paint(256, 256, x => { x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); const r = rand(77); for (let i = 0; i < 5200; i++) { const v = Math.floor(60 + r() * 150), X = r() * 256, Y = r() * 256; x.fillStyle = `rgba(${v},${v},${v},0.55)`; for (const ox of [0, -256]) for (const oy of [0, -256]) x.fillRect(X + ox, Y + oy, 1.4, 3 + r() * 5); } }), gl.REPEAT);
  const ads = tex(paint(1024, 64, x => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#2b6be6'); g.addColorStop(1, '#143a94'); x.fillStyle = g; x.fillRect(0, 0, 1024, 64); x.textBaseline = 'middle'; x.textAlign = 'center'; [['MEDAL RUSH', 170, '#ffd84a'], ['COUCH COMMOTION', 530, '#ffffff'], ['DIGNITY OPTIONAL', 880, '#ff9ec0']].forEach(([t, X, c]) => { x.font = '900 40px Outfit, system-ui, sans-serif'; x.fillStyle = c; x.fillText(t, X, 34, 300); }); }), gl.REPEAT);
  const faces = new WeakMap(), tints = new Map(), cc = paint(1, 1, () => {}).getContext('2d', { willReadFrequently: true });
  const tint = css => { let c = tints.get(css); if (!c) { cc.fillStyle = '#2f8cff'; cc.fillStyle = css || '#2f8cff'; cc.fillRect(0, 0, 1, 1); const d = cc.getImageData(0, 0, 1, 1).data; c = [d[0] / 255, d[1] / 255, d[2] / 255]; tints.set(css, c); } return c; };
  const faceOf = cv => { let f = faces.get(cv); if (!f) { const s = paint(8, 8, x => x.drawImage(cv, 0, 0, 160, 160, 0, 0, 8, 8)).getContext('2d').getImageData(0, 0, 8, 3).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < s.length; i += 4) if (s[i + 3] > 128) { r += s[i]; g += s[i + 1]; b += s[i + 2]; n++; } n = (n || 1) * 255; f = { t: tex(cv, gl.CLAMP_TO_EDGE), back: r + g + b ? [r / n, g / n, b / n] : [0.4, 0.3, 0.25] }; faces.set(cv, f); } return f; };
  R.warm = cvs => cvs.forEach(cv => cv && faceOf(cv));

  gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let P0 = null; const use = n => { P0 = prog[n]; gl.useProgram(P0.p); return P0.u; };
  const elems = (V, n = V.n, inst = 0) => { gl.bindVertexArray(V.v); if (inst) gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0, inst); else gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0); R.tris += (n / 3) * (inst || 1); };
  // Two floodlights throw a shadow each. The stencil keeps one light's shadows from darkening each other.
  const LIGHTS = [[-0.5, -0.62, 1], [0.62, 0.3, 1]];
  R.size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  // S: { t, kick: {pid,c,p,q0}, people: [{pid,color,face}], who, mode: 'run'|'slow'|'card'|'end', q, k, n }
  R.draw = S => {
    if (R.lost || gl.isContextLost()) { R.lost = true; return; }
    const { t, kick: K, people, mode, q } = S, w = canvas.width, h = canvas.height, asp = w / h, party = mode === 'card' || mode === 'end';
    R.tris = 0;
    const [tx, ty, kd] = K ? K.p : [0, 0, 0], q0 = K ? K.q0 : 0, after = K ? Math.max(0, q0 - 0.5) : 0, B = K && !party ? ballAt(K.c, tx, ty, q0) : [1.1, SPOT + 1.9, BR];
    // The camera.
    let eye, at, fov;
    if (party && S.who) { const a = mode === 'card' ? mix(-0.75, 0.55, smooth(q)) : 0.55 + Math.sin(q * 0.4) * 0.5; [eye, at, fov] = [[Math.sin(a) * 4.3, SPOT + 1.2 - Math.cos(a) * 4.3, mix(0.85, 1.5, mode === 'card' ? q : 1)], [0, SPOT + 1.2, 1.12], 46]; }
    else if (party) [eye, at, fov] = [[7 * Math.sin(q * 0.2), -20, 3.5], [0, 0, 1.6], 44];
    else if (mode === 'slow') { const c = smooth(q * 1.05); [eye, at, fov] = [[mix(-3.4, -1.1, c) + tx * c * 1.2, mix(SPOT - 4.2, -5.6, c), mix(0.75, 1.5, c)], [B[0] * mix(0.35, 0.8, c), mix(SPOT + 5, 0.6, c), mix(0.95, mix(1.15, B[2], 0.45), c)], mix(52, 44, c)]; }
    else [eye, at, fov] = CAMS[Math.floor((S.k || 0) / Math.max(5, S.n || 1)) % CAMS.length](q0 / 0.8);
    const C = camera(eye, at, fov, asp), V = C.vp;
    gl.viewport(0, 0, w, h); gl.clearColor(0.03, 0.05, 0.13, 1); gl.depthMask(true); gl.stencilMask(255); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    // Grass and lines lie under everything: drawn first, always.
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); let u = use('grass'); gl.uniformMatrix4fv(u.V, false, V); gl.bindTexture(gl.TEXTURE_2D, blades); elems(GRASS);
    u = use('flat'); gl.uniformMatrix4fv(u.V, false, V); elems(LINES);
    // Everyone on the pitch, posed once and used twice (shadow, then body).
    const cast = [];
    const add = (x, y, yaw, P, color, face, lift = 0, z = 0.86) => { const M = skeleton(x, y, yaw, P, lift); cast.push({ b: BONES.slice(), color, face, head: [M[1][12], M[1][13], M[1][14]], main: false, dir: [Math.sin(yaw), -Math.cos(yaw)] }); };
    const good = K && K.c === 'g', goalNow = good && after > 0 && !party;
    people.forEach((p, i) => {
      const c = tint(p.color);
      if (party && p.pid === S.who) { add(0, SPOT + 1.2, Math.atan2(eye[0], -(eye[1] - SPOT - 1.2)) * 0.8, pose('cheer', t), c, p.face); cast[cast.length - 1].main = true; return; }
      if (party && S.who) { const j = i - people.length / 2 + 0.5; return add(j * 1.25 + Math.sin(i * 7) * 0.2, SPOT + 3.2 + ((i * 5) % 3) * 0.6, Math.sin(i * 3) * 0.3, pose(i % 3 ? 'cheer' : 'idle', t + i * 0.37), c, p.face); }
      if (K && p.pid === K.pid) {
        const run = clamp(q0 / FLY0); let P = q0 < FLY0 ? pose('run', 1.2 + run * 2.6) : pose('kick', t, (q0 - FLY0) / 0.3 + 0.18);
        if (after > 0.02) P = blend(P, pose(good ? 'cheer' : 'sad', t), smooth(after / 0.16));
        add(mix(-1.15, -0.32, run), mix(SPOT - 1.75, SPOT - 0.34, run) + Math.min(0.5, Math.max(0, q0 - FLY0) * 1.3), Math.PI - 0.35 * (1 - run), P, c, p.face); cast[cast.length - 1].main = true; return;
      }
      // Waiting their turn: along the edge of the box, either side of the arc.
      const s = i % 2 ? 1 : -1, j = Math.floor(i / 2); add(s * (5.4 + j * 1.35), -14.2 - (j % 2) * 0.5, Math.PI - s * 0.3, pose(goalNow && i % 3 ? 'cheer' : 'idle', t + i * 0.7), c, p.face);
    });
    const kq = party ? { P: pose('sad', t), x: 2.4, lift: 0 } : K ? keeperAt(K.c, tx, ty, kd, q0, t) : { P: pose('set', t), x: 0, lift: 0 };
    add(kq.x, -0.35, 0, kq.P, [0.12, 0.78, 0.4], null, kq.lift); const keep = cast[cast.length - 1]; keep.keeper = keep.main = true;
    u = use('body'); gl.uniformMatrix4fv(u.V, false, V); gl.uniform3fv(u.e, eye);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.enable(gl.STENCIL_TEST); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.disable(gl.CULL_FACE); gl.uniform3f(u.k, 0, 0, 0);
    LIGHTS.forEach((L, i) => { const bit = 1 << i; gl.stencilMask(bit); gl.stencilFunc(gl.NOTEQUAL, bit, bit); gl.uniform4f(u.s, ...L, 1); gl.uniform1f(u.flat_, i ? 0.2 : 0.36); for (const c of cast) { if (i && !c.main) continue; gl.uniformMatrix4fv(u.B, false, c.b); elems(c.keeper ? KP : PL, c.keeper ? kp.body : undefined); } gl.uniformMatrix4fv(u.B, false, new Float32Array([BR, 0, 0, 0, 0, BR, 0, 0, 0, 0, BR, 0, ...B, 1])); elems(BALL); });
    gl.disable(gl.STENCIL_TEST); gl.enable(gl.CULL_FACE);
    // Solid things, nearest kinds first.
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform4f(u.s, 0, 0, 1, 0); gl.uniform1f(u.flat_, 0);
    for (const c of cast) { gl.uniform3fv(u.k, c.color); gl.uniformMatrix4fv(u.B, false, c.b); elems(c.keeper ? KP : PL, c.keeper ? undefined : c.face ? pl.body : undefined); }
    u = use('ball'); gl.uniformMatrix4fv(u.V, false, V); gl.uniform4f(u.s, ...B, BR); const spin = Math.max(0, q0 - FLY0) * 22; gl.uniformMatrix4fv(u.M, false, mul(RX(-spin), RY(tx * spin * 0.4 + 0.5))); elems(BALL);
    u = use('flat'); gl.uniformMatrix4fv(u.V, false, V); elems(WORLD);
    gl.disable(gl.CULL_FACE); u = use('boards'); gl.uniformMatrix4fv(u.V, false, V); gl.uniform1f(u.t, t); gl.bindTexture(gl.TEXTURE_2D, ads); elems(ADS);
    // Only the banks of seats the camera can see.
    u = use('fan'); gl.uniformMatrix4fv(u.V, false, V); R.roar = mix(R.roar || 0, goalNow || party || (good && mode === 'slow' && after > 0) ? 1 : 0, 0.12); gl.uniform2f(u.t, t, R.roar);
    const half = Math.atan(Math.tan((fov * Math.PI) / 360) * asp) + 0.05;
    for (const F of FANS) { const [dx, dy] = F.B.d, seen = [-1, -0.5, 0, 0.5, 1].some(k => { const X = F.B.o[0] + (dy ? k * F.B.half : dx * 4) - eye[0], Y = F.B.o[1] + (dy ? dy * 4 : k * F.B.half) - eye[1], l = Math.hypot(X, Y), fl = Math.hypot(C.f[0], C.f[1]); return (X * C.f[0] + Y * C.f[1]) / (l * fl) > Math.cos(half); }); if (seen) elems(F, F.n, F.count); }
    u = use('sky'); gl.uniform3fv(u.r, C.r); gl.uniform3fv(u.u, C.u); gl.uniform3fv(u.f, C.f); const tf = Math.tan((fov * Math.PI) / 360); gl.uniform2f(u.k, tf * asp, tf); gl.bindVertexArray(EMPTY.v); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // See-through things last: faces, the net, confetti, lights.
    gl.enable(gl.BLEND); u = use('face'); gl.uniformMatrix4fv(u.V, false, V); gl.uniform3fv(u.r, C.r); gl.uniform3fv(u.u, C.u); gl.bindVertexArray(EMPTY.v);
    cast.filter(c => c.face).map(c => [dot(sub(c.head, eye), C.f), c]).sort((a, b) => b[0] - a[0]).forEach(([, c]) => {
      const f = faceOf(c.face), to = norm(sub(eye, c.head)), facing = c.dir[0] * to[0] + c.dir[1] * to[1], back = clamp((-facing - 0.05) * 6), a = c.head.map((v, j) => v + to[j] * 0.22);
      gl.uniform3fv(u.a, a); gl.uniform2f(u.z, 0.92, 0); gl.uniform4f(u.b, ...f.back, back); gl.bindTexture(gl.TEXTURE_2D, f.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    gl.depthMask(false); u = use('net'); gl.uniformMatrix4fv(u.V, false, V); const e2 = Math.max(0, q0 - 0.52); gl.uniform4f(u.h, tx * GW, clamp(ty) * GH, good && !party && after > 0 ? Math.min(1, after * 14) * (0.5 + 0.35 * Math.exp(-e2 * 5) * Math.cos(e2 * 26)) : 0, 0); elems(NET);
    let n = 0; const glow = (p, r, c, a) => { if (n >= GN) return; gp.set([p[0], p[1], p[2], r], n * 4); gc.set([...c, a], n * 4); n++; };
    for (const [x, y] of [[-27, 24], [27, 24], [-34, -36], [34, -36]]) { glow([x, y, 18.5], 9, [0.55, 0.68, 1], 0.55); glow([x, y, 18.5], 2.6, [1, 0.98, 0.9], 1.3); }
    if (K && !party && q0 > FLY0) for (let j = 1; j <= 7; j++) { const qq = q0 - j * 0.014; if (qq > FLY0 && qq < 0.52) glow(ballAt(K.c, tx, ty, qq), BR * (1.5 - j * 0.12), [0.8, 0.9, 1], 0.34 * (1 - j / 8)); }
    if (goalNow || party) { const F = FANS[party && !S.who ? 0 : C.f[1] > 0 ? 0 : 1], tick = Math.floor(t * 9); for (let j = 0; j < 14; j++) { const id = Math.floor((((Math.sin(tick * 3.7 + j * 12.9) * 43758.5) % 1) + 1) % 1 * F.count) * 4; glow([F.pos[id], F.pos[id + 1] - C.f[1] * 0.5, F.pos[id + 2] + 0.9], 0.9, [1, 1, 1], 1 - ((t * 9) % 1)); } }
    if (n) { gl.bindBuffer(gl.ARRAY_BUFFER, gpb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, gp, 0, n * 4); gl.bindBuffer(gl.ARRAY_BUFFER, gcb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, gc, 0, n * 4); u = use('glow'); gl.uniformMatrix4fv(u.V, false, V); gl.uniform3fv(u.r, C.r); gl.uniform3fv(u.u, C.u); gl.bindVertexArray(GLOW.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
    if (party && S.who) { u = use('confetti'); gl.uniformMatrix4fv(u.V, false, V); gl.uniform4f(u.a, 0, SPOT + 0.6, 0, t); gl.bindVertexArray(EMPTY.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 170); }
    gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.bindVertexArray(null);
  };
  R.check = () => gl.getError();
  R.finish = () => { const px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };   // waits for the picture: used by the bench
  // Draw everything once, tiny, while nobody is looking: the graphics chip prepares each kind of drawing at its first use,
  // which would otherwise be a hitch as the replay starts.
  R.rehearse = () => {
    const was = [canvas.width, canvas.height], face = paint(160, 160, x => { x.fillStyle = '#ccc'; x.fillRect(0, 0, 160, 160); }), people = ['a', 'b'].map(pid => ({ pid, color: '#2f8cff', face })), kick = { pid: 'a', c: 'g', p: [0.6, 0.6, -0.6], q0: 0.55 };
    R.size(160, 90); for (const [k, mode] of [[0, 'run'], [5, 'run'], [10, 'run'], [0, 'card']]) R.draw({ t: 1, k, n: 2, who: 'a', mode, q: 0.5, kick, people }); R.finish(); R.size(...was); R.roar = 0;
  };
  R.dispose = () => { canvas.remove(); R.lost = true; try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* gone already */ } };
  return R;
}
