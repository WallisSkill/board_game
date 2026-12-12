"""Job lists for the second round: effects, Xếp Màu extras, Bụi Đỏ. Usage: python jobs2.py <group|all> <seeds...> [keys...]
Writes jobs2_<group>_<seeds>.json for gen.py; outputs go to raw/<group>/<key>_<seed>.png."""
import json, os, sys

OUT = os.path.dirname(os.path.abspath(__file__))
Q = 'masterpiece, high score, great score, absurdres'
BASE_NEG = ('text, letters, numbers, words, watermark, signature, logo, username, lowres, worst quality, low quality, '
            'low score, bad score, average score, blurry, jpeg artifacts, frame, border')
PEOPLE_NEG = 'people, 1girl, 1boy, character, human, '
BOOK_NEG = 'book, open book, books, bookshelf, paper, page, scroll, letter, picture frame, easel, canvas, painting (object), framed, poster, sunset, landscape, '

# kind -> (width, height, style suffix, extra negative)
KINDS = {
    'fxb': (1024, 1024, 'no humans, simple background, black background, pure black background, glowing, magic effect, '
            'centered, isolated, high contrast, vivid light, dark fantasy, painterly', PEOPLE_NEG),
    'full': (1344, 768, 'no humans, scenery, dark fantasy, storybook illustration, painterly, highly detailed, wide shot', PEOPLE_NEG),
    'medal_d': (1024, 1024, 'no humans, round emblem, circular medallion icon, centered, flat bold shapes, clean, simple white '
                'background, storybook game icon, painterly', PEOPLE_NEG),
    'medal_n': (1024, 1024, 'no humans, round emblem, circular medallion icon, centered, flat bold shapes, clean, simple dark '
                'purple background, glowing, storybook game icon, painterly', PEOPLE_NEG),
    'sfull': (1344, 768, 'storybook illustration, dark fantasy, painterly, highly detailed, dramatic lighting, wide angle',
              'people, person, '),
    'scene': (1344, 768, 'no humans, dark, painterly, highly detailed', PEOPLE_NEG),
    'cardback': (832, 1216, 'no humans, ornate playing card back design, perfectly symmetrical, full frame, flat illustration, '
                 'art nouveau ornaments, highly detailed', PEOPLE_NEG),
    'wchar': (1024, 1024, 'solo, portrait, head and shoulders, looking at viewer, old west, wild west frontier, dusty red town '
              'at sundown in background, warm orange rim light, painterly, storybook illustration', 'modern clothes, '),
    'wobj': (832, 1216, 'no humans, object focus, old west, wild west, single object, centered, simple background, '
             'beige background, warm light, highly detailed, game card art', PEOPLE_NEG + BOOK_NEG),
    'wsq': (1024, 1024, 'no humans, object focus, old west, wild west, single object, centered, simple background, '
            'beige background, warm light, highly detailed, game item icon', PEOPLE_NEG + BOOK_NEG),
    'wevent': (832, 1216, 'no humans, scenery, old west, wild west frontier desert town, painterly, storybook illustration, '
               'dramatic sky', PEOPLE_NEG),
    'wevent2': (832, 1216, 'no humans, scenery, old west, wild west, painting, detailed illustration, dramatic sky',
                PEOPLE_NEG + BOOK_NEG),
    'sobj': (832, 1216, 'isolated on a plain light beige background, wild west, old west, vintage western illustration, '
             'painterly, warm golden light, highly detailed, centered, single subject', 'frame, border, card, book, easel, '),
    'ssq': (1024, 1024, 'isolated on a plain light beige background, wild west, old west, vintage western illustration, '
            'painterly, warm golden light, highly detailed, centered, single object, product shot', 'frame, border, card, book, box, easel, '),
    'sfx': (1024, 1024, 'isolated on a pure black background, glowing, centered, nothing else, digital painting, high contrast',
            'people, landscape, ground, stars, frame, border, '),
    'sprop': (1024, 1024, 'fantasy storybook game item illustration, hand painted, isolated on a pure solid black background, '
              'bright rim light, bold simple silhouette, whole object visible, centered, single object',
              'people, hands, table, floor, ground, landscape, shadow on wall, white background, grey background, frame, border, cropped, multiple objects, '),
    'swhite': (1024, 1024, 'fantasy storybook game item illustration, hand painted, bold clean outline, isolated on a plain flat white background, '
               'simple silhouette, whole object visible with wide margins, centered',
               'people, hands, landscape, frame, border, ornament, cropped, dark background, '),
    'vn': (896, 1152, 'solo, modest clothing, upper body, portrait, looking at viewer, night, full moon, moonlight, old vietnamese village background, '
           'thatched houses, bamboo, warm paper lanterns, dark fantasy, painterly, soft rim light, deep blue shadows',
           'book, open book, kimono, hakama, katana, torii, bad anatomy, bad hands, extra fingers, missing fingers, extra arms, deformed, cropped head, '
           'cleavage, large breasts, revealing clothes, multiple views, nsfw, modern clothes, sci-fi, '),
    'vnplain': (896, 1152, 'solo, modest clothing, upper body, portrait, looking at viewer, night, full moon, moonlight, old vietnamese village background, '
           'thatched houses, bamboo, warm paper lanterns, dark fantasy, painterly, soft rim light, deep blue shadows',
           'hood, veil, turban, headscarf, hat, book, open book, kimono, hakama, katana, torii, bad anatomy, bad hands, extra fingers, missing fingers, extra arms, deformed, cropped head, '
           'cleavage, large breasts, revealing clothes, multiple views, nsfw, modern clothes, sci-fi, '),
    'vnbeast': (896, 1152, 'no humans, animal focus, night, full moon, moonlight, old village at the forest edge, bamboo, dark fantasy, painterly, '
                'soft rim light, deep blue shadows', 'book, human, 1girl, 1boy, deformed, extra legs, clothes, '),
    'sorange': (1024, 1024, 'fantasy storybook game item illustration, hand painted, bold clean outline, isolated on a plain flat solid orange background, '
               'simple silhouette, whole object visible with wide margins, centered',
               'people, hands, landscape, frame, border, ornament, cropped, dark background, '),
    'sevent': (832, 1216, 'wild west, vintage western illustration, painterly, dramatic, highly detailed', ''),
    'wfull': (1344, 768, 'no humans, scenery, old west, wild west frontier town main street at sundown, painterly, storybook '
              'illustration, highly detailed, wide shot', PEOPLE_NEG),
    'wfx': (1024, 1024, 'no humans, simple background, black background, pure black background, effect, centered, isolated, '
            'high contrast, painterly', PEOPLE_NEG),
}

