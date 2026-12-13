"""Writes a Markdown list of each packed picture with its model, seed and prompt. Usage: python report.py out.md"""
import json, os, glob, sys

HERE = os.path.dirname(os.path.abspath(__file__))
picks = json.load(open(f'{HERE}/picks.json', encoding='utf-8'))
picks2 = json.load(open(f'{HERE}/picks2.json', encoding='utf-8')) if os.path.exists(f'{HERE}/picks2.json') else {}
jobs = {}
for f in sorted(glob.glob(f'{HERE}/jobs*.json'), key=os.path.getmtime):
    for j in json.load(open(f, encoding='utf-8')):
        jobs['raw/' + j['out'].replace('\\', '/').split('/raw/')[1]] = j  # later files win (redos)
EXTRA = {
    'raw/a_dawn_w_2.png': {'seed': 2, 'ckpt': 'animagine', 'pos': 'img2img from village_night (warm-tinted first), denoise 0.68: '
        'no humans, scenery, dawn, sunrise, early morning, pink and golden sky, warm sunlight, medieval village, thatched cottages, '
        'river, pine forest, morning mist, chimney smoke, storybook illustration, painterly, highly detailed, wide shot, '
        'masterpiece, high score, great score, absurdres'},
    'raw/xmscene/table_night_tint.png': {'seed': 3, 'ckpt': 'sd_xl_base', 'pos': 'recoloured from scenes/table (cloth to violet, '
        'wood and gold cooled to moonlight) with Pillow; no new generation'},
}
# touched up by post.py: report the prompt of the picture it started from
EXTRA.update({
    'raw/wfx3/trap_i_4_0.74.png': {'seed': 4, 'ckpt': 'animagine', 'pos': 'img2img over a drawn shape (guide.py), denoise 0.74: metal hunting trap, steel jaws '
        'with sharp triangular teeth, worn scratched steel, rust stains, warm orange rim light, black background, dark fantasy, painterly'},
    'raw/wfx3/infect_i_1_0.6.png': {'seed': 1, 'ckpt': 'animagine', 'pos': 'img2img over a drawn shape (guide.py), denoise 0.6: glowing red bite mark, puncture '
        'wounds, red glowing cracks, magic curse mark, embers, black background, dark fantasy, painterly'},
    'raw/wfx3/jail_i_2_0.72.png': {'seed': 2, 'ckpt': 'animagine', 'pos': 'img2img over a drawn shape (guide.py), denoise 0.72: iron prison bars, thick vertical '
        'steel bars, big golden padlock in the middle, rusty scratched metal, black background, dark fantasy, painterly'},
})
BASE = {'raw/wfx3/stab_cut.png': ('raw/wfx3/stab_2.png', 'cut out'),
        'raw/wfx3/tiger_cut.png': ('raw/wfxa/claw_22.png', 'mirrored and turned orange'),
        'raw/wfx3/gorge_cut.png': ('raw/wfx3/gorge_2.png', 'dark fur lifted'),
        'raw/wfx3/ghoul_cut.png': ('raw/wfx3/ghoul_2.png', 'brightened'),
        'raw/wfx/night_nomoon.png': ('raw/a_village_night_2.png', 'moon painted out'),
        'raw/wfxb/moon_cut.png': ('raw/wfx/moon_21.png', 'disc cut out, dark areas lifted, halo added'),
        'raw/wfxb/sun_cut.png': ('raw/wfxb/sun_34.png', 'core cut out and faded'),
        'raw/wfxc/shield_cut.png': ('raw/wfxc/shield_42.png', 'luminous inner shield cut out, glow added'),
        'raw/wsfx/bear-growl_1_lift.png': ('raw/wsfx/bear-growl_1.png', 'dark fur lifted'),
        'raw/wsfx/white-wolf_2_lift.png': ('raw/wsfx/white-wolf_2.png', 'dark fur lifted'),
        'raw/wsfx/lovers_1_lift.png': ('raw/wsfx/lovers_1.png', 'brightened'),
        'raw/wsfx/cult_2_lift.png': ('raw/wsfx/cult_2.png', 'brightened'),
        'raw/wfx2/medicine_cut.png': ('raw/wfx2/medicine_54.png', 'cut out'),
        'raw/wfx2/lens_cut.png': ('raw/wfx2a/lens_53.png', 'violet ring only'),
        'raw/wfx2/crown_cut.png': ('raw/wfx2/crown_53.png', 'cut out'),
        'raw/wfx2/jester_cut.png': ('raw/wfx2/jester_54.png', 'cut out'),
        'raw/wfx2/medal_cut.png': ('raw/wfx2/medal_53.png', 'cut out'),
        'raw/wfx2/fang_cut.png': ('raw/wfx2c/fang_71.png', 'cut out, doubled and snapped'),
        'raw/wfx2/orb_cut.png': ('raw/wfx2b/orb_63.png', 'cut out'),
        'raw/wfx2/ballot_cut.png': ('raw/wfx2b/ballot_62.png', 'paper slip painted out, cut out'),
        'raw/wfx2/gun_cut.png': ('raw/wfx2/gun_54.png', 'lower pistol cut out and mirrored'),
        'raw/wfx2/bear_sleep_cut.png': ('raw/wfx2a/bear_sleep_52.png', 'dark fur lifted'),
        'raw/wfx/smoke_poison_lift.png': ('raw/wfx/smoke_poison_21.png', 'brightened'),
        'raw/mtcard4/bible_1b.png': ('raw/mtcard4/bible_1.png', 'bullet hole added'),
        'raw/mtcard4/plate_4b.png': ('raw/mtcard4/plate_4.png', 'bullet holes added'),
        'raw/mtn3/snake_4b.png': ('raw/mtn3/snake_4.png', 'garbled corner mark replaced by a small spade'),
        'raw/coone/back_2m.png': ('raw/coone/back_2.png', 'drawn with 34 steps, CFG 6; border cut off and one quarter mirrored by coguide.py back'),
        'raw/mmo/back_made.png': ('raw/mmo/back2_1.png', 'set on a teal card with paw prints by mmguide.py cardback')}
