# smooth.py <frames dir f*.png> <flow dir> <out dir> <n> <N> [only these] : the n painted pictures become N, by the true motion of the 3D model
import sys,glob,os,numpy as np;from PIL import Image;from scipy.ndimage import map_coordinates,distance_transform_edt,gaussian_filter;from concurrent.futures import ProcessPoolExecutor
F,D,O,n,N=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
BLUR=float(os.environ.get('BLUR',0)) # 1 for the phoenix, whose wings turn over fast
fs=sorted(glob.glob(F+'/f*.png'))[-n:]
def fl(p,W,H):
    a=np.fromfile(p,'<i2').reshape(H,W,2);no=a[...,0]==32767;f=a.astype('f4')/32
    d,(iy,ix)=distance_transform_edt(no,return_indices=True);f=f[iy,ix]*np.clip(1-(d-30)/40,0,1)[...,None]
    return f
# along its way, a third of it
def blur(M,f):
    H,W=M.shape[:2];y,x=np.mgrid[0:H,0:W].astype('f4');f=np.stack([gaussian_filter(f[...,c],5) for c in(0,1)],-1)
    return sum(np.stack([map_coordinates(M[...,c],[y+f[...,1]*t,x+f[...,0]*t],order=1,mode='nearest') for c in range(3)],-1) for t in np.linspace(-.17,.17,9))/9
def one(j):
    at=j*(n-1)/(N-1);i=min(n-2,int(at+1e-6));k=at-i;out=f'{O}/s{j:04d}.png'
    if k<=.01 or k>=.99:return Image.open(fs[i+(k>.5)]).convert('RGB').save(out)
    A,B=(np.asarray(Image.open(f).convert('RGB'),'f4') for f in fs[i:i+2]);H,W=A.shape[:2];y,x=np.mgrid[0:H,0:W].astype('f4')
    a,b=fl(f'{D}/{j:04d}a.bin',W,H),fl(f'{D}/{j:04d}b.bin',W,H)
    w=lambda M,f:np.stack([map_coordinates(M[...,c],[y+f[...,1],x+f[...,0]],order=1,mode='nearest') for c in range(3)],-1)
    P,Q=w(A,a),w(B,b)
    # where they disagree (one of them was covered), the nearer in time counts more
    e=gaussian_filter(np.abs(P-Q).mean(-1),2)[...,None];s=np.clip((e-14)/30,0,1);u=np.clip((k-.15)/.7,0,1);u=u*u*(3-2*u)
    # what sweeps far between the two (a wing as it turns over) has no true picture in either: it goes over softly, as a blur
    far=np.clip((gaussian_filter(np.hypot(*(a-b).transpose(2,0,1)),6)[...,None]-26)/14,0,1)*np.clip(gaussian_filter(s[...,0],6)[...,None]*3,0,1)*4*k*(1-k)*BLUR;P=P*(1-far)+blur(P,a-b)*far;Q=Q*(1-far)+blur(Q,a-b)*far
    kk=k*(1-s)+((k>.5)*(1-far)+u*far)*s
    Image.fromarray(np.clip(P*(1-kk)+Q*kk,0,255).astype('u1')).save(out)
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    with ProcessPoolExecutor(8) as e:list(e.map(one,[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else range(N)))
    print(len(glob.glob(O+'/*.png')))