G = {}
G['wsfx'] = [  # Ma Sói effects -> public/img/fx/<key>.webp
    ('night-fall', 'full', 'dusk turning to night, huge full moon rising over a sleeping medieval village, thatched cottages, glowing windows, deep blue and violet sky, first stars, mist'),
    ('dawn', 'full', 'sunrise over a medieval village, golden sun rays breaking over pine hills, pink and gold sky, morning mist, thatched cottages, chimney smoke'),
    ('bite', 'fxb', 'three glowing red claw slash marks, torn scratches, blood red light trails, sparks'),
    ('death', 'fxb', 'a single snuffed candle, thin wisp of white smoke rising and curling, last dim ember glow'),
    ('lynch', 'full', 'silhouette of an old wooden gallows on a hill against a blood red dusk sky, crows, dramatic clouds'),
    ('heal', 'fxb', 'glowing green healing light, swirling green sparkles and leaves rising from a small potion bottle'),
    ('poison', 'fxb', 'purple poison splash, dripping violet liquid, toxic purple smoke, glowing'),
    ('holy-water', 'fxb', 'splash of clear holy water, droplets catching white golden light, radiant glow'),
    ('shield', 'fxb', 'glowing blue magic shield barrier, translucent hexagonal energy dome, round knight shield of light'),
    ('lovers', 'fxb', 'two glowing red hearts tied together by a single red thread, red string of fate, soft pink sparkles'),
    ('bear-growl', 'fxb', 'roaring brown bear head, open jaws, fierce, warm rim light, fur, dramatic lighting'),
    ('silence', 'fxb', 'glowing yellow paper talisman with red brush strokes floating, golden sparks, mystic glow'),
    ('cult', 'fxb', 'glowing purple magic sigil circle, occult geometric circle, runes like dots, violet light'),
    ('gunshot', 'fxb', 'muzzle flash, bright orange yellow gunfire burst, sparks, smoke puff'),
    ('wolf-win', 'full', 'pack of black wolves howling on a cliff under a blood red full moon, burning village glow below, dramatic'),
    ('village-win', 'full', 'joyful medieval village festival at sunrise, banners and lanterns, golden light over thatched cottages, flower petals in the air'),
    ('white-wolf', 'fxb', 'white wolf howling, glowing silver fur, ethereal moonlight aura, side view'),
]
G['wsfx2'] = [  # redo of the full-bleed Ma Sói pictures with SDXL base
    ('dawn', 'sfull', 'storybook illustration of the sun rising over a small medieval village in a forest valley, golden rays, pink and gold sky, morning mist, thatched cottages, chimney smoke'),
    ('lynch', 'sfull', 'silhouette of an old wooden gallows on a lonely hill against a blood red dusk sky, crows flying, dramatic clouds, medieval'),
    ('wolf-win', 'sfull', 'silhouettes of a pack of wolves howling on a cliff under a huge blood red full moon, a medieval village burning far below, embers'),
    ('village-win', 'sfull', 'joyful medieval village festival at sunrise, colorful bunting and paper lanterns strung between thatched cottages, golden light, flower petals in the air'),
    ('holy-water', 'fxb', 'crown splash of clear water, water droplets flying, blue and white light, sparkling, liquid splash'),
]
G['xmfx'] = [  # Xếp Màu effects -> public/img/fx/<key>.webp (SCENE_IMG key fx_<key>)
    ('burst', 'fxb', 'golden starburst, radial light rays, sparkles, small stars exploding from the center'),
    ('puff', 'fxb', 'soft white dust smoke ring seen from above, thin in the middle, puffy at the edge'),
    ('crack', 'fxb', 'jagged red orange lightning crack burst, shattered glass pattern, glowing hot core'),
    ('clash', 'fxb', 'two crossed energy slashes, orange gold sparks flying where they cross'),
    ('ring', 'fxb', 'thin glowing white magic circle, several concentric rings, small dots around the rings, white light'),
    ('flip', 'fxb', 'glowing disc split in half, golden sun on the left half, silver crescent moon on the right half, swirling light trail'),
    ('swap', 'fxb', 'two curved glowing arrows crossing in a swirl, exchange, motion trails, cyan and gold light'),
    ('pass', 'fxb', 'ring of glowing curved arrows chasing each other in a circle, rotation, motion trails, golden light'),
    ('roulette', 'fxb', 'spinning color wheel with four segments red yellow green blue, glowing rim, motion blur sparks'),
    ('roulette-dk', 'fxb', 'spinning color wheel with four segments purple orange teal pink, glowing rim, motion blur sparks'),
    ('dump', 'fxb', 'burst of many blank playing cards flying outward from the center, motion trails, sparkles'),
    ('skipAll', 'fxb', 'glowing red circle with a diagonal slash, prohibition sign, expanding red shockwave rings'),
    ('out', 'fxb', 'crumpled pile of blank cards crushed, cracked red stamp ring around it, dust, impact'),
    ('splash', 'fxb', 'huge explosive impact splash, orange and magenta energy blast, shockwave, debris sparks'),
]
G['xmcard'] = [  # Xếp Màu round emblems -> public/img/cards/<key>.webp
    ('flip', 'medal_d', 'circle split in half, golden sun on one half and blue night with crescent moon on the other half'),
    ('flip-dk', 'medal_n', 'circle split in half, pale sun on one half and purple night with glowing crescent moon on the other half'),
    ('skipAll', 'medal_d', 'red prohibition circle with diagonal bar surrounded by shockwave rings'),
    ('skipAll-dk', 'medal_n', 'glowing pink prohibition circle with diagonal bar surrounded by shockwave rings'),
    ('dump', 'medal_d', 'stack of cards pouring out of a tipped box, cascade'),
    ('roul', 'medal_d', 'color wheel with four segments red yellow green blue and a small pointer at the top'),
    ('wcol-dk', 'medal_n', 'crosshair target reticle over a color wheel with purple orange teal pink segments'),
    ('wild-dk', 'medal_n', 'round disc with four segments purple orange teal pink, glowing star in the middle'),
]
G['xmscene'] = [
    ('table_night', 'scene', 'from above, tabletop, dark wood table, deep violet velvet tablecloth with silver embroidery border, '
                             'moonlight from a window, blue candles, empty center, nothing on the table, cold glow'),
    ('cardback_night', 'cardback', 'card back, crescent moon and stars emblem in the center, deep violet and silver filigree, night sky'),
]

