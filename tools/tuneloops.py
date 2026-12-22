# Loop points and loudness for every piece of game music -> js/tune-data.js.
# A loop that jumps back at a fixed second lands off the beat (most of ours did until 22 Dec). This finds, for each
# recording, the two moments that sound most alike a phrase apart, so the jump back is hard to hear, and measures how
# loud it is so all tunes play at one level. Run after adding music:  python3 tools/tuneloops.py   (needs numpy, ffmpeg; ~1 min)
import subprocess,sys,glob,os,re,json,numpy as np
from multiprocessing import Pool
SR=22050;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=ROOT+'/audio/sfx/'
H=256;N=1024
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32)
def lufs(p,a,b):
    e=subprocess.run(['ffmpeg','-nostats','-ss',str(a),'-t',str(b-a),'-i',p,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
def F(x):
    w=np.hanning(N);f=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x,N)[::H]*w,axis=1))
    # 48 log bands
    fr=np.fft.rfftfreq(N,1/SR);ed=np.geomspace(60,9000,49);B=np.stack([np.log1p(10*f[:,(fr>=ed[i])&(fr<max(ed[i+1],ed[i]+22))].sum(1)) for i in range(48)],1)
    d=np.maximum(0,np.diff(B,axis=0,prepend=B[:1]));return np.concatenate([B-B.mean(0),3*(d-d.mean(0))],1).astype(np.float32)
def sim(X,i,j,w):  # frames around a vs around b, 2s either side
    A=X[i-w:i+w];B=X[j-w:j+w];return float((A*B).sum()/np.sqrt((A*A).sum()*(B*B).sum()+1e-9))
def best(X,a0,a1,b0,b1,fps,least):
    w=int(1.5*fps);bst=(-1,)
    for st in (6,1):
        if st==6: I=range(max(w,int(a0*fps)),int(a1*fps),st);J=range(int(b0*fps),min(len(X)-w,int(b1*fps)),st)
        else: _,i,j=bst;I=range(max(w,i-6),i+7);J=range(j-6,min(len(X)-w,j+7))
        for i in I:
            A=X[i-w:i+w].ravel();na=np.linalg.norm(A)
            for j in J:
                if j-i<least*fps: continue
                B=X[j-w:j+w].ravel();s=float(A@B/(na*np.linalg.norm(B)+1e-9))+.007*(j-i)/fps
                if s>bst[0]:bst=(s,i,j)
    s,i,j=bst;return (s-.007*(j-i)/fps,i,j)
def v_quiet(e,i,m): return e[i:i+8].max()<m*.25
def go(p):
    n=os.path.basename(p)[:-4];x=load(p);X=F(x);fps=SR/H;dur=len(x)/SR;w=int(1.5*fps);o={'n':n,'dur':round(dur,2)}
    e=np.sqrt((x[:len(x)//2205*2205].reshape(-1,2205)**2).mean(1));m=np.median(e);bad=[i for i in range(int(len(e)*.6),len(e)) if v_quiet(e,i,m)];lim=(bad[0]/10-1.7) if bad else dur-1.6;o['tail']=round(dur-lim-1.6,1)
    parts={'calm':(6,24,50,62),'int':(68,74,83,max(90,min(94.4,lim)))} if n.startswith('theme-') else {'calm':(1.6,20,min(dur,lim+1.6)-14 if dur>40 else 18,lim)}
    cur={'calm':(6,62),'int':(68,96)} if n.startswith('theme-') else {'calm':(0,dur)}
    for k,(a0,a1,b0,b1) in parts.items():
        ca,cb=cur[k];i,j=max(w,int(ca*fps)),min(len(X)-w,int(cb*fps));s0=sim(X,i,j,w)
        s,i,j=best(X,a0,a1,b0,b1,fps,15 if k=='int' else 35);A=i*H+N//2;Bq=j*H+N//2;ref=x[A-400:A+400];c=[float(ref@x[Bq+d-400:Bq+d+400])/(np.linalg.norm(x[Bq+d-400:Bq+d+400])+1e-6) for d in range(-300,301)];Bq+=int(np.argmax(c))-300;o[k]=[round(A/SR,4),round(Bq/SR,4),round(s0,2),round(s,2)]
    o['L']=lufs(p,*(cur['calm']))
    return o
if __name__=='__main__':
    fs=sorted(glob.glob(D+'theme-*.mp3')+glob.glob(D+'bed-think-*[a-z]*.mp3')+glob.glob(D+'tune-*.mp3'))
    with Pool(4) as P: r=P.map(go,fs,chunksize=2)
    out=["// Made by tools/tuneloops.py. Do not edit by hand.","// recording: [loop start, loop end, tense loop start, tense loop end, volume]; seconds, 0 where a piece has no tense part."," export const TUNE_DATA = {".strip()]
    for o in r:
        g=min(2.4,max(.7,10**((-13-o['L'])/20)))
        if 'night' in o['n']: g=1.1   # the village is meant to be quiet
        c,t=o['calm'],o.get('int',[0,0,0,0]);out.append(f"  '{o['n']}': [{c[0]}, {c[1]}, {t[0]}, {t[1]}, {g:.2f}],")
    open(ROOT+'/js/tune-data.js','w').write("\n".join(out+["};",""]))
    q=sorted(o['calm'][3] for o in r);print(len(r),'recordings; loop match, median',q[len(q)//2],'worst',q[0])