DEST = {'wfx': 'img/fx/{}.webp', 'xmfx': 'img/fx/{}.webp', 'xmcard': 'img/cards/{}.webp', 'xmscene': 'img/scenes/{}.webp',
        'mtchar': 'art/mien-tay/char/{}.webp', 'mtrole': 'art/mien-tay/role/{}.webp', 'mtcard': 'art/mien-tay/card/{}.webp',
        'mtevent': 'art/mien-tay/event/{}.webp', 'mtitem': 'art/mien-tay/item/{}.webp', 'mthome': 'art/mien-tay/{}.webp',
        'mtfx': 'art/mien-tay/fx/{}.webp', 'mmcard': 'art/meo-min/card/{}.webp', 'mmghost': 'art/meo-min/ghost/{}.webp',
        'mmone': 'art/meo-min/{}.webp', 'mmcat': 'art/meo-min/cat/{}.webp', 'mmmove': 'art/meo-min/move/{}.webp', 'cocard': 'art/coup/card/{}.webp', 'coone': 'art/coup/{}.webp'}
TITLE = {'roles': 'Ma Sói portraits', 'scenes': 'Scenes', 'wfx': 'Ma Sói effects', 'xmfx': 'UNO effects',
         'xmcard': 'UNO card emblems', 'xmscene': 'UNO night side', 'mtchar': 'BANG! characters', 'mtrole': 'BANG! roles',
         'mtcard': 'BANG! cards', 'mtevent': 'BANG! events', 'mtitem': 'BANG! shop items', 'mthome': 'BANG! home picture',
         'mtfx': 'BANG! effects', 'mmcard': 'Mèo Nổ cards', 'mmghost': 'Mèo Nổ ghost cards', 'mmone': 'Mèo Nổ card back and home picture',
         'mmcat': 'Mèo Nổ faces at the table', 'mmmove': 'Mèo Nổ duel moves',
         'cocard': 'Coup cards', 'coone': 'Coup card back and home picture'}

for _k in ('beads_4', 'lantern_3', 'basket_3', 'cup_1', 'plate_2', 'compass_2', 'cloud_1'):
    _n = _k.split('_')[0]
    BASE[f'raw/vfx/{_n}_cut.png'] = (f'raw/vfx/{_k}.png', 'cut out' + (', middle cleared' if _n == 'compass' else ''))


def guided(src):  # raw/vg/out_<id>_<seed>_<denoise>.png, painted by paint.py over the game's own SVG drawing
    from paint import P, TAIL
    k, seed, d = os.path.basename(src)[4:-4].rsplit('_', 2)
    return {'seed': int(seed), 'ckpt': 'animagine', 'pos': f'img2img over the game\'s SVG drawing (svgguide.mjs, paint.py), denoise {d}: {P[k][0]}{TAIL}'}


def sketched(src):  # raw/mmg2/<key>_<seed>_<denoise>.png, painted over a sketch drawn by mmguide.py
    from mmguide import P, TAIL
    k, seed, d = os.path.basename(src)[:-4].rsplit('_', 2)
    return {'seed': int(seed), 'ckpt': 'animagine', 'pos': f'img2img over a drawn sketch (mmguide.py), denoise {d}: {P[k][1]}, {TAIL}'}


