"""Job lists for Dungeon Mayhem. Usage: python jobs_dungeon.py <dmhero|dmcard|dmone> <seeds...> [keys...]
Same output as jobs2.py: jobs3_<group>_<seeds>.json for gen.py, pictures in raw/<group>/<key>_<seed>.png ("wiz/fb" -> wiz-fb).
The looks are our own, made from the names, classes and colours in public/dungeon-cards.js."""
import json, os, sys

OUT = os.path.dirname(os.path.abspath(__file__))
Q = 'masterpiece, high score, great score, absurdres'
NEG = ('text, letters, numbers, words, watermark, signature, logo, username, lowres, worst quality, low quality, low score, bad score, '
       'average score, blurry, jpeg artifacts, frame, border, bad anatomy, bad hands, extra arms, extra legs, deformed, multiple views, '
       'comic, speech bubble, cleavage, large breasts, revealing clothes, midriff, nsfw, modern')
CARD = 'chibi, cartoon, thick outlines, bold lineart, vivid colors, fantasy, dynamic, simple background, {} background, centered'
FACE = ('portrait, face focus, head and shoulders, face centered, looking at viewer, cartoon, thick outlines, bold lineart, vivid colors, '
        'fantasy, dungeon stone wall, warm torchlight, {} theme')

# hero -> (tags used on cards, extra tags for the portrait, background colour of the cards)
HERO = {
    'barb': ('1girl, barbarian woman, muscular, wild red hair, two thick braids, white war paint, brown fur cloak', 'fierce grin, big axe on shoulder', 'brick red'),
    'pala': ('1girl, paladin, short white hair, golden plate armor, white cape', 'radiant golden light, proud gentle smile, sun emblem', 'pale gold'),
    'wiz': ('1boy, wizard, dark skin, short black beard, purple robe with gold trim, purple pointed hat', 'glowing purple magic, wise smile', 'violet'),
    'rog': ('1boy, rogue, teal hooded cloak, messy black hair, green eyes, leather armor', 'smirk, holding dagger', 'teal green'),
    'ranger': ('1boy, huge muscular ranger, big brown beard, green hood, leather armor, small brown hamster on shoulder', 'cheerful grin, hamster', 'olive green'),
    'druid': ('1girl, druid, long brown braided hair, crown of leaves, green cloak', 'calm smile, wooden staff, fireflies', 'forest green'),
    'dragon': ('no humans, solo, chubby red dragon wearing a black business suit and tie, small wings, horns', 'monocle, smug grin, smoke from nostrils', 'orange red'),
    'owlbear': ('no humans, solo, (owl:1.3), huge fat owl monster with thick furry bear arms and bear claws, round owl face, small beak, big yellow eyes, brown feathers, red bow tie', 'black top hat, circus, cheerful', 'amber'),
    'flayer': ('no humans, solo, (humanoid octopus monster:1.2), purple octopus head, tentacle beard, round glasses, blue robe', 'thoughtful, glowing eyes', 'slate blue'),
    'cube': ('no humans, solo, slime (creature), (one big cube-shaped green slime:1.4), square block of translucent jelly, two big eyes, smile', 'bones and a sword floating inside the jelly', 'light teal'),
    'beholder': ('no humans, solo, one round pink ball monster, (one-eyed:1.3), cyclops, (single giant eye in the center:1.3), long eyelashes, wide mouth with fangs, several small eyestalks on top of its head, floating', 'lipstick smile, pearl necklace, elegant', 'magenta'),
    'mimic': ('no humans, solo, mimic, (mimic chest:1.4), living wooden treasure chest, open lid with sharp teeth, long pink tongue, two round eyes', 'sly grin, gold coins', 'warm brown'),
}
# "@" starts a card with its hero on it; the rest show an object or another creature.
CARDS = {
    'barb': {
        'bigaxe': '@holding a gigantic battle axe bigger than herself, proud', 'swing': '@swinging an axe sideways, slash arc, motion',
        'butt': '@headbutt, leaning forward, forehead impact star, angry', 'rage': '@screaming in rage, red aura, flames, clenched fists',
        'whirl': '@spinning with two axes, whirlwind, motion lines', 'toss': '@throwing a big rock boulder overhead with both arms',
        'riff': 'no humans, one big fierce brown guard dog with spiked collar, sitting, bone', 'raff': 'no humans, one big fierce grey guard dog with spiked collar, growling, standing',
        'hide2': '@arms crossed, wearing very thick fur armor, arrows bouncing off, unimpressed', 'snack': '@eating a huge meat on the bone, happy, full cheeks',
        'armory': '@opening a big wooden chest full of swords and axes, shining, excited', 'broar': '@roaring, shouting with wide open mouth, sound shockwave rings',
    },
    'pala': {
        'dsmite': '@slamming a glowing golden warhammer down, holy light burst', 'smite': '@slashing a glowing golden sword, light trail',
        'finger': '@wagging her index finger, stern look, pointing up, hand on hip', 'fwords': '@shouting and pointing a sword forward, battle cry',
        'faith': 'no humans, one big golden shield with a sun emblem, glowing, holy light', 'dshield': '@kneeling behind a glowing golden light barrier dome',
        'fluffy': 'no humans, solo, (white horse:1.4), horse head, long fluffy mane, golden horse armor, standing, side view', 'loh': '@holding out both open hands, warm golden healing light and small hearts floating above her palms, gentle smile',
        'dinsp': '@reading an open glowing holy book, light rays, inspired', 'bsmite': '@striking with a golden sword, purple portal opening, shattering shields',
        'bless': '@praying, eyes closed, golden halo, light from above, feathers',
    },
    'wiz': {
        'mm': '@pointing a finger forward, casting three glowing pink energy darts, light trails', 'bh': '@shooting fire from both open hands, flames fan',
        'lb': '@casting a big blue lightning bolt from a staff', 'fb': 'no humans, huge fireball explosion, round orange fire, sparks',
        'vt': '@reaching out a dark glowing hand, red life energy flowing to it, sinister', 'charm': '@hypnotizing, swirling pink spiral eyes magic, hearts, staff',
        'mi': '(three identical wizards:1.3), dark skin, purple robe, purple pointed hat, beard, mirror copies, translucent', 'ss': '@body turned into grey stone, rock skin, cracked stone texture, arms crossed',
        'kip': '@sitting on a tall stack of books, reading a big open book', 'sot': '@running very fast, glowing brain symbol, scrolls flying, speed lines',
        'sc': 'no humans, big green stinking cloud, bubbling toxic gas, flies',
    },
    'rog': {
        'd1': 'no humans, one shiny dagger, teal handle, sparkle, diagonal', 'd2': 'no humans, two crossed shiny daggers, teal handles',
        'd3': '@surrounded by many flying daggers, daggers everywhere, grin', 'sneak': '@sneaking from behind shadows, dagger raised, glowing eyes, dark',
        'pp': 'a hand stealing a coin purse from a belt, gold coins, close-up', 'cunning': '@jumping, backflip, finger on lips, clever wink',
        'disg': '@wearing fake glasses with big nose and mustache, disguise, trench coat', 'mlf': '@showing a tiny cute dagger in his palm, smug',
        'hips': '@hiding inside a bush, only eyes visible, leaves', 'potion': '@running away with a stolen glowing red potion bottle, sly grin',
    },
    'ranger': {
        'punch': '@punching forward, giant fist in foreground, impact', 'frienemies': '@arm around the shoulder of a grumpy green goblin, friendly',
        'justice': '@charging forward with a greatsword, speed lines, heroic', 'swapport': 'no humans, (two big hearts:1.3), red heart and blue heart, two curved arrows around them forming a circle',
        'scouting': '@looking through a brass spyglass, hiding in grass', 'eyes': 'no humans, (tiny angry brown hamster flying forward:1.3), claws out, battle cry, speed lines',
        'plate': 'no humans, full suit of shining steel plate armor, standing', 'bracer': 'no humans, pair of steel and leather bracers, glowing runes',
        'booshield': 'no humans, (cute brown hamster holding a tiny round shield:1.3), brave', 'ball': 'no humans, (cute brown hamster running inside a transparent ball:1.3)',
        'volley': '@shooting a bow, many arrows flying', 'rations': 'no humans, open travel bag with bread, cheese, apple and dried meat', 'lead': '@pointing forward heroically, flag, leading the way',
    },
    'druid': {
        'bear': 'no humans, big brown bear with leaf crown, green magic swirl, standing, roaring', 'wolf': 'no humans, grey wolf with leaf crown, green magic swirl, leaping',
        'gift': 'no humans, glowing oak leaf and acorns, green magic light, sparkles', 'thorn': '@swinging a long thorny vine whip, green',
        'calll': '@raising staff, lightning striking from a storm cloud', 'pack': 'no humans, three grey wolves running together, green glow',
        'vines': 'no humans, thick twisting green vines with thorns wrapping around a sword', 'bark': '@skin turned into tree bark, branches, arms crossed',
        'berry': 'no humans, handful of glowing blue and red berries with leaves', 'moon': 'no humans, pale moonbeam shining down from a full moon, silver light column',
        'owl': 'no humans, wise brown owl with spread wings, green glow', 'bounty': 'no humans, wicker basket full of fruits, vegetables and flowers',
    },
    'dragon': {
        'breath': '@breathing a huge stream of fire, open mouth', 'hostile': '@slamming a table with both fists, angry, papers flying',
        'murders': '@shaking hands with a scared knight, evil grin, contract paper', 'tail': '@swinging a big spiked red tail, sweeping, motion arc',
        'claw': '@slashing with big sharp claws, three glowing claw marks, open mouth with fangs', 'wing': '@flapping huge wings, strong wind gusts',
        'hoard': '@lying on top of a big pile of gold coins and treasure, hugging it', 'scales': 'no humans, shiny red dragon scales with gold coins between them, close-up',
        'interest': 'no humans, stacks of gold coins growing taller, small sprouts, rising', 'liquid': 'no humans, melted gold pouring into a goblet, gold drops',
        'chute': '@floating down with a golden parachute, happy', 'board': '@sitting at the head of a long meeting table, pointing at a chart, bored goblins',
    },
    'owlbear': {
        'trick': '@wearing a top hat, pulling a rabbit out of a hat, magic wand', 'juggle': '@juggling many colorful balls, circus',
        'cannon': 'a knight being shot out of a big circus cannon, smoke, flying, no humans', 'talon': '@slashing with big talons, three claw marks',
        'hoot': '@hooting loudly, wide open beak, sound wave rings', 'tumble': '@rolling in a somersault, curled like a ball, motion lines',
        'feather': '@hiding behind its big spread feathered wings like a shield', 'bow': '@taking a bow on stage, top hat in hand, roses, spotlight',
        'crowd': 'cheering crowd of goblins in circus seats, arms up, confetti, no humans', 'whip': '@cracking a long whip, ringmaster red coat, top hat',
        'encore': '@on stage, spotlight, arms spread, confetti, fireworks', 'popcorn': '@eating popcorn from a striped box, happy',
    },
    'flayer': {
        'blast': '@psychic blast from its forehead, purple shockwave rings', 'talk': '@sitting in an armchair with notepad, listening, couch',
        'intrusive': 'no humans, creepy tentacles coming out of a glowing human brain, thought cloud', 'slap': '@slapping with one long thick purple tentacle swung sideways, impact star, angry',
        'extract': 'no humans, glowing pink brain lifted by purple tentacles', 'barrier': '@inside a glowing purple psychic dome barrier, meditating',
        'group': '@sitting in a circle with a goblin, a skeleton and an orc on chairs', 'notes': 'no humans, notebook with scribbles and a quill pen, purple tentacle holding the pen',
        'repress': 'no humans, locked chest inside a glowing brain, chains', 'calm': '@meditating, lotus position, floating, eyes closed, lotus flower',
        'project': 'no humans, two face profiles facing each other, swirling energy swapping between them, purple and blue', 'break': '@excited, glowing light bulb above head, shattered glass',
    },
    'cube': {
        'hugs': '@hugging a scared knight, hearts', 'bones': 'no humans, (pile of white bones and one skull:1.4) covered in green slime, dripping, bubbles', 'engulf': 'no humans, (tiny knight in armor trapped inside a big transparent green jelly cube:1.4), floating, bubbles, surprised',
        'dissolve': 'no humans, solo, (melting sword inside a big transparent green jelly cube:1.4), bubbles, steam', 'acid': '@slapping with a slimy arm, acid splash drops', 'ooze': '@spreading slowly on the floor, melting puddle, sleepy',
        'jiggly': '@jiggling, bouncing, wobbling, motion lines', 'absorb': 'no humans, solo, (red apple, cheese and meat floating inside a big transparent green jelly cube:1.4), happy face on the cube',
        'swallow': '@huge wide open mouth, about to eat, dark throat', 'residue': 'no humans, (brown leather boot stuck in sticky green slime:1.4), slime puddle, stretching strings',
        'split': '(two small cute green jelly cubes:1.3), splitting apart, slime strings, no humans', 'food': 'no humans, solo, (wooden chair, round shield and boot floating inside a big transparent green jelly cube:1.4), happy face on the cube',
    },
    'beholder': {
        'disint': '@shooting a big green beam from its eye, dust', 'charmr': '@shooting a pink heart beam from its eye, hearts',
        'fearr': 'a terrified goblin, dark purple ray hitting, ghostly skulls, no humans', 'nice': '@blushing, happy, (big bouquet of flowers:1.3) in front of it, hearts',
        'barrage': '@shooting many colorful rays in all directions from its eye stalks', 'deathr': '@shooting a black and red death beam, skull shape in the beam, evil',
        'telek': '@purple telekinesis glow, a sword, a rock and a shield floating in a circle around it', 'anti': '@wide pale blue cone of light from its giant eye, swords falling',
        'float': '@floating gracefully like a ballerina, sparkles, tutu', 'mirror': 'no humans, (big ornate golden oval mirror:1.3), reflection of a round pink one-eyed monster with long eyelashes in the mirror, sparkles',
        'gaze': '@eye shaped like a heart pupil, adoring look, hearts', 'sleep': 'no humans, solo, one round pink ball monster sleeping, (single closed eye:1.3), long eyelashes, blue nightcap, lying on a pillow, crescent moon, stars',
    },
    'mimic': {
        'mirror2': 'no humans, ornate standing mirror with sharp teeth along its frame and a pink tongue, suspicious', 'trap': 'no humans, wooden treasure chest slightly open, two glowing eyes inside the darkness',
        'plant': 'no humans, potted plant with two eyes and sharp teeth in the pot, innocent look', 'snap': '@snapping shut, teeth clenched, impact lines',
        'tongue': '@long sticky pink tongue shooting forward, grabbing a sword', 'chair': 'no humans, solo, (living wooden chair with a face on its backrest:1.4), two nervous eyes, small teeth, sweatdrop, empty seat',
        'chest': 'no humans, closed treasure chest, golden light, gold coins around, tiny tooth showing', 'chomp': '@biting, huge open jaws, sharp teeth, biting a shield in half',
        'pseudo': 'no humans, solo, mimic chest, (big brown fist on a long stretchy arm punching out of an open treasure chest:1.4), impact star', 'shape': 'no humans, brown clay blob changing shape, half chest half chair, swirl magic',
        'digest': '@full round belly, closed mouth, happy, burping, boot sticking out of its mouth', 'furni': 'no humans, wooden wardrobe with two eyes looking sideways, whistling, sweatdrop',
    },
}
ONE = {
    'home': ('1girl, small brave knight with a glowing sword and shield facing a (huge red dragon breathing fire:1.3), dungeon hall, stone pillars, torches, treasure, '
             'cartoon, thick outlines, bold lineart, vivid colors, dynamic, from behind, epic', 896, 1024),
    'back': ('no humans, dungeon door, round stone door with crossed sword and axe emblem in the center, iron studs, two torches, symmetrical, full frame, '
             'cartoon, thick outlines, bold lineart, dark purple and orange', 832, 1216),
}


