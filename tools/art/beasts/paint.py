# Paints the pictures of the model over with Wan 2.2: paint.py <guide dir> <first.png> <last.png|-> <outdir> dragon|phoenix seed [startstep=12 steps=20 W=832 H=480 cfg=3.5]
import sys,glob,os,time,io; import av,numpy as np; from PIL import Image; from comfy import *
g,first,last,out,who,seed=sys.argv[1:7];o=dict(a.split('=') for a in sys.argv[7:]);ss,st,W,Hh,cfg=int(o.get('startstep',12)),int(o.get('steps',20)),int(o.get('W',832)),int(o.get('H',480)),float(o.get('cfg',3.5))
F=sorted(glob.glob(g+'/*.png'));n=len(F);os.makedirs(out,exist_ok=True)
c=av.open(out+'/guide.mp4','w');s=c.add_stream('libx264',16);s.width,s.height,s.pix_fmt=W,Hh,'yuv444p';s.options={'crf':'4'}
for f in F:
    for p in s.encode(av.VideoFrame.from_image(Image.open(f).convert('RGB').resize((W,Hh),Image.LANCZOS))):c.mux(p)
for p in s.encode():c.mux(p)
c.close()
def small(f,t):Image.open(f).convert('RGB').resize((W,Hh),Image.LANCZOS).save(t);return up(t)
POS={'dragon':"A ferocious ancient Chinese dragon coils through the air on a pure black background. Dark antique gold body, long and lean like a serpent, small keeled armored scales, broad ivory belly plates, sharp crimson-black spikes along the spine, long muscular clawed legs. It raises its menacing head in a three-quarter side view and roars with its jaws thrown wide open: a long lean tapered snout, angular bony armored face, heavy angled brow blades low over a narrow burning amber slit eye, snarling wrinkles across the nose, long curved fangs and rows of sharp ivory teeth, dark red mouth and tongue, bony spikes swept back from the cheeks and jaw, a flowing golden mane of sharp flame-like locks streaming backwards, dark antlers laid back, thin curling whiskers, fierce and majestic. Intimidating, powerful, epic. Chinese 3D animated film, donghua, high-end CGI, Unreal Engine 5 cinematic render, dramatic rim light, fluid motion, highly detailed.",
'phoenix':"A majestic Chinese fire phoenix glides on a pure black background, sweeping through a wide graceful banking turn with its huge crimson and gold wings spread, leaning into the curve, then rises toward the camera with slow powerful wing beats. Layered detailed feathers glow like embers at the tips, many separate long tail plumes in deep crimson and pale gold, each ending in a bright jade-green peacock eye, trail behind along its path like silk ribbons. Chinese 3D animated film, donghua, high-end CGI, Unreal Engine 5 cinematic render, warm rim light, fluid motion, highly detailed."}[who]
NEG="koi fish, carp, fish scales, cute, friendly, bright background, scenery, clouds, sky, text, watermark, logo, subtitles, flicker, static, blurry, low quality, jpeg artifacts, plastic toy, low poly, flat shading, deformed, extra heads, two heads, extra limbs, morphing, cut, scene change"+(', fur, furry tail, fox tail' if who=='phoenix' else ', rat, mouse, rodent, buck teeth, two big front teeth, cat face, flat face, round eyes, goofy, beard of an old man')
w={'2':{'class_type':'UNETLoader','inputs':{'unet_name':'wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors','weight_dtype':'default'}},'4':{'class_type':'ModelSamplingSD3','inputs':{'model':['2',0],'shift':8.0}},
'5':{'class_type':'CLIPLoader','inputs':{'clip_name':'umt5_xxl_fp8_e4m3fn_scaled.safetensors','type':'wan','device':'default'}},'6':{'class_type':'VAELoader','inputs':{'vae_name':'wan_2.1_vae.safetensors'}},
'7':{'class_type':'CLIPTextEncode','inputs':{'text':POS,'clip':['5',0]}},'8':{'class_type':'CLIPTextEncode','inputs':{'text':NEG,'clip':['5',0]}},
'20':{'class_type':'LoadVideo','inputs':{'file':up(out+'/guide.mp4')}},'21':{'class_type':'GetVideoComponents','inputs':{'video':['20',0]}},'22':{'class_type':'VAEEncode','inputs':{'pixels':['21',0],'vae':['6',0]}},
'10':{'class_type':'WanFirstLastFrameToVideo','inputs':{'positive':['7',0],'negative':['8',0],'vae':['6',0],'width':W,'height':Hh,'length':n,'batch_size':1}},
'12':{'class_type':'KSamplerAdvanced','inputs':{'model':['4',0],'add_noise':'enable','noise_seed':int(seed),'steps':st,'cfg':cfg,'sampler_name':'euler','scheduler':'simple','positive':['10',0],'negative':['10',1],'latent_image':['22',0],'start_at_step':ss,'end_at_step':10000,'return_with_leftover_noise':'disable'}},
'13':{'class_type':'VAEDecode','inputs':{'samples':['12',0],'vae':['6',0]}},'14':{'class_type':'SaveImage','inputs':{'images':['13',0],'filename_prefix':'beastfilm'}}}
if first!='-': w['9']={'class_type':'LoadImage','inputs':{'image':small(first,out+'/first.png')}};w['10']['inputs']['start_image']=['9',0]
if last!='-': w['19']={'class_type':'LoadImage','inputs':{'image':small(last,out+'/last.png')}};w['10']['inputs']['end_image']=['19',0]
t=time.time();im=wait(send(w))
for i,m in enumerate(im):get(m,f'{out}/f{i:03d}.png')
print(len(im),'frames',round(time.time()-t),'s')
