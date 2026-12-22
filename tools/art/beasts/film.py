# film.py <smoothed dir s*.png> <base> <fps> : light, colour and soft edges, then WebM (VP9) and MP4 (H.264), and the still
import sys,glob,os,numpy as np,av;from PIL import Image;from scipy.ndimage import gaussian_filter
from concurrent.futures import ProcessPoolExecutor
EDGE=[float(v) for v in os.environ.get('EDGE','').split(',') if v];GREEN=float(sys.argv[5]) if len(sys.argv)>5 else 1.;D,B,FPS,STILL=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4])
def one(f):
    a=np.asarray(Image.open(f).convert('RGB'),'f4')/255;h,w,_=a.shape
    l=a.max(2,keepdims=True);a=a*np.clip((l-.035)/.05,0,1)            # true black outside
    sa=(a.max(2)-a.min(2))/np.maximum(a.max(2),1e-3);a[...,1]*=1+(GREEN-1)*sa;a=np.clip(a*1.05,0,1);a=a**.95*(.78+.3*a.max(2,keepdims=True))                                        # screened over a dark page: lighter
    g=a.mean(2,keepdims=True);a=np.clip(g+(a-g)*1.08,0,1)
    s=np.stack([gaussian_filter(a[...,c],1.1) for c in range(3)],-1);a=np.clip(a+(a-s)*.55,0,1)
    b=np.stack([gaussian_filter(np.clip(a[...,c]-.45,0,1),14) for c in range(3)],-1);a=1-(1-a)*(1-np.clip(b*.55,0,1))  # bloom
    y=np.minimum(np.arange(h),np.arange(h)[::-1])[:,None]/26;x=np.minimum(np.arange(w),np.arange(w)[::-1])[None]/30
    e=np.clip(np.minimum(x,y),0,1);e=e*e*(3-2*e)
    if EDGE: # EDGE=left,right,bottom: smoke up to the edges goes thin that long before them
        s=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1));q=np.arange(w)[None];e=e*s(q/EDGE[0])*s(q[:,::-1]/EDGE[1])*s(np.arange(h)[::-1][:,None]/EDGE[2])
    return (np.clip(a*e[...,None],0,1)*255+.5).astype('u1')
def enc(p,codec,o,fr,fo={},rate=0):
    c=av.open(p,'w',options=fo);s=c.add_stream(codec,rate=FPS);s.width,s.height,s.pix_fmt=fr[0].shape[1],fr[0].shape[0],'yuv420p';s.options=o
    if rate:s.bit_rate=rate
    for f in fr:
        for q in s.encode(av.VideoFrame.from_ndarray(f,format='rgb24')):c.mux(q)
    for q in s.encode():c.mux(q)
    c.close();print(p,os.path.getsize(p)//1024,'KB')
if __name__=='__main__':
    L=sorted(glob.glob(D+'/s*.png'))
    with ProcessPoolExecutor(6) as e:fr=list(e.map(one,L,chunksize=8))
    Image.fromarray(fr[int(STILL*(len(fr)-1))]).save(B+'.webp',quality=86,method=6);print(len(fr),'frames',os.path.getsize(B+'.webp')//1024,'KB still')
    enc(B+'.mp4','libx264',{'crf':'29','preset':'slow'},fr,{'movflags':'faststart'})
    enc(B+'.webm','libvpx-vp9',{'row-mt':'1','cpu-used':'2','threads':'8','auto-alt-ref':'1','lag-in-frames':'25'},fr,rate=3200000)
    os.makedirs(D+'j',exist_ok=True)
    for i,f in enumerate(fr):Image.fromarray(f).save(f'{D}j/{i:04d}.jpg',quality=93)