W = 'dusty red frontier town'
G['mtchar'] = [  # Bụi Đỏ characters -> public/art/mien-tay/char/<key>.webp
    ('ba-rau', 'wchar', '1boy, male focus, old blacksmith, thick grey beard, leather apron, soot on face, muscular arms, hammer on shoulder'),
    ('co-sao', 'wchar', '1girl, young woman, holding a reed flute, quick lively eyes, braided hair, bandana, light vest'),
    ('lao-tho', 'wchar', '1boy, male focus, old porter, huge travel pack on his back, weathered face, white stubble, wide hat'),
    ('bay-tia', 'wchar', '1boy, male focus, squinting marksman, one eye narrowed, long rifle, dark duster coat, stubble'),
    ('sau-bac', 'wchar', '1boy, male focus, gambler, slick black hair, thin mustache, waistcoat, flipping a silver coin, smirk'),
    ('tam-thuoc', 'wchar', '1boy, male focus, old herbal doctor, round glasses, grey hair, medicine bag, bundles of herbs, kind face'),
    ('chin-bai', 'wchar', '1girl, card dealer woman, green visor, elegant dress, holding a fan of cards, confident smile'),
    ('mat-ung', 'wchar', '1boy, male focus, sharp-eyed young pickpocket, eagle feather in hat band, sly grin, patched coat'),
    ('ut-gan', 'wchar', '1girl, bold youngest daughter, red cowboy hat, freckles, determined grin, revolver on hip'),
    ('bon-thep', 'wchar', '1boy, male focus, stocky man, iron grey hair, square jaw, unflinching stare, steel buttons, thick coat'),
    ('tu-nhan', 'wchar', '1boy, male focus, lazy old man, long white beard, sleepy eyes, straw hat, sitting in a rocking chair on a porch'),
    ('hong-quan', 'wchar', '1girl, mature woman, saloon owner, wide pink hat with feathers, pearl necklace, warm laugh'),
    ('thay-dong', 'wchar', '1boy, male focus, fortune teller, many bead necklaces, scarf on head, mystic eyes, holding a crystal'),
    ('chi-dao', 'wchar', '1girl, knife woman, red bandana, holding a throwing knife, fierce eyes, leather vest, scar'),
    ('hai-lua', 'wchar', '1boy, male focus, farmer, straw hat, overalls, sunburnt cheerful face, holding a pitchfork'),
    ('be-le', 'wchar', '1boy, male focus, child, fast kid gunslinger, oversized cowboy hat, toy-sized revolver, cheeky grin'),
    ('ong-mo', 'wchar', '1boy, male focus, coal miner, head lamp on helmet, dusty face, pickaxe, black beard'),
    ('co-dan', 'wchar', '1girl, singer, holding a lute, flowing hair, flower behind ear, saloon stage lights'),
    ('lao-san', 'wchar', '1boy, male focus, old hunter, fur coat, coonskin cap, weathered face, rifle'),
    ('chu-tiem', 'wchar', '1boy, male focus, shopkeeper, round glasses, apron, sleeve garters, pencil behind ear, friendly'),
    ('ke-la', 'wchar', '1boy, male focus, mysterious stranger in black, black hat, black mask over lower face, cold eyes'),
    ('ba-goa', 'wchar', '1girl, widow in black, black lace veil over face, black dress, pale skin, red lips, revolver'),
    ('cuoi-khay', 'wchar', '1boy, male focus, smirking gunman, crooked smirk, toothpick, tilted hat, twin revolvers'),
    ('so-hien', 'wchar', '1girl, gentle nun healer, simple hood, soft smile, holding bandages and a small medicine box'),
]
G['mtchar2'] = [
    ('lao-tho', 'wchar', '1boy, male focus, very old man, wrinkled face, white stubble, carrying an enormous overloaded backpack piled high with pots and bundles, leather straps over his shoulders, wide brim hat, tired smile'),
]
G['mtcard2'] = None  # placeholder, filled below
G['mtrole'] = [
    ('sheriff', 'wsq', 'shiny gold sheriff star badge, five-pointed star in a circle'),
    ('deputy', 'wsq', 'silver deputy star badge, six-pointed star'),
    ('outlaw', 'wsq', 'red bandana outlaw mask, folded red cloth with paisley pattern'),
    ('traitor', 'wsq', 'green snake coiled, hissing, forked tongue'),
]
G['mtcard'] = [
    ('shot', 'wobj', 'revolver firing, muzzle flash, smoke'), ('dodge', 'wobj', 'cowboy hat flying, bullet streak passing by, dust cloud from a dive'),
    ('beer', 'wobj', 'foaming wooden beer mug'), ('saloon', 'wobj', 'swinging saloon doors, warm light and confetti behind them'),
    ('store', 'wobj', 'market stall with goods, crates, striped awning'), ('duel', 'wobj', 'two revolvers facing each other at high noon, sun'),
    ('volley', 'wobj', 'hail of bullets flying, many bullet streaks'), ('ambush', 'wobj', 'glowing eyes peeking out of a desert bush'),
    ('steal', 'wobj', 'hand lifting a coin purse'), ('sabot', 'wobj', 'hammer smashing a wooden crate, splinters'),
    ('mail', 'wobj', 'parcel wrapped with string and an envelope with wax seal'), ('coach', 'wobj', 'mail stagecoach with horses'),
    ('jail', 'wobj', 'iron jail cell bars, keys on a ring'), ('dyn', 'wobj', 'bundle of dynamite sticks with a lit sparking fuse'),
    ('barrel', 'wobj', 'wooden water barrel, water splashing'), ('scope', 'wobj', 'brass spyglass telescope'),
    ('horse', 'wobj', 'black horse rearing'), ('w1', 'wobj', 'two small revolvers crossed'),
    ('w2', 'wobj', 'silver engraved revolver'), ('w3', 'wobj', 'short carbine rifle'),
    ('w4', 'wobj', 'long hunting rifle'), ('w5', 'wobj', 'rifle with a long scope'),
    ('whiskey', 'wobj', 'amber whiskey bottle with a cork'), ('trap', 'wobj', 'open iron jaw trap'),
    ('hide', 'wobj', 'cowboy hat peeking over a big rock'), ('knife', 'wobj', 'thrown knife spinning, motion lines'),
    ('shotgun', 'wobj', 'double-barrel shotgun'), ('swap', 'wobj', 'two hands trading a pouch and a bottle'),
    ('fire', 'wobj', 'wooden storehouse on fire, flames, smoke'), ('back', 'wobj', 'ornate card back, sheriff star inside a circle, rope border, symmetrical, red and gold'),
]
G['mtevent'] = [
    ('calm', 'wevent', 'calm still day, clear sky, windmill not moving, peaceful'), ('heat', 'wevent', 'scorching sun, heat haze, cracked ground'),
    ('rain', 'wevent', 'first rain of the season, rain shower over the town, puddles'), ('dust', 'wevent', 'huge dust storm sweeping over the town, tumbleweeds'),
    ('fest', 'wevent', 'town fair, bunting flags, lanterns, stalls'), ('moon', 'wevent', 'blood red full moon over the desert, night'),
    ('sunday', 'wevent', 'small wooden chapel with a church bell, quiet sunday morning'), ('rail', 'wevent', 'new railroad tracks stretching to the horizon, steam train far away'),
    ('snake', 'wevent', 'rattlesnake coiled on sand, rattling tail, close-up'), ('brew', 'wevent', 'hidden moonshine still, copper pot, barrels in a shed'),
    ('drought', 'wevent', 'drought, dry riverbed, dead tree, cow skull'), ('bounty', 'wevent', 'blank wanted poster nailed to a wooden wall, bullet holes'),
    ('dusk', 'wevent', 'blazing red sunset over the town, long shadows'),
]
G['mtitem'] = [
    ('whistle', 'wsq', 'brass train whistle'), ('tonic', 'wsq', 'small glass tonic bottle with a label-less cork, glowing liquid'),
    ('map', 'wsq', 'rolled treasure map with a red X'), ('bullet', 'wsq', 'shiny silver bullets'), ('spurs', 'wsq', 'pair of riding spurs'),
    ('charm', 'wsq', 'lucky horseshoe charm on a string'), ('lens', 'wsq', 'brass gun sight lens, round scope'),
    ('boots', 'wsq', 'snakeskin cowboy boots'), ('vest', 'wsq', 'cowhide leather vest'),
]
G['mthome'] = [('home', 'wfull', 'saloon, cactus, wooden boardwalk, red sunset sky, a sheriff star glinting on a post, dusty street')]
G['mtfx'] = [
    ('muzzle', 'wfx', 'muzzle flash, bright yellow orange gunfire burst with small smoke puff'),
    ('streak', 'wfx', 'single bullet streak, glowing horizontal motion trail, side view'),
    ('hit', 'wfx', 'impact burst, red dust puff explosion, small debris'),
    ('dodge', 'wfx', 'motion swoosh curve with kicked up dust cloud'),
    ('splash', 'wfx', 'water splash, droplets, blue water burst'),
    ('boom', 'wfx', 'dynamite explosion, orange fireball, smoke and flying debris'),
    ('heal', 'wfx', 'foam and golden sparkles rising, bubbles'),
    ('confetti', 'wfx', 'colorful confetti burst, paper streamers'),
    ('hat', 'wfx', 'cowboy hat falling, dust cloud, warm rim light'),
    ('bars', 'wfx', 'iron jail bars slamming, motion lines, metallic glint'),
    ('check-ok', 'wfx', 'warm red heart glow, soft radiant light'),
    ('check-fail', 'wfx', 'red flash burst, cracked energy'),
    ('duel', 'wfx', 'two crossed muzzle flashes, sparks'),
    ('volley', 'wfx', 'many small muzzle flashes scattered, sparks'),
    ('ambush', 'wfx', 'dark bush with two glowing yellow eyes'),
    ('tumbleweed', 'wfx', 'rolling tumbleweed with dust trail, warm light'),
    ('dust', 'wfx', 'swirling sandstorm dust cloud, orange'),
    ('redmoon', 'wfx', 'blood red full moon glow, red halo'),
    ('coin', 'wfx', 'gold coin glint, sparkle star, shine'),
    ('win-law', 'wfx', 'shining gold sheriff star badge, radiant rays'),
    ('win-outlaw', 'wfx', 'red bandana fluttering in the wind'),
    ('win-traitor', 'wfx', 'green snake coiled, glowing eyes'),
]

