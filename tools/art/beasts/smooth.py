# smooth.py <frames dir f*.png> <flow dir> <out dir> <n> <N> : the n painted pictures become N, by the true motion of the 3D model
import sys,glob,os,numpy as np;from PIL import Image;from scipy.ndimage import map_coordinates,distance_transform_edt,gaussian_filter;from concurrent.futures import ProcessPoolExecutor
F,D,O,n,N=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
fs=sorted(glob.glob(F+'/f*.png'))[-n:]
def fl(p,W,H):
    a=np.fromfile(p,'<i2').reshape(H,W,2);no=a[...,0]==32767;f=a.astype('f4')/32
    d,(iy,ix)=distance_transform_edt(no,return_indices=True);f=f[iy,ix]*np.clip(1-(d-30)/40,0,1)[...,None]
    return f
def one(j):
    at=j*(n-1)/(N-1);i=min(n-2,int(at+1e-6));k=at-i;out=f'{O}/s{j:04d}.png'
    if k<=.01 or k>=.99:return Image.open(fs[i+(k>.5)]).convert('RGB').save(out)
    A,B=(np.asarray(Image.open(f).convert('RGB'),'f4') for f in fs[i:i+2]);H,W=A.shape[:2];y,x=np.mgrid[0:H,0:W].astype('f4')
    a,b=fl(f'{D}/{j:04d}a.bin',W,H),fl(f'{D}/{j:04d}b.bin',W,H)
    w=lambda M,f:np.stack([map_coordinates(M[...,c],[y+f[...,1],x+f[...,0]],order=1,mode='nearest') for c in range(3)],-1)
    P,Q=w(A,a),w(B,b)
    # where they disagree (one of them was covered), the nearer in time counts more
    e=gaussian_filter(np.abs(P-Q).mean(-1),2)[...,None];s=np.clip((e-14)/30,0,1);kk=k*(1-s)+(k>.5)*s
    Image.fromarray(np.clip(P*(1-kk)+Q*kk,0,255).astype('u1')).save(out)
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    with ProcessPoolExecutor(8) as e:list(e.map(one,range(N)))
    print(len(glob.glob(O+'/*.png')))
