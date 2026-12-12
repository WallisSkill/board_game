"""Coup: job lists for gen.py. Usage: python jobs_coup.py <cocard|cocard2|coone|all> <seeds...> [keys...]
Writes jobs4_<group>_<seeds>.json; pictures go to raw/<group>/<key>_<seed>.png.
All people are our own designs, made from a job and a main colour. STYLE is shared, so the six cards read as one set."""
import json, os, sys

OUT = os.path.dirname(os.path.abspath(__file__))
STYLE = ('digital oil painting, visible brush strokes, dark science fiction, decadent far future royal court, bust portrait of one person, head and chest, '
         'centered, empty space above the head, dark moody background, cinematic low key lighting, rim light, lower part fading into black shadow, rich muted colours')
NEG = ('text, letters, numbers, words, watermark, signature, logo, frame, border, picture frame, playing card, book cover, poster, '
       'two people, crowd, cropped head, full body, extreme close-up, bright background, white background, extra fingers, deformed hands, hands, '
       'deformed eyes, cross-eyed, blurry, lowres, photo, 3d render, cartoon, anime, nude, cleavage, bare shoulders')
CARDS = {
    'duke': 'an arrogant wealthy duke of a space empire, middle aged man with a trimmed grey beard and slicked back silver hair, chin raised, looking down at the viewer, '
            'heavy deep purple velvet robe, tall stiff armoured collar with thin glowing violet seams, silver chain of office, dim purple grey damask patterned wall behind him',
    'assassin': 'a cold futuristic assassin, pale woman with short black hair, expressionless, facing the viewer, matte black armoured coat with a high black collar up to the chin, '
                'thin glowing icy blue light strips on the collar, dark steel grey metal bulkhead wall behind her',
    'captain': 'a tough starship captain, weathered dark skinned man with short beard and a scar on the cheek, roguish half smile, '
               'cobalt blue armoured space uniform with worn metal shoulder plates, dark blue starship bridge behind him with a faint glowing blue holographic star map of thin lines and dots',
    'ambassador': 'a shrewd travelling ambassador of a desert planet, older man with a lined tanned face, short white beard and a knowing sly smile, '
                  'olive yellow hooded head scarf and layered olive yellow travel robes with burnt orange trim, small brass breathing device at the collar, '
                  'dusky futuristic desert city with domes and tall spires behind him, dim ochre haze',
    'contessa': 'a proud calm countess of a space empire, elegant woman with dark auburn hair pinned up high, long neck, golden earrings, '
                'crimson red gown with a very wide fan shaped standing collar with golden ribs behind her head, dark orange red sunset with silhouettes of futuristic towers behind her',
    'inquisitor': 'a stern futuristic inquisitor, gaunt woman in her fifties with sharp cheekbones and severe stare, facing the viewer, '
                  'dark forest green hooded cassock, hood up, thin glowing green line on the hood edge, face lit from one side by a single cold lamp, dark green black steel hall behind her',
}
# Redos: the first wording gave full figures, or lost the sunset and the desert city.
CARDS2 = {
    'ambassador': 'close head and shoulders portrait of a shrewd old ambassador of a desert planet, lined tanned face, short white beard, knowing sly smile, looking at the viewer, '
                  'olive yellow head scarf as a loose hood, olive robe with burnt orange shawl and small brass fittings, '
                  'dusky hazy futuristic desert city with domes and spires far behind him, dark ochre sky',
    'contessa': 'close head and shoulders portrait of a proud calm countess of a space empire, elegant woman with dark auburn hair pinned up high, looking at the viewer, golden earrings, '
                'crimson red gown with a wide open standing collar edged with gold, '
                'deep orange red sunset sky with dark silhouettes of futuristic towers far behind her',
}
ONE = {
    'back': (832, 1168, 'ornate symmetrical card back pattern, black lacquer and antique bronze gold inlay, futuristic palace architecture ornament, art deco geometry, '
             'concentric sunburst medallion in the middle, perfectly mirrored left and right and top and bottom, fills the whole image edge to edge, dark, elegant, flat front view',
             'people, face, figure, text, letters, numbers, watermark, signature, logo, playing card suits, skull, photo, blurry, lowres, perspective'),
    'home': (1344, 768, 'throne room of a decadent far future palace at dusk, a long dark table in the middle running towards a tall empty throne, piles of gold coins and '
             'a few face down cards on the table, dark silhouettes of robed courtiers standing around the table, huge windows with violet sunset sky and futuristic towers, '
             'deep purple and gold colours, main subject in the centre, dark science fiction, cinematic lighting, digital oil painting, visible brush strokes, highly detailed',
             'text, letters, numbers, words, watermark, signature, logo, frame, border, photo, 3d render, cartoon, anime, blurry, lowres, modern office, deformed faces'),
}


def jobs(g, seeds, keys):
    out = []
    for k, v in {'cocard': CARDS, 'cocard2': CARDS2, 'coone': ONE}[g].items():
        if keys and k not in keys:
            continue
        w, h, pos, neg = (832, 1168, f'{v}, {STYLE}', NEG) if g != 'coone' else v
        out += [{'out': f'{OUT}/raw/{g}/{k}_{s}.png', 'pos': pos, 'neg': neg, 'seed': s, 'w': w, 'h': h, 'ckpt': 'sd_xl_base_1.0.safetensors',
                 'steps': 30, 'cfg': 6.5, 'sampler': 'dpmpp_2m', 'sched': 'karras'} for s in seeds]
    return out


if __name__ == '__main__':
    groups = ['cocard', 'coone'] if sys.argv[1] == 'all' else [sys.argv[1]]
    seeds = [int(a) for a in sys.argv[2:] if a.isdigit()]
    keys = [a for a in sys.argv[2:] if not a.isdigit()]
    name = f'{OUT}/jobs4_{sys.argv[1]}_{"_".join(map(str, seeds))}{"_" + "-".join(keys) if keys else ""}.json'
    lst = [j for g in groups for j in jobs(g, seeds, keys)]
    json.dump(lst, open(name, 'w', encoding='utf-8'), indent=1)
    print(name, len(lst))
