# Paints the pictures of the Sunburst theme (public/themes/art/sunburst-*.webp): brass sunburst sculptures on a petrol-green
# wall in four lights, the rays of the Flip and Digital clocks, the brass house numbers, the album art frame's rays and the
# panel's corners. Everything is modelled and lit in Blender (its Cycles renderer), so the brass, the shadows and the
# reflections are real.
#
#   pip install bpy pillow          (Blender as a Python module; nothing here is needed to run the app)
#   python3 tools/sunburst-art.py [out folder] [scale] [picture ...]
#
# scale 1 = the shipped size. Pictures: morning noon evening night plate hours figures frame corner-a corner-b.
# FONT = Josefin Sans (SIL Open Font License 1.1), the variable .ttf from Google Fonts.
import math, os, sys
import bpy
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'public', 'themes', 'art')
SCALE = float(sys.argv[2]) if len(sys.argv) > 2 else 1
ONLY = sys.argv[3:]
FONT = os.environ.get('FONT', '/tmp/fonts/JosefinSans.ttf')
SAMPLES = int(os.environ.get('SAMPLES', 64))
TAU = math.tau


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]


# ---------------------------------------------------------------- scene helpers
GRAIN = 1   # the hammering on the metal: on for the wall, off for the small parts


def reset(w, h, view, transparent):
    """An empty scene seen straight on. view = the width shown, in scene units; the origin is the middle."""
    global GRAIN
    GRAIN = 0 if transparent else 1
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = SAMPLES
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = .02
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.cycles.sample_clamp_indirect = 4
    s.render.resolution_x, s.render.resolution_y = round(w * SCALE), round(h * SCALE)
    s.render.film_transparent = transparent
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    s.view_settings.view_transform = 'Standard' if transparent else 'AgX'
    if not transparent: s.view_settings.look = 'AgX - Medium High Contrast'
    cam = bpy.data.cameras.new('cam')
    ob = bpy.data.objects.new('cam', cam)
    s.collection.objects.link(ob)
    s.camera = ob
    dist = 6 * view   # a long lens, so nothing leans much but flat brass still picks up a change of light across it
    ob.location = (0, 0, dist)
    cam.sensor_fit = 'HORIZONTAL'
    cam.angle = 2 * math.atan(view / 2 / dist)
    cam.clip_end = dist * 3
    s.world = bpy.data.worlds.new('w')
    s.world.use_nodes = True
    return s


def sky(stops, strength=1):
    """The room the brass reflects: bands of light from floor (0) to ceiling (1), [(position, colour, strength)]."""
    nt = bpy.context.scene.world.node_tree
    n = nt.nodes
    n.clear()
    geo, sep, ramp, bg, out = [n.new(x) for x in ('ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ', 'ShaderNodeValToRGB', 'ShaderNodeBackground', 'ShaderNodeOutputWorld')]
    m = n.new('ShaderNodeMapRange')
    m.inputs['From Min'].default_value = -1
    nt.links.new(geo.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Y'], m.inputs['Value'])
    nt.links.new(m.outputs[0], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], bg.inputs[0])
    nt.links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[1].default_value = strength
    r = ramp.color_ramp
    while len(r.elements) < len(stops):
        r.elements.new(.5)
    for e, (p, c, k) in zip(r.elements, stops):
        e.position = p
        x = srgb(c)
        e.color = [x[0] * k, x[1] * k, x[2] * k, 1]


def sun(direction, colour, strength, soft):
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy, l.color, l.angle = strength, srgb(colour)[:3], math.radians(soft)
    o = bpy.data.objects.new('sun', l)
    bpy.context.scene.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector(direction).to_track_quat('Z', 'Y')
    return o


def softbox(x, y, z, w, h, colour, power):
    l = bpy.data.lights.new('box', 'AREA')
    l.shape, l.size, l.size_y, l.energy, l.color = 'RECTANGLE', w, h, power, srgb(colour)[:3]
    o = bpy.data.objects.new('box', l)
    bpy.context.scene.collection.objects.link(o)
    from mathutils import Vector
    o.location = (x, y, z)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((x, y, z)).to_track_quat('Z', 'Y')
    o.visible_camera = False
    return o