G['mtevent2'] = [
    ('dust', 'wevent2', 'giant wall of orange sand storm engulfing a wooden frontier town, flying dust, tumbleweeds blown by wind, low visibility'),
    ('rain', 'wevent2', 'heavy rain pouring over a wooden frontier town main street, rain streaks, puddles, dark storm clouds, wet boardwalk'),
    ('heat', 'wevent2', 'blazing white hot sun high in the sky, shimmering heat haze, cracked dry earth, bleached cattle skull, wilting cactus'),
    ('snake', 'wevent2', 'close-up of a coiled rattlesnake on desert sand, raised rattle tail, hissing open mouth, sharp fangs, desert rocks'),
]
G['mtfx2'] = [
    ('ambush', 'wfx', 'two glowing yellow eyes peering out from dark leaves of a bush, glowing eyes in darkness, rim lit leaves'),
    ('bars', 'wfx', 'glowing silver iron jail bars, vertical metal bars with a crossbar, bright metallic highlights, impact sparks'),
    ('hat', 'wfx', 'brown cowboy hat tumbling in the air, rim lit, glowing warm edges, dust trail'),
]
G['mtcard2'] = [x for x in G['mtcard']]
G['mtevent3'] = [('dust', 'sevent', 'a massive wall of orange dust storm swallowing a small wooden wild west town, swirling sand, tumbleweeds blowing in the wind, low visibility')]
G['mtfix'] = [
    ('trap', 'sobj', 'an open steel bear trap with jagged teeth and a chain, jaw trap lying on sand'),
    ('tonic', 'ssq', 'a small blank glass bottle of glowing amber tonic with a cork stopper, no label, plain glass'),
    ('outlaw', 'ssq', 'a red paisley bandana neckerchief tied in a knot, folded red cloth, outlaw mask'),
]
G['mtcard3'] = [(k, 'sobj', 'a ' + p) for k, _, p in G['mtcard']]
G['mtrole3'] = [(k, 'ssq', 'a ' + p) for k, _, p in G['mtrole']]
G['mtitem3'] = [(k, 'ssq', 'a ' + p) for k, _, p in G['mtitem']]
G['mtrole2'] = [x for x in G['mtrole']]
G['mtitem2'] = [x for x in G['mtitem']]

