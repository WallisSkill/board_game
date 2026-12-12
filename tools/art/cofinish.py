"""Coup: the last light pass (SDXL base img2img) that gives the six cards one brushwork and blends the touch-ups of coguide.py.
Usage: python cofinish.py <denoise> <seeds 1,2> [key ...]     reads START, writes raw/cofin/<key>_<seed>_<denoise>.png
       python cofinish.py throne <home.png> <denoise> <seeds>   paints the throne again, enlarged, and sets it back into the picture"""
import os, subprocess, sys
from jobs_coup import CARDS, CARDS2, NEG

HERE = os.path.dirname(os.path.abspath(__file__))
OIL = 'classical oil painting on canvas, visible thick brush strokes, painterly, dark science fiction, cinematic low key lighting, '
HOME = ('digital oil painting, visible thick brush strokes, cinematic volumetric light, dark science fiction, throne room of a decadent far future palace at dusk, tall empty ornate '
        'golden throne with purple velvet in front of a glowing window, dark robed courtiers sitting on both sides of a long dark polished table with stacks of gold coins and black and '
        'gold face down playing cards, carved golden columns, deep purple and gold colours, warm reflections on the glossy table, highly detailed')
HOME_NEG = ('flat colours, vector art, text, letters, numbers, watermark, signature, logo, frame, border, photo, 3d render, cartoon, anime, blurry, lowres, deformed faces, candles')
THRONE = ('digital oil painting, visible thick brush strokes, empty tall ornate futuristic throne, carved dark metal with antique gold edges, purple velvet seat, backlit by a glowing '
          'orange window, on dark steps, deep purple palace hall, rim light, cinematic, highly detailed')
START = {'duke': 'raw/cocard/duke_13.png', 'assassin': 'raw/cocard/assassin_15.png', 'captain': 'raw/cog/captain.png', 'ambassador': 'raw/cog/ambassador.png',
         'contessa': 'raw/cog/contessa.png', 'inquisitor': 'raw/cocard/inquisitor_15.png', 'home': 'raw/cog/home_t.png'}


def prompt(k):
    return HOME if k == 'home' else OIL + CARDS2.get(k, CARDS[k])


if __name__ == '__main__':
    os.makedirs(f'{HERE}/raw/cofin', exist_ok=True)
    if sys.argv[1] == 'throne':
        from PIL import Image, ImageDraw, ImageFilter
        im, box = Image.open(sys.argv[2]).convert('RGB'), (538, 180, 918, 560)
        im.crop(box).resize((1024, 1024), Image.LANCZOS).save(f'{HERE}/raw/cog/throne_in.png')
        m = Image.new('L', (380, 380), 0)
        ImageDraw.Draw(m).rounded_rectangle((34, 34, 346, 330), 40, fill=255)
        for s in sys.argv[4].split(','):
            part = f'{HERE}/raw/cofin/throne_{s}_{sys.argv[3]}.png'
            subprocess.run([sys.executable, f'{HERE}/img2img.py', f'{HERE}/raw/cog/throne_in.png', part, THRONE, HOME_NEG + ', person', s, sys.argv[3], 'sdxl'], check=True)
            out = im.copy()
            out.paste(Image.open(part).convert('RGB').resize((380, 380), Image.LANCZOS), box[:2], m.filter(ImageFilter.GaussianBlur(14)))
            out.save(f'{HERE}/raw/cofin/home_throne_{s}_{sys.argv[3]}.png')
        sys.exit()
    for k in sys.argv[3:] or START:
        src = f'{HERE}/{START[k]}'
        if k == 'home':  # painted again at the size it is shown
            from PIL import Image
            src = f'{HERE}/raw/cog/home_big.png'
            Image.open(f'{HERE}/{START[k]}').resize((1600, 912), Image.LANCZOS).save(src)
        for s in sys.argv[2].split(','):
            subprocess.run([sys.executable, f'{HERE}/img2img.py', src, f'{HERE}/raw/cofin/{k}_{s}_{sys.argv[1]}.png', prompt(k),
                            HOME_NEG if k == 'home' else NEG, s, sys.argv[1], 'sdxl'], check=True)