def mat(name, colour, metal=0., rough=.4, bump=0, scale=60, stretch=None, vary=0, coat=0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(colour)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    bump *= GRAIN
    if bump or vary:
        co = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = stretch or (1, 1, 1)
        nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = scale
        nz.inputs['Detail'].default_value = 6
        nt.links.new(co.outputs['Object'], mp.inputs[0])
        nt.links.new(mp.outputs[0], nz.inputs['Vector'])
        if bump:
            bp = nt.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            bp.inputs['Distance'].default_value = .02
            nt.links.new(nz.outputs[0], bp.inputs['Height'])
            nt.links.new(bp.outputs[0], b.inputs['Normal'])
        if vary:
            mx = nt.nodes.new('ShaderNodeMix')
            mx.data_type = 'RGBA'
            a = srgb(colour)
            mx.inputs[6].default_value = [x * (1 - vary) for x in a[:3]] + [1]
            mx.inputs[7].default_value = [min(1, x * (1 + vary)) for x in a[:3]] + [1]
            nt.links.new(nz.outputs[0], mx.inputs[0])
            nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    return m


def brass():
    return mat('brass', '#e3b04e', 1, .2, .06, 9)


def satin():
    return mat('satin', '#d2a04a', 1, .34, .1, 14)


def bronze():
    return mat('bronze', '#9a6a34', 1, .32, .12, 10, vary=.25)


def teak():
    return mat('teak', '#5e3117', 0, .42, .15, 16, vary=.45, coat=.3)


def ivory():
    return mat('ivory', '#efe4cb', 0, .3, coat=.6)


def coral():
    return mat('coral', '#ff6a45', 0, .28, coat=.8)


class Mesh:
    """Collects simple solids into one object per material."""
    def __init__(self):
        self.parts = {}

    def add(self, m, verts, faces, smooth=True):
        v, f, s = self.parts.setdefault(m.name, ([], [], []))
        k = len(v)
        v.extend(verts)
        f.extend([tuple(i + k for i in q) for q in faces])
        s.extend([smooth] * len(faces))

    def build(self):
        for name, (v, f, s) in self.parts.items():
            me = bpy.data.meshes.new(name)
            me.from_pydata(v, [], f)
            me.polygons.foreach_set('use_smooth', s)
            me.materials.append(bpy.data.materials[name])
            me.update()
            bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, me))

    # A round rod from a to b (x, y, z), r0 to r1 thick, with rounded ends.
    def rod(self, m, a, b, r0, r1=None, n=20):
        r1 = r0 if r1 is None else r1
        d = [b[i] - a[i] for i in range(3)]
        L = math.sqrt(sum(x * x for x in d)) or 1e-6
        d = [x / L for x in d]
        u = (-d[1], d[0], 0)
        q = math.hypot(u[0], u[1]) or 1
        u = (u[0] / q, u[1] / q, 0)
        w = (d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0])
        rings = [(-.8, .35), (-.5, .82), (0, 1)]
        prof = [(p * r0, k * r0) for p, k in rings] + [(L - p * r1, k * r1) for p, k in reversed(rings)]
        v = []
        for t, r in prof:
            for i in range(n):
                c, s = math.cos(TAU * i / n) * r, math.sin(TAU * i / n) * r
                v.append(tuple(a[j] + d[j] * t + u[j] * c + w[j] * s for j in range(3)))
        f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(prof) - 1) for i in range(n)]
        self.add(m, v, f + [tuple(reversed(range(n))), tuple(range(len(v) - n, len(v)))])

    # A ball, or a dome or lens when sz is less than r.
    def ball(self, m, x, y, z, r, sz=None, n=40):
        sz = r if sz is None else sz
        v, f, k = [], [], n // 2
        for j in range(k + 1):
            a = math.pi * j / k
            for i in range(n):
                v.append((x + r * math.sin(a) * math.cos(TAU * i / n), y + r * math.sin(a) * math.sin(TAU * i / n), z + sz * math.cos(a)))
        for j in range(k):
            for i in range(n):
                f.append((j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n))
        self.add(m, v, f)

    # A flat ray of folded sheet: a long diamond with a raised spine, from r0 to r1 at angle a, widest at share k.
    def blade(self, m, cx, cy, a, r0, r1, w, z, h, k=.35):
        c, s = math.cos(a), math.sin(a)
        def p(r, o, zz): return (cx + c * r - s * o, cy + s * r + c * o, zz)
        rm = r0 + (r1 - r0) * k
        v = [p(r0, 0, z), p(rm, w, z), p(r1, 0, z), p(rm, -w, z), p(rm, 0, z + h)]
        self.add(m, v, [(1, 0, 4), (2, 1, 4), (3, 2, 4), (0, 3, 4)], False)

    # A ring lying on the wall.
    def ring(self, m, cx, cy, z, R, r, n=96, k=16):
        v, f = [], []
        for i in range(n):
            a = TAU * i / n
            for j in range(k):
                b = TAU * j / k
                q = R + r * math.cos(b)
                v.append((cx + q * math.cos(a), cy + q * math.sin(a), z + r * math.sin(b)))
        for i in range(n):
            for j in range(k):
                f.append((i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k))
        self.add(m, v, f)