G['wfx'] = [  # ids read by public/fx-werewolf.js through public/img/fx/manifest.js (FX_IMG)
    ('win_village', 'sfull', 'crowd of medieval villagers seen from behind cheering with raised arms in a village square at sunrise, lanterns, bunting, golden warm light, thatched cottages'),
    ('win_other', 'sfull', 'a lone hooded figure seen from behind standing on a bare hill under a vast purple twilight sky, swirling violet clouds, quiet and eerie, small silhouette'),
    ('moon', 'sfx', 'a full moon with craters, pale warm white, soft glowing halo'),
    ('sun', 'sfx', 'a stylized golden rising sun disc with radiating rays of light, warm glow'),
    ('claw', 'sfx', 'three parallel glowing red claw scratch marks, diagonal slashes from top left to bottom right'),
    ('shield', 'sfx', 'a translucent glowing blue magic heater shield, front view, made of light, symmetrical'),
    ('splash_heal', 'sfx', 'a splash of glowing green liquid with flying droplets and sparkles'),
    ('smoke_poison', 'sfx', 'a billowing cloud of glowing purple poison smoke'),
    ('muzzle', 'sfx', 'a gunshot muzzle flash burst, star shaped, yellow white fire, sparks'),
]
G['wfxb'] = [
    ('moon', 'fxb', 'full moon, bright pale yellow white moon, perfect round disc, subtle light grey craters, soft halo, sky object, nothing else'),
    ('sun', 'fxb', 'sun, bright golden sun disc, perfect round disc, radiating sun rays, warm orange halo'),
    ('shield', 'fxb', 'single kite shield, translucent blue hologram shield, glowing cyan outline, front view, symmetrical, simple shape'),
]
G['wfxc'] = [
    ('shield', 'sfx', 'a single medieval heater shield made of bright blue neon light, luminous hologram, glowing blue energy filling the shield, simple clean shape, front view'),
]
G['wfxa'] = [
    ('claw', 'fxb', 'claw marks, three parallel diagonal slashes, glowing red scratch marks'),
    ('shield', 'fxb', 'shield, heater shield made of glowing blue light, translucent, front view, symmetrical'),
    ('smoke_poison', 'fxb', 'purple smoke cloud, billowing poison gas, glowing'),
    ('splash_heal', 'fxb', 'green liquid splash, glowing green water drops, sparkles'),
]

G['wfx2'] = [  # second batch of Ma Sói effect sprites (FX_IMG)
    ('medicine', 'sprop', 'a wooden mortar bowl filled with fresh green herbs and leaves, with a wooden pestle resting in it'),
    ('lens', 'sprop', 'a round violet magic lens, an ornate glowing purple ring with a completely empty black middle, thin circular frame'),
    ('crown', 'sprop', 'a small shiny golden royal crown with pointed tips and little gems, front view'),
    ('jester', 'sprop', 'a colorful jester hat with three floppy points and golden bells, red and green, front view'),
    ('medal', 'sprop', 'a round gold medal with an embossed star hanging from a red ribbon, front view'),
    ('fang', 'sprop', 'two broken white wolf fangs, large curved ivory canine teeth with cracked snapped ends'),
    ('orb', 'sprop', 'a glowing crystal ball on a small golden stand with one mystical eye inside the glass, violet and blue light'),
    ('ballot', 'sprop', 'a wooden ballot box with a narrow dark slot in its lid, seen from the front, iron corners'),
    ('gun', 'sprop', 'an antique flintlock pistol, side view, barrel pointing to the left, curved wooden grip at the lower right, brass fittings'),
    ('bear_sleep', 'sprop', 'a cute brown bear curled up asleep, closed eyes, peaceful, thick fluffy fur, lying down'),
]
G['wfx2b'] = [
    ('fang', 'swhite', 'two curved ivory animal teeth side by side, long pointed fangs broken in half with jagged cracked edges, separate loose teeth'),
    ('ballot', 'swhite', 'a simple closed wooden voting box seen straight from the front, a folded white paper ballot sliding into a slot on top'),
    ('orb', 'swhite', 'a crystal ball on a small golden stand, a large human eye with a violet iris floating inside the glass sphere'),
]
G['wfx2c'] = [
    ('fang', 'swhite', 'one single smooth curved ivory canine tooth, sabertooth fossil tooth, long pointed tip at the bottom, root at the top'),
]
G['mtfix3'] = [
    ('home', 'sfull', 'wide desert landscape at blazing red sundown, distant black silhouettes of a small wooden frontier town with a water tower and windmill on the horizon, tall cacti in the foreground, wagon wheel tracks, vintage western illustration'),
]
G['wfx2a'] = [
    ('lens', 'fxb', 'glowing purple magic ring, ornate circular frame, empty center, violet light'),
    ('bear_sleep', 'fxb', 'brown bear, sleeping, curled up, closed eyes, lying, fluffy, animal focus'),
    ('fang', 'fxb', 'two wolf fangs, broken tooth, ivory, crack'),
]
G['mtfix2'] = [  # Bụi Đỏ touch-ups: three gun cards that looked alike, and a street without shop signs
    ('shot', 'sobj', 'a single revolver seen from the side firing to the left, huge bright muzzle flash and a cloud of white gun smoke, bullet flying'),
    ('w1', 'sobj', 'two small pocket pistols crossed in an X shape, dark blued steel, pearl white grips'),
    ('w2', 'sobj', 'a long barrel silver revolver with floral engraving lying in a red velvet lined open wooden case'),
    ('home', 'sfull', 'dusty wild west frontier street at red sundown, wooden saloon with swinging doors and porch, cactus, water barrels, plain wooden walls without any signs, long shadows, vintage western illustration'),
]

