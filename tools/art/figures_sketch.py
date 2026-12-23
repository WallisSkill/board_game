"""Draws the straight sword that paint2.py paints over (ban-kiem in figures_list.py): python figures_sketch.py <rawdir>"""
import os
import sys
from PIL import Image, ImageDraw

os.makedirs(f'{sys.argv[1]}/in', exist_ok=True)
im = Image.new('RGB', (768, 1344), (205, 208, 212))
d = ImageDraw.Draw(im)
d.polygon([(384, 60), (432, 150), (426, 960), (342, 960), (336, 150)], fill=(150, 215, 245))
d.polygon([(384, 60), (432, 150), (426, 960), (384, 960)], fill=(95, 170, 225))
d.line([(384, 90), (384, 960)], fill=(235, 250, 255), width=6)
d.polygon([(250, 950), (300, 985), (384, 940), (468, 985), (518, 950), (490, 1040), (384, 1020), (278, 1040)], fill=(235, 180, 50))
d.ellipse([350, 960, 418, 1028], fill=(60, 140, 220), outline=(255, 225, 120), width=8)
d.rounded_rectangle([352, 1030, 416, 1215], 16, fill=(35, 55, 110))
for y in range(1045, 1210, 28):
    d.line([(352, y), (416, y + 16)], fill=(95, 125, 200), width=6)
d.ellipse([334, 1205, 434, 1290], fill=(235, 180, 50))
d.ellipse([362, 1228, 406, 1268], fill=(60, 140, 220))
im.save(f'{sys.argv[1]}/in/kiem.png')
