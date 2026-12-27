# The wizard's library for the Spell Book theme, built and lit in Blender. Original design.
# python3 library.py outdir {land|port} scale samples      -> library-<shape>.png (the window is see-through) + library-<shape>.json (where the flames are)
import bpy, math, sys, json, random
import numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
OUT, SHAPE, SCALE, SAMPLES = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
PORT = SHAPE == 'port'; W, H = (13.2, 22.0) if PORT else (32.0, 18.0); PXW, PXH = (1080, 1800) if PORT else (2048, 1152)
R = random.Random(11 if PORT else 7); TAU = math.tau; FLAMES = []; GLOWS = []

def srgb(h, k=1):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]; return [k*(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c]+[1]
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; COL = S.collection
def link(o): COL.objects.link(o); return o
def mat(name, col, rough=.5, metal=0, emit=0, bump=0, scale=9, stretch=(1, 1, 1), vary=.35, objcol=False, trans=0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = emit
    if trans: b.inputs['Transmission Weight'].default_value = trans
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 5
    g = N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'], mp.inputs[0]); L.new(mp.outputs[0], nz.inputs['Vector'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; rp = N.new('ShaderNodeMapRange'); rp.inputs['From Min'].default_value = .3; rp.inputs['From Max'].default_value = .7; rp.inputs['To Min'].default_value = 1-vary; rp.inputs['To Max'].default_value = 1+vary; L.new(nz.outputs[0], rp.inputs[0])
    if objcol: oi = N.new('ShaderNodeObjectInfo'); L.new(oi.outputs['Color'], mx.inputs[6])
    else: mx.inputs[6].default_value = srgb(col)
    L.new(rp.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], b.inputs['Base Color'])
    if bump: bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .03; L.new(nz.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m
WOOD = mat('wood', '#3c2c28', .42, bump=.35, scale=3.2, stretch=(5, 5, .35)); WOODH = mat('woodh', '#40302b', .4, bump=.35, scale=3.2, stretch=(.35, 5, 5)); BACK = mat('back', '#141722', .8)
STONE = mat('stone', '#59606e', .85, bump=.6, scale=2.6, vary=.3); LEAD = mat('lead', '#1b1e26', .5, .5); GOLD = mat('gold', '#d9a043', .32, .95, vary=.25); BRASS = mat('brass', '#b9833a', .3, .95, vary=.3)
LEATHER = mat('leather', '#ffffff', .48, bump=.5, scale=26, vary=.28, objcol=True); LABEL = mat('label', '#1d0c0a', .5); PAGES = mat('pages', '#cdb88e', .85, stretch=(1, 1, 30), vary=.3); WAX = mat('wax', '#e8d6ae', .5, vary=.1); FLAME = mat('flame', '#ffb04a', emit=16); SAND = mat('sand', '#d8b070', .9)
for m in (WAX,): m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .4

def mesh(name, V, F, mats, idx=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F]); [me.materials.append(m) for m in mats]
    if idx is not None: me.polygons.foreach_set('material_index', idx)
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    me.update(); return me
def put(me, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), col=None):
    o = link(bpy.data.objects.new(me.name, me)); o.location = loc; o.rotation_euler = rot; o.scale = sc
    if col: o.color = col
    return o
CUBE = {}
def box(x0, x1, y0, y1, z0, z1, m, bev=.03):
    V = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; o = put(mesh('box', V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], [m]))
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2
    return o
def lathe(P, m, loc=(0, 0, 0), n=40, sc=1, rot=(0, 0, 0)):   # P = [(r, z)...]
    a = [TAU*i/n for i in range(n)]; V = [(r*math.cos(t), r*math.sin(t), z) for r, z in P for t in a]; F = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(len(P)-1) for j in range(n)]
    return put(mesh('lathe', V, F, [m], smooth=True), loc, rot, (sc,)*3)
def tube(pts, r, m, closed=False):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 3; s = c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u = closed
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    c.materials.append(m); return link(bpy.data.objects.new('t', c))

