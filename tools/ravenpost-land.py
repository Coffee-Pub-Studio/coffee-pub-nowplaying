# The castle above the valley for the Raven Post theme, built and lit in Blender. Original design.
# python3 tools/ravenpost-land.py outdir width height {day|dusk|night} [samples] [port]    1920 x 1080, or 1080 x 1920 with port.
# Needs bpy (Blender), numpy. The renders are saved as public/themes/art/ravenpost-{land|port}-<light>.webp. The flagpoles and
# the ravens' window have fixed places in the pictures: see PINS in public/scenes/ravenpost.js. Clouds: ravenpost-clouds.py.
import bpy, sys, math, json, numpy as np
from mathutils import Vector
OUT, W, H, MODE = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; SAM = int(sys.argv[5]) if len(sys.argv) > 5 else 24; PORT = 'port' in sys.argv
TAU = math.tau; RS = np.random.RandomState(7)
def srgb(h): c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]; return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
def C(h): return np.array(srgb(h)[:3])
def st(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def mix(a, b, t): t = np.clip(t, 0, 1)[..., None]; return a*(1-t)+b*t
def vn(x, y, seed=0):
    i, j = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64); u, v = x-i, y-j; u, v = u*u*u*(u*(u*6-15)+10), v*v*v*(v*(v*6-15)+10)
    def hs(a, b): n = (a*374761393+b*668265263+seed*1274126177) & 0xffffffff; n = ((n ^ (n >> 13))*1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff)/32767.5-1
    return (hs(i, j)*(1-u)+hs(i+1, j)*u)*(1-v)+(hs(i, j+1)*(1-u)+hs(i+1, j+1)*u)*v
def fbm(x, y, o=5, seed=0):
    s = 0; a = 1.; t = 0
    for k in range(o): s = s+a*vn(x*2**k+k*17.3, y*2**k-k*9.1, seed+k); t += a; a *= .5
    return s/t
def ridge(x, y, o=6, seed=0):
    s = 0; a = 1.; t = 0; w = 1
    for k in range(o): n = (1-np.abs(vn(x*2**k+k*5.7, y*2**k+k*3.1, seed+k)))**2*w; s = s+a*n; w = np.clip(n*1.6, 0, 1); t += a; a *= .5
    return s/t
CX, CY, TOP = 14., 300., 47.
def river(y): return -78+46*np.sin(y/150+.6)-.10*(y-250)
def road(t): # winding up the crag from the village; returns points
    pass
def ground(x, y):
    r = river(y); d = np.abs(x-r); side = np.where(x > r, 1, .8)
    h = 5+34*st(40, 330, d)*side+st(30, 200, d)*22*(fbm(x/130, y/130, 5, 3)+.25)+1.6*fbm(x/16, y/16, 4, 9)
    h = h*np.clip(st(60, 170, y)*.7+.3, 0, 1)
    h -= 9*st(17, 7, d+2*vn(y/9, x*0, 4))                                     # river bed
    far = st(620, 1500, y); h = h+far*(420*ridge(x/900+3.2, y/900+.4, 7, 21)*st(600, 2600, y)+90*fbm(x/300, y/300, 5, 33)+40)
    a = np.arctan2(y-CY, x-CX); q = np.hypot((x-CX)/1.12, y-CY)+7*vn(a*2.2+9, a*0, 5)+4*vn(x/11, y/11, 6)+2*vn(x/4, y/4, 8)
    q = q+9*(ridge(a*3.2+4, y*0+2, 3, 15)-.5)*st(44, 58, q)+3.5*fbm(x/7, y/7, 5, 16)*st(44, 52, q); c0 = np.clip((104-q)/56, 0, 1); crag = c0**1.5*(1-st(.8, 1, c0))+st(.8, 1, c0)*np.minimum(1, c0**.8+.02); k = 7; w1 = crag*k+.35*vn(a*4+3, q/14, 18); step = crag*.45+.55*np.clip((np.floor(w1)+st(.15, .85, w1-np.floor(w1)))/k, 0, 1); step = np.where(c0 > .97, 1, step)
    h = h*(1-st(0, .3, crag))+(TOP*step+4*fbm(x/8, y/8, 5, 12)*(c0 < .97))*crag+h*0
    return h
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = SAM; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.max_bounces = 3
    s.render.resolution_x, s.render.resolution_y = W, H; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; return s
