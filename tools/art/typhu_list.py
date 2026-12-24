"""Cờ Tỷ Phú: what paint2.py paints. Our own words, a travel through Vietnam; the sketches are the page's own drawings
(typhu_sketches.mjs), painted over very freely (den 0.8 and more), or the picture stays as flat as the drawing."""
import unicodedata
STYLE = 'rich digital gouache painting, visible brush strokes, warm volumetric light, deep clear colours, travel poster mood, polished board game art, detailed'
NEG = 'text, letters, numbers, words, calligraphy, watermark, signature, logo, frame, border, photo, blurry, lowres, jpeg artifacts, cluttered, ugly, deformed, top hat, monocle, mascot, playing card, flat vector, clip art, icon, minimalist'
SCENE = 'simple strong composition, one clear landmark in the middle, few details, '
PLACE = {
    'Mộc Châu': 'rolling bright green tea hills in curved rows, white plum blossom tree in front, misty mountains of northwest Vietnam',
    'Sa Pa': 'golden green rice terraces stepping down a steep mountain valley, small wooden highland house, high peak in clouds',
    'Mù Cang Chải': 'golden ripe rice terraces curling round a hill like a fingerprint, seen from above, sunrise',
    'Đồng Văn': 'grey limestone karst plateau with a winding mountain road, purple pink buckwheat flower field in front',
    'Bản Giốc': 'wide multi level waterfall over green limestone cliffs, turquoise river, bamboo raft',
    'Hạ Long': 'tall limestone islands rising from emerald sea, wooden junk boat with orange brown sails',
    'Ninh Bình': 'river winding between limestone mountains and rice fields, small rowing boat, pagoda on a peak',
    'Phong Nha': 'huge river cave entrance with stalactites, glowing warm light inside, small boat on blue green water',
    'Huế': 'grand imperial citadel gate with yellow tiled roofs on a tall stone base, lotus pond in front',
    'Đà Nẵng': 'long golden dragon shaped bridge over a river at dusk, city lights',
    'Hội An': 'old yellow houses along a river with colourful silk lanterns glowing at dusk, small wooden boat',
    'Nha Trang': 'curved white sand beach with palm trees, turquoise bay, green islands',
    'Buôn Ma Thuột': 'coffee plantation with red coffee cherries on a branch in front, tall thatched communal house of the highlands behind',
    'Pleiku': 'round volcanic crater lake like a blue eye among pine trees and red earth hills',
    'Đà Lạt': 'misty pine hills with a pink hydrangea garden and a small french style villa by a lake',
    'Châu Đốc': 'flooded forest with green duckweed water, narrow wooden boat, white storks, sacred mountain far away',
    'Cần Thơ': 'floating market on the Mekong at sunrise, wooden boats full of pineapples and pumpkins',
    'Phú Quốc': 'tropical island beach with a leaning coconut palm, clear turquoise water, fishing boats, big orange sunset',
    'Hà Nội': 'small ancient stone tower on an island in a green lake, red arched wooden bridge, old trees',
    'Sài Gòn': 'modern skyline at night with one very tall slim tower, river reflections, glowing pink and violet lights',
    'Chợ Đồng Xuân': 'old covered market hall with three arched gables, busy stalls of fabric and fruit under awnings',
    'Chợ Đầm': 'round two storey seaside market building, stalls of dried squid and seashells',
    'Chợ Nổi Cái Răng': 'river market boat with a bamboo pole hanging vegetables, watermelons and bananas, seen close',
    # on the large map only
    'Vũng Tàu': 'white lighthouse on a green hill above a curved sandy bay, fishing boats on blue sea, sunny',
    'Tây Ninh': 'single dark green volcanic mountain rising from flat rice fields, cable car cabins gliding up to the top, clouds round the peak',
    'Cần Giờ': 'mangrove forest with tangled roots over calm green water, a wooden canoe on a narrow channel, long tailed monkey on a branch',
    'Cô Tô': 'rocky shore of layered reddish stone washed by foaming turquoise waves, small green island behind, clear sky',
    'Lý Sơn': 'small flat tropical island in deep blue sea seen from above, patchwork of white sand and green garlic fields, one low round grassy hill with a green hollow on top, fishing boats, calm clear day',
    'Côn Đảo': 'lonely wild beach between jungle covered mountains, sea turtle on white sand, crystal clear lagoon',
    'Chợ Bến Thành': 'indoor market entrance of a wide low yellow hall, one square tower with a round clock above the gate, striped awnings, busy stalls of flowers and tropical fruit, motorbikes, palm trees, sunny southeast asian city',
    'Điện Gió': 'row of tall white wind turbines standing in shallow blue sea along the coast at sunrise',
    'Nhà Máy Nước': 'tall round concrete water tower with blue pipes and big round water basins, green trees, sunny',
}
PAINT = 'rich digital oil painting, visible brush strokes, volumetric warm light, realistic materials, glossy highlights, polished fantasy game art'
ONE = 'single big centered object, smooth plain cream background with soft vignette, nothing else, '
SPECIAL = {
    'home': 'a cosy small vietnamese house with orange tiled roof, red lantern and open door, warm light',
    'jail': 'a heavy old prison cell door with thick iron bars, stone wall, big padlock',
    'fest': 'three glowing red and yellow silk festival lanterns hanging on a string with tassels',
    'fly': 'a blue and white passenger airplane flying upwards, seen from the side',
    'toll': 'a highway toll station with a small orange booth, red and white striped barrier raised, one truck waiting, sunny road, no signs',
    'lot': 'a golden lottery ticket with three white lottery balls, red edges, sparkles, no writing',
    'rail': 'a red and cream passenger train locomotive arriving at a small yellow station, seen from the front at an angle',
    'tax': 'a stack of paper forms with a big red wax stamp and a golden coin on top, calculator beside it, no writing',
    'stock': 'three rising green bar chart columns with a big golden arrow going up over them, golden coins at the foot',
    'event': 'a rolled out old parchment scroll with one big red question mark shape, wooden rollers',
}
ROLE = {
    'kts': 'an architect, young woman with round glasses and a yellow safety helmet', 'lai': 'a cheerful market trader, middle aged woman with a checkered scarf and a basket of fruit',
    'luat': 'a sharp lawyer, man in a dark suit with neat hair, golden scales of justice beside him', 'dau': 'a confident investor, woman in a green blazer, golden rising arrow behind her',
    'phuot': 'a backpacker, young man with a cap and a big orange travel backpack', 'bao': 'a curious journalist, woman with a beret and a camera round her neck',
    'nong': 'a proud landowner farmer, old man with a conical hat and a sheaf of golden rice', 'vay': 'a pawnbroker, elderly man with small round spectacles, big gold coin in front of him',
    'ga': 'a friendly railway worker, middle aged man with a plain red cap and an orange reflective safety vest, blowing a silver whistle, holding a green flag, train station behind him', 'cong': 'a tidy office clerk, young man with a white shirt, blue tie and a lanyard, holding a red rubber stamp and folders',
}
EVENT = {
    'pho': 'a steaming bowl of beef noodle soup on a street stall table, happy queue of customers behind', 'xe': 'an old vintage motorbike with a red bow on it, golden coins around',
    'thue': 'a big open envelope full of golden coins flying out, yellow colonial post office of an asian town behind, no dome', 'mua': 'a farmer raising arms in a golden ripe rice field, big sacks of rice',
    'khach': 'a cheerful group of tourists with suitcases arriving at a small hotel', 'sinh': 'a birthday cake with candles and wrapped presents, confetti',
    'cuoi': 'a pile of red wedding invitation envelopes with golden hearts, champagne glasses', 'ho': 'a smartphone falling into a lake with a big splash of water',
    'lop': 'a flat motorbike wheel with a big nail stuck in the tyre, repair tools on the pavement', 'bao': 'a storm blowing the tin roof off a small house, rain and bending palms',
    'chay': 'a big red fire extinguisher and a fire inspector with a clipboard', 'tra': 'many cups of milk tea with black tapioca pearls and straws on a tray',
    'tet': 'a country house with pink peach blossom, green square rice cakes and red lanterns for lunar new year', 'hoi': 'people in colourful long dresses dancing at a village festival under lanterns',
    've': 'a paper airplane ticket with wings flying above clouds, small plane', 'den': 'a traffic light glowing red above a motorbike rider stopped by a policeman with a whistle',
    'tac': 'a huge traffic jam of motorbikes and cars on a city street, seen from above', 'tat': 'a narrow sunny path through a bamboo forest, light at the end',
    'lanh': 'a rolled letter with a big red wax seal beside open handcuffs', 'tau': 'a surprised man with a suitcase running along a railway platform beside a departing green train', 'giam': 'a pair of scissors cutting a red and yellow striped paper coupon, blank',
}
BLACK = 'isolated on a pure black background, glowing, dramatic, '
BNEG = NEG + ', grey background, white background, ground, floor, scenery'
slug = lambda s: unicodedata.normalize('NFD', s.replace('Đ', 'D').replace('đ', 'd')).encode('ascii', 'ignore').decode().lower().replace(' ', '-')
S = {'w': 1024, 'h': 1024}
PICTURES = {
    'home': {'pos': f'a red cyclo rickshaw on a winding road through Vietnam at golden sunset, green rice terrace mountains far on the left, old imperial gate and glowing modern skyscrapers by the sea on the right, coconut palms, lanterns, grand adventure, {STYLE}', 'neg': NEG, 'w': 1344, 'h': 768},
    'nen': {'pos': 'old wooden table top covered with a faded teal travel map of mountains and rivers, seen straight from above, compass and dried leaves near the edges, dark muted teal, even soft light, low contrast, gouache texture, fills the whole picture', 'neg': NEG + ', perspective, people, bright, horizon, sky, objects in the middle', 'w': 1344, 'h': 840},
    **{f'dat-{slug(k)}': {'pos': f'{v}, {SCENE}{STYLE}', 'neg': NEG + ', dark', 'w': 1152, 'h': 896} for k, v in PLACE.items()},
    **{f'o-{k}': {'pos': f'{v}, {ONE}{PAINT}', 'neg': NEG, **S, **({} if k in ('toll', 'rail', 'tax', 'stock') else {'src': f'o-{k}', 'den': 0.92 if k == 'home' else 0.84})} for k, v in SPECIAL.items()},
    **{f'nghe-{k}': {'pos': f'portrait of {v}, vietnamese, head and shoulders, facing the viewer, friendly, centered, plain warm cream background, {STYLE}', 'neg': NEG + ', two people, full body, hands, extra fingers', **S} for k, v in ROLE.items()},
    **{f'chuyen-{k}': {'pos': f'{v}, simple strong composition, few details, humorous, {STYLE}', 'neg': NEG, **S} for k, v in EVENT.items()},
    'fx-pha-san': {'pos': f'a broken cracked red piggy bank with one last coin and moths flying out, sad, shards, {BLACK}{STYLE}', 'neg': BNEG, **S},
    'fx-thang': {'pos': f'a huge shining pile of gold coins and a golden city skyline rising from it, fireworks, victory, rays of light, {BLACK}{STYLE}', 'neg': BNEG + ', people', **S},
    'fx-giam': {'pos': f'iron prison bars slamming shut with sparks, big padlock, red glow, {BLACK}{STYLE}', 'neg': BNEG + ', people', **S},
}
