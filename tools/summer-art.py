#!/usr/bin/env python3
"""Paints the pictures of the Summer theme (public/themes/art/summer-*.webp): sand, driftwood, rope, sea glass, shells, the crab
and the sunset. Not part of the app. Needs Python 3 with numpy, scipy and Pillow:

    python3 tools/summer-art.py [name ...]        no name = everything; the same code always paints the same pictures

Things that lie on the beach are little height maps lit from the top left (class Relief); the sunset is painted straight in colour.
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'themes', 'art')
LIGHT = np.array([-.52, -.62, .59]); LIGHT = LIGHT / np.linalg.norm(LIGHT)


def hexc(s): return np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
def clip(x, a=0., b=1.): return np.clip(x, a, b)
def step(x, a, b): t = clip((x - a) / (b - a)); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * (t[..., None] if getattr(t, 'ndim', 0) == 2 else t)


def noise(h, w, scale, seed, beta=2.2, ax=1., ay=1.):
    """Smooth random field, 0 mean and unit spread, that tiles. scale = size in px of the largest blobs; ax/ay stretch it."""
    r = np.random.default_rng(seed)
    f = np.fft.rfft2(r.standard_normal((h, w)).astype(np.float32))
    fy = np.fft.fftfreq(h)[:, None] * ay; fx = np.fft.rfftfreq(w)[None, :] * ax
    k = np.sqrt(fx * fx + fy * fy); f *= 1 / (k + 1 / scale) ** (beta / 1.0); f[0, 0] = 0
    n = np.fft.irfft2(f, (h, w)).astype(np.float32)
    return n / n.std()


def ramp(x, stops):
    p = [s[0] for s in stops]; c = np.array([hexc(s[1]) for s in stops])
    return np.stack([np.interp(x, p, c[:, i]) for i in range(3)], -1).astype(np.float32)


def save(name, rgb, a=None, down=2, q=86):
    if a is not None: im = np.dstack([rgb * a[..., None], a])
    else: im = rgb
    if down > 1:
        h, w = im.shape[0] // down * down, im.shape[1] // down * down
        im = im[:h, :w].reshape(h // down, down, w // down, down, -1).mean((1, 3))
    if a is not None: im = np.dstack([im[..., :3] / np.maximum(im[..., 3:], 1e-4), im[..., 3]])
    im = (clip(im) * 255 + .5).astype(np.uint8)
    p = os.path.join(OUT, 'summer-' + name + '.webp')
    Image.fromarray(im).save(p, quality=q, method=6, exact=False)
    print('%-10s %5d x %-5d %4d KB' % (name, im.shape[1], im.shape[0], os.path.getsize(p) // 1024))


GRAIN = noise(1024, 2048, 60, 5, 1.7, ax=9, ay=.9)        # wood grain: long streaks along x
GRAIN2 = noise(1024, 2048, 300, 6, 2.2, ax=6, ay=1)
FINE = noise(1024, 1024, 6, 7, 1.2)


class Relief:
    """A height map with colours. Things are laid on it one at a time; the higher surface wins."""
    def __init__(s, h, w):
        s.h, s.w = h, w; s.H = np.zeros((h, w), np.float32); s.A = np.zeros((h, w, 3), np.float32); s.M = np.zeros((h, w), np.float32)
        s.S = np.zeros((h, w), np.float32)      # shine

    def box(s, x0, y0, x1, y1):
        x0, y0, x1, y1 = max(0, int(x0)), max(0, int(y0)), min(s.w, int(x1) + 1), min(s.h, int(y1) + 1)
        if x1 <= x0 or y1 <= y0: return None
        Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32); return (slice(y0, y1), slice(x0, x1)), X, Y

    def lay(s, sl, H, A, on, shine=0.):
        """Put a surface (height H, colour A, where on > 0) down."""
        up = on & (H > s.H[sl]) ; s.H[sl][up] = H[up]; s.A[sl][up] = (A[up] if A.ndim == 3 else A); s.M[sl][up] = 1; s.S[sl][up] = shine

    def stick(s, x0, y0, x1, y1, r, z, seed, tone=0.):
        """A piece of driftwood from one point to another: rounded, silvered by the sun, cracked along the grain."""
        g = np.random.default_rng(seed); L = np.hypot(x1 - x0, y1 - y0); dx, dy = (x1 - x0) / L, (y1 - y0) / L; m = r * 1.7
        b = s.box(min(x0, x1) - m, min(y0, y1) - m, max(x0, x1) + m, max(y0, y1) + m)
        if not b: return
        sl, X, Y = b; u = (X - x0) * dx + (Y - y0) * dy; v = -(X - x0) * dy + (Y - y0) * dx
        p = g.random(6) * 6.28; q = u / r
        v = v + r * (.22 * np.sin(q * .35 + p[0]) + .1 * np.sin(q * .9 + p[1]))                      # not quite straight
        e0, e1 = clip(u / (r * (1.1 + g.random() * 1.6))), clip((L - u) / (r * (1.4 + g.random() ** 1.6 * 9)))
        rr = r * (.86 + .1 * np.sin(q * .5 + p[2]) + .07 * np.sin(q * 1.3 + p[3])) * np.sqrt(np.maximum(0, 1 - (1 - e0) ** 2.2)) * np.maximum(0, 1 - (1 - e1) ** 2.2) ** .5
        t = v / np.maximum(rr, .01); on = (np.abs(t) < 1) & (u > 0) & (u < L)
        k = 1.6; iy = ((v * k * 40 / r / 2.2 + g.integers(1000)).astype(int)) % 1024; ix = ((u * 40 / r / 1.6 + g.integers(2000)).astype(int)) % 2048
        gr, g2 = GRAIN[iy, ix], GRAIN2[iy, ix]; crack = step(gr, 1.35, 2.3)
        H = z + rr * np.sqrt(np.maximum(0, 1 - t * t)) + r * (.045 * gr - .2 * crack)
        c = clip(.5 + .2 * gr + .16 * g2 + tone)
        A = ramp(c, [(0, '#6d5743'), (.3, '#9a8067'), (.55, '#bda88d'), (.8, '#d8cab4'), (1, '#efe6d6')]) * (1 - .5 * crack)[..., None]
        s.lay(sl, H, A, on, .04)

    def rope(s, pts, r, z, pitch=2.5, tone='#d9bd8c'):
        """Three-strand rope along a dense list of points (closed or open)."""
        P = np.array(pts, np.float32); d = np.diff(P, axis=0); seg = np.hypot(d[:, 0], d[:, 1]); at = np.concatenate([[0], np.cumsum(seg)])
        n = max(1, round(at[-1] / (r * pitch))); pit = at[-1] / n
        for i in range(0, len(P) - 1, 24):
            q = P[i:i + 25]; b = s.box(q[:, 0].min() - r * 1.2, q[:, 1].min() - r * 1.2, q[:, 0].max() + r * 1.2, q[:, 1].max() + r * 1.2)
            if not b: continue
            sl, X, Y = b; best = np.full(X.shape, 1e9, np.float32); U = np.zeros_like(best); V = np.zeros_like(best)
            for j in range(len(q) - 1):
                k = i + j; L = seg[k]
                if L == 0: continue
                tx, ty = d[k] / L; u = (X - P[k, 0]) * tx + (Y - P[k, 1]) * ty; v = -(X - P[k, 0]) * ty + (Y - P[k, 1]) * tx; uc = clip(u, 0, L)
                D = np.hypot(u - uc, v); m = D < best; best[m] = D[m]; U[m] = at[k] + uc[m]; V[m] = np.copysign(D, v)[m]
            t = V / r; on = np.abs(t) < .985; a = U / pit + .42 * np.arcsin(clip(t, -1, 1)); lobe = np.abs(np.cos(np.pi * a)); fr = a - np.floor(a + .5)
            H = z + r * np.sqrt(np.maximum(0, 1 - t * t)) * (.66 + .34 * lobe ** .55)
            fib = np.sin((fr * 9 + t * 4.2) * 6.28) * .5 + FINE[(Y.astype(int)) % 1024, (X.astype(int)) % 1024] * .35
            H = H + r * .03 * fib; A = hexc(tone) * (clip(.72 + .3 * lobe ** .8 + .07 * fib))[..., None]
            s.lay(sl, H, A, on, .02)

    def lit(s, amb=.42, sun=.78, reach=1.6, soft=1.4, warm=True, floor=None):
        """The lit picture. reach = how long the shadows are."""
        gy, gx = np.gradient(nd.gaussian_filter(s.H, .7)); n = 1 / np.sqrt(gx * gx + gy * gy + 1); dif = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) * n
        sh = s.shadow(reach); ao = clip((nd.gaussian_filter(s.H, 14) - s.H) / 26, 0, .5)
        hv = np.array([LIGHT[0], LIGHT[1], LIGHT[2] + 1]); hv /= np.linalg.norm(hv); sp = clip((-gx * hv[0] - gy * hv[1] + hv[2]) * n) ** 38 * s.S * 9
        l = clip(dif, 0, 2) * (1 - .86 * nd.gaussian_filter(sh, soft)); sky, su = (np.array([.92, 1, 1.12]), np.array([1.09, 1.0, .88])) if warm else (np.ones(3), np.ones(3))
        return clip(s.A * (amb * (1 - ao))[..., None] * sky + s.A * (sun * l * (1 - ao * .6))[..., None] * su + (sp * (1 - sh))[..., None])

    def shadow(s, reach=1.6, steps=46):
        """Where the light is blocked by something higher towards the top left."""
        out = np.zeros_like(s.H); dx, dy = LIGHT[0] / .81, LIGHT[1] / .81
        for i in range(1, steps + 1):
            d = i * 1.5; sx, sy = int(round(-dx * d)), int(round(-dy * d)); up = np.zeros_like(s.H); up[sy:, sx:] = s.H[:s.h - sy, :s.w - sx]
            out = np.maximum(out, clip((up - d / reach - s.H) / 2.5))
        return out


def sand(h, w, seed=1, wet=0.):
    """Dry sand: (height, colour)."""
    r = np.random.default_rng(seed); g = nd.gaussian_filter(r.standard_normal((h, w)).astype(np.float32), .8) * 2.6; lump = noise(h, w, 160, seed + 1, 2.4); mid = noise(h, w, 26, seed + 2, 1.8)
    c = clip(.55 + .1 * lump + .07 * mid + .09 * g); A = ramp(c, [(0, '#c9a673'), (.35, '#e8cb9b'), (.6, '#f6dfb4'), (1, '#fff4d8')])
    k = r.random((h // 2 + 1, w // 2 + 1)); k = np.kron(k, np.ones((2, 2)))[:h, :w]                    # odd dark, amber and white grains
    A[k > .994] *= np.array([.8, .74, .7]); A[(k > .982) & (k < .985)] = hexc('#fffaf0'); A[(k > .976) & (k < .979)] = hexc('#cf9a5e')
    return 1.5 * lump + .34 * mid + .13 * g, A.astype(np.float32)


# ---- small things, each on its own see-through picture with its shadow ----
def cut(r, name, reach=1.3, tint=None, alpha=None, down=2, q=88, out=True, sun=.78, amb=.42):
    """The thing on r with a soft shadow round it, as colour and see-through."""
    rgb = r.lit(reach=reach, sun=sun, amb=amb); m = nd.gaussian_filter(r.M, .8)
    d = r.shadow(reach); d = clip(nd.gaussian_filter(np.where(r.M > 0, 1., d), 2.6)) * .5
    sc = np.zeros_like(rgb) + np.array([.30, .20, .13]) if tint is None else np.zeros_like(rgb) + tint
    al = m if alpha is None else alpha; a = al + (1 - al) * d * (1 - m * .0); c = (rgb * al[..., None] + sc * (d * (1 - al))[..., None]) / np.maximum(a, 1e-4)[..., None]
    if out: save(name, c, a, down, q)
    return c, a


GLASS = [('aqua', '#6fc9c4'), ('green', '#5fae83'), ('blue', '#3f78b8'), ('amber', '#d9913f'), ('white', '#dcebe6'), ('rose', '#e08a86')]


def glass_piece(r, cx, cy, size, seed, col, z=0., thick=None, squash=1.):
    """A frosted chip of sea glass: worn corners, light pooling inside on the side away from the sun."""
    g = np.random.default_rng(seed); n = int(g.integers(4, 6)); a = np.sort(np.arange(n) / n * 6.283 + g.uniform(-.34, .34, n)) + g.random() * 6; rad = size * g.uniform(.82, 1.08, n)
    b = r.box(cx - size * 1.4, cy - size * 1.4, cx + size * 1.4, cy + size * 1.4); sl, X, Y = b
    im = Image.new('L', (X.shape[1], X.shape[0])); ImageDraw.Draw(im).polygon([(cx - X[0, 0] + rad[i] * np.cos(a[i]), cy - Y[0, 0] + rad[i] * np.sin(a[i]) * squash) for i in range(n)], fill=255)
    m = nd.gaussian_filter(np.asarray(im, np.float32) / 255, size * .17) > .5; d = nd.distance_transform_edt(m); T = thick or size * .42
    H = nd.gaussian_filter(T * (1 - np.exp(-nd.gaussian_filter(d, size * .10) / (size * .2))), size * .035); H = z + H + FINE[(Y * 1.3).astype(int) % 1024, (X * 1.3).astype(int) % 1024] * .07
    t = ((X - cx) * -LIGHT[0] + (Y - cy) * -LIGHT[1]) / size                # + on the side away from the light, where it glows
    c = hexc(col); edge = np.exp(-d / (size * .09)); glow = clip(.42 + .72 * t)
    A = c * (.74 + .86 * glow)[..., None] + (1 - c) * (.42 * glow ** 2 + .12)[..., None]
    A = mix(A, A * .8 + .06, edge * .8); A = A + .035 * FINE[(Y * 1.7).astype(int) % 1024, (X * 1.7).astype(int) % 1024][..., None]
    r.lay(sl, H, clip(A * 1.06, 0, 1.35).astype(np.float32), m, .16)
    return sl, m


def p_glass():
    for i, (n, c) in enumerate(GLASS):
        r = Relief(400, 400); glass_piece(r, 192, 192, 136, 40 + i * 7, c); rgb, a = cut(r, 'glass-' + n, 1.2, tint=hexc(c) * .42, sun=.62, amb=.56)


def star(r, cx, cy, size, rot=0., z=0., col=('#a63f22', '#e2703a', '#f7b27a')):
    """A starfish: five tapering arms with rows of pale bumps."""
    b = r.box(cx - size * 1.15, cy - size * 1.15, cx + size * 1.15, cy + size * 1.15); sl, X, Y = b; X, Y = (X - cx) / size, (Y - cy) / size; best = np.zeros_like(X); lane = np.full_like(X, 9.); along = np.zeros_like(X)
    for i in range(5):
        a = rot + i * 1.2566 + .1 * np.sin(i * 2.4 + rot); dx, dy = np.sin(a), -np.cos(a); u, v = X * dx + Y * dy, -X * dy + Y * dx; v = v + .07 * np.sin(u * 3 + i) * u
        L = .95 + .06 * np.sin(i * 1.9); t = clip(u / L); w = .255 * (1 - t) ** .75 + .062; w = w * np.sqrt(clip((L - u) / .07 + .0)); h = np.where((u > -.1) & (u < L), np.sqrt(np.maximum(0, 1 - (v / np.maximum(w, 1e-3)) ** 2)) * w * 1.05, 0)
        k = h > best; best[k] = h[k]; lane[k] = (v / np.maximum(w, 1e-3))[k]; along[k] = u[k]
    m = best > .004; H = nd.gaussian_filter(best, size * .02); d = 21.
    bump = np.zeros_like(X)
    for off, sc in ((0, 1.), (.42, .7), (-.42, .7), (.78, .5), (-.78, .5)):
        q = (along * d + (0 if off == 0 else .5)); q = q - np.round(q); e = np.hypot(q / d, (lane - off) * .16 * (1 - .6 * clip(along))); bump = np.maximum(bump, clip(1 - e / (.0165 * sc + .003)) * m)
    A = ramp(clip(.30 + H * 2.3 + .08 * FINE[:X.shape[0], :X.shape[1]]), [(0, col[0]), (.55, col[1]), (1, col[2])]); A = mix(A, np.zeros_like(A) + hexc('#ffe3c2'), bump * .8)
    r.lay(sl, z + (H + .03 * bump) * size * .85, A, m, .05)


def scallop(r, cx, cy, size, rot=0., z=0., cols=('#fff4e6', '#f3b79a', '#d9785f')):
    """A scallop shell, hinge at the bottom before turning."""
    b = r.box(cx - size * 1.3, cy - size * 1.3, cx + size * 1.3, cy + size * 1.3); sl, X, Y = b; X, Y = (X - cx) / size, (Y - cy) / size; X, Y = X * np.cos(rot) + Y * np.sin(rot), -X * np.sin(rot) + Y * np.cos(rot)
    Y0 = .86 - Y; R = np.hypot(X, Y0) / 1.72; th = np.arctan2(X, Y0); n = 11.; lim = 1.02; ribs = np.cos(th * np.pi * n / lim / 1.0 * .5 * 2 / 2 * 1.0 * 2 / 2)
    ro = (1 - .13 * (th / lim) ** 2 - .10 * np.abs(th / lim) ** 5) * (1 + .018 * ribs); m = (R < ro) & (np.abs(th) < lim)
    ear = (np.abs(X) < .47 - .25 * clip(.86 - Y)) & (Y > .62) & (Y < .88); q = R / ro
    dome = np.sqrt(np.maximum(0, 1 - clip(q, 0, 2) ** 2.6)) * .42 * np.sqrt(np.maximum(0, 1 - (th / lim) ** 4)) + .03; rib = .05 * (np.abs(ribs) ** .6 * np.sign(ribs)) * clip(q * 1.5)
    H = np.where(m, dome + rib + .008 * np.sin(q * 60), 0); H = np.where(ear & ~m, .07 + .012 * np.sin(X * 60), H)
    band = clip(.12 + .5 * q + .22 * np.sin(q * 17) * q - .10 * ribs + .05 * FINE[:X.shape[0], :X.shape[1]]); A = ramp(band, [(0, cols[0]), (.5, cols[1]), (1, cols[2])]); A = mix(A, np.zeros_like(A) + hexc(cols[0]), step(q, .93, 1.) * .7 + .0); A = np.where((ear & ~m)[..., None], hexc(cols[1]) * .98, A)
    r.lay(sl, z + H * size, A.astype(np.float32), m | ear, .10)


def auger(r, cx, cy, size, rot=0., z=0., cols=('#8d5a3a', '#d9a878', '#fff1dc')):
    """A tall spiral shell, point up before turning."""
    b = r.box(cx - size * 1.1, cy - size * 1.1, cx + size * 1.1, cy + size * 1.1); sl, X, Y = b; X, Y = (X - cx) / size, (Y - cy) / size; X, Y = X * np.cos(rot) + Y * np.sin(rot), -X * np.sin(rot) + Y * np.cos(rot)
    u = clip((Y + 1) / 2, 0, 1); w0 = .03 + .30 * u ** .95; ph = np.log(np.maximum(u, .012)) * 5.2 + .10 * X / np.maximum(w0, .02); wh = ph - np.floor(ph); w = w0 * (.88 + .15 * np.sin(np.pi * wh) ** .6)
    w = np.where(u > .93, w * np.sqrt(clip((1 - u) / .07)), w); on = (np.abs(X) < w) & (Y > -1) & (Y < 1); v = X / np.maximum(w, 1e-3); H = np.sqrt(np.maximum(0, 1 - v * v)) * w * (.80 + .24 * np.sin(np.pi * wh) ** .5)
    A = ramp(clip(.72 + .32 * np.sin(wh * 6.28 + 1) * .9 + .1 * np.sin(v * 7 + ph * 9) + .05 * FINE[:X.shape[0], :X.shape[1]]), [(0, cols[0]), (.45, cols[1]), (1, cols[2])]); r.lay(sl, z + H * size, A, on, .14)


def dollar(r, cx, cy, size, z=0.):
    """A sand dollar, seen from above."""
    b = r.box(cx - size * 1.05, cy - size * 1.05, cx + size * 1.05, cy + size * 1.05); sl, X, Y = b; X, Y = (X - cx) / size, (Y - cy) / size; R = np.hypot(X, Y); th = np.arctan2(X, -Y); m = R < 1 - .012 * np.cos(th * 5); H = .34 * np.sqrt(np.maximum(0, 1 - R ** 3.4)); pet = np.zeros_like(X); fill = np.zeros_like(X)
    for i in range(5):
        a = i * 1.2566; u, v = X * np.sin(a) - Y * np.cos(a), X * np.cos(a) + Y * np.sin(a); t = clip((u - .10) / .56); w = .155 * np.sin(np.pi * t ** .8) ** .8; e = np.abs(np.abs(v) - w); on = (u > .1) & (u < .66); pet = np.maximum(pet, np.where(on, clip(1 - e / .032), 0) * (.55 + .45 * np.abs(np.sin(u * 95)))); fill = np.maximum(fill, on & (np.abs(v) < w))
    H = H - .03 * pet + .0016 * FINE[:X.shape[0], :X.shape[1]] - .05 * clip(1 - R / .05); A = ramp(clip(.86 + .06 * FINE[:X.shape[0], :X.shape[1]] - .55 * pet + .06 * fill - .5 * step(R, .9, 1.) - .5 * clip(1 - R / .05)), [(0, '#9d8468'), (.5, '#d9c6a8'), (1, '#fdf7ea')]); r.lay(sl, z + H * size, A, m, .04)


def capsule(r, x0, y0, x1, y1, r0, r1, z, col, shine=.12, lift=1.):
    L = np.hypot(x1 - x0, y1 - y0); m = max(r0, r1); b = r.box(min(x0, x1) - m, min(y0, y1) - m, max(x0, x1) + m, max(y0, y1) + m); sl, X, Y = b; t = clip(((X - x0) * (x1 - x0) + (Y - y0) * (y1 - y0)) / L / L); w = r0 + (r1 - r0) * t; d = np.hypot(X - x0 - t * (x1 - x0), Y - y0 - t * (y1 - y0)) / w
    r.lay(sl, z + w * lift * np.sqrt(np.maximum(0, 1 - d * d)), (hexc(col) * (.94 + .07 * FINE[Y.astype(int) % 1024, X.astype(int) % 1024])[..., None]).astype(np.float32), d < 1, shine)


def crab(r, cx, cy, S, pose):
    """A shore crab from above, facing up; pose 0 or 1 = which legs are forward."""
    leg, body, dark = '#d95a34', '#e8683a', '#7d2716'
    for sd in (-1, 1):
        for i in range(4):
            a = np.radians([-28, -4, 20, 46][i] + (9 if (i + (sd > 0) + pose) % 2 else -9)); x, y = cx + sd * S * .40, cy + S * (-.10 + i * .12); k = [.46, .5, .5, .44][i] * S; x1, y1 = x + sd * np.cos(a) * k, y + np.sin(a) * k; b = a + np.radians(34 if i > 1 else 24); x2, y2 = x1 + sd * np.cos(b) * k * .72, y1 + np.sin(b) * k * .72
            capsule(r, x, y, x1, y1, S * .062, S * .05, S * .06, leg); capsule(r, x1, y1, x2, y2, S * .045, S * .014, S * .02, '#c94c2b')
        ax, ay = cx + sd * S * .36, cy - S * .22; bx, by = cx + sd * S * .70, cy - S * (.40 + .05 * pose); hx, hy = cx + sd * S * .56, cy - S * (.74 + .05 * pose)
        capsule(r, ax, ay, bx, by, S * .07, S * .085, S * .1, leg); px, py = cx + sd * S * .66, cy - S * (.58 + .04 * pose); capsule(r, bx, by, px, py, S * .10, S * .155, S * .12, body, .2)
        for q, (ox, oy, w) in enumerate(((-.17, -.20, .10), (-.20, -.36, .055), (.02, -.24, .085), (-.06, -.39, .05))):      # the two fingers, in two joints each
            jx, jy = (px, py) if q % 2 == 0 else last; nx, ny = px + sd * S * ox, py + S * oy; capsule(r, jx, jy, nx, ny, S * (.115 if q % 2 == 0 else w * 1.35), S * (w if q % 2 == 0 else .014), S * .13, body if q % 2 == 0 else '#ffd9b0', .2); last = (nx, ny)
        capsule(r, cx + sd * S * .14, cy - S * .30, cx + sd * S * .17, cy - S * .47, S * .03, S * .035, S * .2, leg); capsule(r, cx + sd * S * .17, cy - S * .47, cx + sd * S * .172, cy - S * .485, S * .058, S * .056, S * .2, '#1c1210', .9)
    b = r.box(cx - S * .6, cy - S * .5, cx + S * .6, cy + S * .5); sl, X, Y = b; X, Y = (X - cx) / S, (Y - cy) / S; w = .53 - .30 * clip(Y + .06) - .10 * clip(-Y - .1); e = (np.abs(X) / w) ** 2.5 + (np.abs(Y + .0) / .38) ** 2.5; m = e < 1; H = np.sqrt(np.maximum(0, 1 - e)) * .27
    H = H - .016 * np.exp(-((np.abs(X) - .13 - .5 * (Y - .03) ** 2 * 3) / .03) ** 2) * step(.26 - np.abs(Y - .03), 0, .1); sp = clip(FINE[(Y * S * .55).astype(int) % 1024, (X * S * .55).astype(int) % 1024] - 1.0); A = ramp(clip(.40 + H * 1.9 - .25 * Y), [(0, '#a8371d'), (.5, body), (1, '#f8a86c')]); A = mix(A, np.zeros_like(A) + hexc('#ffd9ae'), clip(sp * .9) * .6)
    r.lay(sl, S * .10 + H * S, A, m, .22)


def p_star(): r = Relief(560, 560); star(r, 268, 272, 236, .22); cut(r, 'star', 1.2)
def p_shell(): r = Relief(480, 480); scallop(r, 230, 226, 172, .3); cut(r, 'shell', 1.2)
def p_auger(): r = Relief(480, 480); auger(r, 230, 230, 200, .9); cut(r, 'auger', 1.2)
def p_dollar(): r = Relief(400, 400); dollar(r, 194, 194, 168); cut(r, 'dollar', 1.1)
def p_crab():
    P = []
    for p in (0, 1): r = Relief(420, 560); crab(r, 274, 236, 186, p); P.append(cut(r, '', 1.0, out=False))
    save('crab', np.hstack([P[0][0], P[1][0]]), np.hstack([P[0][1], P[1][1]]))


# ---- the clocks ----
def p_dial():
    """The round clock: sand inside a ring of rope, with driftwood standing round it like the rays of the sun."""
    k = 18; n = 100 * k; r = Relief(n, n); g = np.random.default_rng(12); c = n / 2
    for layer, (cnt, r0, lo, hi, w0, w1, z) in enumerate(((66, 34, 44.8, 49.8, 1.2, 1.95, 4), (62, 34, 42.0, 48.2, .85, 1.5, 24), (50, 34, 39.6, 44.6, .7, 1.35, 42))):
        for i in range(cnt):
            a = (i + layer * .37 + g.uniform(-.16, .16)) / cnt * 6.2832; b = a + g.uniform(-.025, .025); e = g.uniform(lo, hi) if i % 3 else g.uniform((lo + hi) / 2, hi)
            r.stick(c + np.sin(a) * r0 * k, c - np.cos(a) * r0 * k, c + np.sin(b) * e * k, c - np.cos(b) * e * k, g.uniform(w0, w1) * k, z, 100 * layer + i, g.uniform(-.2, .2))
    Y, X = np.mgrid[0:n, 0:n].astype(np.float32); R = np.hypot(X - c, Y - c) / k; H, A = sand(n, n, 3); m = R < 36.2; r.H[m] = 24 + H[m]; r.A[m] = A[m]; r.M[m] = 1; r.S[m] = 0
    t = np.linspace(0, 6.2832, 720); r.rope(np.stack([c + 36.2 * k * np.sin(t), c - 36.2 * k * np.cos(t)], 1), 1.35 * k, 46)
    save('dial', r.lit(reach=1.5), nd.gaussian_filter(r.M, .8), 2, 84)


def p_plate():
    """The wide plate of the Flip and Digital clocks: the same sand in a frame of driftwood lashed with rope."""
    k = 16; W, Hh = 188 * k, 108 * k; r = Relief(Hh, W); g = np.random.default_rng(31); H, A = sand(Hh, W, 8); r.H[:] = 6 + H; r.A[:] = A; m = np.zeros((Hh, W), bool); m[7 * k:-7 * k, 7 * k:-7 * k] = 1; r.H[~m] = 0; r.A[~m] = 0; r.M[m] = 1
    def side(x0, y0, x1, y1, z, s):
        L = np.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L
        for i, (off, w) in enumerate(((-3.0, 1.9), (3.0, 1.8), (0, 2.25))):
            e0, e1 = g.uniform(-2.6, .8), g.uniform(-2.6, .8); j = g.uniform(-.5, .5)
            r.stick((x0 - ux * e0 * -1 - uy * (off + j)) * k, (y0 - uy * e0 * -1 + ux * (off + j)) * k, (x1 + ux * e1 * -1 - uy * (off - j)) * k, (y1 + uy * e1 * -1 + ux * (off - j)) * k, w * k, z + (14 if i == 2 else 0), s + i, g.uniform(-.16, .16))
    side(7.4, 3, 7.4, 105, 8, 300); side(180.6, 3, 180.6, 105, 8, 310); side(3, 7.4, 185, 7.4, 34, 320); side(3, 100.6, 185, 100.6, 34, 330)
    for cx, cy in ((7.4, 7.4), (180.6, 7.4), (7.4, 100.6), (180.6, 100.6)):                                      # rope crossed over each corner
        for sg, z in ((1, 62), (-1, 78)):
            for o in (-2.0, 0, 2.0):
                t = np.linspace(-1, 1, 40); ln = 6.3 - abs(o) * .4; x = cx + (t * ln + o * .72) * .72; y = cy + (t * ln - o * .72) * .72 * sg if sg > 0 else cy - (t * ln + o * .72 - 2 * o * .72 * 1) * .72
                if sg < 0: x = cx + (t * ln + o * .72) * .72; y = cy - (t * ln - o * .72) * .72
                r.rope(np.stack([x * k, y * k], 1), .98 * k, z)
    save('plate', r.lit(reach=1.5), nd.gaussian_filter(r.M, .8), 2, 84)



def p_card():
    """A flip card: beach-hut boards, sea-green paint worn through to the wood."""
    h, w = 1000, 660; r = Relief(h, w); Y, X = np.mgrid[0:h, 0:w].astype(np.float32); b = X / (w / 3); i = np.floor(b); e = np.minimum(b - i, i + 1 - b) * w / 3; gap = clip(1 - e / 5); gr = GRAIN[(X.astype(int) + 60) % 1024, (Y * .9 + i * 371).astype(int) % 2048]; g2 = GRAIN2[(X.astype(int)) % 1024, (Y * .5 + i * 531).astype(int) % 2048]
    wear = step(gr * .75 + g2 * .55 + 1.1 * clip(1 - e / 22), 1.75, 2.15); paint = ramp(clip(.5 + .12 * g2 + .05 * gr + (i - 1) * .10), [(0, '#0e5560'), (.5, '#157480'), (1, '#2a939a')]); wood = ramp(clip(.4 + .2 * gr), [(0, '#8a7158'), (1, '#d9c8ac')]); r.A = mix(paint, wood, wear) * (1 - .75 * gap)[..., None]
    r.H = (6 * clip(e / 9) ** .5 + .8 * gr - 1.3 * wear).astype(np.float32); r.M[:] = 1; save('card', r.lit(reach=1.2), None, 2, 80)


def arc(cx, cy, rx, ry, a0, a1):
    a = np.radians(np.linspace(a0, a1, 60)); return [(cx + rx * np.sin(t), cy - ry * np.cos(t)) for t in a]


DIGITS = [arc(11, 18, 7.6, 14.6, 0, 360), [(5.4, 8.6), (12, 3.4), (12, 32.6)], arc(11, 10.6, 7.4, 7.2, -78, 112) + [(3.8, 32.6), (18.8, 32.6)], arc(10.4, 10.4, 7, 7, -70, 180) + arc(10.4, 24.8, 8, 7.8, 0, 256), [(14.6, 32.8), (14.6, 3.4), (3, 24.4), (19.6, 24.4)],
          [(17.4, 3.4), (5.4, 3.4), (4.4, 16)] + arc(10.6, 23.6, 8.2, 9, -42, 246), arc(17.6, 21.5, 14.6, 18.2, -6, -84) + arc(11, 24.2, 7.8, 8.6, -92, 272), [(3.4, 3.4), (18.8, 3.4), (8, 32.8)], arc(11, 10.4, 6.6, 7, 180, 540) + arc(11, 25, 7.8, 7.8, 0, 360), None]
DIGITS[9] = [(22 - x, 36 - y) for x, y in DIGITS[6]]


def p_figures():
    """The figures 0 to 9 and a colon drawn in sand with a finger, as dark and light to lay over any sand. A cell is 24 x 40."""
    k = 16; w, h = 24 * k, 40 * k; out = []
    for n in range(11):
        im = Image.new('L', (w, h), 255); d = ImageDraw.Draw(im); off = lambda p: ((p[0] + 1) * k, (p[1] + 2) * k)
        if n < 10: d.line([off(p) for p in DIGITS[n]], fill=0, width=3, joint='curve')
        else:
            for y in (13, 25): x0, y0 = off((11, y)); d.ellipse([x0 - 8, y0 - 8, x0 + 8, y0 + 8], fill=0)
        D = nd.distance_transform_edt(np.asarray(im) > 128) / k; D = D + .16 * noise(h, w, 30, 60 + n, 1.6) + .05 * noise(h, w, 5, 80 + n, 1.)
        H = -34 * np.exp(-(D / 2.05) ** 4) + 11 * np.exp(-((D - 3.15) / .72) ** 2) * (1 + .3 * noise(h, w, 14, 90 + n, 1.4)); r = Relief(h, w); r.H = H.astype(np.float32); r.A[:] = 1; f = Relief(160, 160); f.A[:] = 1
        l = r.lit(reach=1.5, warm=False, amb=.40)[..., 1] / f.lit(reach=1.5, warm=False, amb=.40)[4, 4, 1]; l = l * (1 - .72 * np.exp(-(D / 2.15) ** 4)); dark = clip(1 - l) * .98; lite = clip((l - 1.02) * 1.5, 0, .75)
        a = np.maximum(dark, lite); out.append((np.where((dark > lite)[..., None], hexc('#38200d'), hexc('#fffaf0')).astype(np.float32), a))
    save('figures', np.hstack([o[0] for o in out]), np.hstack([o[1] for o in out]), 2, 84)


def worley(h, w, n, seed, warp=0.):
    """Distances to the nearest two of n scattered points; tiles."""
    from scipy.spatial import cKDTree
    p = np.random.default_rng(seed).random((n, 2)) * [h, w]; Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    if warp: Y = Y + warp * noise(h, w, 90, seed + 1); X = X + warp * noise(h, w, 90, seed + 2)
    d, _ = cKDTree(p, boxsize=[h, w]).query(np.stack([Y % h, X % w], -1).reshape(-1, 2), k=2, workers=-1); return d[:, 0].reshape(h, w).astype(np.float32), d[:, 1].reshape(h, w).astype(np.float32)


def foam(h, w, seed=4, edge=.10):
    """The edge of a wave: thick froth along the top, opening into lace behind it. Tiles sideways."""
    a1, a2 = worley(h, w, w * h // 1500, seed, 5); b1, b2 = worley(h, w, w * h // 260, seed + 9, 3); y = np.mgrid[0:h, 0:w][0] / h
    line = edge + .035 * noise(8, w, 420, seed + 3, 2.6)[0] + .012 * noise(8, w, 60, seed + 5, 2.)[0]; q = (y - line) / (1 - edge)
    q = clip(q, -1, 1); wall = 9.5 * (1 - q) ** 1.6 + .6; lace = step(wall - (a2 - a1), -1.2, 2.2); fine = step(4.2 * (1 - q) ** 2.2 - (b2 - b1), -.8, 1.2) * step(q, .7, .1); body = step(q, .16, .04) * .92; a = np.maximum(np.maximum(lace * .85, fine * .8), body) * step(q, -.012, .012) * step(q, 1., .45)
    return a * (.86 + .14 * step(b1, 7, 2))


def p_foam():
    a = foam(280, 2400); s = nd.gaussian_filter(a, 1.); gy = np.gradient(s)[0]; c = clip(.95 - gy[..., None] * np.array([1.6, 1.0, .7]), .74, 1.); save('foam', c.astype(np.float32), a.astype(np.float32), 2, 80)


def caustic(h, w, n, seed):
    o = np.zeros((h, w), np.float32)
    for i, q in enumerate((n, int(n * 1.7))): a, b = worley(h, w, q, seed + i * 5, 11); e = (b - a) / np.sqrt(h * w / q); o += np.exp(-e * (15 - i * 2)) * (1, .6)[i] + .22 * np.exp(-e * 4.2)
    return nd.gaussian_filter(o / o.max(), 1.2, mode='wrap')


def p_caustic(): a = caustic(1024, 1024, 60, 3); save('caustic', np.ones((1024, 1024, 3), np.float32), clip(a * 1.15), 2, 78)


# ---- the frame, the photo corner and the panel's foot ----
def drift(h, w, top, seed):
    """Sand lying along the foot of a picture; top = its height at every x, in px. Gives (relief, see-through)."""
    r = Relief(h, w); H, A = sand(h, w, seed); Y, X = np.mgrid[0:h, 0:w].astype(np.float32); d = (Y - (h - top)) + 3.2 * noise(h, w, 34, seed + 5, 1.5) + 2.6 * np.random.default_rng(seed).standard_normal((h, w))
    r.H = 5 + H + 30 * clip(d / 90) ** .6; r.A = A * (.93 + .07 * clip(d / 60))[..., None]; r.M = step(d, -1.5, 2.5).astype(np.float32); r.H[r.M < .02] = 0; return r


def placed(r, things):
    for t in things:
        n, x, y, s, a = t[:5]; z = 22
        if n == 'star': star(r, x, y, s, a, z)
        elif n == 'shell': scallop(r, x, y, s, a, z, *t[5:])
        elif n == 'auger': auger(r, x, y, s, a, z)
        else: glass_piece(r, x, y, s, a, dict(GLASS)[n], z + 4, s * .5)


def rounded(h, w, rad):
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32); qx, qy = np.maximum(np.abs(X - w / 2 + .5) - w / 2 + rad, 0), np.maximum(np.abs(Y - h / 2 + .5) - h / 2 + rad, 0); return clip(rad - np.hypot(qx, qy) + .5)


def finish(r, name, mask, q=86):
    al = np.maximum(r.M, 0); rgb = r.lit(reach=1.3); m = nd.gaussian_filter(al, .7); d = clip(nd.gaussian_filter(r.shadow(1.3), 3)) * .42 * (1 - m); a = m + d; c = (rgb * m[..., None] + np.array([.05, .16, .18]) * d[..., None]) / np.maximum(a, 1e-4)[..., None]; save(name, c.astype(np.float32), (a * mask).astype(np.float32), 2, q)


def p_frame():
    n = 2000; x = np.arange(n) / n; top = n * (.034 + .105 * np.exp(-(x / .17) ** 2) + .066 * np.exp(-((1 - x) / .15) ** 2) + .010 * np.sin(x * 17 + 1) * np.sin(x * 3.14))
    r = drift(n, n, top, 21); placed(r, [('aqua', 455, 1922, 40, 3), ('auger', 1655, 1908, 92, 1.95), ('white', 660, 1950, 26, 8), ('blue', 395, 1968, 25, 12), ('green', 1525, 1952, 31, 21), ('amber', 1000, 1957, 23, 5), ('rose', 1180, 1962, 18, 9), ('shell', 1835, 1862, 88, -.35), ('aqua', 1930, 1950, 33, 14), ('shell', 335, 1890, 62, .55, ('#fffaf0', '#f0d9b4', '#d6a873')), ('star', 170, 1800, 178, .25), ('amber', 60, 1938, 34, 33), ('white', 1720, 1965, 20, 18)])
    finish(r, 'frame', rounded(n, n, 100))


def p_clump():
    h, w = 520, 1100; x = np.arange(w) / w; r = drift(h, w, h * (.12 + .62 * np.exp(-(x / .36) ** 2)) * step(x, 1., .72) - 14 * step(x, .7, .95), 41); placed(r, [('aqua', 500, 442, 46, 3), ('shell', 372, 408, 74, .5, ('#fffaf0', '#f0d9b4', '#d6a873')), ('amber', 630, 482, 26, 5), ('star', 178, 330, 176, .25), ('blue', 70, 470, 36, 12)]); finish(r, 'clump', np.ones((h, w), np.float32))


def p_foot():
    """The panel's foot: a strip of beach with the last of a wave on it. Tiles sideways."""
    h, w = 300, 2400; x = np.arange(w) / w * 6.2832; top = 96 + 12 * np.sin(x * 2 + 1) + 7 * np.sin(x * 5); r = drift(h, w, top, 51); A = r.lit(); Y = np.mgrid[0:h, 0:w][0]; d = Y - (h - top); wet = step(d, 62, 6); A = A * (1 - wet[..., None] * np.array([.42, .36, .28]))
    f = foam(260, w, 17, .10)[::-1]; a = np.zeros((h, w), np.float32); col = np.clip(np.arange(w), 0, w - 1)
    for i in range(w): s = int(h - top[i] + 14) - 234; a[max(0, s):s + 260, i] = f[max(0, -s):max(0, -s) + a[max(0, s):s + 260, i].shape[0], i]
    al = step(d, -4, 6); c = mix(A, np.ones_like(A) * .97, a); save('foot', c.astype(np.float32), np.maximum(al, a * .9).astype(np.float32), 2, 82)


