"""Cá Ngựa: what paint2.py paints. Our own words; the sketches are the page's own drawings (ngua_sketches.mjs). A sketch is
painted over very freely (den 0.8 and more), or the picture stays as flat as the drawing."""
PAINT = 'rich digital oil painting, visible brush strokes, volumetric warm light, deep shadows, glossy highlights, realistic materials, polished fantasy game art, highly detailed'
NEG = 'text, letters, numbers, words, calligraphy, watermark, signature, logo, frame, border, photo, blurry, lowres, jpeg artifacts, cluttered, ugly, deformed, extra legs, extra heads, flat vector, clip art, icon, cartoon outline, minimalist'
ONE = 'single big centered object, smooth plain background with soft vignette, nothing else, '
CARD = {
    'so': ('a big ivory dice with red round pips floating above an open palm, golden magic sparkles and light', 'warm ochre'),
    'lai': ('two red and ivory dice tumbling in a swirling ring of glowing blue magic wind', 'deep blue'),
    'phi': ('a red horse galloping at full speed towards the left, flying mane, golden dust cloud and speed streaks behind it', 'golden sunset'),
    'bua': ('a golden amulet on a red silk cord with a long red tassel, engraved shield shape with a red gem, glowing aura of protection', 'dark crimson'),
    'day': ('a coiled thick hemp rope lasso with a big loop, hanging on a wooden post', 'mossy green'),
    'doi': ('a red horse and a blue horse facing each other, head to head, swirling light between them', 'dark teal'),
    'ra': ('a big red silk flag with golden fringe waving on a tall pole, a round red drum with golden studs at its foot, still life without people', 'dusty orange'),
}
FIELD = {
    'gio': ('a blue spiral whirlwind, swirling curling wind with flying leaves', 'pale sky blue', 0.85),
    'mua': ('a magenta lacquered gift box with a big golden ribbon bow', 'pale pink', 0.8),
    'co': ('a lush tuft of fresh tall green grass with dew drops and small white flowers', 'pale green', 0.88),
    'dinh': ('a small traditional vietnamese village communal house, curved red tiled roof with upturned corners, carved wooden pillars, stone steps, old banyan leaves', 'pale peach', 0.93),
    'bun': ('a wet brown mud puddle with splashes and bubbles, glossy thick mud', 'pale sand', 0.82),
}
LACQUER = 'vietnamese gold lacquer painting on pure black background, glowing gold leaf and vermilion red, dramatic light, highly detailed'
LNEG = NEG + ', grey background, white background, ground, rider, people, round frame, circle border, medallion'
TOP = 'orthographic view straight from above, even soft light, low contrast, seamless texture, fills the whole picture, '
TNEG = NEG + ', perspective, horizon, sky, building, house, roof, wall, people, animal, object, bright spot'
PICTURES = {
    'horse': {'pos': f'a carved and lacquered wooden toy horse head game piece on a round base, deep red glossy lacquer, carved dark red mane with golden edges, big friendly eye, side view facing left, studio light, plain pale grey background, {PAINT}', 'neg': NEG + ', full body, legs, real horse, two horses, dark background', 'w': 1024, 'h': 1024, 'src': 'horse', 'den': 0.78},
    'home': {'pos': f'four racing horses galloping along a village dirt track at sunset, red horse in front, blue, golden and green tinted horses behind, flying manes, big dust clouds, huge red sun, green hills, thatched village houses and bamboo far away, dynamic, {PAINT}', 'neg': NEG + ', riders, people', 'w': 1344, 'h': 768, 'src': 'home', 'den': 0.86},
    'nen': {'pos': f'old mossy dark green brick pavement of a village yard, square bricks, moss in the joints, few fallen bamboo leaves, dark muted green, {TOP}{PAINT}', 'neg': TNEG, 'w': 1344, 'h': 840},
    'giay': {'pos': 'sheet of old handmade vietnamese do paper, warm cream colour, fine plant fibres, faint stains, flat, seen straight from above, even light, fills the whole picture', 'neg': NEG + ', objects, folds, torn, dark, pattern', 'w': 1024, 'h': 1024},
    'rom': {'pos': f'layer of pale golden rice straw on a stable floor, {TOP}hand painted', 'neg': TNEG + ', dark, strong contrast', 'w': 1024, 'h': 1024},
    'go': {'pos': f'old polished dark red brown wooden board with fine grain and worn edges, {TOP}hand painted', 'neg': TNEG, 'w': 1024, 'h': 1024},
    **{f'the-{k}': {'pos': f'{v}, {c} background, {ONE}{PAINT}', 'neg': NEG + ('' if k == 'so' else ', hands, warrior, soldier, person'), 'w': 1024, 'h': 1024} for k, (v, c) in CARD.items()},
    **{f'o-{k}': {'pos': f'{v}, {c} background, {ONE}{PAINT}', 'neg': NEG, 'w': 1024, 'h': 1024, 'src': f'o-{k}', 'den': d} for k, (v, c, d) in FIELD.items()},
    'fx-da': {'pos': f'a wild horse kicking backwards with both hind legs, explosion of golden sparks and red dust at the hooves, side view, {LACQUER}', 'neg': LNEG, 'w': 1024, 'h': 1024},
    'fx-chuong': {'pos': f'a rearing golden horse on top of glowing golden stairs, rays of light, {LACQUER}', 'neg': LNEG, 'w': 1024, 'h': 1024},
    'fx-thang': {'pos': f'a proud golden horse head with a big red peony garland and laurel wreath round the neck, golden fireworks all around, victory, {LACQUER}', 'neg': LNEG, 'w': 1024, 'h': 1024},
}