G['vnrole'] = [  # 33 more Ma Sói roles, Vietnamese village and folklore -> ROLE_IMG
    ('attendant', 'vn', '1boy, child, servant boy, two small hair buns, double bun, simple brown tunic, carrying a wooden tea tray, bright curious eyes'),
    ('gossip', 'vn', '1girl, old woman, wrinkled cheerful granny, headscarf, brown blouse, holding a small tea cup, clay teapot, sly knowing smile, tea stall'),
    ('fortune', 'vn', '1boy, old man, blind fortune teller, round dark glasses, black turban, thin goatee, holding a small plate with ancient coins'),
    ('weigher', 'vn', '1girl, young woman, holding up brass balance scales, weighing scale, serious fair expression, dark green tunic, hair tied back'),
    ('geomancer', 'vn', '1boy, old man, long grey beard, black turban, holding a round wooden feng shui compass with glowing needle, dark blue robe'),
    ('watchman', 'vn', '1boy, adult man, village night watchman, conical straw hat, holding up a lantern, wooden staff, alert eyes, short beard'),
    ('trapper', 'vn', '1boy, adult man, rugged trapper, headband, fur vest, rope over shoulder, holding an iron jaw trap, scar on cheek'),
    ('dreamer', 'vn', '1girl, gentle ghost woman, translucent, pale glowing skin, long flowing white hair, white dress, drifting mist and clouds, floating sparkles, soft sad smile, closed eyes'),
    ('bodyguard', 'vn', '1boy, young soldier, small conical red hat with tassel, old fashioned guard uniform, red sash, holding a long spear, loyal determined look'),
    ('jailer', 'vn', '1boy, big stern man, bald, thick mustache, dark vest, holding a large iron ring of keys, prison bars in background'),
    ('martyr', 'vn', '1boy, noble young hero, calm resolute face, white headband, white tunic, hand on chest, stepping forward, wind blowing hair, dawn light on face'),
    ('assassin', 'vn', '1boy, masked assassin, black cloth mask over mouth, black hood, holding a thin dagger, sharp cold eyes, crouching in shadow'),
    ('pyro', 'vn', '1boy, young man, firecracker maker, strings of red firecrackers draped over shoulders, sparks, soot on cheeks, excited grin'),
    ('plague', 'vn', '1boy, sick pale villager, wrapped in a grey blanket, sunken tired eyes, greenish skin, sweat, shivering, sickly mist'),
    ('crier', 'vn', '1boy, town crier, small wooden slit drum, holding a wooden mallet, shouting, open mouth, patched brown clothes, headscarf'),
    ('sexton', 'vn', '1boy, dignified old man, keeper of a village temple, black turban, red ceremonial robe, holding incense sticks, incense smoke, temple gate behind'),
    ('scholar', 'vn', '1boy, old teacher, long white beard, black turban, black gauze robe, holding a calligraphy brush, sheet of paper, gentle strict face'),
    ('monk', 'vn', '1boy, kind elderly buddhist monk, shaved head, long white eyebrows, brown robe, wooden prayer beads, hands together, warm smile'),
    ('cook', 'vn', '1girl, cheerful middle-aged woman, street food seller, headscarf, conical straw hat on back, steaming bamboo basket of sticky rice, steam, rosy cheeks'),
    ('heir', 'vn', '1boy, young man, elegant silk tunic, holding a rolled document with a red wax seal, uncertain ambitious look, short black hair'),
    ('wrestler', 'vn', '1boy, huge muscular wrestler, broad shoulders, sleeveless vest, red waist sash, topknot, crossed arms, proud grin'),
    ('tempted', 'vn', '1boy, villager, half of the face in deep shadow with glowing yellow eye and wolf fang, other half normal human, torn expression, brown tunic'),
    ('warlock', 'vn', '1boy, old tribal sorcerer, face paint, feather and bone necklace, holding a gnarled wooden staff with glowing green gem, sinister smile'),
    ('creditor', 'vn', '1boy, fat greedy moneylender, thin mustache, rich brocade robe, abacus, strings of ancient coins, smug smile'),
    ('bettor', 'vn', '1boy, young gambler, messy hair, loose open collar shirt, tossing dice, dice in the air, reckless grin'),
    ('ghoul', 'vn', '1girl, eerie pale woman, very long black hair covering part of the face, glowing pale green eyes, white old dress, green mist, unsettling smile, ghost'),
    ('huli', 'vn', '1girl, fox spirit in human form, white fox ears, white fox tails behind her, elegant red and white silk dress, golden eyes, enchanting smile, foxfire'),
    ('tiger', 'vnbeast', 'tiger, majestic old tiger, scarred face, white whiskers, glowing amber eyes, face close-up, looking at viewer'),
    ('sheepwolf', 'vnbeast', 'wolf hiding under a fluffy white sheepskin, wolf in sheep clothing, wool hood over a grey wolf head, sly yellow eyes, toothy smirk'),
    ('alpha', 'vnbeast', 'wolf, huge black alpha wolf, battle scars over one eye, thick mane, glowing red eyes, snarling, standing on a rock, pack of wolves behind'),
    ('glutton', 'vnbeast', 'very fat round wolf, chubby brown wolf, drooling, tongue out, big belly, hungry eyes, holding a bone, funny'),
    ('toothless', 'vnbeast', 'old grey wolf, elderly, thin scruffy fur, cloudy eyes, toothless open mouth, gums, droopy ears, tired'),
    ('sleeper', 'vnbeast', 'wolf curled up asleep, sleeping wolf, closed eyes, covered with snow, snowflakes, winter, peaceful'),
]
G['vnrole2'] = [  # redo: the object each role is known for, weighted up
    ('weigher', 'vn', '1girl, young woman, (holding balance scale:1.4), (brass weighing scales with two hanging pans:1.4), scales in front of chest, serious fair expression, green tunic, hair tied back'),
    ('geomancer', 'vn', '1boy, old man, grey topknot hair, long grey beard, (holding a large round compass:1.4), (golden luopan disc with rings and needle:1.3), compass in front of chest, dark blue robe'),
    ('jailer', 'vn', '1boy, big stern man, bald, thick mustache, dark vest, (holding a big ring of iron keys:1.4), (keys:1.3), raised hand, iron prison bars behind'),
    ('pyro', 'vn', '1boy, young man, (strings of red firecrackers hanging around neck:1.4), (bundle of firecrackers:1.3), dynamite, lit fuse, sparks, soot on cheeks, excited grin, sleeveless brown vest'),
    ('plague', 'vn', '1boy, sick man, very pale skin, dark circles under eyes, (wrapped in a thick blanket:1.3), shivering, sweat, messy black hair, holding a steaming bowl, weak, sad'),
    ('crier', 'vn', '1boy, middle-aged man, mustache, headscarf, (beating a small drum:1.3), (holding drum and drumstick:1.3), shouting, open mouth, patched brown clothes'),
    ('sexton', 'vn', '1boy, old man, short white beard, grey hair, black flat round hat, red ceremonial robe, (holding three burning incense sticks with both hands:1.3), incense smoke, red temple gate behind'),
    ('monk', 'vn', '1boy, (very old man:1.4), (elderly, wrinkled face:1.3), bald, long white eyebrows, white beard, buddhist monk, brown robe, big wooden prayer beads, palms together, warm smile, closed eyes'),
    ('heir', 'vn', '1boy, young man, elegant dark silk tunic, (holding a rolled letter with a red wax seal:1.4), (scroll:1.2), uncertain ambitious look, black hair'),
    ('tempted', 'vn', '1boy, (half human half wolf face:1.4), split face, left half werewolf with grey fur and glowing yellow eye and fang, right half normal sad young man, brown tunic'),
    ('creditor', 'vn', '1boy, fat middle-aged man, greedy moneylender, thin mustache, round black hat, rich gold brocade robe, (holding a handful of gold coins:1.4), (pile of coins:1.2), smug smile'),
    ('sheepwolf', 'vnbeast', '(wolf wearing a sheep costume:1.4), (white curly sheep wool hood and fleece over its back:1.3), small sheep ears on the hood, grey wolf face peeking out, sly yellow eyes, toothy smirk'),
    ('toothless', 'vnbeast', '(old wolf:1.3), grey and white muzzle, thin ragged patchy fur, half-closed tired eyes, wrinkles, droopy ears, sunken cheeks, closed mouth, sitting, wooden walking stick beside it'),
]
G['vnrole3'] = [
    ('fortune', 'vnplain', '1boy, old man, blind fortune teller, small round black sunglasses, grey hair in a topknot, thin long goatee, plain brown tunic, (holding a plate with ancient square-holed coins:1.3), mysterious smile'),
    ('jailer', 'vnplain', '1boy, big stern man, bald, thick black mustache, dark vest, (holding one huge old iron key:1.4), (key:1.4), keyring, iron prison bars behind'),
]
G['wfx3b'] = [
    ('trap', 'swhite', 'antique foothold animal trap, open round steel jaws with sharp sawteeth, flat spring levers on both sides, short chain, top three-quarter view, engraving illustration'),
    ('trapc', 'swhite', 'cartoon steel bear trap, open jaws like a mouth full of pointed metal teeth, grey iron, game icon'),
    ('infect', 'fxb', 'glowing red oval bite wound mark, ring of red puncture holes, teeth marks, red glowing cracks spreading outwards'),
]
G['wfx3'] = [  # emblems and win backdrops for those roles -> FX_IMG
    ('jail', 'swhite', 'a small heavy iron prison gate with thick vertical bars and one big old padlock in the middle'),
    ('refuge', 'fxb', 'glowing golden temple gate, east asian temple entrance with curved roof, warm holy light streaming out of the open door, symmetrical'),
    ('trap', 'fxb', 'iron bear trap with sharp jagged teeth snapping shut, metal jaws, sparks'),
    ('trapb', 'swhite', 'a hunting leg-hold trap, two curved steel jaws with big triangular teeth standing open, short chain'),
    ('gorge', 'fxb', 'wolf mouth close-up, wide open jaws, huge sharp white fangs, red glowing throat, only the mouth'),
    ('infect', 'fxb', 'glowing red bite mark, two curved rows of tooth punctures, red venom veins spreading, magic curse mark'),
    ('ghoul', 'fxb', 'ghostly green hand reaching out, spectral glowing skeletal hand with long fingers, green mist'),
    ('stab', 'swhite', 'a single slim curved dagger flying diagonally, blade pointing to the lower left, wrapped handle, thin silver motion lines'),
    ('dream', 'fxb', 'glowing crescent moon resting on a fluffy blue dream cloud, small stars, sparkles, soft light'),
    ('win_ghoul', 'sfull', 'eerie old vietnamese village at night drowned in glowing green mist, a pale long haired ghost woman seen from behind standing far away in the middle of the road, dead trees'),
    ('win_tiger', 'sfull', 'a majestic old tiger standing on a rocky cliff above a small thatched village at night, huge orange moon behind it, bamboo forest'),
    ('win_huli', 'sfull', 'a white fox with many tails sitting on a temple roof under a big pink moon, floating blue foxfire flames, cherry petals, night village below'),
]