# ---- books ----
def book_mesh(style):
    bands = {0: [.16, .34, .52, .70, .86], 1: [.12, .30, .70, .88], 2: [.10, .90], 3: [.2, .4, .6, .8]}[style]; zs = [0]
    for b in bands: zs += [b-.022, b-.012, b, b+.012, b+.022]
    mids = [(a+b)/2 for a, b in zip([0]+bands, bands+[1])]; zs += [m+d for m in mids for d in (-.02, .02)]+[.02, .035, .965, .98, 1]; zs = sorted(set(round(z, 4) for z in zs)); K = 10
    prof = [(math.cos(math.pi*(1-j/K))*.5, -.16*math.sin(math.pi*j/K)) for j in range(K+1)]; prof = [(-.5, 1.0)]+prof+[(.5, 1.0)]; n = len(prof); V = []; F = []; idx = []
    for z in zs:
        d = min(abs(z-b) for b in bands); lift = .035 if d < .013 else 0
        for i, (x, y) in enumerate(prof): V.append((x*(1+lift*.6*(0 < i < n-1)), y-lift*(0 < i < n-1), z))
    for i in range(len(zs)-1):
        zc = (zs[i]+zs[i+1])/2; d = min(abs(zc-b) for b in bands); gold = .012 < d < .023 or .02 < zc < .035 or .965 < zc < .98
        for j in range(n-1):
            F.append((i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j)); k = 0; mid = any(abs(zc-m) < .021 for m in mids)
            if 0 < j < n-2 and gold: k = 1
            elif style in (0, 3) and mid and j in (5, 6): k = 1
            elif style == 1 and .33 < zc < .67 and 2 < j < 9: k = 1 if mid and 4 <= j <= 7 else 2
            idx.append(k)
    a = len(V); V += [(-.46, .02, .985), (.46, .02, .985), (.46, .98, .985), (-.46, .98, .985)]; F.append((a, a+1, a+2, a+3)); idx.append(3)
    return mesh('book', V, F, [LEATHER, GOLD, LABEL, PAGES], idx)
BOOKS = [book_mesh(i) for i in range(4)]
PAL = ['#5a1717', '#6b2417', '#1c3350', '#14405a', '#1f4a45', '#2b4a2a', '#4a2347', '#33285c', '#7a5220', '#8a6a35', '#3b2418', '#241c22', '#61301c', '#233a6b']
def fill(x0, x1, y, z, h, props=True):
    x = x0+.05
    while x < x1-.12:
        r = R.random()
        if props and r < .10 and x1-x > 1.5: w = prop(x, y, z, h); x += w; continue
        if r < .22 and x1-x > 1.5:   # a pile lying flat
            w = R.uniform(1.0, 1.35); q = z
            for _ in range(R.randint(2, 5)):
                t = R.uniform(.18, .34)
                if q+t > z+h*.8: break
                put(R.choice(BOOKS), (x+w/2-w*.5+R.uniform(0, .08), y, q+t/2), (0, math.pi/2, 0), (t, .95, w*R.uniform(.85, .97)), srgb(R.choice(PAL))); q += t
            x += w+.06; continue
        n = R.randint(3, 8); st = R.randrange(4); c = R.choice(PAL); hh = h*R.uniform(.66, .92); t = R.uniform(.19, .40); same = R.random() < .6
        for _ in range(n):
            if not same: st = R.randrange(4); c = R.choice(PAL); hh = h*R.uniform(.60, .93); t = R.uniform(.17, .46)
            if x+t > x1-.04: return
            put(BOOKS[st], (x+t/2, y+R.uniform(-.05, .10), z), (0, 0, 0), (t*.97, .95, hh), srgb(c, R.uniform(.85, 1.2))); x += t
        if R.random() < .4 and x+.8 < x1:   # one leans on the row
            a = R.uniform(.10, .2); t = R.uniform(.22, .34); hh = h*.78; put(BOOKS[R.randrange(4)], (x+t/2*math.cos(a)+hh*math.sin(a), y, z+t/2*math.sin(a)), (0, -a, 0), (t, .95, hh), srgb(R.choice(PAL))); x += t+hh*math.sin(a)+.08