def sketched_cat(src):  # raw/mmk/<key>_<seed>_<denoise>.png, painted over a sketch drawn by mmcats.py
    from mmcats import words
    k, seed, d = os.path.basename(src)[:-4].rsplit('_', 2)
    return {'seed': int(seed), 'ckpt': 'animagine', 'pos': f'img2img over a drawn sketch (mmcats.py), denoise {d}: {words(k)}'}


def sketched_ww(src):  # raw/wwg/<key>_<seed>_<denoise>.png, painted over a sketch drawn by wwguide.py
    from wwguide import P, TAIL
    k, seed, d = os.path.basename(src)[:-4].rsplit('_', 2)
    return {'seed': int(seed), 'ckpt': 'sdxl', 'pos': f'img2img over a drawn sketch (wwguide.py), denoise {d}: {P[k][1]}, {TAIL}'}


def finished(src):  # raw/cofin/<key>_<seed>_<denoise>.png, the light pass of cofinish.py over a touched-up picture
    from cofinish import START, THRONE, prompt
    k, seed, d = os.path.basename(src)[:-4].rsplit('_', 2)
    if k == 'home_throne':
        return {'seed': int(seed), 'ckpt': 'sdxl', 'pos': 'in four steps. 1: img2img over a drawn sketch (coguide.py sketch), seed 1, denoise 0.8: digital oil painting, visible thick brush '
                'strokes, cinematic volumetric light, dark science fiction, throne room of a decadent far future palace at dusk, dark robed courtiers standing on both sides of a long table '
                'heaped with gold coins, tall empty ornate throne in the centre, huge round window with violet and orange sunset and futuristic towers, polished floor reflections, carved '
                f'golden columns, deep purple and gold colours, highly detailed. 2: table, coins, cards and throne drawn in (coguide.py table). 3: cofinish.py, seed 3, denoise 0.4: {prompt("home")}. '
                f'4: the throne alone, enlarged (cofinish.py throne), seed {seed}, denoise {d}: {THRONE}'}
    first = {'captain': 'raw/cocard/captain_15.png', 'contessa': 'raw/cocard2/contessa_23.png', 'ambassador': 'raw/cocard2/ambassador_25.png'}.get(k, START[k])
    fix = {'captain': ', star map drawn in', 'contessa': ', black sleeves turned red and a stray earring removed', 'ambassador': ', a scribble in the corner removed'}.get(k, '')
    used_neg.add(jobs[first]['neg'])
    return {'seed': jobs[first]['seed'], 'ckpt': 'sdxl', 'pos': f'{jobs[first]["pos"]} (then{fix + " by coguide.py," if fix else ""} a light img2img pass by cofinish.py, seed {seed}, denoise {d})'}


def row(dest, src):
    src, note = BASE.get(src, (src, ''))
    j = jobs.get(src) or EXTRA.get(src) or (finished if '/cofin/' in src else sketched if '/mmg2/' in src else sketched_cat if '/mmk/' in src else sketched_ww if '/wwg/' in src else guided)(src)
    model = 'animagine' if 'anim' in j.get('ckpt', '') else 'sdxl-base'
    return f'| `{dest}` | {model} | {j["seed"]} | {j["pos"].replace("|", "/")}{f" (then{'' if 'guide.py' in note else ' in post.py'}: {note})" if note else ""} |'


lines = ['# Art prompts', '', 'All pictures were generated locally with ComfyUI (RTX 5070) by the scripts in tools/art/. '
         'Animagine XL 4.0: 28 steps, CFG 5, euler_ancestral/normal. SDXL base 1.0: 30 steps, CFG 6.5, dpmpp_2m/karras. '
         'Effects were drawn glowing on black; pack.py turns brightness into alpha, except for the Ma Sói sprites, which stay on black.', '']
used_neg = set()
sections = [('roles', 'img/roles/{}.webp', picks.get('roles', {})), ('scenes', 'img/scenes/{}.webp', picks.get('scenes', {}))]
sections += [(g, DEST[g], picks2[g]) for g in DEST if g in picks2]
for name, dest, items in sections:
    lines += [f'## {TITLE[name]}', '', '| File | Model | Seed | Prompt |', '|---|---|---|---|']
    for k, src in items.items():
        lines.append(row(dest.format(k), src))
        j = jobs.get(src)
        if j:
            used_neg.add(j['neg'])
    lines.append('')
lines += ['## Negative prompts used', ''] + [f'- {n}' for n in sorted(used_neg)]
out = sys.argv[1] if len(sys.argv) > 1 else f'{HERE}/PROMPTS.md'
open(out, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
print(out, len(lines))