def plane(m, size, z=0, catcher=False):
    me = bpy.data.meshes.new('wall')
    me.from_pydata([(-size, -size, z), (size, -size, z), (size, size, z), (-size, size, z)], [], [(0, 1, 2, 3)])
    if m:
        me.materials.append(m)
    o = bpy.data.objects.new('wall', me)
    bpy.context.scene.collection.objects.link(o)
    o.is_shadow_catcher = catcher
    return o


def render(name, quality=84, alpha=True):
    s = bpy.context.scene
    s.render.filepath = '/tmp/sunburst-%s.png' % name
    bpy.ops.render.render(write_still=True)
    im = Image.open(s.render.filepath)
    im = im.convert('RGBA' if alpha else 'RGB')
    if alpha:   # the shadows fade out for good instead of leaving a haze of noise over the whole picture
        im.putalpha(im.getchannel('A').point(lambda a: 0 if a < 10 else a if a > 40 else round((a - 10) * 40 / 30)))
    else:   # a little lighter: the app dims a background behind its widgets
        im = im.point(lambda v: round(255 * (1 - (1 - v / 255) ** 1.4)))
    im.save(os.path.join(OUT, 'sunburst-%s.webp' % name), quality=quality, alpha_quality=80, method=6)
    print('done', name, flush=True)