# ---- the sunset beach (scenes/beach.js): sky, sea and sand, each with the sun's place at the middle ----
SKY = [(0, '#fbc77e'), (.10, '#f39a6a'), (.28, '#d0607a'), (.60, '#5a3a72'), (1, '#1c2350')]     # from the horizon up


def pick(n, y, x): return nd.map_coordinates(n, [y % n.shape[0], x % n.shape[1]], order=1, mode='wrap')


def p_sky():
    w, h, sx, sy = 2000, 760, 1000, 776; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); e = (h - Y) / h; ds = np.hypot((X - sx) * .62, Y - sy)
    c = ramp(clip(e), SKY); c = c + np.array([.40, .22, .06]) * (np.exp(-(ds / 120) ** 1.1) * .75 + .40 * np.exp(-ds / 330))[..., None]
    n1, n2, n3 = noise(1024, 1024, 220, 71, 2.5), noise(1024, 1024, 70, 72, 2.1), noise(1024, 1024, 24, 73, 1.8); d = 1 / (e + .085); u, v = (X - sx) * d * .30, d * 150
    def dens(U, V): return pick(n1, V * 1.0 + 300, U * .55 + 180) * .75 + pick(n2, V * 1.1, U * .8) * .42 + pick(n3, V * 1.2, U) * .17
    D = dens(u, v); cov = step(D, .62, 1.85) * step(e, .015, .07); dU, dV = (X - sx) / (np.abs(X - sx) + 260), 1.; near = clip(D - dens(u - dU * 9, v + 9), -1, 1)      # thinner towards the sun = lit
    warm = np.exp(-ds / 520); under = ramp(clip(e * 1.05), [(0, '#ffc27a'), (.16, '#ff9168'), (.38, '#e2627c'), (.7, '#7d4a84'), (1, '#3c3568')]); top = ramp(clip(e), [(0, '#a8566e'), (.3, '#6c3e72'), (.65, '#382c5c'), (1, '#1b2047')])
    lit = clip(.42 + near * 1.25 - .34 * step(D, 1.2, 2.6) + warm * .5); cl = mix(top, under, lit); cl = cl + np.array([.34, .20, .08]) * (warm ** 2 * step(cov, .75, .15))[..., None]
    c = mix(c, cl, cov * .88); c = c + .012 * np.random.default_rng(1).standard_normal((h, w, 1)); save('sky', c.astype(np.float32), None, 1, 82)