# ---- things on the shelves and the table ----
def light(loc, col, e, r=.08): l = bpy.data.lights.new('p', 'POINT'); l.energy = e; l.color = srgb(col)[:3]; l.shadow_soft_size = r; o = link(bpy.data.objects.new('p', l)); o.location = loc
def candle(x, y, z, h=1, r=.16, e=34, dish=True):
    if dish: lathe([(0, 0), (.42, 0), (.46, .07), (.44, .09), (.2, .05), (.19, .16), (0, .16)], BRASS, (x, y, z))
    lathe([(0, 0), (r, 0), (r*1.03, h*.5), (r*.98, h*.93), (r*.9, h), (r*.6, h-.04), (0, h-.05)], WAX, (x, y, z+.05)); tube([(x+r*.95, y-r*.4, z+h*.98), (x+r*1.04, y-r*.42, z+h*.7), (x+r*1.03, y-r*.42, z+h*.55)], .03, WAX)
    tube([(x, y, z+h-.02), (x+.01, y, z+h+.12)], .012, LEAD); zf = z+h+.25; lathe([(0, -.15), (.045, -.09), (.062, 0), (.04, .12), (.012, .22), (0, .27)], FLAME, (x, y, zf), 16); light((x, y-.22, zf+.12), '#ffa050', e*5.5); FLAMES.append((x, y, zf, 1))
def glass(name, col, e): return mat(name, col, .04, emit=e*.42, vary=.25, trans=.55)
def bottle(x, y, z, s, kind, col, e=.38):
    P = {0: [(0, 0), (.30, 0), (.38, .10), (.40, .28), (.33, .46), (.14, .60), (.10, .72), (.10, .88), (.15, .90), (.15, .95), (.09, .95)], 1: [(0, 0), (.24, 0), (.26, .04), (.26, .66), (.22, .74), (.10, .80), (.10, .98), (.14, 1.0), (.14, 1.05), (.08, 1.05)], 2: [(0, 0), (.42, 0), (.44, .05), (.10, .62), (.09, .84), (.13, .87), (.13, .92), (.08, .92)]}[kind]
    lathe(P, glass('g'+col, col, e), (x, y, z), sc=s); top = P[-1][1]; lathe([(0, 0), (.085, 0), (.105, .14), (0, .14)], SAND, (x, y, z+(top-.02)*s), 16, s); lathe([(P[-5][0]+.012, 0), (P[-5][0]+.02, .05), (P[-5][0]+.012, .1)], BRASS, (x, y, z+P[-5][1]*s), 24, s); GLOWS.append((x, y-.3*s, z+.3*s, s, col))
def orb(x, y, z, s): lathe([(0, 0), (.5, 0), (.52, .06), (.3, .14), (.2, .26), (.34, .36), (.3, .36)], BRASS, (x, y, z), sc=s); lathe([(math.sin(math.pi*i/24)*.56, .82-math.cos(math.pi*i/24)*.56) for i in range(25)], glass('orb', '#3f7fd0', .30), (x, y, z), sc=s); light((x, y-.9*s, z+.9*s), '#7fbfff', 10*s, .3); GLOWS.append((x, y-.5, z+.82*s, 1.5*s, '#8ac6ff'))
def rings(x, y, z, s):
    lathe([(0, 0), (.42, 0), (.44, .06), (.12, .16), (.07, .3), (.07, .5), (0, .5)], BRASS, (x, y, z), sc=s); c = Vector((x, y, z+1.12*s))
    for a, b, r in ((0, 0, .66), (1.1, .3, .62), (.5, 1.2, .58), (1.57, .8, .54)):
        q = []
        for i in range(48): v = Vector((math.cos(TAU*i/48)*r*s, 0, math.sin(TAU*i/48)*r*s)); v.rotate(__import__('mathutils').Euler((a, 0, b))); q.append(tuple(c+v))
        tube(q, .028*s, GOLD, True)
    lathe([(math.sin(math.pi*i/16)*.16, -math.cos(math.pi*i/16)*.16) for i in range(17)], mat('globe', '#2a5a8c', .4), tuple(c), 24, s)