# ---------------------------------------------------------------- the wall: 10 x 10 units, seen as a wide or a tall window
def burst(M, kind, x, y, R, turn):
    """One wall sculpture of radius R. Five makes, so no two neighbours look alike."""
    def at(a, r, z): return (x + math.cos(a) * r, y + math.sin(a) * r, z)
    if kind == 'rods':       # fine rods in three lengths round a domed hub
        n = 72
        for i in range(n):
            a = turn + TAU * i / n
            L = R * (1 if i % 6 == 0 else .82 if i % 3 == 0 else .66 if i % 2 else .74)
            M.rod(brass() if i % 3 else satin(), at(a, R * .16, .13), at(a, L, .2 + .05 * (i % 2)), R * .011, R * .009)
        M.ball(satin(), x, y, .12, R * .2, R * .11, 64)
        M.ring(brass(), x, y, .16, R * .2, R * .018)
    elif kind == 'blades':   # two layers of folded sheet rays
        for lay, (n, r1, w, z, m) in enumerate([(24, .98, .045, .1, bronze()), (24, .72, .055, .2, brass())]):
            for i in range(n):
                a = turn + TAU * (i + lay * .5) / n
                M.blade(m, x, y, a, R * .08, R * r1 * (1 if i % 2 else .84), R * w, z, R * .035, .42)
        M.ball(brass(), x, y, .24, R * .13, R * .1, 48)
    elif kind == 'mirror':   # a bulging round mirror with rods and slim blades round it
        n = 48
        for i in range(n):
            a = turn + TAU * i / n
            if i % 2: M.rod(satin(), at(a, R * .3, .12), at(a, R * (.86 if i % 4 == 1 else .7), .18), R * .013, R * .01)
            else: M.blade(brass(), x, y, a, R * .32, R * (1 if i % 4 else .9), R * .026, .16, R * .022, .3)
        M.ball(mat('mirror', '#dfe6e2', 1, .03), x, y, .13, R * .32, R * .1, 96)
        M.ring(brass(), x, y, .18, R * .335, R * .035)
        M.ring(satin(), x, y, .17, R * .42, R * .012)
    elif kind == 'teak':     # turned teak rays with brass needles between them
        n = 16
        for i in range(n):
            a = turn + TAU * i / n
            M.rod(teak(), at(a, R * .2, .16), at(a, R * .66, .2), R * .018, R * .036)
            M.rod(brass(), at(a, R * .66, .2), at(a, R * .74, .2), R * .03, R * .012)
            for j in (.33, .5, .67):
                b = turn + TAU * (i + j) / n
                M.rod(brass(), at(b, R * .2, .14), at(b, R * (1 if j == .5 else .8), .2), R * .008, R * .006)
        M.ball(teak(), x, y, .14, R * .2, R * .09, 64)
        M.ring(brass(), x, y, .16, R * .21, R * .022)
        M.ball(brass(), x, y, .14 + R * .08, R * .06, R * .04)
    else:                    # 'jacks': long needles, each ending in a small lozenge
        n = 36
        for i in range(n):
            a = turn + TAU * i / n
            L = R * (.94 if i % 3 == 0 else .68 if i % 3 == 1 else .56)
            M.rod(satin(), at(a, R * .1, .15), at(a, L, .22), R * .009, R * .007)
            if i % 3 == 0: M.blade(brass(), x, y, a, L - R * .05, L + R * .07, R * .026, .2, R * .03, .5)
            elif i % 3 == 1: M.ball(brass(), *at(a, L, .21), R * .02)
        M.ball(bronze(), x, y, .13, R * .13, R * .08, 48)
        M.ring(brass(), x, y, .15, R * .13, R * .016)


# (kind, x, y, radius, turn): big ones towards the edges of both the wide and the tall view, small ones between.
WALL = [('rods', -3.55, 1.55, 1.72, .02), ('blades', 3.75, -1.35, 1.62, .1), ('mirror', 3.2, 2.05, 1.18, 0), ('teak', -3.1, -1.95, 1.3, .1),
        ('jacks', -.75, 2.3, 1.12, .05), ('blades', .95, -2.35, 1.02, .2), ('jacks', -.95, -1.15, .62, .1), ('rods', 1.15, 1.05, .74, .1),
        ('mirror', -1.05, -3.75, 1.2, .06), ('teak', 1.15, 4.05, 1.32, .15), ('blades', -1.35, 4.55, .95, .05), ('jacks', 1.5, -4.35, .95, .15),
        ('blades', -4.75, -.45, .62, .1), ('jacks', 4.85, .55, .72, .1), ('teak', 1.95, -.65, .5, .2), ('blades', -1.45, .75, .5, .15),
        ('mirror', .15, -.35, .42, 0), ('rods', -2.5, -3.6, .32, 0), ('rods', 2.25, -3.2, .5, .1), ('mirror', -2.05, 3.1, .42, .1),
        ('rods', 4.75, 3.1, .5, 0), ('jacks', -5, 3.1, .5, 0), ('teak', -4.8, -3.1, .6, 0), ('rods', -.45, -2.35, .28, 0)]


