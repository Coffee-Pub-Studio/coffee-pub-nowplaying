#!/usr/bin/env python3
"""Paints the pictures of the Waves theme (public/themes/art/waves-*.webp): glazed scallop tiles, the same scallops as the
Waves background, on a dial, a plate, a frame and a panel; the pool-tile figures, the flip card, the beach ball.

Every tile is a small height map (a stepped dome with a bevelled edge) lit from the top left, with a glossy glaze on it.

  python3 tools/waves-art.py FONT.ttf [name ...]      needs numpy, scipy and Pillow
FONT is Josefin Sans Bold (SIL Open Font License 1.1); it is only used for the mosaic figures."""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ni

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'themes', 'art')
FONT, ONLY = sys.argv[1], sys.argv[2:]
SS = 2                                                # painted at twice the size, then shrunk


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


NAVY, SEA, TEAL, AQUA, FOAM = [rgb(c) for c in ('#0c2643', '#17507a', '#1f86a4', '#79cbd8', '#f1f7f1')]
CORAL, SUN, DEEP = rgb('#ff6f52'), rgb('#ffcf4d'), rgb('#071a30')


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(shape, sigma, seed):
    small = max(1, int(sigma / 3))
    r = np.random.default_rng(seed).normal(size=(shape[0] // small + 3, shape[1] // small + 3)).astype(np.float32)
    n = ni.gaussian_filter(r, sigma / small, mode='wrap')
    n = ni.zoom(n, small, order=1)[:shape[0], :shape[1]]
    return n / (n.std() + 1e-6)


def glaze(col, h, gloss=1.0):
    """col (H,W,3) under a glaze whose surface is the height h, in pixels."""
    gy, gx = np.gradient(h)
    nz = 1 / np.sqrt(gx * gx + gy * gy + 1)
    nx, ny = -gx * nz, -gy * nz
    lx, ly, lz = -.46, -.62, .636
    diff = np.clip(nx * lx + ny * ly + nz * lz, 0, 1) / lz
    hx, hy, hz = lx * .553, ly * .553, .905              # half way between the light and the eye
    s = np.clip(nx * hx + ny * hy + nz * hz, 0, 1)
    spec = s ** 70 * .75 + smooth(.985, .997, s) * .35
    rim = (1 - nz) * .28
    out = col * (.34 + .66 * diff)[..., None] ** 1.05
    return out + (spec * gloss)[..., None] * np.array([1, .99, .95]) + rim[..., None] * AQUA * .25


def scallops(x, y):
    """The background's pattern: discs of radius 1, rows half a unit apart, each row half a tile along and over the one above.
    Gives the distance from the tile's centre, its row and column, and how close the tile on top of it is."""
    d, row, colm = np.full(x.shape, 9., np.float32), np.zeros(x.shape, np.int32), np.zeros(x.shape, np.int32)
    near = np.full(x.shape, 9., np.float32)
    top = np.floor((y + 1) * 2).astype(np.int32)
    for j in range(5):
        k = top - j
        off = (k & 1).astype(np.float32)
        c = np.round((x - off) / 2)
        e = np.hypot(x - off - c * 2, y - k * .5)
        free = d > 1
        hit = free & (e < 1)
        near = np.where(free & ~hit, np.minimum(near, e - 1), near)
        d = np.where(hit, e, d)
        row = np.where(hit, k, row)
        colm = np.where(hit, c.astype(np.int32), colm)
    return d, row, colm, near


def rings(d, cols, unit):
    """The rings on one tile: colour and height. unit = pixels in one tile radius."""
    n = len(cols)
    q = np.clip((1 - d) * n, 0, n - 1e-3)
    i = q.astype(np.int32)
    f = q - i
    col = np.stack(cols)[i]
    aa = max(.03, n * .9 / unit)
    groove = np.minimum(f, 1 - f)
    groove = np.where((i == 0) & (f < .5), f, groove)
    col = col * (.62 + .38 * smooth(0, .16, groove))[..., None]          # the glaze pools dark in the grooves
    dome = np.sqrt(np.clip(1 - (2 * f - 1) ** 2, 0, 1))
    h = unit * (.045 * dome + .1 * np.sqrt(np.clip(1 - (d * .96) ** 2, 0, 1)) + .05 * smooth(0, .1 + aa, 1 - d))
    return col, h


def jitter(row, colm, wrap=0):
    c = np.mod(colm, wrap) if wrap else colm
    v = np.sin(row * 127.1 + c * 311.7) * 43758.5453
    return (v - np.floor(v)).astype(np.float32)


def pattern(x, y, unit, wrap=0, deep=0.):
    """The tiled field, in the background's own colours. deep = how far it sinks into dark water."""
    d, row, colm, near = scallops(x, y)
    a, ha = rings(d, [FOAM * .93, NAVY, TEAL, SEA, AQUA], unit)
    b, _ = rings(d, [FOAM * .93, SEA, NAVY, AQUA * .9, TEAL], unit)
    pick = ((row >> 1) & 1).astype(bool)
    col = np.where(pick[..., None], a, b)
    j = jitter(row, colm, wrap)
    col = col * (.84 + .28 * j)[..., None]
    shade = 1 - .5 * np.exp(-np.clip(near, 0, 9) / .07)
    return glaze(col * shade[..., None], ha + j * 2) * (1 - deep) + deep * DEEP


HOUR_A = [FOAM, rgb('#1763b0'), FOAM, CORAL, SUN]
HOUR_B = [FOAM, rgb('#12a0b4'), rgb('#bfeef0'), rgb('#0f7fa0'), FOAM]


def scale_tile(x, y, unit, cols):
    """One fish-scale tile (a round head and a pointed tail): colour and coverage."""
    d = np.hypot(x, y)
    e1, e2 = np.hypot(x - 1, y - 1), np.hypot(x + 1, y - 1)
    edge = np.minimum(1 - d, np.minimum(e1, e2) - 1)
    edge = np.where(y > 1.02, -1, edge)
    col, h = rings(np.clip(d, 0, .999), cols, unit)
    h = h * .9 + unit * .11 * np.sqrt(np.clip(1 - (1 - np.clip(edge / .13, 0, 1)) ** 2, 0, 1))
    lip = smooth(.085, .045, edge)[..., None]                             # the white rim follows the tail too
    col = col * (1 - lip) + FOAM * lip
    col = col * (.72 + .28 * smooth(0, .045, np.abs(edge - .1)))[..., None]
    return glaze(col, h), np.clip(edge * unit + .5, 0, 1)


def grid(w, h, k):
    """Pixel centres of a w x h box of units, k pixels to the unit."""
    y, x = np.mgrid[0:round(h * k), 0:round(w * k)].astype(np.float32)
    return (x + .5) / k, (y + .5) / k


def save(name, col, a=None, q=88):
    im = np.clip(col, 0, 1)
    if a is None:
        a = np.ones(im.shape[:2], np.float32)
    H, W = a.shape[0] // SS * SS, a.shape[1] // SS * SS
    im, a = im[:H, :W], np.clip(a[:H, :W], 0, 1)[..., None]
    box = lambda v: v.reshape(H // SS, SS, W // SS, SS, -1).mean((1, 3))
    p, al = box(im * a), box(a)
    out = np.concatenate([p / np.maximum(al, 1e-4), al], 2)
    pic = Image.fromarray((out * 255 + .5).astype(np.uint8), 'RGBA')
    if al.min() > .999:
        pic = pic.convert('RGB')
    f = os.path.join(OUT, 'waves-' + name + '.webp')
    pic.save(f, quality=q, method=6)
    print(name, pic.size, os.path.getsize(f) // 1024, 'KB')


def over(base, ba, top, ta):
    t = ta[..., None]
    a = ta + ba * (1 - ta)
    return (top * t + base * (ba * (1 - ta))[..., None]) / np.maximum(a, 1e-4)[..., None], a


def coping(e, wide, k):
    """The pool's rounded white edge, wide units across; e = distance in from the outside."""
    f = np.clip(e / wide, 0, 1)
    h = k * wide * .5 * np.sqrt(np.clip(1 - (2 * f - 1) ** 2, 0, 1))
    n = noise(e.shape, 5 * k, 5)
    col = FOAM * (.95 + .012 * n)[..., None]
    line = smooth(.10, .0, np.abs(f - .70) - .035)[..., None]
    return glaze(col * (1 - line) + rgb('#1763b0') * line, h * .8, .8)


def pool(shape, k, seed, depth):
    """Smooth dark glaze, a shade lighter towards the edge (depth 0..1 = edge..middle)."""
    n = noise(shape, 7 * k, seed) * .5 + noise(shape, 2.2 * k, seed + 1) * .22
    c = rgb('#11486b') * (1 - depth)[..., None] + rgb('#082743') * depth[..., None]
    return c * (1 + .055 * n)[..., None]


PX = 9.6 * SS                                          # pixels to a dial unit


def polar(cx=50., cy=50., w=100., h=100., x0=0., y0=0., turn=0.):
    x, y = grid(w, h, PX)
    x, y = x + x0 - cx, y + y0 - cy
    r = np.hypot(x, y) + 1e-6
    th = np.arctan2(x, -y) - turn
    th = (th + np.pi) % (2 * np.pi) - np.pi
    A = np.pi / 12
    return r, th / A, -np.log(r / 31.9) / A            # conformal, so the tiles keep their shape as they get smaller


def dial(lit=False):
    r, u, v = polar()
    unit = 31.9 * np.pi / 12 * PX
    field = pattern(u, v, unit * .8, 12)
    if lit:                                             # the same tiles as a wave lifts them into the sun
        c = field * 1.55 + .10
        foam = np.exp(-((r - 41.2) / 1.5) ** 2) * .35
        c = c * (1 - foam[..., None]) + foam[..., None]
        a = smooth(23.9, 26, r) * smooth(42.1, 41.7, r)
        return save('dial-lit', c, a, 80)
    c = field * .92
    p = pool(r.shape, PX, 11, smooth(22.6, 4, r))
    ghost = pattern(u, v, unit * .5, 12)
    g = (.13 * smooth(3, 20, r))[..., None]
    p = p * (1 - g) + ghost * .55 * g
    p = p * (1 - .55 * np.exp(-(22.6 - np.minimum(r, 22.6)) / 1.1) * np.clip(.5 - (np.sin(u * np.pi / 12) * .55 - np.cos(u * np.pi / 12) * .75) * -.5, 0, 1))[..., None]
    c = np.where((r < 22.6)[..., None], p, c)
    ring = coping(r - 22.3, 1.5, PX)
    c = np.where(((r > 22.3) & (r < 23.8))[..., None], ring, c)
    c = c * (1 - .5 * np.exp(-np.clip(r - 23.8, 0, 99) / .5) * (r >= 23.8))[..., None]
    band = pool(r.shape, PX, 21, np.full(r.shape, .75, np.float32))
    c = np.where((r > 41.9)[..., None], band, c)
    c = c * (1 - .6 * np.exp(-np.abs(r - 41.9) / .28))[..., None]
    c = np.where((r > 45.2)[..., None], coping(49.4 - r, 4.2, PX), c)
    c = c * (1 - .55 * np.exp(-np.clip(45.2 - r, 0, 99) / .6) * (r <= 45.2))[..., None]
    save('dial', c, np.clip((49.4 - r) * PX, 0, 1), 88)


def hours():
    """The twelve hour tiles, each lit where it stands. One strip, 21 units to a tile."""
    S, cells = 21., []
    for i in range(12):
        t = i * np.pi / 6
        cx, cy = 50 + 33 * np.sin(t), 50 - 33 * np.cos(t)
        r, u, v = polar(w=S, h=S, x0=cx - S / 2, y0=cy - S / 2, turn=t)
        c, a = scale_tile(u / .97, v / .97, 31.9 * np.pi / 12 * PX, HOUR_B if i % 3 else HOUR_A)
        a = np.where(r > 45, 0, a)
        sh = ni.shift(ni.gaussian_filter(a, .5 * PX), (.5 * PX, .3 * PX)) * .7
        cells.append(over(np.zeros_like(c), sh, c, a))
    save('hours', np.concatenate([c for c, _ in cells], 1), np.concatenate([a for _, a in cells], 1), 86)


def tiles():
    """The same two tiles standing upright, for the Flip and Digital plates."""
    out = []
    for cols in (HOUR_A, HOUR_B):
        x, y = grid(20, 20, PX)
        c, a = scale_tile((x - 10) / 7.9, (y - 10) / 7.9, 7.9 * PX, cols)
        sh = ni.shift(ni.gaussian_filter(a, .5 * PX), (.5 * PX, .3 * PX)) * .7
        out.append(over(np.zeros_like(c), sh, c, a))
    save('tiles', np.concatenate([c for c, _ in out], 1), np.concatenate([a for _, a in out], 1), 88)


def rrect(x, y, x0, y0, x1, y1, r):
    """Distance inside a rounded rectangle."""
    qx, qy = np.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r, np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r
    return r - np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) - np.minimum(np.maximum(qx, qy), 0)


def plate(lit=False):
    k = 8. * SS
    x, y = grid(188, 108, k)
    out, inn = rrect(x, y, .6, .6, 187.4, 107.4, 11), rrect(x, y, 23.4, 23.6, 164.6, 84.4, 5)
    field = pattern((x - 94) / 8, (y - 14) / 8, 8 * k)
    if lit:
        return save('plate-lit', field * 1.55 + .1, smooth(4.6, 5, out) * smooth(-1.4, -1.8, inn), 78)
    c = field * .74
    c = c * (1 - .5 * np.exp(-np.clip(-inn - 1.4, 0, 99) / .5))[..., None]
    p = pool(x.shape, k, 31, smooth(0, 30, inn))
    g = pattern((x - 94) / 8, (y - 14) / 8, 5 * k)
    p = p * .9 + g * .55 * .1
    p = p * (1 - .5 * np.exp(-np.clip(inn, 0, 99) / 1.2) * np.where((x < 30) | (y < 30), 1, .3))[..., None]
    c = np.where((inn > 0)[..., None], p, c)
    c = np.where(((inn > -1.4) & (inn <= 0))[..., None], coping(inn + 1.4, 1.4, k), c)
    c = c * (1 - .55 * np.exp(-np.clip(out - 4.4, 0, 99) / .6))[..., None]
    c = np.where((out < 4.4)[..., None], coping(out, 4.4, k), c)
    save('plate', c, np.clip(out * k, 0, 1), 88)


def figures():
    """0-9 laid in glass mosaic: 23 x 36 units each."""
    k, cells = 10 * SS, []
    font = ImageFont.truetype(FONT, int(43 * k))
    for n in range(10):
        im = Image.new('L', (23 * k, 36 * k))
        ImageDraw.Draw(im).text((11.5 * k, 18 * k), str(n), 255, font, anchor='mm')
        box = im.getbbox()                               # every figure is set to the same height
        g = im.crop(box)
        w = min(20.6 * k, g.width * 33.4 * k / g.height)
        g = g.resize((int(w), int(33.4 * k)), Image.LANCZOS)
        im = Image.new('L', im.size)
        im.paste(g, ((im.width - g.width) // 2, (im.height - g.height) // 2))
        m = np.asarray(im) > 127
        ed = ni.distance_transform_edt(m) / k
        x, y = grid(23, 36, k)
        s = 1.93
        gx, gy = np.floor(x / s), np.floor(y / s)
        j = jitter(gy.astype(np.int32), gx.astype(np.int32) + n * 40)
        j2 = jitter(gx.astype(np.int32) + 7, gy.astype(np.int32) + n * 31)
        fx, fy = x - gx * s, y - gy * s
        e = np.minimum(np.minimum(np.minimum(fx, s - fx), np.minimum(fy, s - fy)) - .09, ed)
        t = np.clip(y / 36 + (j - .5) * .28, 0, 1)[..., None]
        col = np.where(t < .5, FOAM * (1 - t * 2) + rgb('#d3f3f1') * t * 2, rgb('#d3f3f1') * (2 - 2 * t) + rgb('#8fdfe6') * (2 * t - 1))
        col = col * (.93 + .09 * j2)[..., None]
        h = k * .5 * np.sqrt(np.clip(1 - (1 - np.clip(e / .5, 0, 1)) ** 2, 0, 1)) + k * ((j - .5) * fx + (j2 - .5) * fy) * .12
        c = glaze(col, h, .7) * 1.12
        a = np.clip(e * k, 0, 1)
        bed = ni.gaussian_filter(m.astype(np.float32), .16 * k)     # dark grout under the glass, then a soft shadow
        c, a = over(np.broadcast_to(rgb('#3d8ba8'), c.shape), np.clip(ed * k, 0, 1), c, a)
        sh = ni.shift(ni.gaussian_filter(m.astype(np.float32), .45 * k), (.5 * k, .25 * k)) * .8
        c, a = over(np.broadcast_to(DEEP * .5, c.shape), np.maximum(sh, bed * .6), c, a)
        cells.append((c, a))
    save('figures', np.concatenate([c for c, _ in cells], 1), np.concatenate([a for _, a in cells], 1), 84)


def card():
    """A white pool tile with a blue line, like the ones that say how deep the water is."""
    k = 12 * SS
    x, y = grid(23, 36, k)
    e = rrect(x, y, 0, 0, 23, 36, 1.9)
    n = noise(x.shape, 5 * k, 3) * .5 + noise(x.shape, 1.2 * k, 4) * .25
    col = rgb('#eef5ef') * (1 + .014 * n)[..., None]
    col = col * (1 - .25 * np.exp(-np.clip(e, 0, 99) / .5)[..., None] * (1 - AQUA))
    line = smooth(.24, .16, np.abs(e - 1.5))[..., None]
    col = col * (1 - line) + rgb('#1763b0') * line
    h = k * .9 * np.sqrt(np.clip(1 - (1 - np.clip(e / 1., 0, 1)) ** 2, 0, 1)) + n * .5
    save('card', glaze(col, h, .55), None, 86)


def sphere_ball():
    """A beach ball in two layers: the coloured panels (they roll) and the light on them (it stays)."""
    k, S = 10 * SS, 24
    x, y = grid(S, S, k)
    x, y = (x - 12) / 11.6, (y - 12) / 11.6
    r = np.hypot(x, y)
    z = np.sqrt(np.clip(1 - r * r, 0, 1))
    tilt = .62                                           # looking down on the cap at an angle
    Y, Z = y * np.cos(tilt) + z * np.sin(tilt), -y * np.sin(tilt) + z * np.cos(tilt)
    lon = np.arctan2(Y, x) / (2 * np.pi) * 6
    i = np.floor(lon).astype(np.int32) % 6
    cols = np.stack([CORAL, FOAM, SUN, FOAM, rgb('#19a9bd'), FOAM])
    f = lon - np.floor(lon)
    c = cols[i] * (.8 + .2 * smooth(0, .04, np.minimum(f, 1 - f) * np.sqrt(np.clip(1 - Z * Z, 0, 1))))[..., None]
    cap = smooth(.972, .976, Z)[..., None]
    c = c * (1 - cap) + FOAM * cap
    a = np.clip((1 - r) * 11.6 * k, 0, 1)
    save('ball', c, a, 86)
    d = np.clip(x * -.46 + y * -.62 + z * .636, 0, 1)
    dark = np.clip(.62 - d * .72, 0, 1) + smooth(.8, 1, r) * .16
    s = np.clip(x * -.254 + y * -.343 + z * .905, 0, 1)
    hi = s ** 90 * .8 + smooth(.93, 1, r) * smooth(.1, .9, x * .5 + y * .7) * .3
    save('ball-light', hi[..., None] / np.maximum(hi + dark, 1e-3)[..., None] + (dark / np.maximum(hi + dark, 1e-3))[..., None] * NAVY * .5, np.clip(hi + dark, 0, 1) * a, 86)


def buoy():
    """A lifebuoy: the cap over the hands and the tail of the second hand."""
    k = 9 * SS
    x, y = grid(24, 24, k)
    x, y = x - 12, y - 12
    r = np.hypot(x, y)
    f = (r - 7.6) / 3.9
    h = k * 3.9 * np.sqrt(np.clip(1 - f * f, 0, 1))
    q = np.abs(((np.arctan2(y, x) / (np.pi / 2) + .5) % 1) - .5)
    band = smooth(.2, .19, q)[..., None]
    c = FOAM * (1 - band) + CORAL * band
    c = c * (1 - .35 * smooth(.012, .0, np.abs(q - .195)))[..., None]
    save('buoy', glaze(c, h, .6), np.clip((1 - np.abs(f)) * 3.9 * k, 0, 1), 88)


def heap(name, W, H, R, keep, clip=None, q=86):
    """Loose tiles along an edge: every scallop whose centre keep() likes, laid the way the pattern lies. Units: H x W."""
    k = SS * (1000 / max(W, H))
    x, y = grid(W, H, k)
    c, a = np.zeros(x.shape + (3,), np.float32), np.zeros(x.shape, np.float32)
    for row in range(-3, int(H / R * 2) + 4):
        for m in range(-2, int(W / R / 2) + 3):
            cx, cy = (m * 2 + (row & 1)) * R, H + R * .5 - (int(H / R * 2) + 3 - row) * R * .5 + R
            p = keep(cx, cy)
            if not p:
                continue
            X0, X1, Y0, Y1 = [int(np.clip(v * k, 0, lim)) for v, lim in ((cx - R * 1.2, x.shape[1]), (cx + R * 1.2, x.shape[1]), (cy - R * 1.2, x.shape[0]), (cy + R * 1.3, x.shape[0]))]
            if X1 <= X0 or Y1 <= Y0:
                continue
            s = np.s_[Y0:Y1, X0:X1]
            u, v = (x[s] - cx) / R, (y[s] - cy) / R
            d = np.hypot(u, v)
            cols = {1: [FOAM, NAVY, TEAL, SEA, AQUA], 2: [FOAM, SEA, NAVY, AQUA, TEAL], 3: HOUR_A, 4: HOUR_B}[p]
            j = jitter(np.int32(row), np.int32(m))
            tc, th = rings(np.clip(d, 0, .999), cols, R * k)
            tc = glaze(tc * (.9 + .2 * j), th)
            ta = np.clip((1 - d) * R * k + .5, 0, 1)
            sh = smooth(1.16, .9, np.hypot(u - .03, v - .06)) * .55
            b, ba = over(c[s], a[s], np.broadcast_to(DEEP * .6, tc.shape), sh)
            c[s], a[s] = over(b, ba, tc, ta)
    if clip is not None:
        a = a * np.clip(clip(x, y) * k, 0, 1)
    save(name, c, a, q)


def frame():
    def keep(x, y):                                      # a swell up the left side, along the foot, and a smaller one on the right
        up = 10 + 36 * np.clip((11 - x) / 11, 0, 1) ** 1.5 if x < 11 else 10 * np.clip(1 - (x - 11) / 60, 0, 1) ** .7
        up = max(up, 3 + 7 * np.clip((x - 66) / 24, 0, 1) ** 1.6 if x > 66 else 3, 10 + 15 * np.clip((x - 89) / 11, 0, 1) ** 1.5 if x > 89 else 0)
        if y < 102.7 - up:
            return 0
        z = int(round(x * 7.3 + y * 3.1)) % 9
        return 3 if z == 0 else 4 if z in (3, 5) else 1 + (int(round(y / 1.3)) >> 1 & 1)
    inside = lambda x, y: np.minimum(rrect(x, y, 0, 0, 100, 100, 4.5), -rrect(x, y, 10.2, 10.2, 89.8, 89.8, 1))
    heap('frame', 100, 100, 2.6, keep, inside, 84)


def corner():
    def keep(x, y):
        up = 5 + 36 * np.clip((x - 14) / 46, 0, 1) ** 2.2
        z = int(round(x * 3.1 + y * 1.7)) % 11
        return 0 if y < 62 - up else 3 if z == 0 else 4 if z in (4, 7) else 1 + (int(round(y / 2)) >> 1 & 1)
    heap('corner', 60, 60, 4, keep, None, 84)


def edge():
    """The strip of tiles along the foot of the panel; it repeats sideways."""
    R = 10
    k = SS * 6
    x, y = grid(160, 24, k)
    d, row, colm, near = scallops(x / R, (y - 12) / R)
    c = pattern(x / R, (y - 12) / R, R * k, 8)
    for m, cols in ((1, HOUR_B), (3, HOUR_A), (5, HOUR_B), (7, HOUR_B)):
        t = (row == 0) & (np.mod(colm, 8) == m)
        tc, th = rings(d, cols, R * k)
        c = np.where(t[..., None], glaze(tc, th) * (1 - .5 * np.exp(-near / .07))[..., None], c)
    a = np.where((row >= 0) & (d <= 1), 1., 0.)
    a = ni.gaussian_filter(a, .5)
    save('edge', c, a, 86)


ALL = {'dial': dial, 'dial-lit': lambda: dial(True), 'hours': hours, 'tiles': tiles, 'plate': plate, 'plate-lit': lambda: plate(True),
       'figures': figures, 'card': card, 'ball': sphere_ball, 'buoy': buoy, 'frame': frame, 'corner': corner, 'edge': edge}
for name, paint in ALL.items():
    if not ONLY or name in ONLY:
        paint()
