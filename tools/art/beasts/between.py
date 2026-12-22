# between.py <frames dir f*.png> <out dir> <N> : the pictures of a painted film become N, moved by the motion seen between them.
# For films made straight from a painting, where no 3D model tells the motion (smooth.py is for those that have one).
import sys, glob, os, numpy as np, torch, torch.nn.functional as T
from PIL import Image
F, O, N = sys.argv[1], sys.argv[2], int(sys.argv[3]); os.makedirs(O, exist_ok=True)
D = 'cuda' if os.environ.get('GPU') else 'cpu'; torch.set_num_threads(10)
fs = sorted(glob.glob(F + '/f*.png')); n = len(fs)
I = [torch.from_numpy(np.asarray(Image.open(f).convert('RGB'), 'f4') / 255).permute(2, 0, 1)[None].to(D) for f in fs]
H, W = I[0].shape[2:]

def warp(im, f, mode='bilinear'):
    h, w = im.shape[2:]; y, x = torch.meshgrid(torch.arange(h, device=D), torch.arange(w, device=D), indexing='ij')
    g = torch.stack([(x + f[:, 0]) * 2 / (w - 1) - 1, (y + f[:, 1]) * 2 / (h - 1) - 1], -1)
    return T.grid_sample(im, g, mode, 'border', align_corners=True)

def box(x, r): return T.avg_pool2d(T.pad(x, (r, r, r, r), 'replicate'), 2 * r + 1, 1)
def gauss(x, r): return box(box(x, r), r)
def feat(im):  # light evened out, with its edges: flicker does not count as motion
    g = im.mul(torch.tensor([.3, .59, .11], device=D).view(1, 3, 1, 1)).sum(1, True).clamp(0, 1) ** .6
    m = gauss(g, 6); s = (gauss((g - m) ** 2, 6) + 4e-4).sqrt()
    return torch.cat([(g - m) / s * .5, g * 1.5, im[:, :1] - im[:, 1:2], im[:, 1:2] - im[:, 2:3]], 1)

def flow(A, B):  # where each point of A is in B: Lucas-Kanade from coarse to fine, robust, smoothed by the picture's own strength
    a, b = feat(A), feat(B); L = [(a, b)]
    while min(L[-1][0].shape[2:]) > 24: L.append(tuple(T.avg_pool2d(q, 2) for q in L[-1]))
    f = torch.zeros(1, 2, *L[-1][0].shape[2:], device=D)
    for l, (p, q) in reversed(list(enumerate(L))):
        if f.shape[2:] != p.shape[2:]: f = T.interpolate(f, size=p.shape[2:], mode='bilinear', align_corners=True) * 2
        for it in range(6 if l else 3):
            w = warp(q, f); k = (w + p) / 2
            gx = (T.pad(k, (1, 1, 0, 0), 'replicate')[..., 2:] - T.pad(k, (1, 1, 0, 0), 'replicate')[..., :-2]) / 2
            gy = (T.pad(k, (0, 0, 1, 1), 'replicate')[..., 2:, :] - T.pad(k, (0, 0, 1, 1), 'replicate')[..., :-2, :]) / 2
            d = w - p; r = 1 / (d.square().mean(1, True) + .01).sqrt(); R = 4
            S = lambda x: gauss((x.sum(1, True) * r), R)
            xx, yy, xy, xt, yt = S(gx * gx) + .02, S(gy * gy) + .02, S(gx * gy), S(gx * d), S(gy * d); det = xx * yy - xy * xy
            u = torch.cat([(xy * yt - yy * xt) / det, (xy * xt - xx * yt) / det], 1).clamp(-2, 2)
            f = f + u
            c = xx + yy; f = gauss(f * c, 3) / gauss(c, 3)
    return f

def pair(i):
    A, B = I[i], I[i + 1]; f, b = flow(A, B), flow(B, A)
    bad = lambda f, b: ((f + warp(b, f)).square().sum(1, True).sqrt() / (1.5 + .12 * f.square().sum(1, True).sqrt())).clamp(0, 3)
    return f, b, bad(f, b), bad(b, f)

last = -1
for j in range(N):
    at = j * (n - 1) / (N - 1); i = min(n - 2, int(at + 1e-6)); k = at - i; o = f'{O}/s{j:04d}.png'
    if k <= .01 or k >= .99: Image.open(fs[i + (k > .5)]).convert('RGB').save(o); continue
    if i != last: f, b, eA, eB = pair(i); last = i
    # the way seen from the moment between: both ways, brought there
    fA = -k * ((1 - k) * warp(f, -k * f) + k * -warp(b, (1 - k) * -b)); fB = fA * -(1 - k) / k
    P, Q = warp(I[i], fA), warp(I[i + 1], fB); wA = (1 - k) * torch.exp(-gauss(warp(eA, fA), 2)) + 1e-3; wB = k * torch.exp(-gauss(warp(eB, fB), 2)) + 1e-3
    m = (P * wA + Q * wB) / (wA + wB)
    Image.fromarray((m[0].permute(1, 2, 0).clamp(0, 1).cpu().numpy() * 255 + .5).astype('u1')).save(o)
print(len(glob.glob(O + '/s*.png')))
