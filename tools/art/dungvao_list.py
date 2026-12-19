"""Đừng Vào Đó (Don't Go In There): what paint2.py paints, all SDXL base and from words alone. Our own look, a haunted villa
and a vampire's castle in gouache; nothing is copied from the printed game."""
STYLE = 'dark moody gouache painting, visible brush strokes, dramatic rim light, deep teal and violet shadows with one warm light, spooky but charming, polished board game art, detailed'
NEG = 'text, letters, numbers, words, watermark, signature, logo, frame, border, photo, blurry, lowres, jpeg artifacts, cluttered, ugly, deformed, flat vector, clip art, icon, minimalist, gore, blood splatter'
ONE = 'single big centered subject filling the picture, seen close, simple dark background with a soft glow behind it, '
# The cursed things, one picture for every kind of card.
CARD = {
    'amulet': 'a cursed silver amulet with a big red gemstone in which a tiny grinning skull glows, on a heavy chain',
    'cat': 'a black cat with glowing yellow green eyes and arched back on an old wooden windowsill, full moon behind',
    'clock': 'a tall haunted grandfather clock with a pale glowing clock face and crooked wooden ornaments, swinging pendulum',
    'doll': 'an eerie old porcelain doll with a cracked face, glass eyes and a faded purple dress sitting on a small chair',
    'water': 'a round glass flask of glowing holy water with a cork, silver wings ornament, soft blue white light',
    'mask': 'a creepy white wooden theatre mask with a wide painted smile and red cheeks hanging on a dark wall',
    'mirror': 'a cracked oval mirror with an ornate golden stand, a pale ghost woman reaching out of the glass, green mist',
    'music': 'an open antique music box with a tiny ballerina figurine turning on it, notes of light, moonlight',
    'portrait': 'an old oil portrait of a stern pale victorian lady hanging crooked on torn wallpaper, her eyes glow',
    'ring': 'one golden finger ring with a big round red ruby, its band a thin coiled snake, standing upright in an open velvet jewellery box',
    'tome': 'a thick ancient spell book with an iron clasp and an eye on its leather cover, pages fluttering, sparks of magic',
    'twin': 'two identical pale ghost twin sisters in white old fashioned dresses standing side by side in a dark corridor, full figures',
    'candle': 'five dripping black and white wax candles burning on an old iron candelabra, violet smoke',
    'pumpkin': 'a glowing carved jack o lantern pumpkin with a wicked grin on fallen autumn leaves, orange light',
    'raven': 'a big black raven with one glowing red eye perched on a dead twisted branch, full moon, feathers falling',
    'skull': 'an old horned animal skull with a burning candle melting on top of it, warm light on a stone altar',
    'brew': 'two bubbling witch cauldrons, one with purple and one with green glowing potion, steam in the shape of faces',
    'rose': 'a single black rose with thorny stem in a glass dome, dark red petals edges glowing, petals falling',
    'cloak': 'a vampire cloak black outside and crimson inside with a high collar, floating in the air with nobody in it',
    'coffin': 'a long six sided dark wooden vampire coffin standing upright, its lid with a golden cross pushed aside, red satin lining inside, fog on the ground',
    'eye': 'a glass jar with a floating green eyeball looking at the viewer, old cork and label without writing, green glow',
    'fang': 'a pair of long sharp ivory vampire fangs on a silver necklace, red gem, crimson glow',
    'gargoyle': 'a winged stone gargoyle crouching on a castle ledge with glowing orange eyes, storm clouds',
    'knife': 'an ornate curved silver dagger with a bat wing hilt stuck upright in an old wooden table, cold blue gleam',
    'lockbox': 'a small closed wooden treasure box with iron bands, one big open human eye carved in the middle of its front, light leaking from the lid',
    'scroll': 'one ancient rolled up parchment scroll on wooden rods tied with a black ribbon, a big red wax seal, torn edges, glowing faintly',
    'stake': 'one long sharp pointed wooden vampire stake, raw whittled wood with leather grip, stuck upright in the earth, silver moonlight',
    'taxidermy': 'a mounted stuffed wolf head trophy on a wooden shield with glowing eyes on a castle wall',
    'wand': 'a gnarled black magic wand with a purple crystal tip shooting sparks, swirling magic light',
    'chalice': 'an ornate dark silver chalice with red rubies filled with glowing crimson liquid, mist',
    'crucifix': 'an old carved wooden cross with silver edges radiating warm golden light in a dark crypt',
    'garlic': 'a string of big white garlic bulbs hanging from a dark wooden beam, warm lantern light',
    'invite': 'a closed black paper envelope with golden edges and a big red round wax seal with a bat pressed into it',
    'key': 'a big old brass skeleton key with a small skull on its bow, hanging on a nail, golden glow',
    'ouija': 'a wooden spirit board table with a heart shaped planchette glowing violet, four candles, mist, only symbols of sun and moon',
}
WIDE = 'wide view of the room from the doorway, nobody there, strong perspective, path leading into the dark, '
ROOM = {
    'attic': 'haunted attic with a wooden ladder, sloping beams, old trunks and cobwebs, one round window with green moonlight',
    'basement': 'haunted cellar with stone steps going down, broken wooden shelves, red eyes in the dark, skeleton hands',
    'hallway': 'long haunted hallway with a worn red carpet, crooked doors on both sides, flickering wall lamps',
    'library': 'haunted library with tall bookshelves, a rolling ladder, floating books, dusty blue light',
    'nursery': 'haunted nursery with a rocking horse, an old cradle and toys on the floor, pale pink moonlight',
    'passage': 'secret passage behind an open bookcase, narrow tunnel full of giant cobwebs and spiders, violet light',
    'bedroom': 'gothic castle bedroom with a huge four poster bed, torn dark red curtains, candles on the nightstand',
    'closet': 'walk in wardrobe of a castle with rows of old coats and capes, one pair of glowing eyes between the clothes, warm lantern',
    'crawl': 'low narrow crawlspace under a castle floor, wooden beams, pipes, rats and dust, a little light at the end',
    'chapel': 'ruined gothic chapel with emerald stained glass windows, broken pews, altar with candles',
    'crypt': 'castle crypt with stone sarcophagi, skulls in niches, a red carpet and torch light',
    'dining': 'long gothic dining hall with a table laid for a feast, silver candelabras, empty high chairs, red light',
    'dungeon': 'castle dungeon with iron bars, hanging chains, old torture free stone cell, yellow torch light',
    'foyer': 'grand castle entrance hall with a huge split staircase, chandelier, tall open doors with moonlight and bats',
    'kitchen': 'old castle kitchen with a big fireplace, hanging copper pans, knives, a bubbling pot, green steam',
    'roof': 'castle rooftop at night with gargoyles, steep slate tiles, full moon and flying bats',
    'tower': 'inside a castle tower, spiral stone staircase winding up, violet moonlight through narrow windows',
    'yard': 'castle graveyard with crooked tombstones, a freshly dug grave and a shovel, dead trees, fog, iron gate',
}
KID = 'head and shoulders portrait of a frightened brave teenage explorer in an everyday jacket holding a torch, cartoon proportions, big eyes, facing the viewer, centered, plain very dark blue background, '
FRIEND = {
    '0': 'boy with messy red hair and freckles, red hoodie', '1': 'girl with black bob hair and a yellow raincoat', '2': 'boy with dark skin, short curly hair and round glasses, green jacket',
    '3': 'girl with long brown braids and a blue denim jacket', '4': 'boy with blond hair under a purple cap',
}
BLACK = 'isolated on a plain solid black background, nothing behind it, '
GLOW = 'gouache painting, visible brush strokes, bright rim light, high contrast, polished game art'
BNEG = NEG + ', grey background, white background, purple background, green background, gradient, ground, floor, scenery, window'
C, R, S = {'w': 896, 'h': 1152}, {'w': 1344, 'h': 768}, {'w': 1024, 'h': 1024}
PICTURES = {
    **{f'la-{k}': {'pos': f'{v}, {ONE}{STYLE}', 'neg': NEG + ('' if k in ('twin', 'portrait', 'doll', 'mirror', 'music') else ', person, hands'), **C} for k, v in CARD.items()},
    **{f'phong-{k}': {'pos': f'{v}, {WIDE}{STYLE}', 'neg': NEG + ', people, person', **R} for k, v in ROOM.items()},
    **{f'ban-{k}': {'pos': f'{KID}{v}, {STYLE}', 'neg': NEG + ', two people, full body, extra fingers, old man', **S} for k, v in FRIEND.items()},
    'home': {'pos': f'a huge crooked haunted mansion on a hill at night on the right, one lit window, giant friendly scary ghost rising behind the roof, full moon, bats, a small group of kids with flashlights seen from behind at the iron gate, fog, {STYLE}', 'neg': NEG, **R},
    'home2': {'pos': f'open front door of an old haunted house at night on the right, warm light inside with ghost shadows, three teenage friends with flashlights seen from behind on the porch, dead trees and dark blue sky on the left, {STYLE}', 'neg': NEG, **R},
    'nen': {'pos': 'old dark wooden table top with scratched planks and faint carved moon and star marks near the edges, seen straight from above, very dark teal, even soft light, low contrast, gouache texture, fills the whole picture', 'neg': NEG + ', perspective, people, bright, horizon, objects in the middle', 'w': 1344, 'h': 840},
    'lung': {'pos': f'ornamental back of an old card, black oval gemstone in a ring of twisted iron on dark blue broken planks, symmetrical, centered, seen straight from the front, {STYLE}', 'neg': NEG + ', people', **C},
    'ma': {'pos': f'one cute scary white bedsheet ghost with black eyes and an open mouth, arms raised, full figure, {BLACK}{GLOW}', 'neg': BNEG, **S},
    'doi': {'pos': f'one fat little vampire bat with spread wings, red eyes and tiny fangs, seen from the front, bright crimson red light on its wings, {BLACK}{GLOW}', 'neg': BNEG, **S},
    'fx-ma': {'pos': f'a swirling swarm of pale green screaming ghosts rushing towards the viewer, {BLACK}{GLOW}', 'neg': BNEG, **S},
    'fx-doi': {'pos': f'the glowing red eyes and fangs of a count vampire made of a cloud of bats, {BLACK}{GLOW}', 'neg': BNEG, **S},
    'fx-thoat': {'pos': f'an open old wooden door with golden sunrise light bursting out of it, small ghosts fleeing, {BLACK}{GLOW}', 'neg': BNEG, **S},
    'fx-giai': {'pos': f'a magic circle of violet and gold light breaking into sparks and burning paper scraps, {BLACK}{GLOW}', 'neg': BNEG + ', people', **S},
}
# Words alone do not bring these two about: they are painted over a rough shape (dungvao_sketches.mjs).
for k in ('la-coffin', 'la-invite'):
    PICTURES[k] |= {'src': k, 'den': 0.72}
