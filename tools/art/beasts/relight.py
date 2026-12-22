# relight.py <frames dir f*.png> <out dir> [gain=1] : Wan lets a film grow dark; every picture gets the light and colour of the first again
import sys,glob,os,numpy as np;from PIL import Image;from scipy.ndimage import gaussian_filter1d
D,O=sys.argv[1:3];G=float(sys.argv[3]) if len(sys.argv)>3 else 1.;os.makedirs(O,exist_ok=True)
F=[np.asarray(Image.open(f).convert('RGB'),'f4')/255 for f in sorted(glob.glob(D+'/f*.png'))]
def lev(a):
    m=a.max(2);v=a[m>.06];return np.array([v.mean(),np.percentile(v.max(1),95)])
L=np.array([lev(a) for a in F]);k=(L[0]/L).mean(1);k=gaussian_filter1d(k,1.5,mode='nearest');print('gain',k[::10].round(2))
for i,a in enumerate(F):
    b=np.clip(a-.012,0,1)*k[i]*G;b=np.where(b>.75,.75+.25*np.tanh((b-.75)/.25),b) # soft at the top
    Image.fromarray((np.clip(b,0,1)*255+.5).astype('u1')).save(f'{O}/f{i:03d}.png')