def p_sea():
    w, h, sx = 2000, 300, 1000; k = 2; Y, X = np.mgrid[0:h * k, 0:w * k].astype(np.float32) / k; t = (Y + .5) / h; d = 1 / (t * 1.35 + .035); n1, n2 = noise(1024, 1024, 50, 81, 3.2, ay=1.9), noise(1024, 1024, 16, 82, 2.9, ay=1.7); u, v = (X - sx) * d * .62, d * 330
    n3 = noise(1024, 1024, 12, 83, 2.0, ay=2.6); u = (X - sx) * d ** .55 * .8; s = pick(n1, v, u) * .6 + pick(n2, v * 1.2, u * 1.2) * .45; s2 = pick(n3, v * 1.5, u * 1.5 + 40)
    c = ramp(t, [(0, '#c4707c'), (.10, '#94597e'), (.32, '#5a4a82'), (.66, '#33437a'), (1, '#2d5878')]); c = c * (1 + (.05 + .17 * t) * clip(s, -2.2, 2.2))[..., None]
    c = mix(c, np.zeros_like(c) + hexc('#f0967c'), clip(step(s + .35 * s2, .75, 2.3) * (.50 - .22 * t)))                                            # wavelets that catch the pink of the sky
    wd = 32 + 150 * t; g = np.exp(-(np.abs(X - sx) / wd) ** 1.6); sp = step(s2 * .9 + s * .35 + g * 1.5, 1.35, 2.2) * g ** .7; c = c + np.array([.95, .66, .36]) * (sp * .85 + .17 * g)[..., None]
    save('sea', c.astype(np.float32), None, k, 82)