def wall(name, light):
    reset(2000, 2000, 10, False)
    # Lime plaster, painted a deep petrol green: slow unevenness from the trowel and a fine tooth.
    p = mat('plaster', '#12555a', 0, .72, .35, 3.2, vary=.2)
    plane(p, 14)
    M = Mesh()
    for k, x, y, R, turn in WALL:
        burst(M, k, x, y, R, turn)
    M.build()
    light()
    render(name, 80, False)


def gobo(cx, cy, w, h, dirn, z=14, bars=3):
    """A tall window between the sun and the wall, so the sunlight falls in a leaning patch with soft edges."""
    m = mat('black', '#000000', 0, 1)
    ox, oy = cx + dirn[0] / dirn[2] * z, cy + dirn[1] / dirn[2] * z
    B = 60
    rects = [(-B, -B, -w / 2, B), (w / 2, -B, B, B), (-w / 2, h / 2, w / 2, B), (-w / 2, -B, w / 2, -h / 2)]
    for i in range(1, bars):
        x = -w / 2 + w * i / bars
        rects.append((x - .16, -h / 2, x + .16, h / 2))
    rects.append((-w / 2, -.13, w / 2, .13))
    v, f = [], []
    for a, b, c, d in rects:
        k = len(v)
        v += [(ox + a, oy + b, z), (ox + c, oy + b, z), (ox + c, oy + d, z), (ox + a, oy + d, z)]
        f.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new('window')
    me.from_pydata(v, [], f)
    me.materials.append(m)
    o = bpy.data.objects.new('window', me)
    bpy.context.scene.collection.objects.link(o)
    o.visible_camera = o.visible_glossy = o.visible_diffuse = False


def morning():
    d = (-1.15, .5, 1)
    sky([(0, '#2b2a22', .5), (.42, '#37443f', .5), (.6, '#b9cdd2', .8), (.8, '#e8f1f2', 1.1), (1, '#4c5a5c', .6)], .75)
    sun(d, '#ffd9a0', 5.2, 1.6)
    gobo(-.6, .2, 10.5, 9, d)


def noon():
    d = (-.35, 1.05, 1)
    sky([(0, '#3a3128', .7), (.42, '#4a4f49', .7), (.6, '#cfdad8', 1), (.8, '#ffffff', 1.5), (1, '#6b7474', .8)], .85)
    sun(d, '#fff0d6', 4.6, 2.2)
    gobo(.3, -.2, 14, 8, d, bars=4)


def evening():
    d = (1.45, .42, 1)
    sky([(0, '#2a2422', .6), (.42, '#35444a', .7), (.58, '#e8b487', .9), (.75, '#ffe0b8', 1.1), (1, '#4a5a78', .8)], .8)
    sun(d, '#ffc490', 6, 1.6)
    gobo(.5, -.1, 10.5, 8.6, d)


def night():
    sky([(0, '#16181a', .5), (.45, '#1a3038', .5), (.6, '#6a5a44', .6), (.72, '#ecc692', .7), (.8, '#2c3236', .4), (1, '#1b3444', .5)], .75)
    for x, y in ((-5.8, -5.4), (5.8, 5.6)):   # two lamps out of sight
        softbox(x, y, 4, 1.4, 1.4, '#ffd6a6', 420)
    softbox(3, 7, 10, 7, 7, '#8fb8dc', 420)


# ---------------------------------------------------------------- parts, lit from the top left
def studio():
    sky([(0, '#b08a50', .7), (.4, '#8a7a5c', .6), (.58, '#fff3da', 1.2), (.8, '#ffffff', 1.7), (1, '#8a8a80', .7)], .9)
    sun((-.7, 1.1, 1.7), '#fff0d2', 3.2, 6)


