"""Batch SDXL txt2img through the local ComfyUI API.

Usage: python gen.py jobs.json [--front]     (--front puts redos ahead of what is already queued)
jobs.json: [{"out": "path.png", "pos": "...", "neg": "...", "seed": 1, "w": 896, "h": 1152,
             "ckpt": "...", "steps": 28, "cfg": 5, "sampler": "euler_ancestral", "sched": "normal"}, ...]
Skips jobs whose output exists, and does not re-queue a job that is already queued or finished in ComfyUI's history.
Results are matched to jobs by their prompt content, so a restarted run picks up work queued by an earlier one.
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


def key(g):
    """Identity of a workflow: prompt texts, seed, size, checkpoint."""
    try:
        return (g['2']['inputs']['text'], g['3']['inputs']['text'], g['5']['inputs']['seed'],
                g['4']['inputs']['width'], g['4']['inputs']['height'], g['1']['inputs']['ckpt_name'])
    except (KeyError, TypeError):
        return None


def get(path):
    with urllib.request.urlopen(HOST + path) as r:
        return r.read()


def main():
    jobs = {key(wf(j)): j for j in json.load(open(sys.argv[1], encoding='utf-8')) if not os.path.exists(j['out'])}
    hist = json.loads(get('/history?max_items=3000'))
    q = json.loads(get('/queue'))
    known = {key(e['prompt'][2]) for e in hist.values()} | {key(p[2]) for p in q['queue_running'] + q['queue_pending']}
    n = 0
    for k, j in jobs.items():
        os.makedirs(os.path.dirname(j['out']), exist_ok=True)
        if k in known:
            continue
        req = urllib.request.Request(HOST + '/prompt', json.dumps({'prompt': wf(j), 'front': '--front' in sys.argv}).encode(), {'Content-Type': 'application/json'})
        with urllib.request.urlopen(req) as r:
            r.read()
        n += 1
    print(f'queued {n}, waiting for {len(jobs)}', flush=True)
    t0 = time.time()
    while jobs:
        time.sleep(3)
        try:
            hist = json.loads(get('/history?max_items=3000'))
        except OSError as e:
            print('retry:', e, flush=True)
            continue
        for e in hist.values():
            k = key(e['prompt'][2])
            j = jobs.get(k)
            if not j:
                continue
            try:
                img = e['outputs']['7']['images'][0]
            except (KeyError, IndexError):
                if e.get('status', {}).get('completed') is False:
                    print('FAILED', j['out'], flush=True)
                    jobs.pop(k)
                continue
            qs = urllib.parse.urlencode({'filename': img['filename'], 'subfolder': img['subfolder'], 'type': img['type']})
            open(j['out'], 'wb').write(get(f'/view?{qs}'))
            jobs.pop(k)
            print(f'{time.time() - t0:6.0f}s saved {j["out"]} ({len(jobs)} left)', flush=True)
        if time.time() - t0 > 4 * 3600:
            sys.exit('timeout')
    print('done', flush=True)


main()
