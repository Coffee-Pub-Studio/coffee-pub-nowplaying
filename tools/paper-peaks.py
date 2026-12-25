# Paints the cut-paper pictures of the Paper Peaks theme into public/themes/art/peaks-*.webp:
#   dial, plate   the clocks: a box of stacked paper sheets with the background's folded mountains and lake inside
#   figures       0-9 folded from one strip of paper, for the Digital clock
#   frame         the layers of hills, pines and cloud that stand on the album art frame's glass
#   corner        the stacked hills in a corner of the panel and of a framed photo
# Every sheet is a shape with paper grain, a pale cut edge and a soft shadow on the sheet behind it.
# Needs Pillow and numpy:  python3 tools/paper-peaks.py [name ...]
import math, os, random, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'themes', 'art')
SS = 2   # drawn at twice the size, then shrunk


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def grain(w, h, seed):
    """Paper: fine tooth plus a few longer fibres, round 0."""
    r = np.random.default_rng(seed)
    def noise(d, blur):
        im = Image.fromarray(r.integers(0, 256, (h // d + 2, w // d + 2), dtype=np.uint8)).filter(ImageFilter.GaussianBlur(blur))
        a = np.asarray(im.resize((w, h), Image.BILINEAR), dtype=np.float32) - 128
        return a / (a.std() + 1e-6)
    return (noise(2, .8) * 2.0 + noise(6, 1.2) * 1.6 + noise(40, 1.5) * 1.8)


class Sheet:
    """A picture w x h units across, px pixels per unit."""
    def __init__(self, w, h, px, seed=1):
        self.k = px * SS
        self.W, self.H = round(w * self.k), round(h * self.k)
        self.im = Image.new('RGBA', (self.W, self.H), (0, 0, 0, 0))
        self.g = grain(self.W, self.H, seed)
        self.clip = None   # sheets (and their shadows) stay inside this mask

    def pts(self, p):
        return [(x * self.k, y * self.k) for x, y in p]

    def mask(self, *polys, holes=()):
        m = Image.new('L', (self.W, self.H), 0)
        d = ImageDraw.Draw(m)
        for p in polys: d.polygon(self.pts(p), fill=255)
        for p in holes: d.polygon(self.pts(p), fill=0)
        return m

    def blank(self):
        return Image.new('RGBA', (self.W, self.H), (0, 0, 0, 0))

    def tooth(self, im, amount):
        a = np.asarray(im).astype(np.int16)
        a[..., :3] = np.clip(a[..., :3] + (self.g * amount)[..., None], 0, 255)
        return Image.fromarray(a.astype(np.uint8), 'RGBA')

    def fill(self, mask, col, col2=None):
        """One colour, or col at the top of the shape down to col2 at its foot."""
        if col2 is None: im = Image.new('RGBA', (self.W, self.H), rgb(col) + (0,))
        else:
            b = mask.getbbox() or (0, 0, 1, 1)
            t = np.clip((np.arange(self.H) - b[1]) / max(1, b[3] - b[1]), 0, 1)[:, None]
            row = np.array(rgb(col)) * (1 - t) + np.array(rgb(col2)) * t
            im = Image.fromarray(np.repeat(row[:, None, :], self.W, 1).astype(np.uint8), 'RGB').convert('RGBA')
        im.putalpha(mask)
        return im

    def lay(self, im, dx=.35, dy=.8, blur=.9, dark=.55, edge=.35, tooth=1.):
        """Lay a cut sheet on the pile: its shadow, the sheet, and the light on its cut edge."""
        a = im.getchannel('A')
        k = self.k
        def drop(x, y, b, o):   # blurred at a quarter of the size
            s = ImageChops.offset(a, round(x * k), round(y * k)).resize((self.W // 4, self.H // 4), Image.BILINEAR)
            s = s.filter(ImageFilter.GaussianBlur(b * k / 4)).resize((self.W, self.H), Image.BILINEAR)
            s = s.point(lambda v: int(v * o))
            if self.clip: s = ImageChops.multiply(s, self.clip)
            z = Image.new('RGBA', (self.W, self.H), (8, 6, 24, 0)); z.putalpha(s)
            self.im.alpha_composite(z)
        if dark:
            drop(dx, dy, blur, dark)
            drop(dx * .25, dy * .25, blur * .22, dark * .7)
        im = self.tooth(im, tooth)
        if edge:
            up = ImageChops.subtract(a, ImageChops.offset(a, round(.07 * k) or 1, round(.13 * k) or 1)).point(lambda v: int(v * edge))
            lo = ImageChops.subtract(a, ImageChops.offset(a, -(round(.07 * k) or 1), -(round(.13 * k) or 1))).point(lambda v: int(v * edge * .8))
            for m, c in ((up, (255, 240, 226)), (lo, (10, 6, 26))):
                z = Image.new('RGBA', im.size, c + (0,)); z.putalpha(ImageChops.multiply(m, a)); im.alpha_composite(z)
        if self.clip: im.putalpha(ImageChops.multiply(im.getchannel('A'), self.clip))
        self.im.alpha_composite(im)

    def trim(self, mask):
        self.im.putalpha(ImageChops.multiply(self.im.getchannel('A'), mask))

    def save(self, name, quality=84):
        im = self.im.resize((self.W // SS, self.H // SS), Image.LANCZOS)
        im.save(os.path.join(OUT, 'peaks-%s.webp' % name), quality=quality, alpha_quality=90, method=6)
        print(name, im.size, os.path.getsize(os.path.join(OUT, 'peaks-%s.webp' % name)) // 1024, 'KB')


# ---- shapes ----
def circle(cx, cy, r, n=240, wob=None):
    return [(cx + (r + (wob(a) if wob else 0)) * math.sin(a), cy - (r + (wob(a) if wob else 0)) * math.cos(a)) for a in (i * 2 * math.pi / n for i in range(n))]


def rrect(x, y, w, h, r, n=14):
    out = []
    for cx, cy, a0 in ((x + w - r, y + r, 0), (x + w - r, y + h - r, 90), (x + r, y + h - r, 180), (x + r, y + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); out.append((cx + r * math.sin(a), cy - r * math.cos(a)))
    return out


def hills(x0, x1, base, foot, waves):
    """A soft skyline from x0 to x1; waves = (height, length, phase)."""
    n = 160
    return [(x0, foot)] + [(x, base - sum(h * math.sin(x / l + p) for h, l, p in waves)) for x in (x0 + (x1 - x0) * i / n for i in range(n + 1))] + [(x1, foot)]


def pine(x, y, h, w=.4, tiers=6):
    """One pine cut in a single piece, standing at x, y."""
    L, R = [], []
    for k in range(tiers):
        q = k / tiers
        ty, tw = y - h * (.13 + .8 * q), h * w * .5 * (1 - q * .92)
        L += [(x - tw, ty), (x - tw * .5, ty - h * .055)]
        R += [(x + tw, ty), (x + tw * .5, ty - h * .055)]
    return [(x - h * .02, y)] + [(x - h * .02, y - h * .13)] + L + [(x, y - h)] + R[::-1] + [(x + h * .02, y - h * .13), (x + h * .02, y)]


def peak(S, x, base, w, h, R, cols, snow=.36):
    """One folded mountain, as in the background: a sunlit side, a shaded side and a zig-zag cap of snow. Returns a picture."""
    lit, shade, s1, s2 = cols
    j = w * .035
    sx, sy = x + (R.random() - .5) * w * .12, base - h
    lx, rx, mx = x - w / 2, x + w / 2, sx + (R.random() - .35) * w * .22
    def side(ex, n=5): return [(sx + (ex - sx) * i / n + (R.random() - .5) * j * 1.5, sy + h * i / n + (R.random() - .5) * j) for i in range(1, n)]
    a, b, c = side(lx), side(rx), side(mx)
    im = S.blank(); d = ImageDraw.Draw(im)
    poly = lambda p, col: d.polygon(S.pts(p), fill=rgb(col) + (255,))
    poly([(sx, sy)] + a + [(lx, base), (rx, base)] + b[::-1], lit)
    poly([(sx, sy)] + c + [(mx, base), (rx, base)] + b[::-1], shade)
    # two more folds, so the big faces are not flat
    mix = lambda p, q, t: '#%02x%02x%02x' % tuple(round(u * (1 - t) + v * t) for u, v in zip(rgb(p), rgb(q)))
    poly([a[1], (sx + (mx - sx) * .72, sy + h * .72), (lx + w * .2, base), (lx, base)] + [a[3], a[2]], mix(lit, shade, .3))
    poly([b[1], (mx + w * .1, base), (rx, base), b[3], b[2]], mix(shade, '#0c0a26', .2))
    def at(p, t):   # a point along a flank
        q = [(sx, sy)] + p + [(p[-1][0] * 2 - p[-2][0], base)]
        f = t * (len(q) - 1); i = min(int(f), len(q) - 2); f -= i
        return (q[i][0] + (q[i + 1][0] - q[i][0]) * f, q[i][1] + (q[i + 1][1] - q[i][1]) * f)
    if s1:
        def zig(p, q, n=4): return [(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n + (h * .065 if i % 2 else -h * .03)) for i in range(1, n)]
        l, m, r = at(a, snow), at(c, snow * 1.12), at(b, snow * .9)
        poly([(sx, sy), a[0], l] + zig(l, m) + [m, c[0]] if snow > .2 else [(sx, sy), l, m], s1)
        poly([(sx, sy), c[0], m] + zig(m, r) + [r, b[0]] if snow > .2 else [(sx, sy), m, r], s2)
    return im


# Sunlit side, shaded side, sunlit snow, shaded snow: the far range and the near one. DUSK is for the wide plate, where figures stand in front.
DAY = (('#9f6c8a', '#745579', '#e9c5bd', '#ab91b0'), ('#635080', '#473c66', '#d3b2ba', '#8379a2'))
DUSK = (('#7d5a80', '#5e4a72', '#a98aa4', '#84719a'), ('#54467a', '#40375f', '#8a779c', '#665b86'))


def scene(S, x0, x1, top, ly, foot, seed, tall=1., middle=0., tones=DAY):
    """The background's view in stacked paper: sky, folded peaks, the lake with their reflection. middle = how much lower the peaks are in the middle."""
    R = random.Random(seed)
    cx, W = (x0 + x1) / 2, x1 - x0
    box = lambda a, b: [(x0 - 2, a), (x1 + 2, a), (x1 + 2, b), (x0 - 2, b)]
    # the sky: strips of paper from night down to the last light, each cut in a slow curve
    sky = ['#171b40', '#2a2a57', '#48406f', '#7a5279', '#b8687a', '#e88f77', '#f7b98a']
    for i, c in enumerate(sky):
        y = top + (ly - top) * (.0 if i == 0 else .1 + .125 * i)
        p = hills(x0 - 2, x1 + 2, y, ly + 1, [(W * .014, W * .17, i * 2.1), (W * .008, W * .071, i * 1.3)])
        S.lay(S.fill(S.mask(box(top - 2, ly + 1) if i == 0 else p), c), dark=.0 if i == 0 else .26, dy=-.4, dx=0, blur=.8, edge=.2, tooth=.8)
    before = S.im.copy()
    def row(n, h0, h1, wide, cols, snow):
        order = []
        for i in range(n):
            x = x0 + W * (i + .5 + (R.random() - .5) * .35) / n
            dip = 1 - middle * max(0, 1 - abs(x - cx) / (W * .3))
            order.append((x, (h0 + (h1 - h0) * R.random()) * tall * dip))
        for x, h in sorted(order, key=lambda p: -p[1]):
            S.lay(peak(S, x, ly + .6, h * wide * (.9 + R.random() * .25), h, R, cols, snow), dark=.42, dx=.5, dy=.3, blur=1.1, edge=.3)
    row(max(3, round(W / 22)), 21, 28, 1.7, tones[0], .4)
    row(max(4, round(W / 15)), 11, 17, 1.75, tones[1], .4)
    trees = []
    x = x0 - 1
    while x < x1 + 1:
        trees.append(pine(x, ly + .7, 2.2 + R.random() * 3.4, .42, 4)); x += .9 + R.random() * 1.1
    S.lay(S.fill(S.mask(*trees, [(x0 - 2, ly - .5), (x1 + 2, ly - .5), (x1 + 2, ly + 1), (x0 - 2, ly + 1)]), '#2b2850'), dark=.4, dy=.2, edge=.18)
    # the lake: what stands above the line, upside down and dimmed, under a sheet of night blue
    k, yl = S.k, round((ly + .6) * S.k)
    n = min(yl, S.H - yl)
    flip = S.im.crop((0, yl - n, S.W, yl)).transpose(Image.FLIP_TOP_BOTTOM)
    lake = Image.new('RGBA', (S.W, S.H), rgb('#1a1d40') + (255,)); lake.paste(flip.convert('RGB'), (0, yl))
    t = np.clip((np.arange(S.H) - yl) / max(1., (foot - ly) * k), 0, 1)
    veil = Image.new('RGBA', (S.W, S.H), rgb('#191c40') + (0,))
    veil.putalpha(Image.fromarray(np.repeat((255 * (.6 + .36 * t))[:, None], S.W, 1).astype(np.uint8)))
    lake.alpha_composite(veil)
    m = S.mask(box(ly + .6, foot + 2))
    lake.putalpha(m)
    S.lay(lake, dark=0, edge=0, tooth=.8)
    # ripples: thin slits cut in the lake sheet, with the light behind them
    rip = []
    for i in range(round(W * .55)):
        y = ly + 1.6 + (foot - ly - 3) * R.random() ** 1.3
        x, w = x0 + W * R.random(), 1.2 + R.random() * 4.5
        rip.append([(x, y), (x + w / 2, y - .13), (x + w, y), (x + w / 2, y + .13)])
    z = S.fill(S.mask(*rip), '#f3b49a'); z.putalpha(z.getchannel('A').point(lambda v: int(v * .34)))
    S.lay(z, dark=0, edge=0)


def rim(S, outer, inner, c, c2, **k):
    S.lay(S.fill(S.mask(outer, holes=[inner]), c, c2), **k)


def dial():
    S = Sheet(100, 100, 10.4, 5)
    S.clip = S.mask(circle(50, 50, 38))
    scene(S, 12, 88, 12, 57.5, 88, 11, tall=.98, middle=.1)
    # sheets of the box, each cut a little wider than the one behind; hills and pines grow from their lower edge
    R = random.Random(3)
    def ring(r, base, waves, col, col2, trees, wob):
        body = [circle(50, 50, 49.4), hills(8, 92, base, 96, waves)]
        m = S.mask(body[0], holes=[circle(50, 50, r, wob=wob)])
        d = ImageDraw.Draw(m)
        for p in [body[1]] + trees: d.polygon(S.pts(p), fill=255)
        S.lay(S.fill(ImageChops.multiply(m, S.mask(circle(50, 50, 49.2))), col, col2), dark=.62, dx=.5, dy=1., blur=1.2, edge=.34)
    S.clip = None
    cloud = lambda n, a, p: (lambda t: a * abs(math.sin(t * n / 2 + p)) * (1 if math.cos(t) > -.2 else 0))
    ring(35.2, 79.5, [(1.2, 9, 0), (.7, 4, 1)], '#6a5890', '#4a4376', [pine(x, 81, h) for x, h in ((22, 9), (26, 6.5), (75, 7.5), (79.5, 10), (71.5, 5))], cloud(9, 2.2, .4))
    ring(36.6, 83.5, [(1.1, 7, 2), (.5, 3, 0)], '#443e72', '#30305c', [pine(x, 86, h) for x, h in ((18.5, 17), (24.5, 12.5), (30, 9), (81.5, 18), (76, 12), (69.5, 8))], cloud(12, 1.6, 1.7))
    ring(38, 87.6, [(.7, 6, 1)], '#272853', '#15173a', [pine(x, 89, h) for x, h in ((22.5, 11), (34, 7), (40, 5), (74, 10), (64, 6.5))], None)
    # the front band: the pinholes of the minutes, with the light coming through
    dots = [circle(50 + 47 * math.sin(math.radians(i * 6)), 50 - 47 * math.cos(math.radians(i * 6)), .36 if i % 5 else .0, 16) for i in range(60) if i % 5]
    z = S.fill(S.mask(*dots), '#ffcf9f'); S.lay(z, dark=0, edge=0)
    S.trim(S.mask(circle(50, 50, 49.2, 720)))
    S.save('dial')


def plate():
    S = Sheet(188, 112.8, 8, 6)
    ox, oy, ow, oh = 1.4, 1.4, 185.2, 110
    S.clip = S.mask(rrect(15, 15, 158, 82.8, 9))
    scene(S, 13, 175, 13, 71.5, 100, 23, tall=1.3, middle=.3, tones=DUSK)
    S.clip = None
    out = rrect(ox, oy, ow, oh, 16)
    clip = S.mask(out)
    def ring(i, r, base, waves, col, col2, trees, cloud=None):
        inner = rrect(i, i, 188 - 2 * i, 112.8 - 2 * i, r)
        m = S.mask(out, holes=[inner]); d = ImageDraw.Draw(m)
        if cloud:   # clouds along the top of the opening
            n, a, p = cloud
            q = [(x, i + a * abs(math.sin(x / 188 * math.pi * n + p)) * min(1, (x - i) / 14, (188 - i - x) / 14)) for x in np.linspace(i, 188 - i, 260)]
            d.polygon(S.pts([(i, i - 2)] + [(float(x), float(y)) for x, y in q] + [(188 - i, i - 2)]), fill=255)
        for p in [hills(i - 1, 189 - i, base, 108, waves)] + trees: d.polygon(S.pts(p), fill=255)
        S.lay(S.fill(ImageChops.multiply(m, clip), col, col2), dark=.62, dx=.5, dy=1., blur=1.2, edge=.34)
    ring(19.4, 8, 89, [(1.2, 11, 0), (.6, 5, 1)], '#6a5890', '#4a4376', [pine(x, 91, h) for x, h in ((24, 13), (29.5, 9), (34, 6.5), (160, 9), (165, 14), (154.5, 6))], (13, 3.2, .4))
    ring(17.8, 9, 92.4, [(1, 8, 2), (.5, 4, 0)], '#443e72', '#30305c', [pine(x, 95, h) for x, h in ((20.5, 26), (27, 17), (34, 11), (40, 7), (168, 28), (161, 18), (153.5, 11), (147, 7))], (17, 2.2, 1.5))
    ring(16.2, 10, 95.6, [(.6, 7, 1)], '#272853', '#15173a', [pine(x, 98, h) for x, h in ((24, 13), (47, 7), (164, 14), (140, 6.5))])
    # pinholes round the edge
    per = rrect(4.4, 4.4, 179.2, 104, 13, 24); L = [0]
    pts = per + [per[0]]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.dist(a, b))
    def at(d):
        d %= L[-1]; i = max(0, next(j for j, v in enumerate(L) if v > d) - 1); f = (d - L[i]) / (L[i + 1] - L[i])
        return pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f
    S.lay(S.fill(S.mask(*[circle(*at(i * L[-1] / 96), .4, 16) for i in range(96)]), '#ffcf9f'), dark=0, edge=0)
    S.trim(clip)
    S.save('plate')


# ---- the figures: one strip of paper, folded at every corner ----
# Each figure is a line of corners on a 24 x 34 field (the middle of the strip).
W0 = 5.6
FIG = {
    0: [(12, 3.2), (20, 8.5), (20, 25.5), (12, 30.8), (4, 25.5), (4, 8.5), (12, 3.2)],
    1: [(5.5, 9.5), (13.5, 3.6), (13.5, 31)],
    2: [(4.2, 8.6), (12, 3.2), (19.6, 8.4), (19, 14.6), (4.6, 30.4), (20.6, 30.4)],
    3: [(4.4, 3.4), (19.6, 3.4), (11, 14.6), (19.8, 20.2), (19.2, 26.4), (11.6, 30.8), (3.8, 27)],
    4: [(16.2, 31), (16.2, 3.6), (3.6, 22.6), (21.4, 22.6)],
    5: [(19.4, 3.4), (6, 3.4), (5.2, 14.6), (13.6, 13.4), (20, 18.6), (19.2, 26.2), (11.6, 30.8), (3.8, 27.2)],
    6: [(17.6, 3.4), (7.4, 11.4), (4, 21.4), (6, 28), (12, 30.8), (18.6, 28), (20, 21.8), (13.4, 16.4), (5.4, 19.4)],
    7: [(3.8, 3.4), (20.4, 3.4), (9.2, 31)],
    8: [(12, 16.6), (5, 11.6), (6.2, 5), (12, 3.1), (17.8, 5), (19, 11.6), (12, 16.6), (4, 22.4), (5.6, 29), (12, 31), (18.4, 29), (20, 22.4), (12, 16.6)],
    9: [(18.6, 14.6), (10.6, 17.6), (4, 12.2), (5.4, 6), (12, 3.2), (18, 6), (20, 12.6), (16.6, 22.6), (6.4, 30.6)],
}


def strip(S, pts, x0, y0, w=W0):
    """Lay the strip along pts, a piece at a time; each piece is lit by the way it faces and shadows the one under it."""
    pts = [(x + x0, y + y0) for x, y in pts]
    loop = pts[0] == pts[-1] and len(pts) > 3
    n = len(pts) - 1
    def norm(i): a, b = pts[i], pts[i + 1]; L = math.dist(a, b); return (b[0] - a[0]) / L, (b[1] - a[1]) / L
    def mitre(i):   # the fold line at corner i, half its length
        a = norm(i - 1) if i > 0 else (norm(n - 1) if loop else None); b = norm(i) if i < n else (norm(0) if loop else None)
        if a is None or b is None: d = a or b; return (-d[1] * w / 2, d[0] * w / 2)
        x, y = -(a[1] + b[1]), a[0] + b[0]; L = math.hypot(x, y); x, y = x / L, y / L
        c = max(.42, abs(-a[1] * x + a[0] * y)); return (x * w / 2 / c, y * w / 2 / c)
    whole = S.blank()
    shapes = []
    for i in range(n):
        m0, m1 = mitre(i), mitre(i + 1); a, b = pts[i], pts[i + 1]
        shapes.append([(a[0] + m0[0], a[1] + m0[1]), (b[0] + m1[0], b[1] + m1[1]), (b[0] - m1[0], b[1] - m1[1]), (a[0] - m0[0], a[1] - m0[1])])
    m = S.mask(*shapes)
    S.lay(S.fill(m, '#efe0d6'), dark=.7, dx=.4, dy=.9, blur=.9, edge=0)
    LIT, DIM = np.array(rgb('#fff6e9')), np.array(rgb('#d3a3a6'))
    for i, sh in enumerate(shapes):
        d = norm(i); face = abs(d[0] * .52 + d[1] * .85) if d[0] * d[1] >= 0 else abs(d[0] * .52 + d[1] * .85) * .55   # steeper or shallower to the light
        t = (.1 if i % 2 == 0 else .62) + .3 * (1 - face)
        c = LIT * (1 - t) + DIM * t
        im = S.fill(S.mask(sh), '#%02x%02x%02x' % tuple(int(v) for v in c))
        # the piece darkens towards the fold it goes under
        a, b = pts[i], pts[i + 1]; L = math.dist(a, b)
        yy, xx = np.mgrid[0:S.H // 8 + 1, 0:S.W // 8 + 1].astype(np.float32) * (8 / S.k)
        u = np.clip(((xx - a[0]) * d[0] + (yy - a[1]) * d[1]) / L, 0, 1)
        sh_a = Image.fromarray((70 * np.clip(1 - u * L / 3.4, 0, 1) ** 1.5 * (i > 0 or loop)).astype(np.uint8)).resize((S.W, S.H), Image.BILINEAR)
        z = Image.new('RGBA', (S.W, S.H), (70, 26, 66, 0)); z.putalpha(ImageChops.multiply(sh_a, im.getchannel('A'))); im.alpha_composite(z)
        S.lay(im, dark=0, edge=.5, tooth=1.1)


def figures():
    cell = Sheet(24, 37, 11, 8)
    big = Image.new('RGBA', (cell.W * 10, cell.H))
    for n in range(10):
        c = Sheet(24, 37, 11, 8 + n); strip(c, FIG[n], 0, 1.4); big.paste(c.im, (n * c.W, 0))
    cell.im, cell.W = big, big.width
    cell.save('figures', 88)


# ---- the frame's paper and the panel's corner ----
def corner_hills(S, w, h, sx, seed, trees=True, scale=1.):
    """Stacked hills that climb into the lower left corner (sx = 1) or the lower right (-1) of a w x h box."""
    R = random.Random(seed)
    X = (lambda x: x) if sx > 0 else (lambda x: w - x)
    cols = [('#e9a08a', '#c97a80'), ('#a9688a', '#83547f'), ('#5f4d80', '#463f6e'), ('#34325f', '#232449')]
    for i, (c, c2) in enumerate(cols):
        wide, high = (46 - i * 7) * scale, (25 - i * 5.2) * scale
        top = [(X(x), h + 1.6 * scale - high * (1 - x / wide) ** 1.55 - .55 * scale * math.sin(x / scale * .55 + i * 2)) for x in np.linspace(0, wide, 70)]
        polys = [[(X(-1), h + 1)] + top + [(X(wide), h + 1)]]
        if trees and i >= 2:
            for j in range(5 if i == 2 else 6):
                x = (2.4 + j * (4.6 if i == 2 else 3.7) + R.random() * 1.4) * scale
                y = h + 1.6 * scale - high * (1 - x / wide) ** 1.55 + .9 * scale
                polys.append(pine(X(x), y, (10.5 - j * 1.15 + R.random() * 1.5) * scale * (.85 if i == 2 else 1), .42))
        S.lay(S.fill(S.mask(*polys), c, c2), dark=.5, dx=.3 * sx, dy=-.2, blur=.9, edge=.36)


def frame():
    S = Sheet(100, 100, 11, 9)
    S.clip = S.mask(rrect(0, 0, 100, 100, 3.2))
    # the paper mat: two thin sheets round the cover, whose edge (8 units in) stays clear
    for i, c, c2 in ((6.1, '#8a5b82', '#c4767f'), (6.9, '#f5dccb', '#f0bfa6')):
        S.lay(S.fill(S.mask(rrect(i, i, 100 - 2 * i, 100 - 2 * i, .9), holes=[rrect(8, 8, 84, 84, .5)]), c, c2), dark=.5, dx=.2, dy=.5, blur=.7, edge=.3)
    corner_hills(S, 100, 100, 1, 4, scale=.86)
    corner_hills(S, 100, 100, -1, 9, scale=.66)
    S.save('frame')


def corner():
    S = Sheet(60, 34, 11, 10)
    corner_hills(S, 60, 34, -1, 21, scale=1.15)
    S.save('corner')


if __name__ == '__main__':
    for n in sys.argv[1:] or ['dial', 'plate', 'figures', 'frame', 'corner']: globals()[n]()
