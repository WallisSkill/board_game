"""Writes PROMPTS.md listing each packed picture with its source seed and prompt."""
import json, os, re, glob, sys

HERE = os.path.dirname(os.path.abspath(__file__))
picks = json.load(open(f'{HERE}/picks.json', encoding='utf-8'))
jobs = {}
for f in sorted(glob.glob(f'{HERE}/jobs_*.json'), key=os.path.getmtime):
    for j in json.load(open(f, encoding='utf-8')):
        jobs[os.path.normpath(j['out'])] = j  # later files win (redos)
EXTRA = {'raw/a_dawn_w_2.png': {'seed': 2, 'pos': 'img2img from village_night (warm-tinted first), denoise 0.68: '
    'no humans, scenery, dawn, sunrise, early morning, pink and golden sky, warm sunlight, medieval village, thatched cottages, '
    'river, pine forest, morning mist, chimney smoke, storybook illustration, painterly, highly detailed, wide shot, '
    'masterpiece, high score, great score, absurdres'}}
lines = ['# Art prompts', '', 'All pictures were generated locally with ComfyUI (RTX 5070). Portraits: animagine-xl-4.0-opt, '
         '28 steps, CFG 5, euler_ancestral/normal, 896x1152. Scenes: sd_xl_base_1.0 (30 steps, CFG 6.5, dpmpp_2m/karras) or, '
         'for prompts in danbooru tags, animagine-xl-4.0-opt at 1344x768. Scripts: tools/art/.', '']
for kind in ('roles', 'scenes'):
    lines += [f'## {kind.title()}', '', '| File | Model | Seed | Prompt |', '|---|---|---|---|']
    for k, src in picks[kind].items():
        j = jobs.get(os.path.normpath(os.path.join(HERE, src))) or EXTRA[src]
        folder = 'roles' if kind == 'roles' else 'scenes'
        model = 'animagine' if 'absurdres' in j['pos'] else 'sdxl-base'
        lines.append(f'| `{folder}/{k}.webp` | {model} | {j["seed"]} | {j["pos"].replace("|", "/")} |')
    lines.append('')
neg = {j['neg'] for j in jobs.values() if any(os.path.normpath(os.path.join(HERE, v)) == os.path.normpath(j['out']) for d in ('roles', 'scenes') for v in picks[d].values())}
lines += ['## Negative prompts', ''] + [f'- {n}' for n in sorted(neg)]
out = sys.argv[1] if len(sys.argv) > 1 else f'{HERE}/PROMPTS.md'
open(out, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
print(out)
