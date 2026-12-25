# Paints the metal of the Space Opera theme in Blender: the worn, painted housings of the round clock and the wide clocks, the
# clamps of the album frame and the panel, the coffee-pot repair robot and the two fighters. All original designs.
#   pip install bpy pillow
#   python3 tools/spaceopera-art.py work 1 [ring plate frame panel robot ships]     (work = a folder for the renders; about 6 minutes)
# and the finished pictures land in public/themes/art/spaceopera-*.webp.
import bpy, bmesh, math, os, sys, random
from mathutils import Vector
OUT, SCALE, ONLY = sys.argv[1], float(sys.argv[2]), sys.argv[3:]
SAMPLES = int(os.environ.get('SAMPLES', 48)); TAU = math.tau

def srgb(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c] + [1]

def reset(w, h, view):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.max_bounces = 5
    s.render.resolution_x, s.render.resolution_y = round(w*SCALE), round(h*SCALE); s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .55
    cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); s.collection.objects.link(o); s.camera = o
    cam.type = 'ORTHO'; cam.ortho_scale = max(view, view*h/w); o.location = (0, 0, 60); cam.clip_end = 200
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; nt = s.world.node_tree; n = nt.nodes; n.clear()
    tc, sep, mr, ramp, bg, out = [n.new('ShaderNode'+x) for x in ('TexCoord', 'SeparateXYZ', 'MapRange', 'ValToRGB', 'Background', 'OutputWorld')]
    mr.inputs['From Min'].default_value = -1; L = nt.links
    L.new(tc.outputs['Generated'], sep.inputs[0]); L.new(sep.outputs['Y'], mr.inputs['Value']); L.new(mr.outputs[0], ramp.inputs[0]); L.new(ramp.outputs[0], bg.inputs[0]); L.new(bg.outputs[0], out.inputs[0])
    r = ramp.color_ramp; stops = [(0, '#120d0a', 1), (.4, '#1a1a1f', 1), (.62, '#4a5866', 1), (.8, '#dfe6ec', 1.1), (1, '#8fa3b5', 1)]
    while len(r.elements) < len(stops): r.elements.new(.5)
    for e, (p, col, k) in zip(r.elements, stops): e.position = p; e.color = [x*k for x in srgb(col)[:3]] + [1]
    bg.inputs[1].default_value = .55
    for d, col, e, a in (((-.62, .7, .62), '#ffe9cf', 3.3, 7), ((.8, -.55, .5), '#7fb0d8', .55, 20)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy, l.color, l.angle = e, srgb(col)[:3], math.radians(a)
        lo = bpy.data.objects.new('s', l); s.collection.objects.link(lo); lo.rotation_mode = 'QUATERNION'; lo.rotation_quaternion = Vector(d).to_track_quat('Z', 'Y')

# Painted steel with a hard life: paint knocked off along the edges, scratches, soot in the corners.
def worn(name, paint, under='#8d8a84', chips=.5, scale=1.0, rough=.52):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    def nd(t, **kw):
        x = N.new('ShaderNode'+t)
        for k, v in kw.items(): setattr(x, k, v)
        return x
    def math_(op, a, c=None, clamp=False):
        x = nd('Math', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, c)):
            if v is None: continue
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: L.new(v, x.inputs[i])
        return x.outputs[0]
    def ramp(v, a, c):
        x = nd('MapRange', interpolation_type='SMOOTHSTEP'); L.new(v, x.inputs['Value']); x.inputs['From Min'].default_value = a; x.inputs['From Max'].default_value = c; return x.outputs[0]
    pos = nd('NewGeometry').outputs['Position']
    def noise(s, det=6, rgh=.6, stretch=None, rot=0):
        mp = nd('Mapping'); L.new(pos, mp.inputs[0]); mp.inputs['Scale'].default_value = stretch or (1, 1, 1); mp.inputs['Rotation'].default_value = (0, 0, rot)
        x = nd('TexNoise'); L.new(mp.outputs[0], x.inputs['Vector']); x.inputs['Scale'].default_value = s*scale; x.inputs['Detail'].default_value = det; x.inputs['Roughness'].default_value = rgh; return x.outputs[0]
    # edges: where a rounded normal differs from the true one
    bev = nd('Bevel', samples=6); bev.inputs['Radius'].default_value = .055/scale; g = nd('NewGeometry'); dot = nd('VectorMath', operation='DOT_PRODUCT'); L.new(bev.outputs[0], dot.inputs[0]); L.new(g.outputs['Normal'], dot.inputs[1])
    edge = ramp(math_('SUBTRACT', 1, dot.outputs['Value']), .01, .13)
    ao = nd('AmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .35/scale; dirt = ramp(ao.outputs['AO'], .95, .35)
    n1, n2 = noise(3.2, 9, .68), noise(14, 6, .7)
    chip = ramp(math_('ADD', math_('ADD', math_('MULTIPLY', edge, .2), n1), math_('MULTIPLY', n2, .22)), .79-.2*chips, .803-.2*chips)
    scr = ramp(noise(5, 3, .5, (1, 34, 1), .7), .70, .73); scr2 = ramp(noise(4, 3, .5, (40, 1, 1), -.35), .715, .74); scratch = math_('MULTIPLY', math_('MAXIMUM', scr, scr2), ramp(noise(1.1, 2), .42, .56))
    bare = math_('MAXIMUM', chip, math_('MULTIPLY', scratch, .8), True)
    pc = srgb(paint); mixp = nd('Mix', data_type='RGBA'); mixp.inputs[6].default_value = [x*.62 for x in pc[:3]]+[1]; mixp.inputs[7].default_value = [min(1, x*1.18) for x in pc[:3]]+[1]; L.new(ramp(noise(1.6, 8, .7), .3, .72), mixp.inputs[0])
    st = nd('Mix', data_type='RGBA'); st.inputs[7].default_value = srgb('#2a1c12'); L.new(mixp.outputs[2], st.inputs[6]); L.new(math_('MULTIPLY', ramp(noise(2.2, 7, .7, (3.5, .7, 1)),   .48, .72), .72), st.inputs[0])
    mb = nd('Mix', data_type='RGBA'); L.new(st.outputs[2], mb.inputs[6]); mb.inputs[7].default_value = srgb(under); L.new(bare, mb.inputs[0])
    md = nd('Mix', data_type='RGBA'); L.new(mb.outputs[2], md.inputs[6]); md.inputs[7].default_value = srgb('#0d0a08'); L.new(math_('MULTIPLY', dirt, .82), md.inputs[0]); L.new(md.outputs[2], b.inputs['Base Color'])
    L.new(math_('MULTIPLY', bare, .9), b.inputs['Metallic']); r = nd('MapRange'); L.new(n2, r.inputs['Value']); r.inputs['To Min'].default_value = rough-.18; r.inputs['To Max'].default_value = rough+.2; L.new(r.outputs[0], b.inputs['Roughness'])
    bp = nd('Bump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .02/scale; L.new(math_('ADD', math_('MULTIPLY', bare, -1), math_('MULTIPLY', noise(38, 3), .35)), bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m
def plain(name, col, metal=0, rough=.4, coat=0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = srgb(col); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; return m
BONE = lambda k=1: worn('bone', '#cfc2a6', chips=.5, scale=k)
DARK = lambda k=1: worn('dark', '#2b2f33', '#77756f', .35, k, .5)
RUST = lambda k=1: worn('rust', '#b2431f', chips=.62, scale=k)
STEEL = lambda k=1: worn('steel', '#5d5f60', '#9a9790', .6, k, .42)

def obj(me, mt, bev=.03, seg=3):
    o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mt)
    if bev: x = o.modifiers.new('b', 'BEVEL'); x.width = bev; x.segments = seg; x.limit_method = 'ANGLE'; x.angle_limit = math.radians(32); x.harden_normals = False
    return o
def prism(out, holes, z0, z1, mt, bev=.03):   # a flat plate cut to an outline, with holes
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    for pts in [out] + list(holes):
        sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u = True
        for p, q in zip(sp.points, pts): p.co = (q[0], q[1], 0, 1)
    cu.extrude = (z1-z0)/2; cu.bevel_depth = bev; cu.bevel_resolution = 2; cu.offset = -bev
    o = bpy.data.objects.new('p', cu); o.location.z = (z0+z1)/2; bpy.context.scene.collection.objects.link(o); cu.materials.append(mt); return o
def lathe(prof, mt, x=0, y=0, n=256, bev=0):
    v, f = [], []
    for i in range(n):
        a = TAU*i/n
        for r, z in prof: v.append((x+r*math.cos(a), y+r*math.sin(a), z))
    k = len(prof)
    for i in range(n):
        for j in range(k-1): f.append((i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+j+1, i*k+j+1))
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = obj(me, mt, 0); x_ = o.modifiers.new('e', 'EDGE_SPLIT'); x_.split_angle = math.radians(28); return o
def circ(r, n=160, x=0, y=0): return [(x+r*math.cos(TAU*i/n), y+r*math.sin(TAU*i/n)) for i in range(n)]
def rrect(w, h, r, n=14, x=0, y=0):
    P = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n+1): a = math.radians(a0+90*i/n); P.append((x+cx+r*math.cos(a), y+cy+r*math.sin(a)))
    return P
def cham(w, h, c, x=0, y=0): return [(x+a, y+b) for a, b in ((w/2, h/2-c), (w/2-c, h/2), (-w/2+c, h/2), (-w/2, h/2-c), (-w/2, -h/2+c), (-w/2+c, -h/2), (w/2-c, -h/2), (w/2, -h/2+c))]
def screw(x, y, z, r, k=1):   # a dome screw with a crossed slot
    a = random.random()*1.5
    lathe([(0, z+r*.36), (r*.78, z+r*.34), (r*.94, z+r*.24), (r, z), (r*1.02, z-.05)], plain('head', '#a39f96', 1, .36), x, y, 40)
    lathe([(r*1.05, z+.004), (r*1.3, z+.004), (r*1.32, z-.05)], DARK(k), x, y, 40)
    for q in (a, a+math.pi/2):
        c, s = math.cos(q), math.sin(q); L, W = r*.6, r*.11
        prism([(x+c*i*L-s*j*W, y+s*i*L+c*j*W) for i, j in ((1, 1), (-1, 1), (-1, -1), (1, -1))], [], z+r*.3, z+r*.375, plain('slot', '#050505', 0, .8), 0)
def lamp(x, y, z, r, k=1):    # a jewel lamp in a knurled collar, unlit
    n = 26; pts = []
    for i in range(n*2): q = TAU*i/(n*2); s = r*(1.42 if i % 2 else 1.32); pts.append((x+s*math.cos(q), y+s*math.sin(q)))
    prism(pts, [circ(r*1.02, 40, x, y)], z-.02, z+r*.42, STEEL(k), r*.03)
    m = plain('jewel', '#8a3a08', 0, .14, 1); m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = srgb('#ff8a2a'); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .06
    lathe([(0, z+r*.62), (r*.3, z+r*.59), (r*.6, z+r*.47), (r*.85, z+r*.27), (r*1.03, z)], m, x, y, 48)
def toggle(x, y, z, r, ang, k=1):   # a bat switch in its hexagonal nut
    prism([(x+r*1.3*math.cos(TAU*i/6+.3), y+r*1.3*math.sin(TAU*i/6+.3)) for i in range(6)], [], z, z+r*.5, STEEL(k), r*.06)
    lathe([(0, z+r*.95), (r*.62, z+r*.9), (r*.72, z+r*.5)], STEEL(k), x, y, 40)
    d = Vector((math.cos(ang)*.78, math.sin(ang)*.78, .62)).normalized()
    for i in range(16):
        t = i/15; p = Vector((x, y, z+r*.8))+d*(r*3.3*t); q = r*(.34+.34*t*t)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=q, location=p, segments=24, ring_count=12); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(plain('bat', '#b9b5ad', 1, .28))

