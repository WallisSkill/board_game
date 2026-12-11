"""Batch SDXL txt2img through the local ComfyUI API.

Usage: python gen.py jobs.json
jobs.json: [{"out": "path.png", "pos": "...", "neg": "...", "seed": 1, "w": 896, "h": 1152,
             "ckpt": "...", "steps": 28, "cfg": 5, "sampler": "euler_ancestral", "sched": "normal"}, ...]
Skips jobs whose output already exists. Queues everything, then collects results.
"""
import json, os, sys, time, urllib.request, urllib.parse

HOST = 'http://127.0.0.1:8188'


def wf(j):
    return {
        '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': j.get('ckpt', 'animagine-xl-4.0-opt.safetensors')}},
        '2': {'class_type': 'CLIPTextEncode', 'inputs': {'text': j['pos'], 'clip': ['1', 1]}},
        '3': {'class_type': 'CLIPTextEncode', 'inputs': {'text': j.get('neg', ''), 'clip': ['1', 1]}},
        '4': {'class_type': 'EmptyLatentImage', 'inputs': {'width': j.get('w', 896), 'height': j.get('h', 1152), 'batch_size': 1}},
        '5': {'class_type': 'KSampler', 'inputs': {'model': ['1', 0], 'positive': ['2', 0], 'negative': ['3', 0],
              'latent_image': ['4', 0], 'seed': j.get('seed', 1), 'steps': j.get('steps', 28), 'cfg': j.get('cfg', 5.0),
              'sampler_name': j.get('sampler', 'euler_ancestral'), 'scheduler': j.get('sched', 'normal'), 'denoise': 1.0}},
        '6': {'class_type': 'VAEDecode', 'inputs': {'samples': ['5', 0], 'vae': ['1', 2]}},
        '7': {'class_type': 'SaveImage', 'inputs': {'images': ['6', 0], 'filename_prefix': 'bg_art'}},
    }


def main():
    jobs = [j for j in json.load(open(sys.argv[1], encoding='utf-8')) if not os.path.exists(j['out'])]
    pend = {}
    for j in jobs:
        os.makedirs(os.path.dirname(j['out']), exist_ok=True)
        req = urllib.request.Request(HOST + '/prompt', json.dumps({'prompt': wf(j)}).encode(), {'Content-Type': 'application/json'})
        pend[json.load(urllib.request.urlopen(req))['prompt_id']] = j
    print(f'queued {len(pend)}', flush=True)
    t0 = time.time()
    while pend:
        time.sleep(2)
        for pid in list(pend):
            h = json.load(urllib.request.urlopen(f'{HOST}/history/{pid}'))
            if pid not in h:
                continue
            j = pend.pop(pid)
            try:
                img = h[pid]['outputs']['7']['images'][0]
            except (KeyError, IndexError):
                print('FAILED', j['out'], h[pid].get('status'), flush=True)
                continue
            q = urllib.parse.urlencode({'filename': img['filename'], 'subfolder': img['subfolder'], 'type': img['type']})
            open(j['out'], 'wb').write(urllib.request.urlopen(f'{HOST}/view?{q}').read())
            print(f'{time.time() - t0:6.0f}s saved {j["out"]} ({len(pend)} left)', flush=True)
        if time.time() - t0 > 7200:
            sys.exit('timeout')


main()
