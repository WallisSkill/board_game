"""Builds job lists for gen.py. Usage: python jobs.py <set> <seeds...>  -> writes jobs_<set>.json"""
import json, sys, os

OUT = os.path.dirname(os.path.abspath(__file__))
Q = 'masterpiece, high score, great score, absurdres'
STYLE = ('modest clothing, upper body, portrait, looking at viewer, night, full moon, moonlight, medieval village background, '
         'dark fantasy, storybook illustration, painterly, soft rim light, deep blue shadows, warm lantern glow')
NEG = ('lowres, bad anatomy, bad hands, extra fingers, missing fingers, fewer digits, extra arms, deformed, '
       'text, watermark, signature, logo, username, letters, jpeg artifacts, cropped head, worst quality, low quality, '
       'cleavage, large breasts, revealing clothes, low score, bad score, average score, blurry, multiple views, comic, speech bubble, frame, border, nsfw, '
       'modern clothes, sci-fi')

ROLES = {
    'wolf': 'no humans, wolf, huge black wolf, glowing yellow eyes, snarling, bared fangs, raised hackles, misty forest edge',
    'seer': '1girl, solo, young woman, hooded violet robe, silver hair, holding crystal ball, glowing crystal ball, mystic violet light on face, star embroidery',
    'guard': '1boy, solo, young man, town guard, steel breastplate, blue tabard, holding round shield, spear, stern expression, short brown hair',
    'witch': '1girl, solo, witch, wide brim witch hat, dark purple dress, holding potion bottle, glowing green potion, red hair, sly smile',
    'hunter': '1boy, solo, hunter, rugged man, stubble, fur-lined leather coat, crossbow on shoulder, feathered hat, scar on cheek',
    'villager': '1boy, solo, peasant, young farmer, linen shirt, straw hat, holding lantern, kind face, freckles',
    'matchmaker': '1girl, solo, young woman, matchmaker, rose in hair, red string of fate wrapped around fingers, pink shawl, gentle smile',
    'fool': '1boy, solo, male focus, adult man, court jester, harlequin costume, two-pointed jester hat with bells, wide mischievous grin, diamond pattern, empty hands, no book',
    'lycan': '1boy, solo, young man, wolf ears, torn shirt, scratches on arms, worried expression, yellow eyes, messy black hair',
    'minion': '1boy, solo, hooded cultist, dark grey hood, shadowed face, sly grin, holding small lantern, wolf tooth necklace',
    'cursed': '1girl, solo, young woman, pale skin, glowing red cursed mark on cheek, black veins on neck, faint wolf silhouette in the shadow behind her, frightened, one red eye, long black hair, white nightgown',
    'prince': '1boy, solo, young prince, golden circlet, royal blue cape with fur trim, blond hair, confident smile, embroidered doublet',
    'mayor': '1boy, solo, old man, mayor, grey mustache, gold chain of office, burgundy coat, top hat, holding scroll',
    'girl': '1girl, solo, child, little girl, peeking through fingers, nightgown, nightcap, brown braids, curious, holding candle',
    'elder': '1boy, solo, old man, village elder, very long white beard, wooden walking staff, wise eyes, grey wool cloak',
    'bear': '1boy, solo, male focus, human, burly bearded man, bear tamer, wearing a brown bear pelt as a hooded cloak, bear head hood, bear claw necklace, holding an iron chain, kind but tough face, thick brown beard',
    'cub': 'no humans, wolf pup, small grey wolf cub, big glowing amber eyes, fluffy fur, sitting, cute but eerie',
    'whitewolf': 'no humans, wolf, white wolf, silver fur glowing in moonlight, glowing red eyes, snarling, snowy rocks',
    'wolfseer': 'no humans, wolf, grey wolf, glowing violet third eye on its forehead, mystical glowing runes floating, misty forest, eerie',
    'idiot': '1boy, solo, male focus, cheerful naive young farmhand, fair skin, rosy cheeks, freckles, big innocent open-mouth smile, messy blond hair, straw hat pushed back, holding a white hen in his arms, patched clothes, warm lantern light on face',
    'doctor': '1boy, solo, male focus, middle-aged village herbalist, round spectacles, green apron, holding a stone mortar and pestle, bundles of dried herbs hanging, kind face',
    'drunk': '1boy, solo, male focus, tipsy middle-aged tavern patron, blush, flushed pink cheeks, half-closed sleepy eyes, happy grin, raising a wooden tankard, beer foam, unbuttoned vest, messy brown hair, tavern window behind',
    'silencer': '1boy, solo, male focus, talisman maker, dark blue robe, holding up a yellow paper talisman with red ink brush strokes, ink brush in other hand, sharp narrow eyes, long black hair tied back',
    'twins': '2girls, twins, identical twins, holding hands, matching blue dresses, blonde bob hair, looking at viewer, side by side',
    'thief': '1boy, solo, thief, dark hood, cloth mask over mouth, holding dagger, coin pouch, sharp green eyes, leather armor',
    'fox': '1girl, solo, fox ears, fox tail, orange hair, sly smile, half-closed eyes, autumn cloak, kitsune',
    'apprentice': "1boy, solo, male focus, teenage boy, seer's apprentice, holding an old open spellbook, small eye-shaped charm amulet on a cord, violet scarf, curious wide eyes, messy brown hair",
    'reckless': '1boy, solo, male focus, hot-headed young man, holding handgun, flintlock pistol raised next to his face, gun, smoke from the muzzle, messy red hair, headband, fierce grin, worn leather coat',
    'insomniac': '1girl, solo, tired young woman, dark circles under eyes, sleepless, messy hair, wrapped in a wool blanket, holding a candle, staring out of a window at the moon, nightgown',
    'priest': '1boy, solo, male focus, middle-aged village monk, plain brown monk robe, wooden prayer beads, holding a glass flask of glowing holy water, calm stern face, shaved head',
    'cult': '1boy, solo, hooded cult leader, crimson hooded robe, face hidden in shadow, glowing eyes, holding a black candle, glowing purple sigil circle floating behind him, sinister',
    'cupid': '1boy, solo, male focus, old man, kindly grandfather deity, long white beard tied with red ribbon, red silk robe, holding a spool of glowing red thread, red string of fate, gentle smile, sitting under the moon',
    'tanner': '1boy, solo, male focus, gloomy thin man, gaunt face, dark circles, sad tired expression, dull eyes, shabby grey coat, slumped shoulders, rain, wet hair, leaning on a tavern wall',
}