def perimeter(W, H, inset, r, t):
    """The point a share t of the way round a rounded rectangle, clockwise from the top middle. The clocks' script does the same."""
    w, h = W / 2 - inset, H / 2 - inset
    a, b, q = w - r, h - r, math.pi * r / 2
    quarter = a + b + q
    t = (t % 1) * 4
    k = int(t)
    d = (t - k) * quarter
    if k % 2: d = quarter - d
    if d < a: p = (d, h)
    elif d < a + q:
        g = (d - a) / r
        p = (a + r * math.sin(g), b + r * math.cos(g))
    else: p = (w, b - (d - a - q))
    return (p[0] * (1 if k in (0, 1) else -1), p[1] * (1 if k in (0, 3) else -1))


PW, PH = 188, 112.8


def ray(t, near, far):
    """A ray of the plate: from the window's edge out to the rim, pointing away from the middle."""
    x, y = perimeter(PW, PH, far, 30 - far, t)
    # where the line back to the middle meets the window (64 x 31, corners 12)
    k = 1.
    while k > 0 and (abs(x * k) > 65.5 + near or abs(y * k) > 32.5 + near or (abs(x * k) > 53 and abs(y * k) > 20 and math.hypot(abs(x * k) - 53, abs(y * k) - 20) > 12.5 + near)):
        k -= .002
    return (x * k, y * k), (x, y)


def plate(hours):
    reset(1504, 902.4, PW, True)
    plane(None, 200, 0, True)
    M = Mesh()
    Z = 2.4
    if hours:
        for i in range(12):
            r = 3.7 if i % 3 == 0 else 2.9
            a, b = ray(i / 12, .6, 8.6)
            M.rod(brass(), (*a, Z), (*b, Z), .62)
            M.ball(coral() if i == 0 else brass(), *b, Z + .4, r)
    else:
        for i in range(48):
            if i % 4 == 0: continue
            if i % 4 == 2:
                a, b = ray(i / 48, 3, 12.5)
                M.rod(satin(), (*a, Z), (*b, Z), .42, .36)
                L = math.hypot(*b)
                M.blade(brass(), 0, 0, math.atan2(b[1], b[0]), L + .4, L + 5, 1.15, Z - .5, 1.1, .5)
            else:
                a, b = ray(i / 48, 1.6, 15)
                M.rod(satin(), (*a, Z), (*b, Z), .28, .2)
        # the window's rim: a bent brass tube
        n, w = 240, []
        for i in range(n):
            x, y = perimeter(130.4, 64.4, 0, 12.6, i / n)
            w.append((x, y))
        k, v, f = 20, [], []
        for i in range(n):
            (x0, y0), (x1, y1) = w[i - 1], w[(i + 1) % n]
            L = math.hypot(x1 - x0, y1 - y0)
            nx, ny = (y1 - y0) / L, -(x1 - x0) / L
            for j in range(k):
                c, s = math.cos(TAU * j / k) * .95, math.sin(TAU * j / k) * 1.1
                v.append((w[i][0] + nx * c, w[i][1] + ny * c, 1.6 + s))
            f += [(i * k + j, i * k + (j + 1) % k, ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j) for j in range(k)]
        M.add(brass(), v, f)
    M.build()
    studio()
    render('hours' if hours else 'plate', 86)


def figures():
    """The ten numerals side by side, 24 x 38 units each: thick brass house numbers standing off the plate."""
    reset(1920, 304, 240, True)
    plane(None, 300, 0, True)
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    f = TTFont(FONT)
    instantiateVariableFont(f, {'wght': 600}, inplace=True)
    f.save('/tmp/sunburst-font.ttf')
    font = bpy.data.fonts.load('/tmp/sunburst-font.ttf')
    face, side = mat('face', '#ecc67a', 1, .26, .05, .8, (1, 14, 1)), brass()
    for i in range(10):
        c = bpy.data.curves.new('n%d' % i, 'FONT')
        c.body, c.font, c.align_x = str(i), font, 'CENTER'
        c.size = 46
        c.extrude, c.bevel_depth, c.bevel_resolution, c.resolution_u = .9, .38, 4, 24
        c.materials.append(face)
        o = bpy.data.objects.new('n%d' % i, c)
        bpy.context.scene.collection.objects.link(o)
        bpy.context.view_layer.update()
        bb = [v for v in o.bound_box]
        x0, x1, y0, y1 = min(v[0] for v in bb), max(v[0] for v in bb), min(v[1] for v in bb), max(v[1] for v in bb)
        k = 33.4 / (y1 - y0)
        kx = min(k, 21 / (x1 - x0))
        o.scale = (kx, k, 1)
        o.location = (-120 + 24 * i + 12 - (x0 + x1) / 2 * kx, -(y0 + y1) / 2 * k, 2.6)
    studio()
    render('figures', 88)


