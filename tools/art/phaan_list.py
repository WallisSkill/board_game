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


NIGHT = 'gouache and ink painting of a very dark night scene, deep blue and black, strong contrast, visible brush strokes, detailed drawing by a crime scene sketch artist, nobody there, '


def night(key, what):
    PICTURES[key] = {'pos': NIGHT + what, 'neg': PNEG + ', daylight, bright sky, white background, paper margin', 'w': 1216, 'h': 832}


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
place('vang-dinh', 'the courtyard of an old Vietnamese village temple at night during a feast, red lanterns, long tables with bowls and glasses, curved tiled roof, a big round wall clock beside the wooden door')

# The birthday meal
face('tho-hien', 'a fifty two year old Vietnamese country woman, tired kind face, greying hair tied back, brown cotton blouse')
face('tho-tan', 'a forty eight year old Vietnamese man, broad sunburnt face, short hair, moustache, unbuttoned checked shirt, a little red in the face')
face('tho-hanh', 'a forty five year old Vietnamese woman, short permed hair, red lipstick, gold necklace, green flowered blouse, sharp eyes')
face('tho-bao', 'a twenty four year old Vietnamese student, round glasses, neat side parted hair, clean shaven, white t-shirt under an open blue shirt')
face('tho-liem', 'a thirty nine year old Vietnamese male nurse, lean clean shaven face, white medical coat, stethoscope around the neck, gentle eyes')
place('tho-bia', 'an old wooden house in the Mekong delta seen from its front yard at noon, a long feast table with bowls, tea cups and red paper banners under the tiled porch, coconut palms, long shadows, uneasy silence')
place('tho-vong', 'a middle aged man asleep in a hammock between two coconut palms in the front yard of an old tiled roof farm house, a straw hat over his face, empty glasses on the ground, noon light')
PICTURES['tho-vong']['pos'] = PICTURES['tho-vong']['pos'].replace('nobody there, ', '')
PICTURES['tho-vong']['neg'] = PNEG.replace('people, person, ', '') + ', sea, beach'

# The villa without light
face('dien-khoi', 'a thirty eight year old Vietnamese man, stubble, expensive wrinkled grey jacket, dark rings under the eyes, bitter smile')
face('dien-van', 'a forty four year old Vietnamese housekeeper, hair in a tight bun, high collar dark dress, calm and strict face')
face('dien-phuc', 'a fifty eight year old Vietnamese clock repairer, white hair, thick glasses, small grey beard, brown waistcoat, his arm in a white sling')
face('dien-kha', 'a thirty one year old Vietnamese male secretary, clean shaven narrow face, thin metal glasses, slicked hair, black turtleneck, polite cold look')
face('dien-sau', 'a fifty year old Vietnamese gardener, weathered brown face, grey stubble, khaki work shirt, a scar on the cheek')
night('dien-bia', 'a lonely French colonial villa on a pine covered hill in a thunderstorm, a bolt of lightning behind it, all windows black but one with weak candle light, bent trees, heavy rain')

# The real sword
face('guom-nhan', 'a sixty year old Vietnamese theatre owner, bald on top with long grey side hair, plump cheeks, silk scarf, beige suit, worried eyes and a salesman smile')
face('guom-phung', 'a thirty six year old Vietnamese opera actress, white stage make-up, red painted lips, black hair with pearl ornaments, sad proud look, white mourning costume')
face('guom-dat', 'a twenty nine year old handsome Vietnamese opera actor, light stage make-up, strong eyebrows, clean shaven, blue embroidered costume collar')
face('guom-loc', 'a fifty two year old Vietnamese stage hand, thin face, grey crew cut, faded black t-shirt, pencil behind the ear')
face('guom-cuc', 'a twenty seven year old Vietnamese make-up artist woman, short bob hair, apron with brushes, freckles, curious look')
night('guom-bia', 'close view of one old sword with a red cord hilt lying on the wooden boards of an empty theatre stage in a pool of red light, red curtain behind, darkness around')
place('guom-dien', 'inside the dark main hall of a Vietnamese village temple, a red and gold altar with incense smoke, a wooden rack with two old swords in front of it, candles')
place('guom-hoatrang', 'a small theatre dressing room, a mirror with light bulbs, powder boxes and brushes, white silk mourning costume on a hanger, headdresses on stands')

# Carriage 7
face('tau-hung', 'a forty seven year old Vietnamese antique dealer, grey goatee, brown leather jacket, jade ring on a cord around the neck, amused look')
face('tau-tram', 'a thirty one year old Vietnamese woman, museum restorer, hair pinned up with a pencil, light grey blouse, tired eyes, pale')
face('tau-an', 'a twenty two year old Vietnamese male student, messy hair, headphones around the neck, yellow hooded sweater, sleepy face, clean shaven')
face('tau-luc', 'a thirty five year old Vietnamese train attendant, dark blue uniform jacket with brass buttons, clean shaven square face, no hat')
face('tau-sang', 'a fifty four year old Vietnamese market trader woman, checked scarf around the neck, loud friendly face, brown skin, gold tooth, violet blouse')
night('tau-bia', 'a night train with warm lit windows standing at a small rainy station, wet platform with reflections, one lamp, a glowing kiosk, steam and mist')
place('tau-ong', 'a black lacquered bamboo scroll tube lying open on a train berth with white sheets, a rolled up newspaper sticking out of it, morning light through a train window')

# The lighthouse
face('den-thuan', 'a fifty five year old Vietnamese lighthouse keeper, grey short beard, deep wrinkles, navy blue wool sweater, heavy eyelids')
face('den-dong', 'a thirty four year old Vietnamese man, tanned, strong jaw, clean shaven, orange waterproof jacket, tired but honest look')
face('den-man', 'a forty year old Vietnamese cook woman, round face, hair in a loose braid, white apron over a blue blouse')
face('den-dung', 'a forty five year old Vietnamese fish farmer, dark sunburnt skin, curly hair, thick moustache, faded green tank top')
face('den-viet', 'a thirty year old Vietnamese engineer, square black glasses, short beard, grey windbreaker, intelligent look')
night('den-bia', 'a tall white lighthouse on a rocky island in thick fog, its lamp unlit and black, black sea, a small boat without lights at a wooden jetty, faint moonlight')
place('den-ung', 'close view of a pair of tall wet black rubber boots standing on the wooden floor beside an iron bed, wet sand and blue liquid stains around them')
