"""The figures that stand on the Cá Ngựa and Cờ Tỷ Phú boards, as small toys of plastic: people, riders, buildings, and the land
in the middle of Cờ Tỷ Phú. Painted by paint2.py from words alone, cut out and packed by pack_figures.py."""
LOOK = 'smooth glossy plastic, vibrant colours, soft studio light, highly detailed, pixar style render, centered, one single {} alone, plain light grey background'
TOY = 'cute chibi 3d character, collectible vinyl toy figurine, big head, small body, full body from head to feet, standing, three quarter view seen slightly from above, friendly smile, ' + LOOK.format('figure')
RIDER = 'cute chibi 3d collectible vinyl toy figurine of a heroic young rider sitting on a small sturdy horse, whole horse with four legs visible, side three quarter view seen slightly from above, horse trotting to the left, ' + LOOK.format('figure')
HOUSE = 'cute small 3d toy building, collectible vinyl miniature, whole building, front three quarter view seen slightly from above, ' + LOOK.format('building')
NEG = 'text, letters, watermark, logo, cropped, cut off, close-up, portrait, two people, crowd, multiple views, scenery, realistic photo, blurry, lowres, deformed, extra limbs, extra fingers, ugly, dark, kimono, robe, top hat, monocle'
HNEG = 'text, letters, sign with writing, watermark, logo, cropped, cut off, people, multiple views, several buildings, landscape, realistic photo, blurry, lowres, deformed, ugly, dark, chinese temple, pagoda'
FIGURE = {
    'co': 'a cheerful vietnamese country woman wearing a pale yellow pointed conical straw hat, plain purple long sleeved button blouse and wide black trousers, sandals, holding a basket of fruit',
    'di': 'a plump funny middle aged auntie with pink hair curlers, matching floral pyjama shirt with buttons and long floral pyjama trousers, plastic sandals, holding a fan of green banknotes',
    'cap': 'a confident young vietnamese businessman with short black hair and glasses, navy blue suit, red tie, holding a brown briefcase',
    'phuot': 'a vietnamese backpacker man with a green jacket, huge orange backpack, cap, camera hanging on his neck',
    'trau': 'a vietnamese farmer man with a straw conical hat and brown clothes, sitting on the back of a friendly grey water buffalo with curved horns',
    'xich': 'a vietnamese cyclo driver man with a green helmet and blue shirt, riding a red three wheeled cyclo rickshaw',
}
BUILDING = {
    1: 'a tiny wooden street drink stall with a red and white striped awning, a counter with coconuts and drinks, two plastic stools',
    2: 'a small cosy two storey guest house with cream walls, orange tiled roof, balcony with flowers, wooden door',
    3: 'a tall narrow modern hotel of six floors, light blue walls, many windows, golden entrance canopy, flag on the roof',
    4: 'a grand luxury resort palace with three golden towers, big glass windows, palm trees and a round swimming pool in front',
}
# ---------- For sale (public/cosmetics-list.js) ----------
PERSON = {
    'hoc-tro': 'a cheerful asian schoolboy, white shirt, navy shorts, red neck scarf, yellow school bag',
    'banh-mi': 'a smiling vietnamese street vendor girl with an apron, holding a big basket of crusty baguettes',
    'dau-bep': 'a chubby happy chef with a tall white chef hat and white jacket, holding a steaming bowl of noodle soup',
    'ngu-dan': 'a fisherman with a blue raincoat and straw hat, holding a big silver fish and a fishing rod',
    'phi-cong': 'an airplane pilot with captain hat, aviator sunglasses, brown leather jacket and white scarf',
    'ca-si': 'a pop star singer boy with shiny purple sequin jacket, star shaped sunglasses, holding a golden microphone',
    'phi-hanh-gia': 'an astronaut in a white and orange space suit with a round glass helmet, small jet pack glowing blue',
    'mua-lan': 'a dancer inside a colourful red and golden lion dance costume, big furry lion head with huge eyes, red fluffy trousers',
    'vua-rong': 'a smiling young asian emperor, yellow silk robe with a golden dragon embroidered on the chest, black and gold imperial crown hat, jade belt, round human ears',
    'ro-bot': 'a friendly golden robot with glowing cyan eyes, polished gold armor plates, diamond core in the chest',
}
MOUNT = 'sitting on {}, the whole animal with all its legs visible, side three quarter view seen slightly from above, walking to the left, '
RIDERS = {
    'chan-trau': ('a little asian farm boy with a straw hat playing a bamboo flute', 'a small brown pony'),
    'tho-san': ('a forest hunter with a green hooded cloak, bow and quiver', 'a dark brown horse with leaf ornaments'),
    'cao-boi': ('a cowboy with a brown cowboy hat, red bandana, swinging a lasso', 'a white and brown spotted horse'),
    'hiep-si': ('a knight in shining silver armor with a blue plume and a lance', 'a white horse wearing silver armor and blue cloth'),
    'nu-tuong': ('an asian warrior girl in golden armor with a red cape and a raised sword', 'a small grey elephant with a red and gold saddle cloth'),
    'phu-thuy': ('a little witch with a purple pointed hat and a star wand', 'a black horse with glowing purple mane'),
    'ky-lan': ('a prince boy with black hair, golden crown and purple royal suit', 'a small sturdy white unicorn with a pink and blue mane and golden horn'),
    'bach-ho': ('a warrior boy with black hair, brown fur coat and red scarf', 'a big white tiger with black stripes and blue collar'),
    'ngua-sat': ('a warrior boy with black hair in shiny golden armor and red cape', 'a small sturdy black armored horse with orange mane and orange tail'),
    'cuoi-rong': ('a knight boy in red and golden armor holding a sword', 'a golden dragon with a red mane'),
}
SETS = {
    'nam': ['a tiny red mushroom snack stall with a small counter', 'a cute mushroom house with red spotted roof, round door', 'a tall house of three stacked mushrooms with many little windows', 'a giant mushroom palace with many red and golden caps, lanterns and a pond'],
    'pho-co': ['a tiny bamboo tea stall with straw roof and lanterns', 'an old yellow town house with brown tiled roof and wooden shutters, flowers', 'a tall old yellow merchant house of three floors with red silk lanterns and curved tiled roof', 'a grand wooden asian communal house with sweeping curved red roofs, golden dragons, stone lions and lotus pond'],
    'keo-ngot': ['a tiny candy stall with a striped lollipop roof', 'a gingerbread house with white icing and candy cane pillars', 'a tall layered birthday cake building with windows, cream and cherries', 'a pink candy castle with ice cream cone towers, chocolate river and lollipop trees'],
    'lang-tuyet': ['a tiny wooden hot chocolate stall covered with snow, warm lights', 'a small log cabin with thick snow on the roof, warm windows, pine tree', 'a tall alpine chalet hotel of four floors with snow, warm windows', 'a sparkling blue ice palace with crystal towers and frozen pond'],
    'vu-tru': ['a tiny futuristic vending kiosk with neon cyan lights and a small dish antenna', 'a round white moon base dome house with glowing blue windows', 'a tall white and cyan futuristic tower with neon rings', 'a big futuristic space port palace with glowing purple domes, rings and a small rocket'],
    'hoang-cung': ['a tiny golden pavilion stall with red curtains', 'a small golden palace house with red pillars and curved golden roof', 'a tall golden pagoda tower of five floors with red pillars and jade roof edges', 'a magnificent golden imperial palace with many curved roofs, dragon statues, red stairs and glowing gems'],
}
BARN = {
    'rom': 'a small straw roofed wooden horse stable with hay bales and open door',
    'nha-san': 'a small wooden stilt house with palm leaf roof and ladder',
    'coi-xay': 'a cute wooden windmill with four white sails, stone base',
    'thanh-da': 'a small grey stone fortress tower with battlements, wooden gate and red flag',
    'lau-may': 'a small white fairy castle with blue pointed roofs standing on a fluffy cloud',
    'dien-rong': 'a small golden palace gate with curved red roofs and two golden dragons coiled round the pillars, glowing',
}
S = {'w': 1024, 'h': 1024}
DARK = {'ky-lan'}  # white ones are easier to cut out of a dark backdrop
SALE = {
    **{f'ban-nv-{k}': {'pos': f'{v}, {TOY}', 'neg': NEG, **S} for k, v in PERSON.items()},
    **{f'ban-ky-{k}': {'pos': f'cute chibi 3d collectible vinyl toy figurine, {a}, riding on the back of {b}, the rider sits in the saddle on top with big head and face clearly visible, {MOUNT.format(b)}{LOOK.format("figure").replace("light grey", "dark teal" if k in DARK else "light grey")}', 'neg': NEG + ', many figures, collage, animal without rider, empty saddle', **S} for k, (a, b) in RIDERS.items()},
    **{f'ban-nha-{k}-{i + 1}': {'pos': f'{v}, {HOUSE}', 'neg': HNEG.replace(', chinese temple, pagoda', ''), **S} for k, l in SETS.items() for i, v in enumerate(l)},
    **{f'ban-chuong-{k}': {'pos': f'{v}, {HOUSE}', 'neg': HNEG.replace(', chinese temple, pagoda', ''), **S} for k, v in BARN.items()},
}
PICTURES = {
    **SALE,
    **{f'nv-{k}': {'pos': f'{v}, {TOY}', 'neg': NEG, **S} for k, v in FIGURE.items()},
    'ky-si': {'pos': f'{RIDER}, rider in red ancient vietnamese warrior tunic with red headband and cape, bright red saddle blanket, red colour theme', 'neg': NEG, **S},
    **{f'nha-{k}': {'pos': f'{v}, {HOUSE}', 'neg': HNEG, **S} for k, v in BUILDING.items()},
    'dat-nuoc': {'pos': 'miniature diorama landscape seen straight from above, winding turquoise river through green rice terraces, small limestone mountains, pine forest, beach with palm trees and blue sea with tiny islands and wooden boats, smooth toy plastic model, soft light, calm muted colours, fills the whole picture', 'neg': 'text, letters, map labels, country borders, people, big buildings, horizon, sky, frame, watermark, blurry, dark, cluttered', **S},
}