def save(name):
    s = bpy.context.scene; s.render.filepath = os.path.join(OUT, name+'.png'); bpy.ops.render.render(write_still=True); print('done', name, flush=True)
def pol(r, d): a = math.radians(d); return r*math.sin(a), r*math.cos(a)

def ring():   # the round clock's housing; 10 units across, the opening is 7.42 across
    reset(1240, 1240, 10.1)
    lathe([(5, -.6), (5, .12), (4.9, .24), (4.5, .3), (4.44, .24), (4.41, .1), (4.38, .24), (4.33, .3), (4.28, .3)], BONE(), 0, 0, 400)     # outer hoop with a seam
    lathe([(4.28, .3), (4.24, .02), (3.86, -.02), (3.82, .1), (3.76, .12), (3.71, .02), (3.71, -.7)], DARK(), 0, 0, 400)      # the lamp channel and the lip of the glass
    for h in range(12):
        x, y = pol(4.045, h*30); lamp(x, y, 0, .118 if h % 3 else .15)
        x, y = pol(4.045, h*30+15); screw(x, y, .02, .042) if h % 2 else None
    for d in (45, 135, 225, 315): x, y = pol(4.7, d); screw(x, y, .27, .12)
    # three painted wear marks: a red index at the top and stripes at the lower left, clamps at the sides
    for d, w in ((0, 6),): 
        P = [pol(4.88, d-w+i*w/6) for i in range(13)] + [pol(4.52, d+w-i*w/6) for i in range(13)]; prism(P, [], .2, .31, RUST(), .015)
    for d in (90, 270, 180):
        P = [pol(5.03, d-7+i*14/16) for i in range(17)] + [pol(4.36, d+7-i*14/16) for i in range(17)]; prism(P, [], .1, .42, STEEL(), .03)
        for e in (-4.2, 4.2): x, y = pol(4.7, d+e); screw(x, y, .44, .075)
        P = [pol(4.86, d-1.3+i*2.6/6) for i in range(7)] + [pol(4.54, d+1.3-i*2.6/6) for i in range(7)]; prism(P, [], .4, .47, RUST(), .01)
    for d in (22, 68, 112, 158, 202, 248, 292, 338):
        P = [pol(4.97, d-.35), pol(4.97, d+.35), pol(4.42, d+.35), pol(4.42, d-.35)][::-1]; prism(P, [], .1, .305, plain('seam', '#0c0a08', 0, .9), 0)
    for d0 in (27, 207):
        for i in range(6): d = d0+i*2.3; prism([pol(4.86, d+1.2), pol(4.86, d), pol(4.6, d-.5), pol(4.6, d+.7)], [], .15, .316, RUST(), .004)
    for d0 in (118, 298):
        for i in range(9): d = d0+i*1.5; prism([pol(4.62+(.16 if i % 4 == 0 else .08), d+.18), pol(4.62+(.16 if i % 4 == 0 else .08), d-.18), pol(4.55, d-.18), pol(4.55, d+.18)], [], .15, .312, plain('ink', '#241d18', 0, .8), 0)
    save('ring')

