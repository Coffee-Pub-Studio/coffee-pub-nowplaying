# The album frame and the panel of Tabletop Quest, worked in relief and rendered in Blender with the dragon's own lights.
# python3 tools/tabletop-frames.py outdir pixels-per-unit oak-frame oak-panel    A frame is 10 x 10 units, a panel 16 x 9.
# Also needs scipy. Saved as public/themes/art/tabletop-frame.webp and -panel.webp.
import sys; ARGS = sys.argv[1:]; sys.argv = ['art', ARGS[0], ARGS[1]]
import importlib; globals().update(vars(importlib.import_module('tabletop-art')))
from scipy.ndimage import gaussian_filter as blur, map_coordinates, distance_transform_edt as edt
PX = float(ARGS[1]); RS = np.random.RandomState(4)
def C(h): return np.array(srgb(h)[:3])
def mix(a, b, t): t = np.clip(t, 0, 1)[..., None]; return a*(1-t)+b*t
def step(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def noise(shape, sy, sx, oct=4, seed=0):
    r = np.random.RandomState(seed); o = np.zeros(shape); w = 1.
    for k in range(oct):
        n = blur(r.randn(*shape), (max(.6, sy*PX/2**k), max(.6, sx*PX/2**k)), mode='wrap'); o += w*n/n.std(); w *= .55
    return o/1.3
class R:   # one relief: x right, y down, z height, col, metal, rough, on
    def __init__(s, w, h):
        s.w, s.h = w, h; s.n, s.m = round(h*PX), round(w*PX); s.y, s.x = np.mgrid[0:s.n, 0:s.m]/PX; s.x = s.x-w/2; s.y = s.y-h/2; s.sh = (s.n, s.m)
        s.z = np.zeros(s.sh); s.col = np.ones(s.sh+(3,)); s.met = np.zeros(s.sh); s.ro = np.full(s.sh, .6); s.on = np.ones(s.sh, bool)
    def box(s, hw, hh, r=0, x=0, y=0): a = np.abs(s.x-x)-hw+r; b = np.abs(s.y-y)-hh+r; return np.hypot(np.maximum(a, 0), np.maximum(b, 0))+np.minimum(np.maximum(a, b), 0)-r
    def lay(s, d, height, col, met=None, ro=None, bev=.06, base=None):   # put a piece on top where d < 0
        k = d < 0; q = height*np.sqrt(np.clip(1-np.clip(1+d/bev, 0, 1)**2, 0, 1)); b = s.z if base is None else base; s.z = np.where(k, b+q, s.z); s.col = np.where(k[..., None], col, s.col)
        if met is not None: s.met = np.where(k, met, s.met)
        if ro is not None: s.ro = np.where(k, ro, s.ro)
    def shoot(s, name):
        reset(s.w*100, s.h*100, s.w); sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = s.m, s.n
        V = np.stack([s.x, -s.y, s.z], -1).reshape(-1, 3); id = np.arange(s.n*s.m).reshape(s.sh); k = s.on[:-1, :-1] & s.on[1:, :-1] & s.on[:-1, 1:] & s.on[1:, 1:]
        F = np.stack([id[:-1, :-1], id[1:, :-1], id[1:, 1:], id[:-1, 1:]], -1)[k]; me = bpy.data.meshes.new('r'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype('i')); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype='i')); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', [True]*len(F))
        for nm, d in (('c', s.col), ('g', np.stack([s.met, s.ro, s.ro*0], -1))): a = me.color_attributes.new(nm, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([np.clip(d, 0, 1), np.ones(s.sh+(1,))], -1).astype('f').ravel())
        m = bpy.data.materials.new('r'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; c = N.new('ShaderNodeVertexColor'); c.layer_name = 'c'; g = N.new('ShaderNodeVertexColor'); g.layer_name = 'g'; sp = N.new('ShaderNodeSeparateColor'); L.new(c.outputs[0], b.inputs['Base Color']); L.new(g.outputs[0], sp.inputs[0]); L.new(sp.outputs[0], b.inputs['Metallic']); L.new(sp.outputs[1], b.inputs['Roughness'])
        me.materials.append(m); o = bpy.data.objects.new('r', me); sc.collection.objects.link(o); shoot(name)

# ---- oak and forged iron, off the lid of an old chest ----
def oak(s, along, seed, across0, width):   # wood running one way; returns height and colour
    u, v = (s.x, s.y) if along == 'x' else (s.y, s.x); sh = s.sh; f = lambda a, b, o, k: noise(sh, b, a, o, k) if along == 'x' else noise(sh, a, b, o, k)
    warp = f(1.6, .35, 3, seed); g = np.sin((v*3.4+warp*.8+seed)*2.4); fine = f(.9, .012, 3, seed+1); pores = np.clip(f(.35, .010, 2, seed+2)-1.0, 0, 2)
    t = .5+.17*g+.10*fine; col = mix(C('#2a160b'), C('#6d4222'), t); col = mix(col, C('#140904'), pores*.5); col *= (1+.10*f(3, 1.2, 2, seed+3))[..., None]; return .011*g+.006*fine-.016*pores, col
def iron(s, seed=9): n = noise(s.sh, .10, .10, 4, seed); return n, mix(mix(C('#1c1d20'), C('#5a5a5e'), .45+.22*n), C('#5a2c14'), step(.9, 2.2, noise(s.sh, .3, .3, 4, seed+1)))
def nail(s, x, y, r, col, met=.85): d = np.hypot(s.x-x, s.y-y)-r; s.lay(d, r*.75, col, met, .38, r)
def strap(s, cx, cy, sx, sy, L, w, n, ic):   # an L of iron over a corner, with leaf-shaped ends. sx, sy point to the middle
    X, Y = (s.x-cx)*sx, (s.y-cy)*sy; d = 9*np.ones(s.sh)
    for a, b in ((X, Y), (Y, X)):
        t = np.clip(a/L, 0, 1); leaf = w*(.86+.0*t)+.34*w*np.exp(-((a-L*.80)/(.17*L))**2); hw = np.where(a > L*.82, leaf*np.sqrt(np.clip(1-((a-L*.82)/(L*.30))**1.6, 0, 1)), leaf); d = np.minimum(d, np.where((a > -w) & (a < L*1.12), np.abs(b)-hw, 9))
    d = np.maximum(d, -np.minimum(X, Y)-w); s.lay(d+.012*n, .13, ic, .8, .46, .07, blur(s.z, 5)); s.z += np.where(d < -.02, .010*n, 0)
    for a, b in ((0, 0), (L*.42, 0), (0, L*.42), (L*.86, 0), (0, L*.86)): nail(s, cx+sx*a, cy+sy*b, w*.36, ic*1.25)
def oak_frame():
    s = R(10, 10); B = 1.16; o = s.box(4.93, 4.93, .1)+.022*noise(s.sh, .5, .5, 2, 40); inn = s.box(5-B, 5-B, .03)
    top = np.abs(s.y) > 5-B; h1, c1 = oak(s, 'x', 3, 0, 1); h2, c2 = oak(s, 'y', 14, 0, 1); s.z = np.where(top, h1, h2); s.col = np.where(top[..., None], c1, c2)
    seam = np.minimum(np.where(np.abs(s.x) > 5-B, np.abs(np.abs(s.y)-(5-B)), 9), 9); e = np.minimum(np.minimum(-o, inn), seam*1.6); s.z += .34*np.sqrt(np.clip(1-(1-np.clip(e/.16, 0, 1))**2, 0, 1)); s.col = s.col*(.35+.65*step(0, .09, seam))[..., None]; s.col = mix(s.col, C('#a06a38'), .5*step(.14, .05, np.minimum(-o, inn))*step(.0, .04, np.minimum(-o, inn)))
    n, ic = iron(s); lip = np.abs(inn-.05)-.085; s.lay(lip, .10, ic, .85, .4, .08, np.full(s.sh, .30))
    for a in (-1, 1):
        for b in (-1, 1): strap(s, a*(5-B/2-.02), b*(5-B/2-.02), -a, -b, 2.0, .40, n, ic)
    s.on = (o < 0) & (inn > -.035); s.shoot('oak-frame')
def oak_panel():
    s = R(16, 9); o = s.box(7.93, 4.43, .1)+.022*noise(s.sh, .5, .5, 2, 41); k = 4; w = 9/k; row = np.clip(np.floor((s.y+4.5)/w), 0, k-1); s.z[:] = 0
    for i in range(k): h, c = oak(s, 'x', 21+7*i, 0, 1); q = row == i; s.z = np.where(q, h, s.z); s.col = np.where(q[..., None], c*(.9+.07*((i*2) % 3)), s.col)
    f = (s.y+4.5) % w; seam = np.minimum(f, w-f); seam = np.where((s.y < -4.5+w/2) | (s.y > 4.5-w/2), 9, seam); e = np.minimum(-o, seam); s.z += .26*np.sqrt(np.clip(1-(1-np.clip(e/.13, 0, 1))**2, 0, 1)); s.col *= (.3+.7*step(0, .09, seam))[..., None]; s.col *= (.62+.38*step(2.0, .1, -o))[..., None]
    n, ic = iron(s)
    for a in (-1, 1):
        for b in (-1, 1): strap(s, a*(8-.52), b*(4.5-.52), -a, -b, 1.6, .33, n, ic)
    s.on = o < 0; s.shoot('oak-panel')

for k in ARGS[2:]: globals()[k.replace('-', '_')]()