def hourglass(x, y, z, s):
    for q in (0, 1.3): lathe([(0, 0), (.40, 0), (.43, .05), (.40, .1), (0, .1)], BRASS, (x, y, z+q*s), sc=s)
    for i in range(3): a = i*TAU/3+.5; tube([(x+.34*s*math.cos(a), y+.34*s*math.sin(a), z+.05*s), (x+.34*s*math.cos(a), y+.34*s*math.sin(a), z+1.35*s)], .03*s, BRASS)
    lathe([(.05, .10), (.26, .14), (.24, .34), (.06, .66), (.03, .70), (.06, .74), (.2, .96), (.0, .96)], SAND, (x, y, z), sc=s)
POT = ['#1fc7a8', '#7a4bff', '#38a0ff', '#58d44a', '#e0405a']
def prop(x, y, z, h):
    k = R.choice('ccbbbaogh'); s = min(1, h/2)
    if k == 'c': candle(x+.55, y+.05, z, min(1.0, h*.42), e=30); return 1.15
    if k == 'b':
        q = 0
        for i in range(R.randint(2, 3)): sc = s*R.uniform(.9, 1.25); bottle(x+q+.42*sc, y+R.uniform(0, .3), z, sc, R.randrange(3), R.choice(POT), .3); q += .86*sc
        return q+.1
    if k == 'a': rings(x+.75, y+.35, z, s*.95); return 1.5
    if k == 'o': orb(x+.62, y+.2, z, s*.95); return 1.25
    hourglass(x+.5, y+.2, z, s); return 1.0

# ---- the room ----
WIN, Z0, ZS = (2.55, 4.3, H-6.6) if not PORT else (2.2, 6.2, H-6.4)   # half width, sill, spring of the arch
def outline(k=0, n=24):   # a pointed arch, anticlockwise from bottom left; k = wider by
    w = WIN+k; rad = w*1.5; cx = rad-w; top = math.acos(cx/rad); P = [(-w, Z0-k), (w, Z0-k)]
    P += [(-cx+rad*math.cos(top*i/n), ZS+rad*math.sin(top*i/n)) for i in range(n+1)]; P += [(cx-rad*math.cos(top*(1-i/n)), ZS+rad*math.sin(top*(1-i/n))) for i in range(1, n+1)]; return P
BX = WIN+1.0; YF = -1.35
O = outline(.12); far = []
for x, z in O:   # the wall between the arch and the bays
    cx, cz = 0, (Z0+ZS)/2; dx, dz = x-cx, z-cz; k = min((BX+.2)/abs(dx) if dx else 1e9, (H+3-cz if dz > 0 else cz+3)/abs(dz) if dz else 1e9); far.append((cx+dx*k, max(cz+dz*k, Z0-.5)))
n = len(O); V = [(x, YF+.25, z) for x, z in O]+[(x, YF+.25, z) for x, z in far]+[(x, .8, z) for x, z in O]; F = []
for i in range(n): j = (i+1) % n; F += [(i, j, n+j, n+i), (i, 2*n+i, 2*n+j, j)]
put(mesh('wall', V, F, [STONE]))
for k, r in ((.12, .14), (.42, .09)): tube([(x, YF+.2, z) for x, z in outline(k)], r, STONE, True)
box(-WIN-.7, WIN+.7, YF-.45, .2, Z0-.45, Z0-.1, STONE, .06)
yb = .45; a = outline(0)   # leading
tube([(x, yb, z) for x, z in a], .13, LEAD, True); rad = WIN*1.5; cx = rad-WIN; apex = ZS+math.sqrt(rad*rad-cx*cx)
for x in (-WIN/3, WIN/3): tube([(x, yb, Z0), (x, yb, ZS+.1)], .075, LEAD)
q = WIN/3
for c in (-2*q, 0, 2*q): tube([(c-q+q*2*0+q*(1-math.cos(math.pi*i/16)), yb, ZS+q*1.15*math.sin(math.pi*i/16)) for i in range(17)], .07, LEAD)
cz = ZS+WIN*.92; r = WIN*.40; tube([(r*math.cos(TAU*i/40), yb, cz+r*math.sin(TAU*i/40)) for i in range(40)], .08, LEAD, True)
for k in range(6): t = TAU*k/6+math.pi/6; tube([(r*.5*math.cos(t)+r*.44*math.cos(TAU*i/20), yb, cz+r*.5*math.sin(t)+r*.44*math.sin(TAU*i/20)) for i in range(20)], .035, LEAD, True)
z = Z0; step = 1.25
while z < ZS: tube([(-WIN, yb, z), (WIN, yb, z)], .035, LEAD); z += step
for i in range(3):
    c = (-2+2*i)*q; z = Z0
    while z < ZS-.2: tube([(c-q, yb, z), (c, yb, z+step/2), (c+q, yb, z), (c, yb, z-step/2 if z > Z0 else z)], .018, LEAD, True); z += step