S = reset(); COL = S.collection
L = {'day': dict(sun=(-.62, -.42, .62), sc='#fff0d8', se=4.2, sky='#8fb4d8', we=.75, air='#b9cfe0', D=2600, ex=.25, win=0),
     'dusk': dict(sun=(-.86, .10, .30), sc='#ffb47c', se=5.2, sky='#7884c4', we=1.0, air='#bd8fa0', D=2000, ex=.35, win=2.6),
     'night': dict(sun=(-.45, -.35, .62), sc='#9fbcff', se=1.5, sky='#34487e', we=.5, air='#2c4272', D=1900, ex=.6, win=2.6),
     'dawn': dict(sun=(.84, .05, .28), sc='#ffc2a0', se=3.6, sky='#8f9cc4', we=.6, air='#e3b9b0', D=1250, ex=.3, win=2)}[MODE]
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = srgb(L['sky']); w.node_tree.nodes['Background'].inputs[1].default_value = L['we']; S.view_settings.exposure = L['ex']
sl = bpy.data.lights.new('s', 'SUN'); sl.energy = L['se']; sl.color = srgb(L['sc'])[:3]; sl.angle = math.radians(1.2); so = bpy.data.objects.new('s', sl); COL.objects.link(so); so.rotation_mode = 'QUATERNION'; so.rotation_quaternion = Vector(L['sun']).to_track_quat('Z', 'Y')
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); COL.objects.link(co); S.camera = co; co.location = (0, 0, 78); cam.clip_end = 9000; cam.sensor_fit = 'VERTICAL' if PORT else 'HORIZONTAL'; cam.sensor_width = 36; cam.sensor_height = 36; cam.lens = 35 if not PORT else 33
co.rotation_euler = (math.radians(90-(3.2 if not PORT else 2)), 0, math.radians(0 if not PORT else -2.5))
def air(m):   # distance and valley mist, only for what the camera sees directly
    nt = m.node_tree; N, K = nt.nodes, nt.links; out = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); src = out.inputs[0].links[0].from_socket
    cd, gp, sx, lp = N.new('ShaderNodeCameraData'), N.new('ShaderNodeNewGeometry'), N.new('ShaderNodeSeparateXYZ'), N.new('ShaderNodeLightPath'); K.new(gp.outputs['Position'], sx.inputs[0])
    def M(op, a, b=None):
        n = N.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: K.new(v, n.inputs[i])
        return n.outputs[0]
    low = M('ADD', 1, M('MULTIPLY', 3.2, M('EXPONENT', M('DIVIDE', M('MAXIMUM', sx.outputs[2], -5), -17.)))); d = M('MAXIMUM', M('SUBTRACT', cd.outputs['View Z Depth'], 90), 0)
    f = M('SUBTRACT', 1, M('EXPONENT', M('DIVIDE', M('MULTIPLY', d, low), -L['D']))); f = M('MULTIPLY', M('MULTIPLY', f, .96), lp.outputs['Is Camera Ray'])
    e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = srgb(L['air']); e.inputs[1].default_value = 1.0; mx = N.new('ShaderNodeMixShader'); K.new(f, mx.inputs[0]); K.new(src, mx.inputs[1]); K.new(e.outputs[0], mx.inputs[2]); K.new(mx.outputs[0], out.inputs[0]); return m
def mat(name, col=None, rough=.85, vcol=False, emit=0, spec=.2):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    if col: b.inputs['Base Color'].default_value = srgb(col)
    if vcol: v = m.node_tree.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'c'; m.node_tree.links.new(v.outputs[0], b.inputs['Base Color'])
    if emit: b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = emit
    return m
