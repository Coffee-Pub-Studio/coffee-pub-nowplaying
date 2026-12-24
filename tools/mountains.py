#!/usr/bin/env python3
"""Makes the Mountains theme's pictures (public/themes/art/mountains-*.webp) from the peaks painted by tools/mountains.c.

  gcc -O3 -ffast-math -fopenmp tools/mountains.c -lm -o /tmp/mountains && mkdir -p /tmp/out && /tmp/mountains /tmp/out
  python3 tools/mountains.py /tmp/out national-park-latin-800-normal.woff public/themes/art

Needs numpy and Pillow. The font is National Park (SIL Open Font License 1.1), from the npm package @fontsource/national-park.
  dial, dial-glow    the round slate with the ring of twelve peaks, and the same peaks in the last sun (clear between two hours)
  slab, slab-glow    the same for the wide plate: the ring goes round three times, so its twelve tall peaks are the hours
  map                the same mountains as a walker's map, cut into the Flip cards
  figures            0 to 9 as ridges, lit from the left
  range              the whole ring laid out straight, for the frame and the panel
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
SRC, FONT, OUT = sys.argv[1:4]
W, H, SS = 6144, 700, 3
F = np.float32
rnd = np.random.default_rng(12)


def ss(a, b, x):
    x = np.clip((x - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


def noise(h, w, cell, octaves=5, stretch=1.0):
    out, a = np.zeros((h, w), F), .5
    for _ in range(octaves):
        g = rnd.random((max(2, int(h / cell) + 3), max(2, int(w / cell / stretch) + 3))).astype(F)
        out += a * np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC))
        a *= .5
        cell = max(1.5, cell / 2)
    return out


def light(h, k, d=(-.6, -.7)):
    gy, gx = np.gradient(h)
    return np.clip((gx * d[0] + gy * d[1]) * -k, -1, 1)


def slate(h, w, px):
    """Split slate: thin flakes, each with a sharp edge that catches the light."""
    n = noise(h, w, 30 * px, 6, 2.2) * 15
    flakes = np.floor(n) + ss(.86, 1, n % 1)
    fine = noise(h, w, 1.2 * px, 4)
    sh = light(flakes * 1.1 + fine * .9 + n * .1, 1.1)
    base = np.array([56, 55, 74], F) + (np.floor(n) % 3 - 1)[..., None] * np.array([5, 3.6, 5.2], F) + (fine - .47)[..., None] * 15
    return base * (1 + .62 * sh)[..., None]


def contours(h, w, cx, cy, sx, sy, px, every, cell=13):
    """Contour lines of a broad summit: returns the ink, 0 to 1."""
    y, x = np.mgrid[0:h, 0:w].astype(F)
    x, y = (x - cx) / sx, (y - cy) / sy
    n = noise(h, w, cell * px, 3)
    e = np.exp(-1.1 * (x * x * 1.15 + y * y)) + .55 * np.exp(-3.2 * ((x - .62) ** 2 + (y + .5) ** 2)) + .4 * np.exp(-4 * ((x + .7) ** 2 + (y - .45) ** 2)) + (n - .42) * .85
    v = e / every
    gy, gx = np.gradient(v)
    g = np.maximum(np.hypot(gx, gy), 1e-5)
    d = np.abs((v + .5) % 1 - .5) / g
    five = np.round(v) % 5 == 0
    return np.where(five, np.clip(.075 * px + .5 - d, 0, 1), np.clip(.04 * px + .5 - d, 0, 1) * .55) * ss(4, 1.2, d * 0 + 1 / np.maximum(1 / (g * px * 1.0), .2))


def over(dst, col, a):
    return dst + (np.asarray(col, F) - dst) * a[..., None]


def save(name, rgb, a=None, q=84):
    im = np.clip(rgb, 0, 255)
    if a is not None:
        im = np.dstack([im, np.clip(a, 0, 1) * 255])
    Image.fromarray(im.round().astype(np.uint8)).save(f'{OUT}/mountains-{name}.webp', quality=q, method=6)


pano = [np.frombuffer(open(f'{SRC}/{n}.rgba', 'rb').read(), np.uint8).reshape(H, W, 4) for n in ('dusk', 'glow')]
COPPER = np.array([214, 142, 104], F)


def ring(img, s, t, dip, ds):
    """Peaks standing on a line: s = place along the ring (0..12), t = height in panorama pixels. Averages SS x SS samples."""
    u = np.floor(s * W / 12).astype(np.int64) % W
    v = H - 1 - np.floor(t).astype(np.int64)
    ok = (v >= 0) & (v < H)
    p = img[np.clip(v, 0, H - 1), u].astype(F)
    a = p[..., 3] / 255 * ok
    c = p[..., :3]
    if dip:
        q = np.abs((s / ds + .5) % 1 - .5) * 2          # 0 at the hour, 1 half way to the next
        a = a * ss(.97, .62, q) * ss(20, 120, t)
    else:
        c = c * (.16 + .84 * ss(-10, 150, t))[..., None]  # the valleys are already in the dark
    h, w = a.shape
    f = lambda z: z.reshape(h // SS, SS, w // SS, SS, -1).mean((1, 3))
    al = f(a)[..., 0]
    return f(c * a[..., None]) / np.maximum(al, 1e-4)[..., None], al


def sky(t):
    t = np.clip(t, 0, 1)[..., None]
    A, B, C, D = (np.array(c, F) for c in ([232, 150, 122], [158, 92, 118], [66, 54, 96], [24, 25, 52]))
    return np.where(t < .3, A + (B - A) * t / .3, np.where(t < .62, B + (C - B) * (t - .3) / .32, C + (D - C) * (t - .62) / .38))


# ---- the round dial, 100 x 100 ----
def dial():
    px, n = 12, 1200
    g = (np.arange(n * SS) + .5) / (px * SS) - 50
    x, y = np.meshgrid(g.astype(F), g.astype(F))
    r, th = np.hypot(x, y), np.degrees(np.arctan2(x, -y)) % 360 / 30
    R0, K = 24.6, 32.5
    pk, pa = ring(pano[0], th, (r - R0) * K, False, 1)
    gl, ga = ring(pano[1], th, (r - R0) * K, True, 1)
    save('dial-glow', gl, ga, 82)
    r, x, y = r[1::3, 1::3], x[1::3, 1::3], y[1::3, 1::3]
    st = slate(n, n, px)
    edge = 48.3 + (noise(n, n, 9 * px, 5) - .47) * 1.7                    # a chipped edge
    bev = ss(0, 1.5, edge - r) * 9 + noise(n, n, 2 * px, 3) * 3 * ss(2.6, .2, edge - r)
    im = st * (1.12 + .8 * light(bev, .5))[..., None]
    band = np.clip((42.1 - r) * px, 0, 1)
    im = over(im, sky((r - 27) / 14), band)
    im = im * (1 - .45 * band * ss(1.4, 0, 42.1 - r))[..., None]
    im = im + (pk - im) * (pa * band)[..., None]
    core = np.clip((R0 + .3 - r) * px, 0, 1)
    im = over(im, st * .46, core)
    im = over(im, COPPER, core * contours(n, n, n / 2, n / 2, 19 * px, 19 * px, px, .085) * .40 * ss(24.4, 21, r))
    im = im * (1 - .5 * core * ss(22, 24.6, r))[..., None]
    a = np.arctan2(y, x)
    for R, w in ((42.5, .42), (R0, .2)):                                   # copper rings let into the stone
        k = np.clip((w - np.abs(r - R)) * px + .5, 0, 1)
        im = over(im, COPPER * (.78 + .42 * np.cos(2 * (a + .9)) * np.cos(a + 2.2) ** 2 + .3 * np.cos(a + 2.35))[..., None], k)
    save('dial', im, np.clip((edge - r) * px * .8, 0, 1))


# ---- the wide plate, 188 x 108 ----
def slab():
    px, wd, hg = 8, 188 * 8, 108 * 8
    gx, gy = (np.arange(wd * SS) + .5) / (px * SS) - 94, (np.arange(hg * SS) + .5) / (px * SS) - 54
    x, y = np.meshgrid(gx.astype(F), gy.astype(F))
    a, b, rad = 78.5, 38.5, 9.0                                            # the line the peaks stand on
    qx, qy = np.abs(x) - (a - rad), np.abs(y) - (b - rad)
    d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rad
    # place along the ring, clockwise from the top middle, in hours; the corners are hours 2, 4, 8 and 10
    ang = np.arctan2(np.maximum(qx, 0), np.maximum(qy, 0))                 # 0 on the top or bottom, 90 deg on a side
    Lt, Lc, Ls = a - rad, rad * np.pi / 2 * 1.55, b - rad
    s = np.where(qx < 0, np.abs(x), np.where(qy < 0, Lt + Lc + (b - rad - np.abs(y)), Lt + ang / (np.pi / 2) * Lc))
    k1, k2 = Lt + Lc / 2, Ls + Lc / 2
    q = np.where(s < k1, s / k1 * 2, 2 + (s - k1) / k2)
    h = np.where(y <= 0, np.where(x >= 0, q, 12 - q), np.where(x >= 0, 6 - q, 6 + q)) % 12
    K = 43.0
    pk, pa = ring(pano[0], h * 3 % 12, d * K, False, 3)
    gl, ga = ring(pano[1], h * 3 % 12, d * K, False, 3)
    c = np.abs((h + .5) % 1 - .5)[1::3, 1::3] * 2
    d, x, y = d[1::3, 1::3], x[1::3, 1::3], y[1::3, 1::3]
    save('slab-glow', gl, ga * ss(.98, .60, c) * ss(.4, 3, d), 82)
    st = slate(hg, wd, px)
    e = 15.0 - d + (noise(hg, wd, 9 * px, 5) - .47) * 1.4
    bev = ss(0, 1.4, e) * 7 + noise(hg, wd, 2 * px, 3) * 3 * ss(2.4, .2, e)
    im = st * (1.12 + .8 * light(bev, .5))[..., None]
    B1 = 11.9
    band = np.clip((B1 - d) * px, 0, 1)
    im = over(im, sky((d - 1.5) / 11), band) * (1 - .4 * band * ss(1.2, 0, B1 - d))[..., None]
    im = im + (pk - im) * (pa * band)[..., None]
    core = np.clip((.3 - d) * px, 0, 1)
    im = over(im, st * .46, core)
    im = over(im, COPPER, core * contours(hg, wd, wd / 2, hg / 2, 60 * px, 36 * px, px, .06, 30) * .30 * ss(-.4, -4, d))
    im = im * (1 - .5 * core * ss(-3, 0, d))[..., None]
    t = (x / 94 + y / 54) / 2
    for R, w in ((B1 + .35, .34), (0, .17)):
        k = np.clip((w - np.abs(d - R)) * px + .5, 0, 1)
        im = over(im, COPPER * (1.0 - .35 * t + .2 * np.sin(t * 9))[..., None], k)
    save('slab', im, np.clip(e * px * .8, 0, 1))


# ---- the map on the Flip cards: the same peaks from above ----
def chart():
    z = np.memmap(f'{SRC}/height.f32', F, 'r', shape=(1280, W))[40:680, 560:2557][::-1]
    n = Image.fromarray(np.ascontiguousarray(z)).resize((1420, 455), Image.BOX)
    e = np.asarray(n)
    sh = light(e, 62) * .75 + light(np.asarray(n.resize((355, 114)).resize((1420, 455), Image.BICUBIC)), 60) * .35
    w = noise(455, 1420, 60, 4)
    stops = [(0, (196, 208, 172)), (.14, (212, 216, 180)), (.26, (232, 224, 196)), (.42, (240, 232, 212)), (.56, (246, 243, 236)), (1.3, (252, 252, 252))]
    im = np.dstack([np.interp(e + (w - .47) * .05, [s[0] for s in stops], [s[1][i] for s in stops]) for i in range(3)]).astype(F)
    im = np.where((sh > 0)[..., None], im + (np.array([255, 250, 232], F) - im) * np.clip(sh, 0, 1)[..., None] * .8, im + (np.array([112, 104, 146], F) - im) * np.clip(-sh, 0, 1)[..., None] * .72)
    b = np.asarray(Image.fromarray(e).resize((473, 152), Image.BOX).resize((1420, 455), Image.BICUBIC))
    v = b / .045
    gy, gx = np.gradient(v)
    d = np.abs((v + .5) % 1 - .5) / np.maximum(np.hypot(gx, gy), 1e-4)
    five = np.round(v) % 5 == 0
    ink = np.where(five, np.clip(1.25 - d, 0, 1) * .75, np.clip(1 - d, 0, 1) * .42)
    snow = ss(.42, .6, b)[..., None]
    im = im + ((np.array([160, 102, 66], F) * (1 - snow) + np.array([92, 128, 176], F) * snow) - im) * ink[..., None]
    save('map', im, None, 80)


# ---- figures: every stroke is a ridge with a sunny side and a shady side ----
def figures():
    S, cw, ch = 3, 150, 190
    f = ImageFont.truetype(FONT, 232 * S)
    out = np.zeros((ch, cw * 10, 4), F)
    for k in range(10):
        im = Image.new('L', (cw * S, ch * S))
        bb = f.getbbox(str(k))
        ImageDraw.Draw(im).text(((cw * S - bb[2] - bb[0]) / 2, (ch * S - bb[3] - bb[1]) / 2), str(k), 255, f)
        m = np.asarray(im, F) / 255
        R = 26 * S
        inside = m > .5
        gx = np.full(m.shape, R, F)
        for i in range(R, 0, -1):
            o = ~inside
            hit = np.zeros_like(o)
            hit[:, i:] |= o[:, :-i]
            hit[:, :-i] |= o[:, i:]
            gx[hit] = i
        gx[~inside] = 0
        d = gx * gx
        for i in range(1, R + 1):
            q = gx * gx + i * i
            d[i:] = np.minimum(d[i:], q[:-i])
            d[:-i] = np.minimum(d[:-i], q[i:])
        d = np.sqrt(d)
        big = Image.fromarray(d)
        d = np.asarray(big.resize((cw, ch), Image.BOX).resize((cw * S, ch * S), Image.BICUBIC)) * .2 + d * .8
        rough = noise(ch * S, cw * S, 9 * S, 4)
        l = light(d + rough * 9 * ss(0, 14, d), .72, (-.78, -.52))
        y = np.linspace(0, 1, ch * S)[:, None]
        lit = np.array([255, 240, 222], F) * (1 - y[..., None]) + np.array([255, 206, 172], F) * y[..., None]
        dark = np.array([186, 122, 134], F) * (1 - y[..., None]) + np.array([134, 74, 104], F) * y[..., None]
        t = ss(-.32, .36, l)[..., None]
        c = dark + (lit - dark) * t
        c = c * (.72 + .28 * ss(0, 5 * S / 3, d))[..., None]
        g = lambda v: v.reshape(ch, S, cw, S, -1).mean((1, 3))
        a = g(m[..., None])
        out[:, k * cw:(k + 1) * cw, :3] = g(c * m[..., None]) / np.maximum(a, 1e-3)
        out[:, k * cw:(k + 1) * cw, 3] = a[..., 0]
    save('figures', out[..., :3], out[..., 3], 90)


def strip():
    a, b = (np.asarray(Image.fromarray(p).resize((3072, 350), Image.BOX), F) for p in pano)   # the whole ring, so it repeats
    foot = ss(350, 262, np.arange(350.))[96:, None, None]
    save('range', (a[96:, :, :3] * .4 + b[96:, :, :3] * .6) * (.2 + .8 * foot), a[96:, :, 3] / 255, 80)


for job in (dial, slab, chart, figures, strip):
    if len(sys.argv) < 5 or job.__name__ in sys.argv[4:]:
        job()