ROLE_NEG = {
    'reckless': 'book, open book, ',
    'tanner': 'rope, noose, blood, ',
    'priest': 'cross, crucifix, ',
    'idiot': 'shadowed face, blue skin, mask, monster, horror, creepy, ',
    'drunk': 'clown, clown nose, red ball nose, face paint, ',
    'fool': 'book, holding book, female, ',
    'bear': 'anthro, furry, bear head on human body, ',
}
SCENE_NEG = ('text, watermark, signature, logo, letters, people, person, character, blurry, lowres, jpeg artifacts, '
             'photo, modern, cars, power lines, frame, border, ugly')
SCENES = {
    'village_night': ('storybook illustration of a small medieval village in a forest valley at night, huge full moon, '
                      'thatched cottages with warm glowing windows, cobblestone square with a well, mist, pine trees, '
                      'deep blue and teal palette, dark fantasy, painterly, highly detailed, wide angle', 1344, 768),
    'village_dawn': ('storybook illustration of a small medieval village in a forest valley at dawn, sunrise, pink and '
                     'golden sky, thatched cottages, cobblestone square with a well, morning mist, pine trees, smoke from '
                     'chimneys, soft warm light, painterly, highly detailed, wide angle', 1344, 768),
    'table': ('top-down view of an old dark wooden tavern table covered with deep burgundy velvet cloth, gold embroidered '
              'edge, candles at the corners, warm candlelight, empty center, rich texture, painterly, dark moody', 1344, 768),
    'home_masoi': ('dark fantasy storybook illustration, silhouette of a huge wolf howling on a hill above a sleeping medieval '
                   'village, enormous full moon, starry night sky, glowing cottage windows, deep blue palette, painterly', 1344, 768),
    'home_xepmau': ('still life painting, fan of blank colorful cards in red, yellow, green and blue spread on a dark '
                    'burgundy velvet tavern table, candlelight, warm glow, dark background, painterly, storybook', 1344, 768),
    'cardback': ('ornate playing card back design, perfectly symmetrical, crescent moon and stars emblem in the center, '
                 'deep burgundy and gold filigree, art nouveau ornaments, flat illustration, vector style, full frame', 832, 1216),
}