def brick(name, a, b, mortar, bw, bh, bump, off=.5):   # courses laid along the UVs, in metres
    m = mat(name); nt = m.node_tree; N, K = nt.nodes, nt.links; P = N['Principled BSDF']; uv = N.new('ShaderNodeUVMap'); br = N.new('ShaderNodeTexBrick'); K.new(uv.outputs[0], br.inputs['Vector']); br.offset = off
    br.inputs['Color1'].default_value = srgb(a); br.inputs['Color2'].default_value = srgb(b); br.inputs['Mortar'].default_value = srgb(mortar); br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = bw; br.inputs['Row Height'].default_value = bh; br.inputs['Mortar Size'].default_value = .06*bh; br.inputs['Bias'].default_value = 0
    gp = N.new('ShaderNodeNewGeometry'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .16; nz.inputs['Detail'].default_value = 8; K.new(gp.outputs['Position'], nz.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = .55; r.inputs[4].default_value = 1.15; K.new(nz.outputs[0], r.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; K.new(br.outputs[0], mx.inputs[6]); K.new(r.outputs[0], mx.inputs[7]); K.new(mx.outputs[2], P.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .25; bp.invert = True; K.new(br.outputs['Fac'], bp.inputs['Height']); K.new(bp.outputs[0], P.inputs['Normal']); return m
STONE = air(brick('stone', '#b3a48c', '#8d8171', '#6d6356', 1.5, .62, .7)); SLATE = air(brick('slate', '#3d5266', '#54697a', '#22303c', .7, .5, .9)); THATCH = air(brick('tile', '#8a4a34', '#6e3a2a', '#3d2018', .6, .45, .8)); PLAS = air(mat('plaster', '#d8c8a4')); WOOD = air(mat('wood', '#4a3220'))
WIN = air(mat('win', '#ff9a34' if L['win'] else '#1a1c22', emit=L['win'])); LAND = mat('land', vcol=True, rough=.95)
def rocky(m):   # grain and cracks for the cliffs, tufts for the grass
    nt = m.node_tree; N, K = nt.nodes, nt.links; P = N['Principled BSDF']; gp = N.new('ShaderNodeNewGeometry'); sp = N.new('ShaderNodeSeparateXYZ'); K.new(gp.outputs['Normal'], sp.inputs[0]); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.32, .32, .16); K.new(gp.outputs['Position'], mp.inputs[0])
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Detail'].default_value = 10; n1.inputs['Roughness'].default_value = .66; n1.inputs['Scale'].default_value = 1; K.new(mp.outputs[0], n1.inputs['Vector']); vo = N.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = .8; mv = N.new('ShaderNodeVectorMath'); mv.operation = 'ADD'; K.new(mp.outputs[0], mv.inputs[0]); K.new(n1.outputs[1], mv.inputs[1]); K.new(mv.outputs[0], vo.inputs['Vector'])
    cr = N.new('ShaderNodeMapRange'); cr.inputs[2].default_value = .09; K.new(vo.outputs[0], cr.inputs[0]); st_ = N.new('ShaderNodeMapRange'); st_.inputs[1].default_value = .86; st_.inputs[2].default_value = .6; K.new(sp.outputs[2], st_.inputs[0])
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; K.new(cr.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .3; K.new(n1.outputs[0], ad.inputs[2]); bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = 3.2; K.new(ad.outputs[0], bp.inputs['Height']); mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY_ADD'; mm.inputs[1].default_value = .8; mm.inputs[2].default_value = .12; K.new(st_.outputs[0], mm.inputs[0]); K.new(mm.outputs[0], bp.inputs['Strength']); K.new(bp.outputs[0], P.inputs['Normal'])
    v = P.inputs['Base Color'].links[0].from_socket; r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .72; r.inputs[3].default_value = .45; r.inputs[4].default_value = 1.35; K.new(n1.outputs[0], r.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; K.new(v, mx.inputs[6]); K.new(r.outputs[0], mx.inputs[7]); K.new(mx.outputs[2], P.inputs['Base Color']); return m
LAND = air(rocky(LAND)); PINE = [air(mat('pine%d' % i, c, .95)) for i, c in enumerate(('#24402c', '#2f4c2e', '#1d382f'))]; LEAF = [air(mat('leaf%d' % i, c, .95)) for i, c in enumerate(('#4c5f2e', '#66692f', '#7c5a2a'))]; RED = air(mat('red', '#a81a20')); GOLD = air(mat('gold', '#d8a040', .3))
wm = mat('water', '#4a6a7a', .07, spec=1); WATER = air(wm)
def add(V, F, m, uv=None, smooth=False, col=None, data=False):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(map(int, f)) for f in F]); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    if uv is not None: l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.asarray(uv, 'f').ravel())
    if data: return me
    o = bpy.data.objects.new('o', me); COL.objects.link(o); return o
# ---- land ----
ny, nx = (900, 1100) if W > 900 else (560, 700); yy = np.geomspace(16, 5200, ny)
k = np.linspace(-1.0, 1.0, nx); Y = np.repeat(yy[:, None], nx, 1); X = k[None]*(Y*.92+40); Z = ground(X, Y)
gy, gx = np.gradient(Z); dx = np.gradient(X, axis=1); dy = np.gradient(Y, axis=0); slope = np.hypot(gx/dx, gy/dy)
g = fbm(X/60, Y/60, 5, 40); g2 = fbm(X/7, Y/7, 4, 41); col = mix(C('#5c6b32'), C('#8c8a44'), .5+.9*g+.25*g2); col = mix(col, C('#a98a4a'), st(.15, .5, fbm(X/45, Y/45, 3, 47))*.6)
dr = np.abs(X-river(Y)); field = (Y > 130) & (Y < 620) & (dr < 190) & (dr > 22) & (slope < .22); u, v = X*.86+Y*.5, -X*.5+Y*.86; fi, fj = np.floor(u/34+.25*np.sin(v/40)), np.floor(v/24); fh = np.abs(np.sin(fi*12.9+fj*78.2)*43758.5) % 1
FC = np.array([C('#b99a48'), C('#7f8a3c'), C('#8a6a3c'), C('#c4ae5c'), C('#637a38')])[(fh*5).astype(int) % 5]; rows = .92+.08*np.sin(np.where(fh > .5, u, v)*3); col = np.where((field & (fh < .8))[..., None], mix(col, FC*rows[..., None], np.full(X.shape, .8)), col)
hedge = np.minimum(np.abs((u/34+.25*np.sin(v/40)) % 1-.5), 9); hedge = np.maximum(st(.47, .495, np.abs((u/34+.25*np.sin(v/40)) % 1-.5)), st(.46, .49, np.abs((v/24) % 1-.5))); col = mix(col, C('#33451f'), hedge*field*.8)
rock = mix(C('#6e665c'), C('#94897a'), .5+.6*fbm(X/6, Y/3+Z/3, 5, 44)); rock = mix(rock, C('#4d5a34'), st(.1, .5, fbm(X/9, Y/9, 3, 48))*.5); col = mix(col, rock, st(.55, 1.05, slope+.15*g2))
sn = st(250, 340, Z+50*fbm(X/90, Y/90, 5, 45)-60*slope*0)*st(1.6, .7, slope); col = mix(col, C('#e8edf2'), sn); col = mix(col, C('#8b7a58'), st(24, 13, dr)*(Y < 900))
# the road: from the bridge through the village and round the crag to the gate
def spline(P, n=700):
    P = np.array(P, float); t = np.linspace(0, len(P)-1, n); i = np.clip(t.astype(int), 0, len(P)-2); f = (t-i)[:, None]; g_ = lambda j: P[np.clip(j, 0, len(P)-1)]; a, b, c, d = g_(i-1), g_(i), g_(i+1), g_(i+2); return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
RD = spline([(-20, 60), (6, 120), (30, 165), (62, 200), (92, 232), (100, 268), (78, 262), (52, 247), (24, 246), (12, 254)]); dd = np.full(X.shape, 99.); near = (Y > 40) & (Y < 340) & (np.abs(X) < 150)
xs, ys = X[near], Y[near]; m_ = np.full(xs.shape, 99.)
for i in range(0, len(RD), 4): m_ = np.minimum(m_, np.hypot(xs-RD[i, 0], ys-RD[i, 1]))
dd[near] = m_; col = mix(col, C('#c9b083'), st(3.4, 2.0, dd+.5*g2))
V = np.stack([X, Y, Z], -1).reshape(-1, 3); I = np.arange(ny*nx).reshape(ny, nx); F = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)
me = bpy.data.meshes.new('land'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype('i')); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype='i')); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', [True]*len(F))
a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([np.clip(col, 0, 1), np.ones(X.shape+(1,))], -1).astype('f').ravel()); me.materials.append(LAND); o = bpy.data.objects.new('land', me); COL.objects.link(o)
add([(-900, 10, .2), (600, 10, .2), (600, 1200, .2), (-900, 1200, .2)], [(0, 1, 2, 3)], WATER)
# ---- masonry ----
def rev(x, y, prof, m, n=28, cap=True):   # turned shape: prof = [(r, z)...]
    V, F, U = [], [], []; k = len(prof); q = 0
    for r, z in prof: V += [(x+r*math.cos(i/n*TAU), y+r*math.sin(i/n*TAU), z) for i in range(n)]
    for j in range(k-1):
        rm = max(prof[j][0], prof[j+1][0]); q1 = q+math.hypot(prof[j+1][0]-prof[j][0], prof[j+1][1]-prof[j][1])
        for i in range(n): i2 = (i+1) % n; F.append((j*n+i, j*n+i2, (j+1)*n+i2, (j+1)*n+i)); s = TAU*rm/n; U += [(i*s, q), ((i+1)*s, q), ((i+1)*s, q1), (i*s, q1)]
        q = q1
    if cap: F.append(tuple((k-1)*n+i for i in range(n))); U += [(math.cos(i/n*TAU)*3, math.sin(i/n*TAU)*3) for i in range(n)]
    return add(V, F, m, U)