box(-W, W, .9, 1.0, -3, Z0-.4, BACK, 0)
for x0 in (-BX-.2, BX+.2-.0): pass
# under the window: low shelves
low = Z0-.45; box(-BX, BX, -1.2, 0, -.2, 0, WOODH); cells = 2; zz = np.linspace(0, low, cells+1) if not PORT else np.linspace(0, low, 4)
for i in range(len(zz)-1): box(-BX, BX, -1.25, 0, zz[i]-.09, zz[i]+.09, WOODH); fill(-BX+.05, BX-.05, -1.0, zz[i]+.09, zz[i+1]-zz[i]-.2, False)
box(-W, W, .02, .1, -3, low, BACK, 0)
def pilaster(x, w=.62):
    box(x-w/2, x+w/2, YF-.12, .1, -1, H+4, WOOD, .05)
    for i in range(4): tube([(x-w*.3+w*.2*i, YF-.12, .9), (x-w*.3+w*.2*i, YF-.12, H-2.1)], .035, WOOD)
    box(x-w*.66, x+w*.66, YF-.28, .1, H-1.75, H-1.4, WOODH, .06); box(x-w*.6, x+w*.6, YF-.22, .1, .3, .7, WOODH, .06); box(x-w*.18, x+w*.18, YF-.32, YF-.2, H-1.7, H-1.45, GOLD, .04)
for sd in (-1, 1):
    x = BX+.1; k = 0
    while x < W/2+1.5:
        pilaster(sd*(x+.31)); a0 = x+.62; bw = R.uniform(4.7, 5.6) if not PORT else 4; a1 = a0+bw; l, r_ = (a0, a1) if sd > 0 else (-a1, -a0); box(l, r_, 0, .1, -1, H+4, BACK, 0); z = -.35; first = True
        while z < H-2.2:
            h = R.uniform(1.95, 2.65); h = h if z+h < H-2.6 else H-1.75-z; box(l, r_, -1.22, 0, z-.1, z+.1, WOODH); tube([(l, -1.24, z), (r_, -1.24, z)], .05, WOODH); fill(l, r_, -.98, z+.1, h-.22); z += h
        x = a1; k += 1
box(-W, -BX, YF-.4, .1, H-1.4, H-1.05, WOODH, .1); box(BX, W, YF-.4, .1, H-1.4, H-1.05, WOODH, .1); box(-W, -BX, YF-.75, .1, H-1.05, H-.75, WOODH, .1); box(BX, W, YF-.75, .1, H-1.05, H-.75, WOODH, .1)
# on the sill
candle(-WIN*.62, YF-.02, Z0-.1, .95, e=30); candle(-WIN*.62+.62, YF+.1, Z0-.1, .55, e=16)
for i, t in enumerate((.3, .24, .32)): put(BOOKS[i], (WIN*.22, YF-.2, Z0-.1+.15+i*.29), (0, math.pi/2, 0), (t, .9, 1.35-.1*i), srgb(['#5a1717', '#1c3350', '#7a5220'][i]))
# the table in front
TY, TZ = -5.2, 1.95 if not PORT else 2.25
box(-W, W, TY-2.2, TY+1.0, TZ-.4, TZ, mat('table', '#4a2c1c', .28, bump=.3, scale=3, stretch=(.3, 5, 5)), .06)
E_ = W/2*.80
def pile(x, y, cols, rot=0):
    z = TZ
    for i, c in enumerate(cols): t = R.uniform(.3, .42); w = R.uniform(1.9, 2.3)-i*.12; a = rot+R.uniform(-.2, .2); put(BOOKS[i % 4], (x-w/2*math.cos(a), y-w/2*math.sin(a), z+t/2), (0, math.pi/2, a), (t, 1.35, w), srgb(c)); z += t
    return z