AT = [(94, 7.6), (139, 7.6), (173.5, 14.5), (180.4, 54), (173.5, 93.5), (139, 100.4), (94, 100.4), (49, 100.4), (14.5, 93.5), (7.6, 54), (14.5, 14.5), (49, 7.6)]
def plate():   # the wide clocks' housing: 18.8 x 10.8
    reset(1504, 864, 18.8)
    prism(rrect(18.7, 10.7, 1.0), [rrect(15.9, 7.9, .5)], -.5, .2, BONE(.8), .07)
    prism(rrect(17.9, 9.9, .74), [rrect(16.5, 8.5, .6)], .05, .235, DARK(.8), .03)
    prism(rrect(16.5, 8.5, .62), [rrect(15.76, 7.76, .42)], -.5, .3, STEEL(.8), .05)
    for i, (x, y) in enumerate(AT): 
        x, y = x/10-9.4, 5.4-y/10; bx = i in (2, 4, 8, 10); x, y = (math.copysign(8.62, x), math.copysign(4.62, y)) if bx else (x, y)
        prism(circ(.36 if i % 3 else .42, 48, x, y), [], .1, .26, DARK(.8), .02); lamp(x, y, .27, .17 if i % 3 else .21, .8)
    for sx in (-1, 1):
        for sy in (-1, 1): screw(sx*8.98, sy*3.62, .24, .1, .8); screw(sx*7.62, sy*4.98, .24, .1, .8)
        for y in (2.4, -2.4): screw(sx*8.8, y, .24, .07, .8)
    for x in (-6.8, -2.25, 2.25, 6.8):
        for sy in (-1, 1): screw(x, sy*4.68, .24, .07, .8)
    for i in range(5): prism([(-3.9+i*.3, 5.28), (-3.75+i*.3, 5.28), (-3.95+i*.3, 5.03), (-4.1+i*.3, 5.03)], [], .15, .29, RUST(.8), .006)
    for i in range(5): prism([(3.0+i*.3, -5.03), (3.15+i*.3, -5.03), (2.95+i*.3, -5.28), (2.8+i*.3, -5.28)], [], .15, .29, RUST(.8), .006)
    for x in (-7.2, -2.9, 2.9, 7.2):
        for sy in (-1, 1): prism([(x-.02, sy*4.98-.3), (x+.02, sy*4.98-.3), (x+.02, sy*4.98+.34), (x-.02, sy*4.98+.34)], [], .1, .262, plain('seam', '#0c0a08', 0, .9), 0)
    save('plate')