def box(cx, cy, z0, sx, sy, sz, m, rot=0):
    c, s = math.cos(rot), math.sin(rot); V = [(cx+(a*sx*c-b*sy*s)/2, cy+(a*sx*s+b*sy*c)/2, z0+e*sz) for e in (0, 1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    F = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]; U = []
    for w_ in (sx, sy, sx, sy): U += [(0, z0), (w_, z0), (w_, z0+sz), (0, z0+sz)]
    U += [(0, 0), (sx, 0), (sx, sy), (0, sy)]; return add(V, F, m, U)
def slit(x, y, z, ang, r, w_=.7, h=2.2): box(x+r*math.cos(ang), y+r*math.sin(ang), z, .35, w_, h, WIN, ang); box(x+(r-.02)*math.cos(ang), y+(r-.02)*math.sin(ang), z-.35, .5, w_+.7, h+.75, STONE, ang) if False else None
PIN = {'flags': [], 'win': [], 'smoke': []}
def crown(x, y, r, z, n=None): n = n or max(8, int(r*2.4)); [box(x+(r-.35)*math.cos((i+.5)/n*TAU), y+(r-.35)*math.sin((i+.5)/n*TAU), z, .8, TAU*r/n*.55, 1.7, STONE, (i+.5)/n*TAU) for i in range(n)]
def tower(x, y, r, z0, h, roof=None, wins=3, flag=False, seed=0):
    z = z0+h; rev(x, y, [(r*1.14, z0-14), (r*1.06, z0), (r, z0+4), (r*.98, z-3), (r*1.0, z-2.6), (r*1.2, z-1.2), (r*1.2, z+.6)], STONE); crown(x, y, r*1.2, z+.6); rr = np.random.RandomState(int(seed+x*3+y))
    if roof: rev(x, y, [(r*1.02, z+.4), (r*1.02, z+3.0)], STONE); rev(x, y, [(r*1.34, z+2.6), (r*1.0, z+4.4), (r*.55, z+roof*.55), (r*.2, z+roof*.88), (.02, z+roof)], SLATE); rev(x, y, [(.12, z+roof-1), (.10, z+roof+4)], GOLD, 6); rev(x, y, [(.02, z+roof+3.8), (.45, z+roof+4.3), (.02, z+roof+4.8)], GOLD, 8, False); tip = z+roof+4
    else: tip = z+7; rev(x, y, [(.14, z), (.10, z+8)], WOOD, 6)
    if flag: PIN['flags'].append((x, y, tip, r))
    for i in range(wins): a = -math.pi/2+rr.uniform(-1.0, .9); slit(x, y, z0+5+(h-10)*(i+rr.rand()*.6)/max(1, wins), a, r*1.0)
def wall(p, q, z0, h, t=2.6):
    (x0, y0), (x1, y1) = p, q; L_ = math.hypot(x1-x0, y1-y0); a = math.atan2(y1-y0, x1-x0); cx, cy = (x0+x1)/2, (y0+y1)/2; box(cx, cy, z0-14, L_, t, h+14, STONE, a); box(cx, cy, z0+h-1, L_, t+1, 1.2, STONE, a); n = int(L_/2.1)
    for i in range(n): u = (i+.5)/n-.5; [box(cx+u*L_*math.cos(a)-s*(t/2+.2)*math.sin(a), cy+u*L_*math.sin(a)+s*(t/2+.2)*math.cos(a), z0+h+.2, 1.1, .6, 1.5, STONE, a) for s in (-1, 1)]
def gable(cx, cy, z0, L_, w_, h, rh, rot, m=SLATE, wall_=STONE, over=.7):
    box(cx, cy, z0-3, L_, w_, h+3, wall_, rot); c, s = math.cos(rot), math.sin(rot); T = lambda a, b, z: (cx+a*c-b*s, cy+a*s+b*c, z); z = z0+h; l, b = L_/2+over, w_/2+over; dz = over*rh/(w_/2)
    add([T(-l+over, -w_/2, z), T(-l+over, w_/2, z), T(-l+over, 0, z+rh), T(l-over, -w_/2, z), T(l-over, w_/2, z), T(l-over, 0, z+rh)], [(0, 1, 2), (3, 5, 4)], wall_, [(0, 0), (w_, 0), (w_/2, rh)]*2); sl_ = math.hypot(b, rh+dz)
    for sg in (-1, 1):
        V = [T(-l, sg*b, z-dz), T(l, sg*b, z-dz), T(l, 0, z+rh), T(-l, 0, z+rh)]; V2 = [(p[0], p[1], p[2]+.35) for p in V]; add(V+V2, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], m, [(0, 0), (2*l, 0), (2*l, sl_), (0, sl_)]*4)
