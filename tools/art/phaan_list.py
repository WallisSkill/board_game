"""Phá Án: what paint2.py paints, all SDXL base and from words alone. Everything looks as if the squad's own sketch artist had
made it: ink line and watercolour on cream paper. No photographs, so nobody in them can be taken for a real person."""
FACE = 'ink line and loose watercolour portrait sketch on cream paper, head and shoulders, facing the viewer, muted colours, visible brush strokes, plain pale background, courtroom sketch artist style, expressive, '
FNEG = 'photo, photorealistic, 3d render, text, letters, signature, watermark, frame, border, two people, hands, deformed, extra fingers, blurry, anime, cartoon, conical hat, hat'
PLACE = 'ink line and watercolour sketch, cinematic composition, muted teal and ochre colours, dramatic light, visible brush strokes, detailed drawing by a crime scene sketch artist, nobody there, '
PNEG = 'photo, photorealistic, 3d render, text, letters, numbers, signature, watermark, frame, border, people, person, blurry, lowres, deformed, gore, blood'
PICTURES = {}


def face(key, who):
    PICTURES[key] = {'pos': FACE + who, 'neg': FNEG, 'w': 896, 'h': 1152}


def place(key, what, w=1216, h=832):
    PICTURES[key] = {'pos': PLACE + what, 'neg': PNEG, 'w': w, 'h': h}


# The gold shop
face('vang-thoai', 'a stout sixty year old Vietnamese shop owner, short grey hair, white moustache, worried frown, light blue short sleeved shirt')
face('vang-le', 'a fifty seven year old Vietnamese woman, hair in a neat bun, jade earrings, tight lips, purple silk blouse')
face('vang-quan', 'a thirty five year old Vietnamese man, slick black hair, tired eyes, clean shaven, no beard, open collar white shirt, uneasy look')
face('vang-khanh', 'a thirty three year old Vietnamese goldsmith, thin clean shaven face, no beard, messy hair, magnifier glasses pushed up on the forehead, brown work apron')
face('vang-diem', 'a twenty six year old Vietnamese shop assistant woman, long black hair in a low ponytail, calm polite face, pale yellow blouse')
place('vang-tiem', 'inside a small old town gold jewellery shop at dawn, glass counters with velvet trays, one empty red velvet tray on the counter, an open heavy steel safe at the back, metal shutter half raised with morning light coming in')
# The table everything lies on
PICTURES['ban'] = {'pos': 'dark walnut wood plank texture seen exactly from above, flat surface filling the whole picture, horizontal grain, old scratches, one faint coffee ring, warm light from the upper left, dark vignette, gouache painting, muted brown',
                   'neg': 'text, letters, furniture, desk, table legs, drawers, room, wall, lamp, book, paper, people, hands, objects, frame, border, watermark, perspective, horizon', 'w': 1344, 'h': 768}
PICTURES['bia'] = {'pos': 'ink and gouache painting, a detective desk at night seen from a low angle, a green banker lamp glowing on the right, stacks of old case folders tied with string, a magnifying glass, a cup of black drip coffee, rain on the dark window behind with blurred lights of a small Vietnamese town, moody teal and amber, dramatic, detailed board game art',
                   'neg': 'text, letters, numbers, signature, watermark, frame, border, people, person, photo, 3d render, blurry, lowres, deformed', 'w': 1344, 'h': 768}