def corner(sx, sy, S, k, busy):   # an L-shaped clamp hugging one corner of a square of half-size S
    f = lambda pts: [(sx*(S-a), sy*(S-b)) for a, b in pts][::(1 if sx*sy > 0 else -1)]
    prism(f([(0, .32), (.32, 0), (2.5, 0), (2.72, .22), (2.72, .5), (2.5, .72), (1.0, .72), (.72, 1.0), (.72, 2.5), (.5, 2.72), (.22, 2.72), (0, 2.5)]), [], -.2, .14, BONE(k), .035)
    prism(f([(.16, .4), (.4, .16), (1.5, .16), (1.5, .56), (.92, .56), (.56, .92), (.56, 1.5), (.16, 1.5)]), [], .1, .22, DARK(k), .02)
    x, y = f([(.42, .42)])[0]; lamp(x, y, .23, .115, k)
    for p in ((1.26, .36), (.36, 1.26)): x, y = f([p])[0]; screw(x, y, .23, .075, k)
    for p in ((2.4, .36), (.36, 2.4)): x, y = f([p])[0]; screw(x, y, .15, .085, k)
    if busy:
        for i in range(3):
            prism(f([(1.68+i*.17, .12), (1.77+i*.17, .12), (1.77+i*.17, .6), (1.68+i*.17, .6)]), [], .08, .16, RUST(k), .006)