Z0 = TOP-1; ring = [(CX+43*math.cos(a), CY+36*math.sin(a)) for a in np.radians([-112, -68, -22, 24, 72, 120, 168, 212])]
for i in range(8):
    if i != 0: wall(ring[i], ring[(i+1) % 8], Z0, 11)
for i, (x, y) in enumerate(ring): tower(x, y, 5.2 if i > 1 else 4.4, Z0, [20, 20, 19, 17, 18, 17, 21, 17][i], [None, None, 11, None, 11, None, 12, 10][i], 2, i in (0, 1))
gx0, gy0 = (ring[0][0]+ring[1][0])/2, (ring[0][1]+ring[1][1])/2; wall(ring[0], (gx0-5, gy0), Z0, 11); wall((gx0+5, gy0), ring[1], Z0, 11); box(gx0, gy0, Z0-14, 11, 8, 29, STONE); [box(gx0+u, gy0-4, Z0+15, 1.3, .7, 1.7, STONE) for u in (-4.8, -2.4, 0, 2.4, 4.8)]; box(gx0, gy0-4.05, Z0-3, 4.6, .3, 8, WOOD); rev(gx0, gy0-3.95, [(0, 0)], WOOD, 6, False) if False else None
for u in (-3, 3): box(gx0+u, gy0-4.1, Z0+8, .8, .3, 2.4, WIN)
box(gx0, gy0-4.3, Z0+6.2, 2.6, .12, 6.5, RED)
KX, KY = CX-3, CY+8; box(KX, KY, Z0-3, 21, 19, 38, STONE); box(KX, KY, Z0+34, 22.6, 20.6, 1.6, STONE)
for u in np.linspace(-10.4, 10.4, 9): box(KX+u, KY-10, Z0+35.6, 1.4, .8, 1.9, STONE)
for sx in (-1, 1):
    for sy in (-1, 1): tower(KX+sx*10.5, KY+sy*9.5, 2.9, Z0+10, 33, 10, 1, sx*sy > 0 and sy < 0)