if PORT:
    z = pile(-3.5, TY, ['#6b2417', '#14405a', '#5a1717']); candle(-3.4, TY+.5, z, .9, e=30); bottle(-1.7, TY, TZ, 1.25, 0, POT[0]); orb(3.3, TY+.1, TZ, 1.25); candle(1.9, TY+.3, TZ, 1.35, .19, e=36); bottle(4.6, TY-.3, TZ, 1.1, 1, POT[1])
else:
    z = pile(-E_+.6, TY, ['#5a1717', '#14405a', '#7a5220']); candle(-E_+.6, TY+.5, z, 1.0, .19, e=40); candle(-E_-1.3, TY+.2, TZ, 1.7, .2, e=40); bottle(-E_+2.6, TY, TZ, 1.35, 0, POT[0]); bottle(-E_+3.6, TY-.2, TZ, 1.05, 1, POT[1]); hourglass(-E_+4.9, TY+.2, TZ, 1.15)
    orb(E_-.6, TY, TZ, 1.55); candle(E_-2.6, TY+.3, TZ, 1.25, .19, e=40); z = pile(E_-4.6, TY, ['#33285c', '#6b2417']); bottle(E_-4.7, TY+.1, z, .95, 2, POT[4]); rings(E_+1.4, TY+.3, TZ, 1.5); candle(-.6, TY+.3, TZ, .8, .19, e=26); bottle(.5, TY, TZ, 1.0, 2, POT[2])

# ---- light and camera ----
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; b = S.world.node_tree.nodes['Background']; b.inputs[0].default_value = srgb('#4a5c86'); b.inputs[1].default_value = .24
def area(loc, to, size, col, e): l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = srgb(col)[:3]; o = link(bpy.data.objects.new('a', l)); o.location = loc; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(loc)-Vector(to)).to_track_quat('Z', 'Y')
area((-9 if not PORT else -5, -15, H+7), (2, 0, H*.45), 5, '#a9c2ee', 4300 if not PORT else 3300)   # moonlight from a window behind us
area((2.5, 7, H+3), (-1, -5, 1), 3, '#b8d0ff', 4200)
cam = bpy.data.cameras.new('c'); co = link(bpy.data.objects.new('c', cam)); S.camera = co; D = 34; co.location = (0, -1.2-D, H/2+.3); co.rotation_euler = (math.pi/2, 0, 0); cam.sensor_fit = 'HORIZONTAL'; cam.angle = 2*math.atan(W/2/D); cam.clip_end = 200
S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.max_bounces = 4; c.diffuse_bounces = 2; c.sample_clamp_indirect = 4
S.render.resolution_x, S.render.resolution_y = round(PXW*SCALE), round(PXH*SCALE); S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .75
bpy.context.view_layer.update()
def uv(p): v = world_to_camera_view(S, co, Vector(p)); return [round(v.x, 4), round(1-v.y, 4)]
json.dump({'w': PXW, 'h': PXH, 'flames': [uv(f[:3])+[round(34/(co.location.y*-1+f[1]), 3)] for f in FLAMES if abs(uv(f[:3])[0]-.5) < .52 and -.02 < uv(f[:3])[1] < 1.02], 'glows': [uv(g[:3])+[round(g[3], 2), g[4]] for g in GLOWS if abs(uv(g[:3])[0]-.5) < .52], 'win': uv((-WIN, .45, apex))+uv((WIN, .45, Z0))}, open(f'{OUT}/library-{SHAPE}.json', 'w'))
S.render.filepath = f'{OUT}/library-{SHAPE}.png'; bpy.ops.render.render(write_still=True)