def frame():
    """The rays round the album cover, 100 x 100 units, the cover being the middle 78: a sunburst mirror."""
    reset(1100, 1100, 100, True)
    plane(None, 200, 0, True)
    M = Mesh()
    n = 96
    for i in range(n):
        x, y = perimeter(100, 100, 0, 6, (i + .5) / n)
        far = [1.7, 4.4, 3, 5.4][i % 4]
        k1 = 1 - far / max(abs(x), abs(y))
        k0 = 39.9 / max(abs(x), abs(y))
        a, b = (x * k0, y * k0), (x * k1, y * k1)
        t = math.atan2(y, x)
        # near the corners the rays would run past the pane's rounding, so they stop short of it
        while abs(b[0]) > 42 and abs(b[1]) > 42 and math.hypot(abs(b[0]) - 42, abs(b[1]) - 42) > 8 - far:
            k1 -= .002
            b = (x * k1, y * k1)
        if i % 4 == 0:
            M.blade(brass(), 0, 0, t, math.hypot(*a), math.hypot(*b), .62, 1, .62, .35)
        else:
            M.rod(satin() if i % 2 else brass(), (*a, 1.2), (*b, 1.2), .24, .17)
    for i in range(4):   # the brass moulding round the cover, mitred by crossing the ends
        c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][i]
        M.rod(brass(), (39.6 * c - 39.6 * s, 39.6 * s + 39.6 * c, 1.1), (39.6 * c + 39.6 * s, 39.6 * s - 39.6 * c, 1.1), .62)
    for x in (-39.6, 39.6):
        for y in (-39.6, 39.6):
            M.ball(brass(), x, y, 1.15, .85)
    M.build()
    studio()
    render('frame', 84)


def corner(name, sx, sy):
    """A quarter sunburst in a panel's corner, 100 x 100 units; the corner it grows from is (sx, sy)."""
    reset(420, 420, 100, True)
    plane(None, 200, 0, True)
    M = Mesh()
    n = 18
    cx, cy = 57 * sx, 57 * sy
    base = math.atan2(-sy, -sx) - math.pi / 4
    for i in range(1, n):
        a = base + math.pi / 2 * i / n
        L = [96, 62, 78, 54][i % 4] * (1 - .16 * math.sin(math.pi * i / n))
        c, s = math.cos(a), math.sin(a)
        p, q = (cx + c * 27, cy + s * 27, 3), (cx + c * L, cy + s * L, 3)
        if i % 4 == 0: M.blade(brass(), cx, cy, a, 26, L, 1.7, 2, 1.7, .3)
        else: M.rod(satin(), p, q, .8, .5)
    M.ring(brass(), cx, cy, 2.6, 26, 1.5, 160)
    M.build()
    studio()
    render(name, 84)


JOBS = {'morning': lambda: wall('morning', morning), 'noon': lambda: wall('noon', noon), 'evening': lambda: wall('evening', evening), 'night': lambda: wall('night', night),
        'plate': lambda: plate(False), 'hours': lambda: plate(True), 'figures': figures, 'frame': frame,
        'corner-a': lambda: corner('corner-a', 1, 1), 'corner-b': lambda: corner('corner-b', -1, -1)}
for name, job in JOBS.items():
    if not ONLY or name in ONLY:
        job()