G['vfx'] = [  # second batch read by public/fx-ws-village.js
    ('tiger', 'fxb', 'roaring tiger head, front view, symmetrical, open mouth, big fangs, fierce glowing eyes, orange and black fur, (tiger:1.3), animal focus'),
    ('ghoul', 'fxb', '(severed flying ghost head:1.3), pale woman head only, no body, very long flowing black hair, glowing green ribbons trailing down from the neck, green spectral light, floating, eerie'),
    ('cloud', 'fxb', '(ring of fluffy clouds:1.3), pale lavender dream cloud wreath, empty black center, soft glow, tiny stars'),
    ('eye', 'fxb', '(single giant eye:1.4), one mystic glowing blue eye, golden eyelid ornament, magic iris with runes, centered, all-seeing eye'),
    ('temple', 'swhite', 'front view of an old vietnamese village communal house, wide sweeping curved red tile roof with upturned corners, wooden pillars, one open doorway in the center, stone steps, symmetrical'),
    ('home', 'swhite', 'front view of a small vietnamese thatched roof cottage, bamboo walls, dark wooden door in the center, two square windows glowing with warm light, symmetrical'),
    ('spear', 'swhite', 'one single long spear standing upright, steel leaf shaped blade at the top, red tassel under the blade, straight brown wooden shaft'),
    ('sticks', 'swhite', 'a red bamboo cup filled with long thin fortune telling sticks fanning out of the top, chinese kau cim container'),
    ('stick', 'swhite', 'one single long flat bamboo stick standing upright, upper tip painted red, plain, vertical'),
    ('compass', 'swhite', 'a round flat wooden feng shui compass seen straight from above, rings of small carved marks around the rim, plain empty cream colored center, dark red wood'),
    ('lantern', 'swhite', 'one round red silk lantern hanging from a short hook, glowing warm light, golden tassel'),
    ('dagger', 'swhite', 'one dagger pointing straight down, vertical, blade at the bottom, golden crossguard, dark red wrapped handle on top with a red gem'),
    ('cracker', 'swhite', 'a hanging string of red firecrackers, two columns of red paper tubes tied on one cord, golden fuse on top, vertical'),
    ('tail', 'swhite', 'one single fluffy orange fox tail standing upright, white tip at the top, isolated tail only, no fox'),
    ('scroll', 'sorange', 'one rolled up old paper scroll tied with a red ribbon and a big red wax seal, diagonal'),
    ('plate', 'sorange', 'a round blue and white porcelain plate seen from slightly above with four old bronze coins with square holes on it'),
    ('bowl', 'sorange', 'one upside down blue and white porcelain bowl, dome shape, foot ring on top, blue flower pattern'),
    ('beads', 'swhite', 'a closed circle necklace of dark brown wooden buddhist prayer beads seen from above, empty middle, one red tassel at the bottom'),
    ('block', 'swhite', 'a round hollow wooden temple block, wooden fish percussion instrument, reddish brown, dark slit in the front'),
    ('mallet', 'swhite', 'one wooden drum mallet standing upright, round padded head at the top, thin straight handle below'),
    ('basket', 'sorange', 'one empty round woven bamboo steamer basket seen from above at an angle, nothing inside'),
    ('cup', 'sorange', 'one small blue and white porcelain tea cup full of hot green tea, curls of white steam'),
    ('fang2', 'fxb', 'two sharp white upper fangs side by side, vampire fangs, pointing down, red drops dripping from the tips, glossy ivory, only teeth'),
]


