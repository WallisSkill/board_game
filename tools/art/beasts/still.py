# still.py <pose.png> <outdir> phuong|chutuoc W H seed denoise,... : paints a pose of the model over with SDXL, one picture for each denoise
import sys,os;from comfy import *
src,out,who,W,Hh,seed=*sys.argv[1:4],*map(int,sys.argv[4:7]);DN=[float(x) for x in sys.argv[7].split(',')];os.makedirs(out,exist_ok=True);tag=os.path.basename(src)[:-4]
P={'phuong':"majestic fire phoenix in flight, three-quarter view, both huge wings raised and fully spread, small elegant rounded head covered in smooth orange and crimson feathers, short small golden beak, bright noble eye, long crest of flame feathers swept back, full thick layered crimson and gold feathers on neck, chest and belly, living flames on the wings, wings deep red at the arm turning to orange and glowing golden flame at the long feather tips, two golden taloned feet, very long flowing tail of red plumes curling and dissolving into living fire, embers",
'chutuoc':"vermilion bird of the south, elegant chinese phoenix flying upwards, side view, two complete wings, graceful curved neck fully covered in soft feathers, small elegant rounded head like a golden pheasant, short tiny golden beak, delicate flowing crest, both wings raised high, scarlet and crimson plumage edged with gold, enormously long flowing tail of many swirling silk-like scarlet plumes with golden and dark jade peacock eyes, curling flames"}[who]
P+=", whole creature in frame, isolated on a pure black background, highly detailed digital fantasy painting, dramatic rim light, glowing, masterpiece, sharp focus"
N="circles pattern, bubbles, scales, vulture, condor, eagle, long beak, big hooked beak, bald head, bare neck, skinny neck, text, watermark, logo, signature, frame, border, scenery, sky, clouds, landscape, bright background, white background, extra heads, two heads, extra wings, four wings, extra legs, deformed, cropped, cut off, blurry, lowres, cartoon, flat, human, chicken, parrot"
w={'1':{'class_type':'CheckpointLoaderSimple','inputs':{'ckpt_name':'sd_xl_base_1.0.safetensors'}},'2':{'class_type':'CLIPTextEncode','inputs':{'text':P,'clip':['1',1]}},'3':{'class_type':'CLIPTextEncode','inputs':{'text':N,'clip':['1',1]}},
'8':{'class_type':'LoadImage','inputs':{'image':up(src)}},'9':{'class_type':'ImageScale','inputs':{'image':['8',0],'upscale_method':'lanczos','width':W,'height':Hh,'crop':'disabled'}},'4':{'class_type':'VAEEncode','inputs':{'pixels':['9',0],'vae':['1',2]}}}
ids=[]
for i,dn in enumerate(DN):
    q=dict(w);q['5']={'class_type':'KSampler','inputs':{'model':['1',0],'positive':['2',0],'negative':['3',0],'latent_image':['4',0],'seed':seed+i,'steps':34,'cfg':6.5,'sampler_name':'dpmpp_2m','scheduler':'karras','denoise':dn}}
    q['6']={'class_type':'VAEDecode','inputs':{'samples':['5',0],'vae':['1',2]}};q['7']={'class_type':'SaveImage','inputs':{'images':['6',0],'filename_prefix':'beaststill'}};ids.append(send(q,True))
for i,p in enumerate(ids):get(wait(p)[0],f'{out}/{who}-{tag}-{seed+i}.png')
print(len(ids))
