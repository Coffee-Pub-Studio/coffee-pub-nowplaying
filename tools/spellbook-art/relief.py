# The leather relief of the Spell Book theme: its album frame and panel, and the helpers that clocks.py uses. See README.md.
# A frame is 10 x 10 units, a panel 16 x 9.
import sys; ARGS = sys.argv[1:]; sys.argv = ['art', ARGS[0], ARGS[1]]
import os, importlib; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); globals().update({k: v for k, v in vars(importlib.import_module('tabletop-art')).items() if k[:2] != '__'})   # the Blender helpers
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

def nail(s, x, y, r, col, met=.85): d = np.hypot(s.x-x, s.y-y)-r; s.lay(d, r*.75, col, met, .38, r)
# ---- a spell book: tooled leather, gold leaf, stitches, brass corners ----
def hide(s, seed): p = np.random.RandomState(seed); n = noise(s.sh, .025, .025, 2, seed); big = noise(s.sh, 1.1, 1.1, 4, seed+1); cr = np.abs(noise(s.sh, .07, .07, 2, seed+2)); return .005*n+.012*np.clip(cr, 0, .7), mix(mix(C('#2c0f0a'), C('#5a1f14'), .5+.16*big), C('#170705'), step(.22, .0, cr)*.35)
def braid(s, along, c, w, L):   # two strands crossing over and under along a line; returns height 0..1
    u, v = (s.x, s.y-c) if along == 'x' else (s.y, s.x-c); ph = u/L*TAU; o = np.zeros(s.sh)
    for sgn in (1, -1): y = sgn*w*np.sin(ph/2); slope = np.sqrt(1+(w*math.pi/L*np.cos(ph/2))**2); q = np.clip(1-(np.abs(v-y)/slope/(w*.42))**2, 0, 1)**.5; o = np.maximum(o, q*(.72+.28*sgn*np.cos(ph/2*1)*np.sign(np.sin(ph/2)+1e-9)*0+.0)+0)
    return o
def leather(s, HW, HH, inner, name, B):
    o = s.box(HW, HH, .28); h, c = hide(s, 5); s.z = h; s.col = c; s.ro[:] = .52
    e = -o if inner is None else np.minimum(-o, inner); s.z += .36*np.sqrt(np.clip(1-(1-np.clip(e/.30, 0, 1))**2, 0, 1)); gold = C('#e0a640'); worn = .35+.65*step(-2.0, -.6, noise(s.sh, .22, .22, 4, 77))
    mid = B/2+.02; w = B*.19
    band = np.zeros(s.sh); mx, my = HW-mid, HH-mid; Lx, Ly = 2*mx/round(2*mx/.62), 2*my/round(2*my/.62); lim = 1.0
    for a in (-1, 1): band = np.maximum(band, braid(s, 'x', a*my, w, Lx)*(np.abs(s.x) < mx-lim)); band = np.maximum(band, braid(s, 'y', a*mx, w, Ly)*(np.abs(s.y) < my-lim))
    r = np.abs(s.box(mx, my, .1)); dent = step(B*.33, B*.29, r); s.z += -.06*dent+.10*band*dent; t = step(.35, .75, band)*dent*worn; s.col = mix(s.col*(1-.45*dent)[..., None], gold, t); s.met = t*.9; s.ro = np.where(t > .4, .34, s.ro)
    for q in (.36, .43): l = step(.024, .010, np.abs(r-B*q))*worn; s.z -= .035*step(.035, .01, np.abs(r-B*q)); s.col = mix(s.col, gold, l); s.met = np.maximum(s.met, l*.9)
    # brass corners, engraved, with a ruby
    bn = noise(s.sh, .12, .12, 4, 31); br = mix(C('#7a4814'), C('#d99a48'), .5+.2*bn)
    for a in (-1, 1):
        for b in (-1, 1):
            X, Y = HW-a*s.x, HH-b*s.y; q = X+Y; d = np.maximum(np.maximum(o-.05, q-2.05*B*1.0), -9); sc = .13*B*np.abs(np.sin((X-Y)/B*3.3)); d = np.maximum(d, q-1.92*B-sc)
            if inner is not None: d = np.maximum(d, -(inner-.06))
            s.lay(d, .13, br, .95, .34, .06, np.maximum(blur(s.z, 4), .30)); eng = np.abs(q-1.70*B-sc*.8); s.z -= np.where(d < -.05, .05*step(.05, .01, eng), 0); s.col = np.where((d < 0)[..., None], mix(s.col, C('#3a2208'), .8*step(.05, .015, eng)), s.col)
            cx, cy = a*(HW-.60*B), b*(HH-.60*B); g = np.hypot(s.x-cx, s.y-cy); s.lay(g-.25*B, .11, br*1.1, .95, .28, .06, s.z); s.lay(g-.18*B, .17, C('#a30d1e'), 0, .06, .18*B, s.z)
            for u, v in ((1.30, .28), (.28, 1.30)): nail(s, a*(HW-u*B), b*(HH-v*B), .075*B+.01, br*1.1, .95)
    s.on = (o < .05) if inner is None else (o < .05) & (inner > 0); s.shoot(name)
def leather_frame(): s = R(10, 10); leather(s, 4.92, 4.92, s.box(3.82, 3.82, .05), 'leather-frame', 1.12)
def leather_panel(): s = R(16, 9); leather(s, 7.92, 4.42, None, 'leather-panel', .98)

if __name__ == '__main__': leather_frame(); leather_panel()
