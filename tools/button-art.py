#!/usr/bin/env python3
"""Paints the pictures of the Button Dial theme into public/themes/art/button-*.webp.

Everything is a height map lit from the top left: buttons, reels of thread, a tape measure, felt and printed card.
Colours are the four of the Button Dial clock (public/faces/button.js): terracotta, teal, mustard and sage.

  python3 tools/button-art.py            (needs numpy and Pillow)

Pictures: sewn (12 buttons for the hours, 4 x 3), loose (24 buttons, 6 x 4), reels (4 reels of thread, 2 x 2), cloth and
linen (tiles), figures (0-9), cards (4 flip cards), frame, corner, tape (a stretch that repeats sideways), pull and case (the tape measure
that counts the seconds on the Digital clock).
"""
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'themes', 'art')
SS = 3                                   # painted this many times too large, then scaled down
TERRA, TEAL, MUST, SAGE = '#c96f4a', '#5f9a98', '#e2a743', '#6f9a6d'
CREAM, SLATE, INK = '#f5ead0', '#404a46', '#2e3a36'
RNG = np.random.default_rng(12)


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    return a + (b - a) * (t[..., None] if isinstance(t, np.ndarray) and t.ndim == 2 else t)


def blur(a, r):
    """Three box blurs: close to a gaussian. Wraps round, which the tiles need."""
    r = max(1, int(round(r)))
    for ax in (0, 1):
        for _ in range(3):
            c = np.cumsum(np.concatenate([np.take(a, range(-r - 1, 0), axis=ax), a, np.take(a, range(r), axis=ax)], axis=ax, dtype=np.float32), axis=ax)
            n = a.shape[ax]
            a = (np.take(c, np.arange(n) + 2 * r + 1 - 0, axis=ax) - np.take(c, np.arange(n), axis=ax)) / (2 * r + 1)
    return a


