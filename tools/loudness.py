import sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
def m(f):
  raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout
  a=np.frombuffer(raw,dtype=np.float32)
  if len(a)<100: return f,None,None
  w=int(22050*0.4); c=np.convolve(a*a,np.ones(min(w,len(a)))/min(w,len(a)),'valid')
  return f,10*np.log10(c.max()+1e-12),20*np.log10(np.abs(a).max()+1e-12)
files=[l.strip() for l in sys.stdin]
with ThreadPoolExecutor(8) as ex:
  for f,x,p in ex.map(m,files): print(f, '' if x is None else f'{x:.1f} {p:.1f}')