ASTYLE = 'no humans, scenery, dark fantasy, storybook illustration, painterly, highly detailed, wide shot, ' + Q
ANEG = ('people, 1girl, 1boy, character, text, watermark, signature, logo, letters, lowres, worst quality, low quality, '
        'low score, bad score, average score, blurry, jpeg artifacts, frame, border')
ASCENES = {
    'a_village_night': ('night, full moon, moonlight, medieval village, thatched cottages, glowing windows, stone well, cobblestone '
                        'street, river, stone bridge, pine forest, mist, starry sky, deep blue palette', 1344, 768),
    'a_village_dawn': ('dawn, sunrise, pink and golden sky, medieval village, thatched cottages, stone well, cobblestone street, '
                       'river, stone bridge, pine forest, morning mist, chimney smoke, soft warm light', 1344, 768),
    'a_table': ('from above, table, tabletop, dark wood table, burgundy velvet tablecloth, gold embroidery border, candles, '
                'candlelight, empty center, nothing on table, dark, warm glow', 1344, 768),
    'a_home_masoi': ('night, giant full moon, silhouette of a wolf howling on a hill, sleeping medieval village below, glowing '
                     'windows, starry sky, pine forest, deep blue palette', 1344, 768),
    'a_home_xepmau': ('still life, card, playing card, many colorful cards fanned out, red card, yellow card, green card, blue card, '
                      'blank cards, burgundy velvet table, candle, candlelight, tavern, warm glow, bokeh', 1344, 768),
}


def ascenes(seeds, names=None):
    return [{'out': f'{OUT}/raw/{n}_{s}.png', 'pos': f'{p}, {ASTYLE}', 'neg': ANEG, 'seed': s, 'w': w, 'h': h,
             'ckpt': 'animagine-xl-4.0-opt.safetensors', 'steps': 28, 'cfg': 5.0, 'sampler': 'euler_ancestral', 'sched': 'normal'}
            for n, (p, w, h) in ASCENES.items() if not names or n in names for s in seeds]


def portraits(seeds, names=None):
    jobs = []
    for r, p in ROLES.items():
        if names and r not in names:
            continue
        for s in seeds:
            jobs.append({'out': f'{OUT}/raw/{r}_{s}.png', 'pos': f'{p}, {STYLE}, {Q}', 'neg': ROLE_NEG.get(r, '') + NEG, 'seed': s,
                         'w': 896, 'h': 1152, 'ckpt': 'animagine-xl-4.0-opt.safetensors', 'steps': 28, 'cfg': 5.0,
                         'sampler': 'euler_ancestral', 'sched': 'normal'})
    return jobs


def scenes(seeds, names=None):
    jobs = []
    for n, (p, w, h) in SCENES.items():
        if names and n not in names:
            continue
        for s in seeds:
            jobs.append({'out': f'{OUT}/raw/{n}_{s}.png', 'pos': p, 'neg': SCENE_NEG, 'seed': s, 'w': w, 'h': h,
                         'ckpt': 'sd_xl_base_1.0.safetensors', 'steps': 30, 'cfg': 6.5, 'sampler': 'dpmpp_2m', 'sched': 'karras'})
    return jobs


if __name__ == '__main__':
    kind, rest = sys.argv[1], sys.argv[2:]
    names = [a for a in rest if not a.isdigit()] or None
    seeds = [int(a) for a in rest if a.isdigit()]
    jobs = {'p': portraits, 's': scenes, 'a': ascenes}[kind](seeds, names)
    path = f'{OUT}/jobs_{kind}_{"_".join(map(str, seeds))}{"_" + "-".join(names) if names else ""}.json'
    json.dump(jobs, open(path, 'w', encoding='utf-8'), indent=1)
    print(path, len(jobs))