def frame():
    reset(1240, 1240, 10)
    for sx in (-1, 1):
        for sy in (-1, 1): corner(sx, sy, 4.98, 1.3, sx*sy < 0)
    save('frame')
def panel():   # two brackets; cut apart afterwards
    reset(900, 900, 7.4)
    corner(1, 1, 3.68, 1.3, 1); corner(-1, -1, 3.68, 1.3, 1)
    save('panel')

# ---- the robot and the fighters ----
TEAL = lambda k=1: worn('teal', '#3d8a84', '#a9a59c', .5, k, .4)
INK = lambda k=1: worn('ink2', '#31353c', '#85878a', .3, k, .35)
def group(rot):
    e = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(e); e.rotation_euler = rot; return e
def ball(p, r, mt, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=40, ring_count=20); o = bpy.context.object; o.scale = sc; bpy.ops.object.shade_smooth(); o.data.materials.append(mt); return o
def rod(a, b, r, mt, r2=None):
    a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r if r2 is None else r2, depth=(b-a).length, location=(a+b)/2, vertices=40); o = bpy.context.object
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (b-a).to_track_quat('Z', 'Y'); bpy.ops.object.shade_smooth(); o.data.materials.append(mt); x = o.modifiers.new('e', 'EDGE_SPLIT'); x.split_angle = math.radians(40); return o
def facet(prof, mt, g, bev=.035):   # an eight-sided turned part, one face to the front
    o = lathe(prof, mt, 0, 0, 8); 
    for p in o.data.polygons: p.use_smooth = False
    o.modifiers.clear(); x = o.modifiers.new('b', 'BEVEL'); x.width = bev; x.segments = 3; x.limit_method = 'ANGLE'; x.angle_limit = math.radians(25)
    o.rotation_euler = (0, 0, math.radians(22.5)); o.parent = g; return o