def make(group, seeds, keys=None):
    jobs = []
    for key, kind, p in G[group]:
        if keys and key not in keys:
            continue
        w, h, style, xneg = KINDS[kind]
        sd = kind.startswith('s') and kind != 'scene'
        for s in seeds:
            if sd:  # SDXL base: plain sentences, no danbooru quality tags
                jobs.append({'out': f'{OUT}/raw/{group}/{key}_{s}.png', 'pos': f'{p}, {style}', 'neg': xneg + 'text, letters, watermark, signature, logo, blurry, lowres, jpeg artifacts, frame, border, ugly',
                             'seed': s, 'w': w, 'h': h, 'ckpt': 'sd_xl_base_1.0.safetensors', 'steps': 30, 'cfg': 6.5,
                             'sampler': 'dpmpp_2m', 'sched': 'karras', 'group': group, 'key': key, 'kind': kind})
                continue
            jobs.append({'out': f'{OUT}/raw/{group}/{key}_{s}.png', 'pos': f'{p}, {style}, {Q}', 'neg': xneg + BASE_NEG,
                         'seed': s, 'w': w, 'h': h, 'ckpt': 'animagine-xl-4.0-opt.safetensors', 'steps': 28, 'cfg': 5.0,
                         'sampler': 'euler_ancestral', 'sched': 'normal', 'group': group, 'key': key, 'kind': kind})
    return jobs


if __name__ == '__main__':
    g, rest = sys.argv[1], sys.argv[2:]
    seeds = [int(a) for a in rest if a.isdigit()]
    keys = [a for a in rest if not a.isdigit()] or None
    groups = list(G) if g == 'all' else g.split(',')
    jobs = [j for gr in groups for j in make(gr, seeds, keys)]
    path = f'{OUT}/jobs2_{g.replace(",", "-")}_{"_".join(map(str, seeds))}{"_" + "-".join(keys) if keys else ""}.json'
    json.dump(jobs, open(path, 'w', encoding='utf-8'), indent=1)
    print(path, len(jobs))