for i, u in enumerate((-6, -2, 2, 6)):
    for j, z in enumerate((9, 17, 25)):
        if (i*3+j) % 4 != 1: box(KX+u, KY-9.6, Z0+z, 1.0, .4, 2.8, WIN)
box(KX, KY-9.75, Z0+16, 3.4, .15, 15, RED)
gable(CX+22, CY+4, Z0, 30, 13, 13, 9, math.radians(6)); [box(CX+11.5+i*5, CY-2.75+.5*i, Z0+4, 1.4, .4, 5.5, WIN, math.radians(6)) for i in range(5)]
gable(CX-28, CY-6, Z0, 17, 10, 9, 7, math.radians(100), THATCH)
# the rookery: the tallest tower, open at the top for the ravens
RX, RY = CX-24, CY+16; rz = Z0+58; rev(RX, RY, [(7.4, Z0-8), (6.6, Z0+3), (5.9, Z0+20), (5.7, rz-6), (6.0, rz-5), (7.8, rz-2), (7.8, rz)], STONE, 32); crown(RX, RY, 7.8, rz, 16)
rev(RX, RY, [(4.6, rz-.5), (4.6, rz+2)], STONE); [rev(RX+4.4*math.cos(a), RY+4.4*math.sin(a), [(.62, rz+1.5), (.62, rz+7)], STONE, 8) for a in np.arange(8)/8*TAU+.2]; rev(RX, RY, [(3.2, rz), (3.2, rz+7)], WIN, 12)
rev(RX, RY, [(5.4, rz+6.6), (5.4, rz+7.8)], STONE); rev(RX, RY, [(6.9, rz+7.4), (5.0, rz+9.4), (2.7, rz+15.5), (.9, rz+21), (.02, rz+24)], SLATE, 32); rev(RX, RY, [(.14, rz+22.5), (.1, rz+30)], GOLD, 6); PIN['flags'].append((RX, RY, rz+30, 6)); PIN['rook'] = [(RX, RY, rz+4)]
for i, z in enumerate((8, 18, 28, 38, 47)): slit(RX, RY, Z0+z, -math.pi/2+(.5 if i % 2 else -.4), 5.95, .8, 2.6)
# ---- village by the road, the bridge and the mill ----
rr = np.random.RandomState(11); HS = []
for i in range(400):
    t = rr.randint(150, 480); p, q = RD[t], RD[t+4]; a = math.atan2(q[1]-p[1], q[0]-p[0]); s = rr.choice((-1, 1)); d = rr.uniform(8.5, 13)+(rr.rand() < .35)*13; x, y = p[0]-s*d*math.sin(a), p[1]+s*d*math.cos(a)
    if all(math.hypot(x-u, y-v) > 11.5 for u, v in HS) and np.min(np.hypot(RD[:, 0]-x, RD[:, 1]-y)) > 7.5 and math.hypot(x-CX, y-CY) > 88: HS.append((x, y)); z = float(ground(np.array(x), np.array(y))); w_, l_ = rr.uniform(5.2, 6.6), rr.uniform(7, 10.5); r_ = a+rr.uniform(-.15, .15)+(rr.rand() < .3)*1.57; h_ = rr.uniform(3.4, 5); gable(x, y, z, l_, w_, h_, rr.uniform(3.6, 4.8), r_, rr.choice((THATCH, THATCH, SLATE)), PLAS, .6)
    else: continue
    c_, s_ = math.cos(r_), math.sin(r_); [box(x+u*c_-v*s_, y+u*s_+v*c_, z+1.3, 1.0, .25, 1.3, WIN, r_) for u in (-l_/4, l_/4) for v in (-w_/2-.03, w_/2+.03)]; [box(x+u*c_, y+u*s_, z+1.4+.2, .2, 1.1, 1.3, WIN, r_) for u in (-l_/2-.03, l_/2+.03)]; box(x+l_*.28*c_, y+l_*.28*s_, z+h_+1, 1.1, 1.1, 5.2, STONE, r_); PIN['smoke'].append((x+l_*.28*c_, y+l_*.28*s_, z+h_+6.4))
