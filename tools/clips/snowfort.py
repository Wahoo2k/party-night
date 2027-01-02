# Lob Squad's fort blocks (30 Dec): snow in three shades, a snow cap, ice, an ice cap and the logs of a floor, one block a
# picture. Run: python3 tools/clips/snowfort.py <folder> (pip install bpy), then put the seven side by side, 150 px each, in
# this order, as art/lob/blocks.webp: snow0 snow1 snow2 snowcap ice0 icecap log. The hidden crown (31 Dec), 240 px each,
# goes in art/lob/crown.webp: chest, chestopen, crown. Only those: python3 tools/clips/snowfort.py <folder> crown Not used since 2 Jan.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, snow as S, pool as P
from pool import mat, box, ball, link, cyl, srgb
S.bpy=bpy; P.bpy=bpy
OUT=os.path.join(sys.argv[1], ''); os.makedirs(OUT,exist_ok=True)
FWD=1.5   # frame is 1.5 cells wide; one cell is 1 x 0.8
def go(n,f,px=150):
    P.reset(px,px); S.camera(FWD,0.4); S.light(1.9); s=link('fr',bpy.data.lights.new('fr','SUN')); s.data.energy=2.0; s.data.color=(0.93,0.97,1); s.rotation_euler=(math.radians(78),math.radians(-18),0); f(); P.render(OUT+n+'.png',48)
def brick(col,seed,cap=False,ice=False):
    def f():
        r=random.Random(seed); m=mat('b'+col,col,0.12 if ice else 0.7,1 if ice else 0)
        if ice:
            q=m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value=srgb('#4fc3ff'); q.inputs['Emission Strength'].default_value=0.22
        box((0,0,0.4),(0.985,0.8,0.785),m,0.09)
        w=mat('w','#ffffff',0.7)
        if ice:
            for i in range(3): o=box((-0.25+i*0.22,-0.4,0.42+0.1*(i%2)),(0.04,0.02,0.34),mat('sh','#e9fbff',0.2),0.008); o.rotation_euler=(0,0.5,0)
        else:
            for i in range(5): ball(0.05+0.05*r.random(),(-0.36+0.72*r.random(),-0.38,0.15+0.5*r.random()),m,(1.5,0.3,0.8))
        if cap:
            for i in range(9): ball(0.13+0.05*r.random(),(-0.42+i*0.105,-0.12+0.1*r.random(),0.8),w,(1.2,2.2,0.75))
    return f
ONLY=len(sys.argv)>2 and sys.argv[2]=='crown'
if not ONLY:
  for i,c in enumerate(('#f4faff','#dfeefb','#cfe3f6')):
    go(f'snow{i}',brick(c,i))
  go('snowcap',brick('#eaf4fd',8,True)); go('ice0',brick('#8fdcff',3,ice=True)); go('icecap',brick('#8fdcff',4,True,True))
def log():
    m=mat('wd','#a86a3c',0.8); e=mat('we','#e2b57c',0.8); d=mat('wk','#7a4826',0.9)
    box((0,0,0.62),(1.0,0.8,0.34),m,0.05)
    for z in (0.56,0.68): box((0,-0.405,z),(1.0,0.02,0.018),d)
    for x in (-0.38,0.38): ball(0.035,(x,-0.41,0.62),d)
if not ONLY: go('log',log)

GOLD='#ffc93a'
def chest(open_):
    def f():
        w=mat('cw','#18a578',0.5); d=mat('cd','#0d6b50',0.7); g=mat('cg',GOLD,0.25,1); k=mat('ck','#2a1410',0.9)
        box((0,0,0.27),(1.08,0.62,0.5),w,0.06)
        for x in (-0.4,0.4): box((x,-0.01,0.27),(0.13,0.66,0.53),g,0.03)
        if open_:
            box((0,0,0.53),(0.94,0.5,0.02),k); o=box((0,0.36,0.78),(1.08,0.12,0.5),d,0.05); o.rotation_euler=(math.radians(-14),0,0)
            for x in (-0.4,0.4): o=box((x,0.34,0.78),(0.13,0.14,0.53),g,0.03); o.rotation_euler=(math.radians(-14),0,0)
        else:
            o=cyl(0.31,1.08,(0,0,0.52),w); o.rotation_euler=(0,math.radians(90),0)
            for x in (-0.4,0.4): o=cyl(0.335,0.13,(x,0,0.52),g); o.rotation_euler=(0,math.radians(90),0)
            box((0,-0.33,0.5),(0.24,0.08,0.26),g,0.04); ball(0.045,(0,-0.385,0.5),k)
    return f
def crown():
    g=mat('g',GOLD,0.2,1); q=g.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value=srgb('#ff9d1e'); q.inputs['Emission Strength'].default_value=0.25
    cyl(0.5,0.26,(0,0,0.24),g,64); r=mat('r','#ff4d5e',0.2,1); b=mat('b','#4ab8ff',0.2,1)
    for i in range(5):
        a=math.radians(-90+i*72); x,y=0.4*math.cos(a),0.3*math.sin(a); o=cyl(0.3,0.52,(x,y,0.55),g,24,r2=0.02); ball(0.085,(x*1.04,y*1.04,0.84),g)
    for i in range(-2,3): a=math.radians(-90+i*30); ball(0.075,(0.5*math.cos(a),0.5*math.sin(a),0.24),r if i%2==0 else b)
for n,f in (('chest',chest(False)),('chestopen',chest(True)),('crown',crown)): go(n,f,240)
