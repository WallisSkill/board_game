# python look.py <file.png> <stand|fly|up|down> [who,who...] [k] [t]: how they look, large.
import sys
from make import *
W = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] != 'all' else list(bodies.WHO)
k = int(sys.argv[4]) if len(sys.argv) > 4 else 5
P = [draw(w, sys.argv[2], float(sys.argv[5]) if len(sys.argv) > 5 else 0.0) for w in W]
B = Image.new('RGBA', (min(5, len(P)) * P[0].w * k, -(-len(P) // 5) * P[0].h * k), (92, 106, 132, 255))
for i, p in enumerate(P):
    B.alpha_composite(p.image(k), (i % 5 * p.w * k, i // 5 * p.h * k))
B.save(sys.argv[1])