# ---- trees ----
def conifer(seed):
    r = np.random.RandomState(seed); V, F = [], []; n = 13; T = 11
    for t in range(T):
        u = t/T; z1 = 1.0+8.6*u; R = 2.15*(1-u)**.8+.12; b = len(V); V.append((0, 0, z1+1.7*(1-u*.5)))
        for i in range(2*n): a = i/(2*n)*TAU+t*.7; q = R*(1.0 if i % 2 == 0 else .62)*r.uniform(.8, 1.12); V.append((q*math.cos(a), q*math.sin(a), z1-(.55*R*.5 if i % 2 == 0 else -.05)+r.uniform(-.1, .1)))
        F += [(b, b+1+i, b+1+(i+1) % (2*n)) for i in range(2*n)]
    return V, F
def broad(seed):
    r = np.random.RandomState(seed); V, F = [], []; 
    for k in range(16):
        a, e = r.uniform(0, TAU), r.uniform(-.4, 1.2); c = np.array([2.1*math.cos(a)*math.cos(e), 2.1*math.sin(a)*math.cos(e), 5+2.1*math.sin(e)]); R = r.uniform(1.1, 1.8); b = len(V); n, m = 9, 6
        for j in range(m+1):
            for i in range(n): p = math.pi*j/m; q = i/n*TAU; f = R*r.uniform(.82, 1.15); V.append(tuple(c+f*np.array([math.sin(p)*math.cos(q), math.sin(p)*math.sin(q), math.cos(p)])))
        F += [(b+j*n+i, b+j*n+(i+1) % n, b+(j+1)*n+(i+1) % n, b+(j+1)*n+i) for j in range(m) for i in range(n)]
    return V, F