def p_beach():
    """The sand, wet and shining at the water's edge (top), then dry with old footsteps smoothed by the wind."""
    w, h, sx = 2000, 450, 1000; k = 2; Y, X = np.mgrid[0:h * k, 0:w * k].astype(np.float32) / k; t = (Y + .5) / h; d = 1 / (t * 1.1 + .42); u, v = (X - sx) * d * 1.15, -d * 900; sn = lambda n, a, b: pick(n, v * a, u * b)
    n1, n2, n3 = noise(1024, 1024, 260, 91, 3.3, ay=1.5), noise(1024, 1024, 70, 92, 3.1, ay=1.6), noise(1024, 1024, 5, 93, 1.1); r = np.random.default_rng(17)
    def H(du, dv): return pick(n1, v + dv, u + du) * 1.0 + pick(n2, (v + dv) * 1.0, u + du) * .30
    dry = step(t + .02 * pick(n1, v, u), .20, .34); slope = (H(0, 0) - H((X - sx) / 900 * 3, 5.)) ; c = ramp(clip(t), [(0, '#7d5a63'), (.25, '#93695f'), (.6, '#7f5a57'), (1, '#4f3a48')])                     # the light comes from the far side
    c = c * (1 + dry * clip(slope * .42, -.22, .30))[..., None] + np.array([.17, .085, .03]) * (dry * clip(slope * .9, 0, 1.) * .42 * (1.15 - t * .6))[..., None]; gr = pick(n3, v * 2.6, u * 2.6) * .05 + r.standard_normal(t.shape).astype(np.float32) * .055
    c = c * (1 + gr * dry)[..., None]; q = r.random(t.shape) > .9994; q = nd.maximum_filter(q, 2); c = c + (q * dry * .28)[..., None] * np.array([1, .8, .6])
    wet = 1 - dry; sheen = ramp(clip(.10 + t * 1.3 + .02 * pick(n2, v, u * .4)), SKY) * .80; g = np.exp(-(np.abs(X - sx) / (120 + 260 * t)) ** 1.8); c = mix(c, sheen, wet * (.74 - .9 * t)); c = c + np.array([.62, .36, .15]) * (g * wet * (.75 + .1 * pick(n2, v * .6, u * .3)))[..., None]; c = c + np.array([.12, .065, .02]) * (np.exp(-(np.abs(X - sx) / 620) ** 2) * dry * (1 - .7 * t))[..., None]
    save('beach', c.astype(np.float32), None, k, 82)


if __name__ == '__main__':
    todo = sys.argv[1:] or [k[2:] for k in list(globals()) if k.startswith('p_')]
    for k in todo: globals()['p_' + k]()