def robot():
    K = .8; tilt = (math.radians(-77), 0, 0)
    reset(520, 520, 4.2); bpy.context.scene.camera.location = (0, 1.55, 60)
    g = group(tilt)
    facet([(0, -.2), (.98, -.2), (1.02, 0), (.86, 1.02), (.8, 1.1), (0, 1.1)], TEAL(K), g)
    facet([(0, 1.05), (.9, 1.05), (.93, 1.12), (.93, 1.34), (.9, 1.41), (0, 1.41)], STEEL(K), g, .02)
    facet([(0, 1.4), (.76, 1.4), (1.02, 2.72), (1.05, 2.8), (.98, 2.84), (0, 2.84)], TEAL(K), g)
    # handle at the right, spout at the left
    prism([(.7, 2.66), (1.62, 2.72), (1.76, 2.5), (1.5, 1.35), (1.28, 1.35), (1.44, 2.42), (.7, 2.36)], [], -.16, .16, INK(K), .06)
    prism([(-.9, 2.72), (-1.42, 2.74), (-1.36, 2.6), (-.82, 1.95)], [], -.13, .13, TEAL(K), .05)
    for a in (-1, 1): screw(a*.52, 1.23, .98, .07, K)
    # the eye: a pressure gauge
    lathe([(.68, .9), (.7, 1.5), (.65, 1.58), (.57, 1.58), (.52, 1.46), (.52, .9)], plain('brass', '#c79a4a', 1, .28), 0, 2.08, 96)
    lathe([(0, 1.4), (.54, 1.4)], plain('eye', '#071014', 0, .12, 1), 0, 2.08, 96)
    # a stripe of warning paint on the skirt, and a seam vent
    for i in range(4): prism([(-.36+i*.2, .2), (-.26+i*.2, .2), (-.18+i*.2, .5), (-.28+i*.2, .5)], [], .5, 1.09-.0*i, RUST(K), .01)
    save('bot-body')
    reset(520, 200, 4.2); bpy.context.scene.camera.location = (0, 3.0, 60); g = group(tilt)
    facet([(0, 2.8), (1.06, 2.8), (1.08, 2.88), (.98, 2.96), (.24, 3.2), (0, 3.2)], TEAL(K), g); ball((0, 3.36, .8), .19, RUST(K)); rod((0, 3.05, .75), (0, 3.3, .8), .1, STEEL(K)); save('bot-lid')
    reset(260, 90, 2.6); rod((-.8, 0, 0), (.8, 0, 0), .15, INK(K)); rod((-.45, 0, 0), (.45, 0, 0), .21, STEEL(K))
    for i in range(5): lathe([(0, .3), (.1, .3), (.13, .27), (.13, .1)], STEEL(K), 9, 9, 8)
    for x in (-1, 1): ball((x*.9, 0, 0), .27, STEEL(K)); screw(x*.9, 0, .24, .12, K)
    save('bot-arm')
    reset(260, 150, 2.6)   # a spanner, held at the left, jaws to the right
    ball((-1.0, 0, 0), .24, STEEL(K)); prism([(-1.0, -.11), (.5, -.15), (.72, -.44), (1.12, -.42), (1.2, -.2), (.86, -.17), (.8, 0), (.86, .17), (1.2, .2), (1.12, .42), (.72, .44), (.5, .15), (-1.0, .11)], [], -.1, .1, plain('chrome', '#cfd2d6', 1, .22), .04); save('bot-spanner')
    reset(260, 200, 2.6)   # a polishing cloth
    ball((-1.0, 0, 0), .24, STEEL(K)); rod((-1, 0, 0), (-.3, 0, 0), .12, INK(K)); o = ball((.25, 0, 0), .62, plain('cloth', '#e0a23a', 0, .95), (1.05, .95, .5)); bpy.ops.object.modifier_add(type='DISPLACE'); t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = .35; m = o.modifiers[-1]; m.texture = t; m.strength = .42; s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; save('bot-cloth')

def tip_wing(pts, z0, z1, mt, g, rot=(0, 0, 0)):
    o = prism(pts, [], z0, z1, mt, .02); o.parent = g; o.rotation_euler = rot; return o
def runner(g):   # the one that gets away: a stubby courier with forward-swept wings and a tail on two booms
    def P(o): o.parent = g; return o
    P(rod((-.7, 0, 0), (.75, 0, 0), .27, BONE(1.4), .25)); P(rod((.75, 0, 0), (1.55, 0, -.03), .25, BONE(1.4), .1)); P(ball((1.55, 0, -.03), .1, RUST(1.4))); P(ball((.55, 0, .2), .24, plain('glass', '#12303a', 0, .08, 1), (1.7, .72, .7)))
    P(rod((-1.0, 0, 0), (-.65, 0, 0), .33, INK(1.4), .36)); P(rod((.1, 0, 0), (.24, 0, 0), .285, RUST(1.4)))
    for s in (1, -1):
        w = [(-.45, s*.15), (.25, s*.15), (.72, s*1.42), (.36, s*1.46)]; tip_wing(w[::s], -.05, .05, BONE(1.4), g, (s*.16, 0, 0))
        w = [(-.02, s*.72), (.42, s*.72), (.52, s*.95), (.1, s*.95)]; tip_wing(w[::s], -.06, .062, RUST(1.4), g, (s*.16, 0, 0))
        P(rod((-1.45, s*.62, .1), (.1, s*.62, .1), .07, STEEL(1.4))); P(rod((-.35, s*.62, .1), (.05, s*.62, .1), .13, INK(1.4)))
    tip_wing([(-1.5, -.72), (-1.22, -.72), (-1.22, .72), (-1.5, .72)][::-1], .1, .16, BONE(1.4), g)