TM = [add(*conifer(i), PINE[i % 3], data=True) for i in range(6)]+[add(*broad(20+i), LEAF[i % 3], data=True) for i in range(6)]
N = 26000; ty = np.exp(RS.uniform(math.log(34), math.log(1500), N)); tx = RS.uniform(-1, 1, N)*(ty*.62+15); tz = ground(tx, ty); e = 1.; sx_ = (ground(tx+e, ty)-tz); sy_ = (ground(tx, ty+e)-tz); sl_ = np.hypot(sx_, sy_); dv = np.abs(tx-river(ty)); den = fbm(tx/70, ty/70, 4, 61)+.16+.35*st(100, 260, dv)+.5*st(560, 760, ty)
rdm = np.full(N, 99.); 
for i in range(0, len(RD), 6): rdm = np.minimum(rdm, np.hypot(tx-RD[i, 0], ty-RD[i, 1]))
hd = np.full(N, 99.)
for u, v in HS: hd = np.minimum(hd, np.hypot(tx-u, ty-v))
cr = np.hypot((tx-CX)/1.12, ty-CY); ok = (den > .2) & (sl_ < 1.5) & (dv > 15) & (rdm > 5.5) & (hd > 7) & (cr > 54) & ~((cr < 100) & (RS.rand(N) < .35)) & ~((ty < 95) & (np.abs(tx-0) < ty*.34)); idx = np.where(ok)[0]
print('trees', len(idx), 'houses', len(HS))
for i in idx:
    pine = vn(np.array(tx[i]/50), np.array(ty[i]/50), 70) > -.12 or tz[i] > 60; o = bpy.data.objects.new('t', TM[RS.randint(6)+(0 if pine else 6)]); s = RS.uniform(.75, 1.35)*(1.15 if pine else 1.0); o.location = (tx[i], ty[i], tz[i]-.5); o.scale = (s, s, s*RS.uniform(.9, 1.25)); o.rotation_euler = (0, 0, RS.uniform(0, TAU)); COL.objects.link(o)
from bpy_extras.object_utils import world_to_camera_view as pv
bpy.context.view_layer.update(); PJ = {k: [[round(float(c), 4) for c in (lambda p: (p.x, 1-p.y, p.z))(pv(S, co, Vector(v[:3])))] for v in vs] for k, vs in PIN.items() if vs}; tag = 'port' if PORT else 'land'; json.dump(PJ, open(f'{OUT}/pins-{tag}.json', 'w'))
S.render.filepath = f'{OUT}/{tag}-{MODE}.png'; bpy.ops.render.render(write_still=True)
