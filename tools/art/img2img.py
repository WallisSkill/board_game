"""img2img through ComfyUI: python img2img.py <in.png> <out.png> "<pos>" "<neg>" <seed> <denoise> [sdxl]  (Animagine settings, or SDXL base)"""
import json, sys, time, uuid, urllib.request, urllib.parse

HOST = 'http://127.0.0.1:8188'
src, out, pos, neg, seed, den = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), float(sys.argv[6])
sdxl = sys.argv[7:] == ['sdxl']

# Upload the source image (multipart by hand to stay dependency-free).
b = uuid.uuid4().hex
name = f'bg_src_{b[:8]}.png'
body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode() \
    + open(src, 'rb').read() + f'\r\n--{b}--\r\n'.encode()
up = json.load(urllib.request.urlopen(urllib.request.Request(HOST + '/upload/image', body, {'Content-Type': f'multipart/form-data; boundary={b}'})))

wf = {
    '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': 'sd_xl_base_1.0.safetensors' if sdxl else 'animagine-xl-4.0-opt.safetensors'}},
    '2': {'class_type': 'CLIPTextEncode', 'inputs': {'text': pos, 'clip': ['1', 1]}},
    '3': {'class_type': 'CLIPTextEncode', 'inputs': {'text': neg, 'clip': ['1', 1]}},
    '8': {'class_type': 'LoadImage', 'inputs': {'image': up['name']}},
    '4': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['8', 0], 'vae': ['1', 2]}},
    '5': {'class_type': 'KSampler', 'inputs': {'model': ['1', 0], 'positive': ['2', 0], 'negative': ['3', 0], 'latent_image': ['4', 0],
          'seed': seed, 'denoise': den, 'steps': 30 if sdxl else 28, 'cfg': 6.5 if sdxl else 5.0,
          'sampler_name': 'dpmpp_2m' if sdxl else 'euler_ancestral', 'scheduler': 'karras' if sdxl else 'normal'}},
    '6': {'class_type': 'VAEDecode', 'inputs': {'samples': ['5', 0], 'vae': ['1', 2]}},
    '7': {'class_type': 'SaveImage', 'inputs': {'images': ['6', 0], 'filename_prefix': 'bg_art'}},
}
pid = json.load(urllib.request.urlopen(urllib.request.Request(HOST + '/prompt', json.dumps({'prompt': wf, 'front': True}).encode(), {'Content-Type': 'application/json'})))['prompt_id']
while True:
    h = json.load(urllib.request.urlopen(f'{HOST}/history/{pid}'))
    if pid in h:
        img = h[pid]['outputs']['7']['images'][0]
        q = urllib.parse.urlencode({'filename': img['filename'], 'subfolder': img['subfolder'], 'type': img['type']})
        open(out, 'wb').write(urllib.request.urlopen(f'{HOST}/view?{q}').read())
        print('saved', out)
        break
    time.sleep(1)
