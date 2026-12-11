"""Contact sheet: python sheet.py out.jpg cell_w cols file1 file2 ... (labels = file stem)"""
import sys, os
from PIL import Image, ImageDraw

out, cw, cols, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in files]
ch = max(int(cw * im.height / im.width) for im in ims)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * cw, rows * (ch + 18)), (20, 20, 20))
d = ImageDraw.Draw(sheet)
for k, (f, im) in enumerate(zip(files, ims)):
    x, y = (k % cols) * cw, (k // cols) * (ch + 18)
    sheet.paste(im.resize((cw, int(cw * im.height / im.width)), Image.LANCZOS), (x, y + 18))
    d.text((x + 4, y + 3), os.path.splitext(os.path.basename(f))[0], fill=(255, 255, 0))
sheet.save(out, quality=88)
print(out, sheet.size)
