#!/usr/bin/env python3
# The pictures of the "Mountains at Last Light" background. First run tools/mountains-lake.c, then
#   python3 tools/mountains-lake.py /tmp/out public/themes/art [view|pines|clouds]
# Writes mountains-lake-{dusk,glow}.webp (the range and its reflection), -pines-{l,r}.webp (the near trees that stand at the
# edges of the screen, 620 x 900 units) and -clouds.webp (joins up with itself from right to left). Needs numpy and Pillow.
import math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
only = sys.argv[3] if len(sys.argv) > 3 else ''
save = lambda im, name, q: im.save('%s/mountains-lake-%s.webp' % (dst, name), quality=q, alpha_quality=80, method=6)


def view():
    for n in ('dusk', 'glow'):
        save(Image.frombytes('RGBA', (3000, 1312), open('%s/%s.rgba' % (src, n), 'rb').read()), n, 74)


def mix(a, b, t):
    return tuple(int(p + (q - p) * t) for p, q in zip(a, b))


def fir(d, R, x, base, h, wide, near):
    """One tall fir: tiers of drooping boughs, each a spray of needles, darkest against the trunk."""
    dark, tip, warm = mix((9, 11, 24), (22, 24, 46), 1 - near), mix((26, 31, 52), (44, 45, 76), 1 - near), (120, 74, 84)
    lean = R.uniform(-.012, .012) * h
    d.polygon([(x - h * .010, base), (x + h * .010, base), (x + lean + 1, base - h), (x + lean - 1, base - h)], fill=dark)
    n, gust = int(h / 13), [R.uniform(.62, 1.12) for _ in range(40)]
    for back in (1, 0):
        for i in range(n):
            v = (i + R.random()) / n
            v = .05 + .95 * v
            y0, xc = base - h * v, x + lean * v
            for side in (-1, 1):
                L = wide * 1.12 * (1 - v) ** .86 * R.uniform(.62, 1.06) * gust[int(v * 19) + (20 if side > 0 else 0)] * (.6 if v < .1 else 1) + 4
                L *= R.uniform(.35, .8) if back else 1
                drop = R.uniform(.34, .62) * (1.12 - .8 * v)
                pts, steps = [], max(5, int(L / 5))
                for s in range(steps + 1):
                    u = s / steps
                    pts.append((xc + side * L * u, y0 + L * drop * (1.45 * u - .62 * u * u * u)))
                lit = R.random()
                d.line(pts, fill=dark, width=max(1, int(3.2 * (1 - v) + .8)))
                for s, (px, py) in enumerate(pts):
                    u = s / steps
                    nl = (7 + .20 * L * (1 - .75 * u)) * (1.15 - .45 * v)
                    for k in range(5):
                        a = side * R.uniform(.05, .95) + R.uniform(-.25, .25)
                        l = nl * R.uniform(.5, 1.15)
                        c = mix(dark, tip, min(1, u * .75 + lit * .25) * (0.25 if back else 1) * R.uniform(.5, 1))
                        if side < 0 and not back and u > .72 and R.random() < .16:
                            c = mix(c, warm, .45)
                        d.line([(px, py), (px + math.sin(a) * l * .95, py + math.cos(a) * l * .95)], fill=c, width=2)
    d.line([(x + lean, base - h - h * .012), (x + lean, base - h * .97)], fill=tip, width=2)


def pines(side):
    S, W, H = 3, 620, 900
    R = random.Random(41 if side == 'l' else 87)
    im = Image.new('RGBA', (W * S, H * S), (10, 12, 26, 0))
    d = ImageDraw.Draw(im)
    X = lambda x: (x if side == 'l' else W - x) * S
    stand = [(300, 838, 235, 58, .25), (190, 842, 420, 84, .35), (392, 852, 150, 42, .4), (30, 846, 560, 104, .45), (250, 862, 330, 74, .7), (110, 872, 640, 124, .85), (-22, 884, 760, 140, 1)]
    if side == 'r':
        stand = [(240, 838, 300, 66, .25), (340, 846, 190, 48, .35), (130, 842, 500, 96, .4), (440, 856, 120, 36, .5), (196, 864, 400, 86, .75), (52, 872, 690, 130, .9), (-40, 888, 560, 118, 1)]
    for x, b, h, w, n in stand:
        fir(d, R, X(x), b * S, h * S, w * S, n)
    # the bank they stand on: turf, with grass along its edge
    edge = [(x, 838 + 40 * (max(0, x) / W) ** 1.6 + 5 * math.sin(x * .021 + R.random() * .1) + 3 * math.sin(x * .067)) for x in range(-10, W + 14, 4)]
    d.polygon([(X(x), y * S) for x, y in edge] + [(X(W + 14), H * S), (X(-10), H * S)], fill=(9, 10, 22, 255))
    for _ in range(5200):
        i = R.randrange(len(edge))
        x, y = edge[i]
        y += abs(R.gauss(0, 13))
        l = R.uniform(4, 15) * (1 if R.random() < .93 else 1.9)
        d.line([(X(x), y * S), (X(x + R.uniform(-5, 5)), (y - l) * S)], fill=mix((10, 12, 26), (46, 44, 72), R.random() ** 1.7) + (255,), width=R.choice((2, 2, 3)))
    im = im.resize((int(W * 1.5), int(H * 1.5)), Image.LANCZOS)
    a = np.asarray(im).copy()   # the bank melts into the water towards the middle of the screen
    x = np.linspace(0, 1, a.shape[1])
    x = x if side == 'l' else 1 - x
    k = np.clip((1 - x) / .34, 0, 1)
    a[..., 3] = (a[..., 3] * (k * k * (3 - 2 * k))[None]).astype(np.uint8)
    save(Image.fromarray(a), 'pines-' + side, 76)


def tiled(R, w, h, nx, ny):
    g = R.random((ny + 3, nx)).astype(np.float32)
    x, y = np.arange(w) * nx / w, np.arange(h) * ny / h
    i, j = x.astype(int), y.astype(int)
    f, e = x - i, (y - j)[:, None]
    f, e = f * f * (3 - 2 * f), e * e * (3 - 2 * e)
    a, b = g[j], g[j + 1]
    return (a[:, i % nx] * (1 - f) + a[:, (i + 1) % nx] * f) * (1 - e) + (b[:, i % nx] * (1 - f) + b[:, (i + 1) % nx] * f) * e


def clouds():
    """Long evening clouds, lit from below."""
    w, h, R = 2400, 420, np.random.default_rng(12)
    n = sum(.5 ** o * tiled(R, w, h, 5 * 2 ** o, 5 * 2 ** o) for o in range(7)) / 2
    wisp = sum(.5 ** o * tiled(R, w, h, 9 * 2 ** o, 22 * 2 ** o) for o in range(5)) / 2
    y = np.linspace(0, 1, h)[:, None]
    env = np.sin(np.pi * y) ** .8
    den = np.clip((n * .72 + wisp * .28 - .50 + .06 * env) / .20, 0, 1) * env
    den = den * den * (3 - 2 * den)
    under = np.clip((den - np.roll(den, -10, 0)) * 3.2 + .34 + .3 * y, 0, 1)   # bright where the cloud ends below
    c = np.array([92, 84, 138], np.float32) + (np.array([255, 176, 158], np.float32) - np.array([92, 84, 138], np.float32)) * under[..., None]
    a = np.concatenate([c, den[..., None] * 205], 2)
    save(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)), 'clouds', 60)


if only in ('', 'view'): view()
if only in ('', 'pines'): pines('l'), pines('r')
if only in ('', 'clouds'): clouds()