def hunter(g):   # the pursuers: a black thorn of a hull through a ring-shaped wing
    def P(o): o.parent = g; return o
    P(rod((-.9, 0, 0), (.1, 0, 0), .17, INK(1.4), .24)); P(rod((.1, 0, 0), (1.75, 0, 0), .24, INK(1.4), .02)); P(ball((.35, 0, .17), .17, plain('red', '#7a1208', 0, .1, 1), (1.8, .6, .6)))
    m = plain('red'  , '#7a1208'); m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = srgb('#ff3a1a'); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .7
    o = lathe([(.86, -.22), (.93, -.05), (.93, .14), (.88, .26), (.84, .1), (.86, -.22)], STEEL(1.4), 0, 0, 120); o.rotation_euler = (0, math.pi/2, 0); o.location = (-.45, 0, 0); P(o)
    o = lathe([(.94, .0), (.945, .06), (.94, .1)], RUST(1.4), 0, 0, 120); o.rotation_euler = (0, math.pi/2, 0); o.location = (-.45, 0, 0); P(o)
    for i in range(3):
        a = TAU*i/3+math.pi/2; P(rod((-.35, .15*math.cos(a), .15*math.sin(a)), (-.45, .88*math.cos(a), .88*math.sin(a)), .06, INK(1.4)))
        P(rod((-.5, .9*math.cos(a), .9*math.sin(a)), (.75, .9*math.cos(a), .9*math.sin(a)), .05, STEEL(1.4), .02))
def ships():
    from PIL import Image
    for name, f in (('runner', runner), ('hunter', hunter)):
        reset(240, 200, 3.7); bpy.context.scene.cycles.samples = 20; bpy.context.scene.view_settings.exposure = 1.0; g = group((0, 0, 0)); f(g); sh = Image.new('RGBA', (240*6, 200*4))
        for i in range(24):
            g.rotation_euler = (TAU*i/24, math.radians(-14), 0); save('_f'); sh.paste(Image.open(os.path.join(OUT, '_f.png')), (240*(i % 6), 200*(i//6)))
        sh.save(os.path.join(OUT, name+'.png'))

def finish():   # to webp; the panel's two clamps are cut apart, the fighters lightened for a dark sky
    from PIL import Image, ImageEnhance
    art = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'themes', 'art', 'spaceopera-')
    def go(n, f, q=86):
        p = os.path.join(OUT, n+'.png')
        if os.path.exists(p): f(Image.open(p).convert('RGBA')).save(art+n+'.webp', quality=q, alpha_quality=92, method=6)
    for n, w in (('ring', 1240), ('plate', 1504), ('frame', 1000)): go(n, lambda a: a.resize((w, round(a.height*w/a.width)), Image.LANCZOS), 88)
    for n in ('bot-body', 'bot-lid', 'bot-arm', 'bot-spanner', 'bot-cloth'): go(n, lambda a: a)
    for n in ('runner', 'hunter'): go(n, lambda a: ImageEnhance.Brightness(a).enhance(1.4))
    if os.path.exists(os.path.join(OUT, 'panel.png')):
        a = Image.open(os.path.join(OUT, 'panel.png')).convert('RGBA'); W = a.width; c = round(W*2.8/7.4)
        for n, b in (('tr', (W-c, 0, W, c)), ('bl', (0, W-c, c, W))): a.crop(b).resize((300, 300), Image.LANCZOS).save(art+n+'.webp', quality=88, method=6)

os.makedirs(OUT, exist_ok=True)
for f in (ring, plate, frame, panel, robot, ships):
    if not ONLY or f.__name__ in ONLY: random.seed(4); f()
finish()
