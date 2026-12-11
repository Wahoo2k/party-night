// The robot voice for Fill in the Funny's answers (Tom, 11 Dec 2026). The voice service returns plain speech as a WAV
// (16-bit mono); this turns it into a voice nobody could take for the host or a person: a ring modulator (the classic
// sci-fi robot), a short metal echo, then evened out. Plain JS with no imports, so the server and the tests share it.

// The samples of a 16-bit mono WAV, and its rate. Finds the "data" chunk instead of assuming a 44-byte header.
export function readWav(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = o => String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);
  if (bytes.length < 44 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('not a wav');
  let rate = 16000, o = 12;
  while (o + 8 <= bytes.length) {
    const id = tag(o), len = v.getUint32(o + 4, true);
    if (id === 'fmt ') { if (v.getUint16(o + 8, true) !== 1 || v.getUint16(o + 10, true) !== 1 || v.getUint16(o + 22, true) !== 16) throw new Error('not 16-bit mono'); rate = v.getUint32(o + 12, true); }
    if (id === 'data') {
      const n = Math.floor(Math.min(len, bytes.length - o - 8) / 2), out = new Float32Array(n);
      for (let i = 0; i < n; i++) out[i] = v.getInt16(o + 8 + i * 2, true) / 32768;
      return { rate, samples: out };
    }
    o += 8 + len + (len & 1);
  }
  throw new Error('no data');
}

export function writeWav(samples, rate) {
  const n = samples.length, b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer);
  const put = (o, s) => { for (let i = 0; i < 4; i++) b[o + i] = s.charCodeAt(i); };
  put(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); put(8, 'WAVE');
  put(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  put(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i])) * 32767, true);
  return b;
}

export const ROBOT = { carrier: 52, wet: 0.8, echoMs: 7, echoGain: 0.45, peak: 0.85 };

export function robotize(samples, rate, k = ROBOT) {
  const n = samples.length, out = new Float32Array(n), d = Math.max(1, Math.round((rate * k.echoMs) / 1000));
  const w = (2 * Math.PI * k.carrier) / rate;
  for (let i = 0; i < n; i++) {
    const ring = samples[i] * Math.sin(w * i);
    out[i] = (1 - k.wet) * samples[i] + k.wet * ring;
  }
  for (let i = d; i < n; i++) out[i] += k.echoGain * out[i - d];   // a tiny tin-can room
  let top = 0;
  for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(out[i]));
  if (top > 0) { const g = k.peak / top; for (let i = 0; i < n; i++) out[i] *= g; }
  return out;
}

export const robotWav = bytes => { const { rate, samples } = readWav(bytes); return writeWav(robotize(samples, rate), rate); };