def noise(h, w, cell, seed=1):
    """Soft noise 0-1 that repeats at the edges."""
    g = np.random.default_rng(seed).random((max(2, round(h / cell)), max(2, round(w / cell)))).astype(np.float32)
    y, x = np.arange(h) * g.shape[0] / h, np.arange(w) * g.shape[1] / w
    yi, xi = y.astype(int), x.astype(int)
    fy, fx = step(0, 1, y - yi)[:, None], step(0, 1, x - xi)[None]
    y1, x1 = (yi + 1) % g.shape[0], (xi + 1) % g.shape[1]
    a, b, c, d = g[yi][:, xi], g[yi][:, x1], g[y1][:, xi], g[y1][:, x1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


L = np.array([-.48, -.60, .64], np.float32)
L /= np.linalg.norm(L)
H = L + np.array([0, 0, 1], np.float32)
H /= np.linalg.norm(H)


def light(h, col, px, gloss=.5, shine=40, ao=.6, aor=.07, amb=.46):
    """Lights height map h (in units of px pixels) with colour col. Returns rgb."""
    H1 = h * px
    gy, gx = np.gradient(H1)
    n = np.stack([-gx, -gy, np.ones_like(H1)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    d = np.clip(n @ L, 0, 1)
    occ = np.clip((blur(h, aor * px) - h) / aor, 0, 1) * ao
    out = col * (amb + .80 * d)[..., None] * (1 - occ)[..., None]
    s = np.clip(n @ H, 0, 1)
    out += (gloss * s ** shine * (1 - occ) + gloss * .16 * s ** 6)[..., None] * np.array([1, .98, .93], np.float32)
    return out


def image(col, alpha):
    a = np.clip(np.dstack([col, alpha]), 0, 1)
    return Image.fromarray((a * 255 + .5).astype(np.uint8), 'RGBA')


def down(im, w, h):
    """Scale down without dark fringes at the see-through edges."""
    a = np.asarray(im, np.float32) / 255
    a = np.dstack([a[..., :3] * a[..., 3:], a[..., 3]])
    ch = [np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]
    al = np.clip(ch[3], 0, 1)
    return image(np.dstack(ch[:3]) / np.maximum(al, 1e-3)[..., None], al)


# ---------------------------------------------------------------- a button
def button(size, col, prof='rim', edge='round', orn=None, mat='resin', holes=4, rot=0., thread=None, seed=1):
    n = size * SS
    R = .47 * n                          # pixels to the unit: radius 1
    y, x = np.mgrid[0:n, 0:n].astype(np.float32)
    x, y = (x - n / 2 + .5) / R, (y - n / 2 + .5) / R
    c, s = math.cos(rot), math.sin(rot)
    u, v = x * c + y * s, -x * s + y * c
    r, a = np.hypot(u, v), np.arctan2(v, u)
    if edge == 'scallop':
        q = r / (.93 + .055 * np.cos(a * 10))
    elif edge == 'petal':
        q = r / (.87 + .11 * np.abs(np.cos(a * 3)) ** .8)
    elif edge == 'square':
        q = (np.abs(u) ** 5 + np.abs(v) ** 5) ** .2 / .86
    else:
        q = r / .97
    e = np.clip(1 - q, 0, 1)             # distance in from the edge
    h = .20 * np.sqrt(np.clip(1 - (1 - np.clip(e / .16, 0, 1)) ** 2, 0, 1))          # the rounded edge
    if prof == 'rim':
        h -= .085 * step(.20, .34, e)
    elif prof == 'dish':
        h -= .15 * step(.14, .62, e)
    elif prof == 'dome':
        h += .20 * (1 - np.clip(q, 0, 1) ** 2) - .11 * step(.50, .62, e)
    elif prof == 'steps':
        h += -.05 * step(.18, .23, e) - .045 * step(.36, .41, e) + .03 * step(.52, .57, e)
    elif prof == 'flat':
        h -= .03 * step(.10, .16, e)
    if orn == 'rope':
        h += .035 * np.sin(a * 26 + e * 34) * step(.02, .06, e) * step(.23, .17, e)
    elif orn == 'flutes':
        h += .030 * np.abs(np.sin(a * 11)) * step(.04, .12, e) * step(.52, .42, e)
    elif orn == 'dots':
        k = np.round(a / (2 * math.pi / 14)) * (2 * math.pi / 14)
        d = np.hypot(u - .74 * np.cos(k), v - .74 * np.sin(k))
        h += .055 * np.sqrt(np.clip(1 - (d / .078) ** 2, 0, 1))
    elif orn == 'rays':
        h += .045 * np.clip(np.cos(a * 8) * 1.4, -.6, 1) * step(.10, .2, e) * step(.60, .5, e)
    alpha = np.clip((1 - q) * R * .9, 0, 1)

    base = np.broadcast_to(rgb(col), (n, n, 3)).copy()
    gloss, shine = .55, 46
    w = noise(n, n, n / 5, seed)
    if mat == 'marble':
        m = np.sin((u * 3 + 2.2 * noise(n, n, n / 3, seed + 3) + 1.4 * w) * 5)
        base = mix(base, rgb(CREAM), .34 * step(.1, 1, m)) * (1 - .16 * step(.2, 1, -m))[..., None]
    elif mat == 'wood':
        g = np.sin((v + .11 * np.sin(u * 2 + seed) + .10 * w) * 34 + 3 * noise(n, n, n / 2, seed + 5))
        fine = noise(n, n, 3 * SS, seed + 7)
        base = base * (1 - .20 * step(-.2, 1, g) - .10 * fine)[..., None]
        h -= .004 * g
        gloss, shine = .20, 18
    elif mat == 'pearl':
        p = u * 2.2 + 1.7 * w + .8 * r
        hue = np.stack([.5 + .5 * np.sin(p * 3 + k) for k in (0, 2.1, 4.2)], -1)
        base = base * (.90 + .16 * hue)
        gloss, shine = .75, 60
    elif mat == 'tortoise':
        t = noise(n, n, n / 7, seed + 2) * .6 + w * .4
        base = mix(rgb('#c9792f'), rgb('#331708'), step(.40, .62, t))
        gloss, shine = .7, 60
    elif mat == 'brass':
        base = base * (.86 + .22 * w)[..., None]
        gloss, shine = .95, 24
    # holes, with a soft lip
    if holes:
        z = .205 if holes == 4 else .20
        pts = [(sx * z, sy * z) for sx in (-1, 1) for sy in (-1, 1)] if holes == 4 else [(-z, 0), (z, 0)]
        hr = .098 if holes == 4 else .112
        hd = np.min([np.hypot(u - px_, v - py_) for px_, py_ in pts], axis=0)
        h -= .035 * step(hr + .06, hr, hd)
        inn = step(hr + .012, hr - .012, hd)
    out = light(h, base, R, gloss, shine)
    if holes:
        # the far wall of the hole catches some light; the rest is dark
        wall = np.min([np.hypot(u - px_ + .03 * (c + s), v - py_ + .03 * (c - s)) for px_, py_ in pts], axis=0)
        hole = mix(rgb(col) * .10 + .015, rgb(col) * .55, step(hr - .05, hr + .03, wall) * .8)
        out = mix(out, hole, inn)
        if thread:
            segs = [(pts[0], pts[3]), (pts[1], pts[2])] if holes == 4 else [(pts[0], pts[1])]
            tc = rgb(thread)
            for i, (p0, p1) in enumerate(segs):
                dx, dy = p1[0] - p0[0], p1[1] - p0[1]
                ln = math.hypot(dx, dy)
                dx, dy = dx / ln, dy / ln
                al, ac = (u - p0[0]) * dx + (v - p0[1]) * dy, -(u - p0[0]) * dy + (v - p0[1]) * dx
                for off in (-.036, .036):
                    k = (ac - off) / .043
                    body = np.sqrt(np.clip(1 - k * k, 0, 1))
                    on = np.clip((1 - np.abs(k)) * 5, 0, 1) * step(-.075, -.03, al) * step(ln + .075, ln + .03, al)
                    sh = np.clip((1 - np.abs(k - .8)) * 1.5, 0, 1) * step(-.05, 0, al) * step(ln + .05, ln, al)
                    out = out * (1 - .38 * sh * (1 - on))[..., None]
                    twist = .5 + .5 * np.sin(al * 95 + k * 2.2)
                    shade = .52 + .40 * body + .12 * twist - .10 * k * (s + c > 0 or -1)
                    out = mix(out, tc * shade[..., None], on)
    # a window reflected in the top left
    if mat in ('resin', 'marble', 'pearl', 'tortoise'):
        g = np.exp(-(((x + .44) * .8 + (y + .50) * .6) / .10) ** 2 - (((x + .44) * .6 - (y + .50) * .8) / .26) ** 2)
        out += (.20 * g * alpha)[..., None]
    return down(image(out, alpha), size, size)


CREAM_T, DARK_T, CORAL_T = '#fbf3df', '#38433f', '#ff8264'
HOURS = [                                # 12, 1, 2 ... 11 o'clock, in the colours the round clock has them
    dict(col=TERRA, prof='rim', holes=4, thread=CREAM_T, rot=.1),
    dict(col=TEAL, prof='steps', holes=2, thread=CREAM_T, rot=.7),
    dict(col=MUST, edge='scallop', prof='rim', holes=2, thread=DARK_T, rot=-.5),
    dict(col=SAGE, prof='flat', orn='rope', holes=4, thread=CREAM_T, rot=.5),
    dict(col=TERRA, prof='dome', orn='flutes', holes=2, thread=CREAM_T, rot=1.3),
    dict(col=TEAL, edge='square', prof='rim', holes=4, thread=CREAM_T, rot=.22),
    dict(col=MUST, prof='dish', holes=4, thread=DARK_T, rot=-.2, mat='marble'),
    dict(col=SAGE, prof='rim', holes=2, thread=CREAM_T, rot=-.9, mat='marble'),
    dict(col=TERRA, prof='flat', orn='rays', holes=4, thread=CREAM_T, rot=.35),
    dict(col=TEAL, prof='flat', orn='dots', holes=4, thread=CREAM_T, rot=0),
    dict(col=MUST, prof='rim', mat='wood', holes=2, thread=DARK_T, rot=.4),
    dict(col=SAGE, edge='petal', prof='dish', holes=2, thread=CREAM_T, rot=.25),
]
OTHERS = [
    dict(col='#f1e6d2', prof='rim', mat='pearl', holes=4, rot=.6), dict(col='#efe2cc', prof='dish', mat='pearl', holes=2, rot=-.3),
    dict(col='#7a4c2b', prof='rim', mat='wood', holes=4, rot=.9), dict(col='#a06a3c', prof='steps', mat='wood', holes=2, rot=2.1),
    dict(col='#a5622c', prof='rim', mat='tortoise', holes=4, rot=.3), dict(col='#c79a4b', prof='dome', orn='rope', mat='brass', holes=0),
    dict(col='#4d6a69', prof='rim', holes=4, rot=1.1), dict(col='#e39a78', prof='flat', orn='rope', holes=2, rot=.2),
    dict(col='#f0d9a4', edge='scallop', prof='dish', holes=4, rot=.4), dict(col='#a9c3a0', prof='dome', orn='flutes', holes=2, rot=-1.2),
    dict(col='#a7cbc8', prof='rim', mat='marble', holes=2, rot=.8), dict(col='#8f3f2a', prof='steps', holes=4, rot=-.4),
]


def sheet(cells, cols, size):
    rows = -(-len(cells) // cols)
    im = Image.new('RGBA', (cols * size, rows * size))
    for i, c in enumerate(cells):
        im.paste(c, (i % cols * size, i // cols * size))
    return im


def save(im, name, q=88):
    p = os.path.join(OUT, 'button-' + name + '.webp')
    im.save(p, 'WEBP', quality=q, method=6, alpha_quality=92)
    print(name, im.size, os.path.getsize(p) // 1024, 'KB')


# ---------------------------------------------------------------- reels of thread, lying on their side
def reel(w, h, col):
    W, Hh = w * SS, h * SS
    y, x = np.mgrid[0:Hh, 0:W].astype(np.float32)
    x, y = (x - W / 2 + .5) / (Hh / 2), (y - Hh / 2 + .5) / (Hh / 2)
    half = W / Hh - .02
    ax = np.abs(x)
    fl = step(half - .30, half - .22, ax)                                           # the wooden ends
    rad = np.where(ax > half - .26, .95 - .16 * step(half - .20, half - .30, ax) - .05 * step(half - .03, half, ax), .70 + .05 * (1 - (x / half) ** 2))
    q = np.clip(np.abs(y) / rad, 0, 1)
    hh = rad * np.sqrt(1 - q * q)
    lay = np.sin((x + .05 * y) * 105) * (1 - fl)
    cross = np.sin((x * .7 - y * .9) * 60) * (1 - fl) * step(.55, .8, noise(Hh, W, Hh / 6, 4))
    hh2 = hh + .010 * lay + .004 * cross
    grain = noise(Hh, W, 4 * SS, 9) * .5 + .5 * noise(1, W, 2 * SS, 8) * np.ones((Hh, 1), np.float32)
    wood = mix(rgb('#dcb27a'), rgb('#a8733d'), grain)
    c = mix(rgb(col) * (1 - .10 * (noise(Hh, W, 5 * SS, 3) - .5))[..., None], wood, fl)
    out = light(hh2, c, Hh / 2, .16, 14, .7, .10, .40)
    out *= (1 - .45 * step(half - .36, half - .26, ax) * (1 - fl))[..., None]       # the ends shade the thread
    al = np.clip((rad - np.abs(y)) * Hh / 2, 0, 1) * np.clip((half - ax) * Hh / 2, 0, 1)
    return down(image(out, al), w, h)


def reels(w=420, h=230):
    im = Image.new('RGBA', (w * 2, h * 2))
    for i, c in enumerate((TERRA, TEAL, MUST, SAGE)):
        im.paste(reel(w, h, c), (i % 2 * w, i // 2 * h))
    return im


# ---------------------------------------------------------------- cloth
def cloth(n, col, k=.5, cell=5, seed=2):
    """A plain weave that repeats. cell = pixels to a thread."""
    m = n * 2
    y, x = np.mgrid[0:m, 0:m].astype(np.float32)
    t = m / (round(n / cell / 2) * 2)
    slub = .5 * noise(m, 1, t, seed) * np.ones((1, m), np.float32) + .5 * noise(1, m, t, seed + 1) * np.ones((m, 1), np.float32)
    ix, iy = np.floor(x / t), np.floor(y / t)
    over = (ix + iy) % 2
    fx, fy = x / t - ix - .5, y / t - iy - .5
    warp, weft = np.sqrt(np.clip(1 - (fx * 1.9) ** 2, 0, 1)) * (1 - 1.6 * fy ** 2), np.sqrt(np.clip(1 - (fy * 1.9) ** 2, 0, 1)) * (1 - 1.6 * fx ** 2)
    h = np.where(over > 0, .4 + .6 * warp, .4 + .6 * weft)
    h = h * (.8 + .4 * slub)
    c = rgb(col) * (1 + .16 * (slub - .5) + .07 * (noise(m, m, m / 6, seed + 4) - .5))[..., None]
    out = light(h * k * .45, c, t, 0, 1, .25, .5, .50)
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize((n, n), Image.LANCZOS)


# ---------------------------------------------------------------- tape measure
FONT = os.environ.get('BUTTON_FONT', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')


def tape(units, uw, h, first=1, flip=False):
    """A stretch of tape: `units` marks of uw pixels, numbered at every one."""
    W, Hh = units * uw * SS, h * SS
    y = np.arange(Hh, dtype=np.float32)[:, None] / Hh
    col = np.broadcast_to(rgb('#e9b453'), (Hh, W, 3)).copy()
    weave = np.sin(np.arange(W) * 2 * math.pi / (2.2 * SS))[None] * np.sin(np.arange(Hh) * 2 * math.pi / (2.2 * SS))[:, None]
    lit = 1.02 - .22 * step(.7, 1, y) + .10 * np.exp(-((y - .17) / .10) ** 2) - .12 * step(.06, 0, y) + .03 * weave
    im = Image.fromarray((np.clip(col * lit[..., None], 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    d = ImageDraw.Draw(im)
    ink = (52, 60, 56, 235)
    f = ImageFont.truetype(FONT, int(Hh * .46))
    for i in range(units * 10):
        X = (i + .5) * uw * SS / 10
        ln = .52 if i % 10 == 0 else .36 if i % 5 == 0 else .22
        lw = max(1, Hh * (.05 if i % 10 == 0 else .032))
        d.rectangle([X - lw / 2, 0, X + lw / 2, Hh * ln], fill=ink)
    for i in range(units):
        d.text(((i + .54) * uw * SS, Hh * .67), str(first + i), font=f, fill=ink, anchor='mm')
    return im.resize((units * uw, h), Image.LANCZOS)


def pull(px=20, h=38):
    """The tape that comes out of its case, a mark a second: 60 marks of px pixels, nought at the metal tip on the right."""
    n, W, Hh = 62, 62 * px * 2, h * 2
    y = np.arange(Hh, dtype=np.float32)[:, None] / Hh
    lit = 1.02 - .22 * step(.7, 1, y) + .10 * np.exp(-((y - .17) / .10) ** 2) - .12 * step(.06, 0, y)
    im = Image.fromarray((np.clip(np.broadcast_to(rgb('#e9b453'), (Hh, W, 3)) * lit[..., None], 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    d, f = ImageDraw.Draw(im), ImageFont.truetype(FONT, int(Hh * .50))
    for i in range(1, n):
        x, w = W - i * px * 2, 5 if i % 5 == 0 else 3
        d.rectangle([x - w / 2, 0, x + w / 2, Hh * (.46 if i % 10 == 0 else .36 if i % 5 == 0 else .22)], fill=(52, 60, 56, 235))
        if i % 10 == 0:
            d.text((x, Hh * .72), str(i), font=f, fill=(46, 54, 50, 255), anchor='mm')
    steel = np.broadcast_to((.62 + .34 * np.exp(-((y - .3) / .2) ** 2) - .25 * step(.7, 1, y))[..., None], (Hh, 22, 3))
    im.paste(Image.fromarray((np.clip(steel * np.array([1, .95, .82]), 0, 1) * 255).astype(np.uint8)), (W - 22, 0))
    return im.resize((W // 2, h), Image.LANCZOS)


def case(n=200):
    """The tape's round case, with a brass button in the middle."""
    im = button(n, TERRA, prof='flat', orn='rope', holes=0)
    lay(im, button(int(n * .40), '#c79a4b', prof='dome', holes=0, mat='brass'), n / 2, n / 2, 6, .5)
    return im


def drop(im, dx, dy, r, k=.5, col=(18, 24, 22)):
    """A soft shadow of im on an empty picture of the same size."""
    a = im.getchannel('A').filter(ImageFilter.GaussianBlur(r))
    s = Image.new('RGBA', im.size, col + (0,))
    s.putalpha(a.point(lambda v: int(v * k)))
    o = Image.new('RGBA', im.size)
    o.paste(s, (dx, dy))
    return o


def lay(base, im, x, y, r=5, k=.55):
    """im on base, its middle at x, y, with its shadow."""
    p = Image.new('RGBA', base.size)
    p.paste(im, (int(x - im.width / 2), int(y - im.height / 2)))
    base.alpha_composite(drop(p, int(r * .5), int(r * .9), r, k))
    base.alpha_composite(p)


# ---------------------------------------------------------------- the figures: felt with buttons sewn along it
FIG = {   # strokes in a box 26 x 40, as points joined by curves; the buttons follow them
    0: [[(13, 5.4), (18.9, 8), (20.6, 14), (20.6, 26), (18.9, 32), (13, 34.6), (7.1, 32), (5.4, 26), (5.4, 14), (7.1, 8), (13, 5.4)]],
    1: [[(8.2, 10.6), (14.8, 5.4)], [(14.8, 5.4), (14.8, 34.6)]],
    2: [[(5.8, 12), (8, 7), (13, 5.4), (18.4, 7.4), (20.2, 12.4), (18, 18), (12, 25.6), (5.6, 34.4)], [(5.6, 34.4), (20.6, 34.4)]],
    3: [[(6, 8.8), (9.4, 6), (13.4, 5.4), (18.4, 7.8), (19.4, 12.6), (17, 17.4), (12, 19.2)], [(12, 19.2), (18, 21), (20.6, 26.4), (18.8, 32), (13, 34.6), (8.4, 34), (5.4, 31)]],
    4: [[(16.6, 34.6), (16.6, 5.4)], [(16.6, 5.4), (4.8, 26)], [(4.8, 26), (21.6, 26)]],
    5: [[(19.6, 5.6), (7.4, 5.6)], [(7.4, 5.6), (6.4, 18.4)], [(6.4, 18.4), (12.4, 16), (18, 17.8), (20.6, 24.4), (18.8, 31.4), (13, 34.6), (8.2, 34), (5.2, 31)]],
    6: [[(18.6, 6.6), (12.6, 6.4), (7.6, 12), (5.4, 20), (5.4, 27), (8, 33), (13, 34.6), (18.6, 32.4), (20.6, 26.4), (18.4, 20.4), (13, 18.6), (7.6, 21)]],
    7: [[(5.4, 5.6), (20.6, 5.6)], [(20.6, 5.6), (15, 16), (11.4, 26), (10.2, 34.6)]],
    8: [[(13, 5.4), (18, 7.4), (19.4, 12), (17.6, 16.8), (13, 19), (8.4, 16.8), (6.6, 12), (8, 7.4), (13, 5.4)], [(13, 19), (18.6, 21.4), (20.8, 27), (18.8, 32.4), (13, 34.6), (7.2, 32.4), (5.2, 27), (7.4, 21.4), (13, 19)]],
    9: [[(18.4, 19), (13, 21.4), (7.6, 19.6), (5.4, 13.6), (7.4, 7.6), (13, 5.4), (18, 7), (20.6, 13), (20.6, 20), (18.4, 28), (13.4, 33.6), (7.4, 33.4)]],
}


def curve(p, n=24):
    """Catmull-Rom through the points."""
    if len(p) < 3:
        return [(p[0][0] + (p[1][0] - p[0][0]) * i / 60, p[0][1] + (p[1][1] - p[0][1]) * i / 60) for i in range(61)]
    loop = p[0] == p[-1]
    q = ([p[-2]] if loop else [p[0]]) + p + ([p[1]] if loop else [p[-1]])
    out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = map(np.array, q[i - 1:i + 3])
        for j in range(n):
            t = j / n
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [p[-1]]


def space(pts, gap):
    """Points along a line, evenly apart, as near to gap as fits; both ends kept."""
    p = np.array(pts, np.float64)
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    k = max(1, round(s[-1] / gap))
    w = np.linspace(0, s[-1], k + 1)
    return list(zip(np.interp(w, s, p[:, 0]), np.interp(w, s, p[:, 1])))


def figures(S=9):
    W, Hh = 260 * S, 40 * S
    strip = Image.new('RGBA', (W, Hh))
    small = {}
    for n, strokes in FIG.items():
        cw = 26 * S
        m = Image.new('L', (cw * 2, Hh * 2))
        d = ImageDraw.Draw(m)
        for st in strokes:
            for x, y in curve(st, 60):
                r = 4.35 * S * 2
                d.ellipse([x * S * 2 - r, y * S * 2 - r, x * S * 2 + r, y * S * 2 + r], fill=255)
        a = np.asarray(m, np.float32) / 255
        # felt: a soft edge, a fuzz of short fibres
        soft = np.asarray(m.filter(ImageFilter.GaussianBlur(S * .7)), np.float32) / 255
        fz = noise(*a.shape, 3, n + 20) * .6 + noise(*a.shape, 9, n + 40) * .4
        out = light(np.clip(soft * 2 - 1, 0, 1) * .55 + fz * .10, np.broadcast_to(rgb('#31423f'), a.shape + (3,)) * (.9 + .25 * fz)[..., None], S * 1.4, 0, 1, .2, .5, .5)
        cell = image(out, a).resize((cw, Hh), Image.LANCZOS)
        base = Image.new('RGBA', (cw, Hh))
        base.alpha_composite(drop(cell, 2, 5, 5, .5))
        base.alpha_composite(cell)
        seen, i = [], n
        for st in strokes:
            for x, y in space(curve(st), 5.6):
                if any(math.hypot(x - q[0], y - q[1]) < 4.2 for q in seen):
                    continue
                seen.append((x, y))
        for x, y in seen:
            j = [0, 6, 1, 2, 8, 10, 9, 4, 6, 5, 0, 2][i % 12]      # the hours' buttons; sage is too dark on this felt, so fewer of it
            i += 1
            if j not in small:
                small[j] = button(int(5.7 * S), **{**HOURS[j], 'edge': 'round'})
            lay(base, small[j], x * S, y * S, 4, .6)
        strip.paste(base, (n * cw, 0))
    return strip


# ---------------------------------------------------------------- flip cards: the cards shops sell buttons on
def cards(w=264, h=400):
    im = Image.new('RGBA', (w * 4, h))
    for i, c in enumerate([TERRA, TEAL, MUST, SAGE]):
        W, Hh = w * 2, h * 2
        k = Image.new('RGB', (W, Hh), tuple(int(v * 255) for v in rgb(c)))
        d = ImageDraw.Draw(k)
        cr, dark = (250, 241, 220), tuple(int(v * 255 * .62) for v in rgb(c))
        d.rounded_rectangle([14, 14, W - 14, Hh - 14], 26, outline=cr, width=4)
        b, n = 50, 42                                                   # the cream window has notched corners for the buttons
        d.rounded_rectangle([b - 14, b - 14, W - b + 14, Hh - b + 14], 20, fill=cr)
        for x in (b - 4, W - b + 4):
            for y in (b - 4, Hh - b + 4):
                d.ellipse([x - n, y - n, x + n, y + n], fill=tuple(int(v * 255) for v in rgb(c)), outline=dark, width=3)
        d.line([(b + 52, b), (W - b - 52, b)], fill=dark, width=3)
        d.line([(b + 52, Hh - b), (W - b - 52, Hh - b)], fill=dark, width=3)
        d.line([(b, b + 52), (b, Hh - b - 52)], fill=dark, width=3)
        d.line([(W - b, b + 52), (W - b, Hh - b - 52)], fill=dark, width=3)
        a = np.asarray(k, np.float32) / 255
        fib = noise(Hh, W, 3, 60 + i) * .5 + noise(Hh, W, 40, 70 + i) * .5
        k = Image.fromarray((np.clip(a * (.95 + .09 * fib)[..., None], 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS).convert('RGBA')
        for j, (x, y) in enumerate([(23, 23), (w - 23, 23), (23, h - 23), (w - 23, h - 23)]):
            lay(k, button(37, **HOURS[[0, 9, 6, 3][i]]), x, y, 3, .55)
        im.paste(k, (i * w, 0))
    return im


# ---------------------------------------------------------------- the frame, and a corner for photos and panels
def heap(base, items, scale):
    for j, x, y, d in items:
        spec = (HOURS + OTHERS)[j]
        lay(base, button(int(d * scale), **spec), x * scale, y * scale, max(3, d * scale * .06), .6)


def frame(n=1100):
    im = Image.new('RGBA', (n, n))
    s = n / 100
    t = tape(8, int(13 * s), int(4.7 * s), 1)
    strip = Image.new('RGBA', (n, n))
    strip.paste(t, (0, int(93.2 * s)))
    im.alpha_composite(drop(strip, 2, -3, 6, .45))
    im.alpha_composite(strip)
    heap(im, [(12, 84.0, 95.2, 5.4), (2, 77.4, 95.6, 4.6), (0, 95.0, 95.0, 8.6), (3, 94.9, 86.0, 6.6), (9, 87.9, 94.0, 6.6), (6, 96.0, 79.9, 4.6), (16, 91.4, 89.7, 4.4),
              (1, 5.2, 5.2, 8.0), (18, 12.0, 4.6, 5.4), (10, 4.6, 12.2, 5.8), (8, 17.4, 4.9, 4.4)], s)
    return im


def corner(n=360):
    im = Image.new('RGBA', (n, n))
    heap(im, [(12, 58, 91, 13), (2, 42, 93, 11), (0, 87, 87, 25), (3, 89, 63, 18), (9, 68, 89, 18), (6, 92, 44, 13), (16, 75, 73, 12)], n / 100)
    return im


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    save(sheet([button(180, **s, seed=i + 1) for i, s in enumerate(HOURS)], 4, 180), 'sewn')
    bare = [{k: v for k, v in s.items() if k != 'thread'} for s in HOURS] + OTHERS
    save(sheet([button(180, **s, seed=i + 1) for i, s in enumerate(bare)], 6, 180), 'loose', 86)
    save(reels(), 'reels')
    save(cloth(320, '#33494a', .55, 5), 'cloth', 80)
    save(cloth(240, CREAM, .22, 4, 6), 'linen', 80)
    save(figures(), 'figures')
    save(cards(), 'cards')
    save(frame(), 'frame')
    save(corner(), 'corner')
    save(tape(10, 110, 44), 'tape')
    save(pull(), 'pull')
    save(case(), 'case')