def job(group, key, seed, pos, w=1024, h=1024):
    return {'out': f'{OUT}/raw/{group}/{key}_{seed}.png', 'pos': f'{pos}, {Q}', 'neg': NEG, 'seed': seed, 'w': w, 'h': h,
            'ckpt': 'animagine-xl-4.0-opt.safetensors', 'steps': 28, 'cfg': 5.0, 'sampler': 'euler_ancestral', 'sched': 'normal'}


def make(group, seeds, keys):
    if group == 'dmhero':
        items = [(k, f'{who}, {more}, {FACE.format(bg)}', 1024, 1024) for k, (who, more, bg) in HERO.items()]
    elif group == 'dmone':
        items = [(k, *v) for k, v in ONE.items()]
    else:
        items = []
        for h, deck in CARDS.items():
            who, _, bg = HERO[h]
            for k, p in deck.items():
                body = f'{who}, {p[1:]}' if p[0] == '@' else p
                items.append((f'{h}-{k}', f'{body}, {CARD.format(bg)}', 1024, 1024))
    return [job(group, k, s, p, w, h) for k, p, w, h in items if not keys or k in keys or k.split('-')[0] in keys for s in seeds]


if __name__ == '__main__':
    g, rest = sys.argv[1], sys.argv[2:]
    seeds = [int(a) for a in rest if a.isdigit()]
    keys = [a for a in rest if not a.isdigit()]
    jobs = make(g, seeds, keys)
    path = f'{OUT}/jobs3_{g}_{"_".join(map(str, seeds))}{"_" + "-".join(keys)[:60] if keys else ""}.json'
    json.dump(jobs, open(path, 'w', encoding='utf-8'), indent=1)
    print(path, len(jobs))
