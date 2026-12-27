# Sculpts the bronze of the tabletop fantasy theme in Blender: a dragon coiled round the round clock and round the wide
# clocks, and the props on the table. Original designs.
# python3 tools/tabletop-art.py outdir scale [ring|plate|t1..t4|candle|coins ...]    Needs bpy (Blender), numpy, scikit-image.
# The renders are saved as public/themes/art/tabletop-<name>.webp.
import bpy, math, sys, os
import numpy as np
from mathutils import Vector
from skimage import measure
OUT, SCALE, ONLY = sys.argv[1], float(sys.argv[2]), sys.argv[3:]
SAMPLES = int(os.environ.get('SAMPLES', 40)); TAU = math.tau

def srgb(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c] + [1]

def reset(w, h, view):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.max_bounces = 4
    s.render.resolution_x, s.render.resolution_y = round(w*SCALE), round(h*SCALE); s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .6
    cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); s.collection.objects.link(o); s.camera = o
    cam.type = 'ORTHO'; cam.ortho_scale = max(view, view*h/w); o.location = (0, 0, 60); cam.clip_end = 200
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; nt = s.world.node_tree; n = nt.nodes; n.clear()
    tc, sep, mr, ramp, bg, out = [n.new('ShaderNode'+x) for x in ('TexCoord', 'SeparateXYZ', 'MapRange', 'ValToRGB', 'Background', 'OutputWorld')]
    mr.inputs['From Min'].default_value = -1; L = nt.links
    L.new(tc.outputs['Generated'], sep.inputs[0]); L.new(sep.outputs['Y'], mr.inputs['Value']); L.new(mr.outputs[0], ramp.inputs[0]); L.new(ramp.outputs[0], bg.inputs[0]); L.new(bg.outputs[0], out.inputs[0])
    r = ramp.color_ramp; stops = [(0, '#0d0805'), (.42, '#1f1813'), (.6, '#6b5a4a'), (.8, '#fff0d8'), (1, '#c0a888')]
    while len(r.elements) < len(stops): r.elements.new(.5)
    for e, (p, col) in zip(r.elements, stops): e.position = p; e.color = srgb(col)
    bg.inputs[1].default_value = .95
    for d, col, e, a in (((-.62, .7, .55), '#fff0d6', 4.6, 6), ((.85, -.5, .4), '#ff7a3a', .8, 20)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy, l.color, l.angle = e, srgb(col)[:3], math.radians(a)
        lo = bpy.data.objects.new('s', l); s.collection.objects.link(lo); lo.rotation_mode = 'QUATERNION'; lo.rotation_quaternion = Vector(d).to_track_quat('Z', 'Y')

def shoot(name):
    s = bpy.context.scene; s.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True); print('done', name, flush=True)

# Old bronze: dark in the hollows with a breath of green, worn to gold where hands have touched it.
def bronze(name='bronze', dark='#240404', mid='#8c1a10', hi='#ffc665', green=.0, metal=.62, rough=.33):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    g = N.new('ShaderNodeNewGeometry'); ao = N.new('ShaderNodeAmbientOcclusion'); ao.samples = 6; ao.inputs['Distance'].default_value = .16
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .455; e[0].color = srgb(dark); e[1].position = .56; e[1].color = srgb(hi); q = e.new(.497); q.color = srgb(mid)
    L.new(g.outputs['Pointiness'], r.inputs[0])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.7; nz.inputs['Detail'].default_value = 7; L.new(g.outputs['Position'], nz.inputs['Vector'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .95; mr.inputs['From Max'].default_value = .4; mr.inputs['To Max'].default_value = 1; L.new(ao.outputs['AO'], mr.inputs['Value'])
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(mr.outputs[0], mu.inputs[0]); L.new(nz.outputs[0], mu.inputs[1]); mk = N.new('ShaderNodeMath'); mk.operation = 'MULTIPLY'; mk.inputs[1].default_value = green*2; mk.use_clamp = True; L.new(mu.outputs[0], mk.inputs[0])
    L.new(mk.outputs[0], mx.inputs[0]); L.new(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = srgb('#21483c'); L.new(mx.outputs[2], b.inputs['Base Color'])
    b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    return m

def flat(name, col, rough=.5, metal=0, emit=0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = emit
    return m

def mesh(V, F, mat, smooth=True, name='m'):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in np.asarray(V).tolist()], [], [tuple(f) for f in np.asarray(F).tolist()]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat); return o

def grid_faces(n, m, wrap=True):
    i, j = np.meshgrid(np.arange(n-1), np.arange(m if wrap else m-1), indexing='ij'); k = (j+1) % m
    return np.stack([i*m+j, i*m+k, (i+1)*m+k, (i+1)*m+j], -1).reshape(-1, 4)

# ---- distance-field sculpting ----
def smin(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def capsule(P, a, b, r0, r1):
    a, b = np.array(a, float), np.array(b, float); ab = b-a; t = np.clip(((P-a)@ab)/(ab@ab), 0, 1); return np.linalg.norm(P-a-t[..., None]*ab, axis=-1)-(r0+(r1-r0)*t)
def ellip(P, c, r, rot=0):
    q = P-np.array(c, float); ca, sa = math.cos(rot), math.sin(rot); x = q[..., 0]*ca+q[..., 1]*sa; y = -q[..., 0]*sa+q[..., 1]*ca
    q = np.stack([x, y, q[..., 2]], -1)/np.array(r, float); l = np.linalg.norm(q, axis=-1); return (l-1)*min(r)
def sculpt(fn, lo, hi, step):
    ax = [np.arange(a, b, step) for a, b in zip(lo, hi)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); D = fn(P)
    V, F, _, _ = measure.marching_cubes(D, 0, spacing=(step,)*3); return V+np.array(lo), F[:, ::-1]
def place(V, pos, ang, sc, flip=False):
    V = V*np.array([1, -1 if flip else 1, 1])*sc; c, s = math.cos(ang), math.sin(ang); return np.stack([V[:, 0]*c-V[:, 1]*s+pos[0], V[:, 0]*s+V[:, 1]*c+pos[1], V[:, 2]+pos[2]], -1)

def horn(pts, r0, mat, rings=0, n=70, m=18):
    pts = np.array(pts, float); t = np.linspace(0, 1, n); k = len(pts)-1
    B = sum(math.comb(k, i)*(1-t)[:, None]**(k-i)*t[:, None]**i*pts[i] for i in range(k+1)); T = np.gradient(B, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    U = np.cross(T, [0, 0, 1.]); U /= np.linalg.norm(U, axis=1)[:, None]+1e-9; W = np.cross(U, T); a = np.linspace(0, TAU, m, endpoint=False)
    r = r0*(1-t)**.75*(1+(.09*np.abs(np.sin(t*rings*math.pi)) if rings else 0))+.002
    V = B[:, None]+r[:, None, None]*(np.cos(a)[None, :, None]*U[:, None]+np.sin(a)[None, :, None]*W[:, None]); return mesh(V.reshape(-1, 3), grid_faces(n, m), mat)

# The head, looking along +x, seen from its left side. About 3 long. The neck joins at the origin.
def head_sdf(P):
    P = P.copy(); P[..., 2] = np.abs(P[..., 2]); x, y, z = P[..., 0], P[..., 1], P[..., 2]
    d = ellip(P, (.45, .1, 0), (.72, .5, .5), .1)
    d = smin(d, capsule(P, (-.5, -.05, 0), (.3, .02, 0), .5, .46), .25)
    d = smin(d, ellip(P, (.62, -.12, .22), (.42, .3, .26), -.15), .12)            # cheek
    d = smin(d, capsule(P, (.8, .12, 0), (2.02, -.02, 0), .34, .2), .22)          # upper jaw
    d = smin(d, ellip(P, (2.05, .02, .07), (.25, .17, .17), -.2), .1)             # nose
    d = smin(d, capsule(P, (1.95, .16, .1), (2.12, .22, .09), .07, .03), .07)     # nose horn stub
    d = smin(d, capsule(P, (.42, .46, .26), (1.18, .30, .24), .11, .07), .07)     # brow
    d = smin(d, capsule(P, (1.2, .26, .16), (1.95, .1, .12), .06, .05), .08)      # ridge down the muzzle
    d = smin(d, capsule(P, (.95, -.13, .17), (2.0, -.14, .1), .07, .06), .05)     # upper lip
    low = capsule(P, (.45, -.32, 0), (1.72, -.66, 0), .24, .13); low = smin(low, capsule(P, (.6, -.34, .16), (1.75, -.56, .08), .08, .06), .06); low = smin(low, ellip(P, (1.74, -.66, 0), (.2, .13, .13), -.2), .08)
    d = smin(d, low, .1)
    d = -smin(-d, ellip(P, (1.42, -.34, 0), (.86, .13, .6), -.13), .05)           # the open mouth
    d = -smin(-d, ellip(P, (.90, .2, .42), (.17, .1, .13), -.25), .05)            # eye socket
    d = -smin(-d, ellip(P, (2.13, .06, .17), (.075, .045, .07), .5), .03)         # nostril
    d = smin(d, capsule(P, (.72, .1, .33), (1.08, .06, .27), .045, .03), .04)      # lower lid
    # scales, coarse on the neck and fine on the muzzle
    k = 9+4*np.clip(x, 0, 2); s = np.abs(np.sin(x*k)*np.sin((y+.4*z)*k+np.floor(x*k/math.pi)*math.pi/2)); fade = np.clip((.55-np.abs(y+.02))*4, 0, 1)
    return d-.022*s*fade
HEAD = None
def head(pos, ang, sc, mat):
    global HEAD
    if HEAD is None: HEAD = sculpt(head_sdf, (-1.05, -1.0, -.75), (2.5, .85, .75), .0125)
    V, F = HEAD; keep = V[:, 2] > -.35
    mesh(place(V, pos, ang, sc), F, mat)
    c, s = math.cos(ang), math.sin(ang)
    def T(p): return (pos[0]+sc*(p[0]*c-p[1]*s), pos[1]+sc*(p[0]*s+p[1]*c), pos[2]+sc*p[2])
    H = bronze('horn', '#1c1410', '#6b5640', '#f3e2bd', .05, .15, .42)
    horn([T(p) for p in ((.3, .42, .24), (-.35, .95, .42), (-1.2, .95, .5), (-1.75, 1.42, .42))], .165*sc, H, 26)
    horn([T(p) for p in ((.12, .22, .4), (-.45, .4, .6), (-1.0, .3, .55), (-1.3, .52, .5))], .1*sc, H, 18)
    for a, l in ((-.02, .62), (-.24, .55), (-.44, .42)): horn([T((.25, a, .38)), T((-.1-l*.3, a-.02, .56)), T((-.2-l, a-.12, .44))], .075*sc, H, 10)
    for i in range(7): x = .5-i*.17; horn([T((x, .53-.01*i, 0)), T((x-.12, .72, 0)), T((x-.32, .82-.02*i, 0))], .06*sc, H)
    tooth = flat('tooth', '#efe2c0', .35)
    for i in range(9): x = 1.02+i*.122; f = 1.75 if i in (6, 8) else 1; y = -.2+.0*i; horn([T((x, y, .17-.008*i)), T((x+.02, y-.07*f, .18-.008*i)), T((x-.02, y-.15*f, .165-.008*i))], .034*sc, tooth)
    for i in range(7): x = 1.02+i*.115; f = 1.7 if i == 6 else 1; y = -.42-.032*i; horn([T((x, y-.03, .13-.007*i)), T((x+.01, y+.05*f, .14-.007*i)), T((x-.02, y+.12*f, .125-.007*i))], .03*sc, tooth)
    horn([T(p) for p in ((.7, -.34, .02), (1.3, -.42, .05), (1.75, -.34, .06), (2.12, -.52, .05))], .07*sc, flat('tongue', '#8e1f16', .35))
    # the eye, a lit bead with a slit
    e = T((.905, .195, .33)); bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=.105*sc, location=e); o = bpy.context.object; o.data.materials.append(flat('eye', '#ffb000', .1, 0, .75)); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=.05*sc, location=(e[0], e[1], e[2]+.075*sc)); o = bpy.context.object; o.scale = (.38, 1.35, .75); o.rotation_euler[2] = ang; o.data.materials.append(flat('slit', '#120402', .2))
    print('EYE', [round(v, 3) for v in e], 'MOUTH', [round(v, 3) for v in T((2.1, -.32, .1))], flush=True)

# A foot reaching along +x with hooked claws, the wrist at the origin.
TOES = ((.62, 1.0), (.18, 1.18), (-.24, 1.14), (-.66, .92))
ARM = -1.5
def foot_sdf(P):
    d = smin(capsule(P, (ARM, 0, .2), (-.1, 0, .22), .34, .25), ellip(P, (.05, 0, .2), (.42, .42, .24)), .2)
    for a, l in TOES:
        c, s = math.cos(a), math.sin(a); k1 = (.3*c+.05, .3*s, .24); k2 = (l*.66*c+.05, l*.66*s, .4); k3 = (l*c+.05, l*s, .2)
        d = smin(d, capsule(P, k1, k2, .15, .115), .09); d = smin(d, capsule(P, k2, k3, .125, .09), .05)
    x, y = P[..., 0], P[..., 1]; k = 13; return d-.03*np.abs(np.sin(x*k)*np.sin(y*k+np.floor(x*k/math.pi)*math.pi/2))**.6*np.clip(P[..., 2]*4, 0, 1)
FOOT = None
def foot(pos, ang, sc, mat, flip=False, arm=True):
    global FOOT
    if FOOT is None: FOOT = sculpt(foot_sdf, (-1.95, -1.05, -.25), (1.5, 1.05, .72), .016)
    V, F = FOOT; mesh(place(V, pos, ang, sc, flip), F[:, ::-1] if flip else F, mat); c, s = math.cos(ang), math.sin(ang); H = bronze('horn', '#1c1410', '#6b5640', '#f3e2bd', .05, .15, .42)
    def T(p): y = -p[1] if flip else p[1]; return (pos[0]+sc*(p[0]*c-y*s), pos[1]+sc*(p[0]*s+y*c), pos[2]+sc*p[2])
    for a, l in TOES:
        q = lambda r, z: T((r*math.cos(a)+.05, r*math.sin(a), z)); horn([q(l-.08, .22), q(l+.26, .46), q(l+.56, .1), q(l+.44, -.3)], .115*sc, H)

# A path round the clock: s from 0 (tail tip) to 1 (neck). Returns points and headings.
def ring_path(R, a0, a1, wob=.0):
    def f(s): a = np.radians(a0+(a1-a0)*s); r = R+wob*np.sin(s*TAU*3.5); return np.stack([r*np.sin(a), r*np.cos(a)], -1)
    return f
def rect_path(hw, hh, rad, start, end):   # clockwise, measured from the middle of the top edge
    segs = [('l', (0, hh), (hw-rad, hh)), ('a', (hw-rad, hh-rad), 0), ('l', (hw, hh-rad), (hw, -hh+rad)), ('a', (hw-rad, -hh+rad), 90), ('l', (hw-rad, -hh), (-hw+rad, -hh)), ('a', (-hw+rad, -hh+rad), 180), ('l', (-hw, -hh+rad), (-hw, hh-rad)), ('a', (-hw+rad, hh-rad), 270), ('l', (-hw+rad, hh), (0, hh))]
    P = []
    for g in segs:
        if g[0] == 'l': t = np.linspace(0, 1, 200)[:, None]; P.append(np.array(g[1])*(1-t)+np.array(g[2])*t)
        else: a = np.radians(np.linspace(g[2], g[2]+90, 100)); P.append(np.array(g[1])+rad*np.stack([np.sin(a), np.cos(a)], -1))
    P = np.concatenate(P); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; T = d[-1]
    return lambda s: np.stack([np.interp((start+(T+end-start)*s) % T, d, P[:, i]) for i in (0, 1)], -1)

def dragon(path, thick, mat, legs, head_sc, turn=0, neck=.6, n=3000, m=150, clear=.0):
    s = np.linspace(0, 1, n); P = path(s); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; O = np.stack([-T[:, 1], T[:, 0]], -1)   # O points outward for a clockwise walk
    r = thick*np.interp(s, [0, .1, .3, .48, .6, .74, .86, 1], [.07, .2, .52, .82, 1, .9, .68, neck]); r = np.convolve(np.pad(r, 60, 'edge'), np.ones(121)/121, 'valid')
    A = np.r_[0, np.cumsum(np.diff(d)/(r[1:]*.40))]; ph = np.linspace(0, TAU, m, endpoint=False); NB = 16
    a, b = np.meshgrid(A, ph/TAU*NB, indexing='ij'); h = np.zeros_like(a)
    for k in range(0, 3):   # tiles lying over one another, free edges towards the tail
        row = np.floor(a)+k; da = row-a+1e-6; db = b-(row % 2)*.5; db = db-np.round(db); da = (row+0)-a; q = np.clip(1-(np.abs(db)/.56)**2.2-(np.clip(da-.55, 0, 9)/1.05)**2.4, 0, 1)
        h = np.maximum(h, np.where(da >= 0, (.35+.42*da)*q**.35*(1-.0*da), 0)*(1-.22*np.abs(db)*2))
    inner = np.angle(np.exp(1j*(ph-math.pi)))[None, :]           # 0 = towards the middle of the clock
    belly = np.clip((.62-np.abs(inner))*6, 0, 1); fr = a/1.6 % 1; plate = .55*np.sin(np.clip(fr*1.12, 0, 1)*math.pi)**.5; h = h*(1-belly)+plate*belly
    rr = r[:, None]*(1+.155*h); c, sn = np.cos(ph)[None], np.sin(ph)[None]
    X = P[:, None]+O[:, None]*(rr*c)[..., None]; Z = r[:, None]*.55+rr*sn*.92
    mesh(np.concatenate([X, Z[..., None]], -1).reshape(-1, 3), grid_faces(n, m)[:, ::-1], mat)
    H = bronze('horn', '#1c1410', '#6b5640', '#f3e2bd', .05, .15, .42); j = 150
    while j < n-60:   # the crest
        R = r[j]; o = O[j]; t = T[j]; g = 1.05 if j > 200 else .8; base = P[j]+o*R*.66; z = R*.55+R*.72
        horn([(*(base), z-R*.1), (*(base+o*R*.42*g-t*R*.12), z+R*.42), (*(base+o*R*.72*g-t*R*.62), z+R*.46)], R*.25, H, 0, 26, 12); j += max(8, int(R*.62/(d[-1]/n)))
    for u, side, ang, sc in legs:
        i = int(u*(n-1)); p = P[i]-O[i]*r[i]*.55; h0 = math.atan2(-O[i][1], -O[i][0]); f = p-O[i]*sc*1.0; foot((*f, r[i]*.55), h0+ang, sc, mat, side < 0)
        g = 9/r[i]; V, F = sculpt(lambda Q: ellip(Q, (0, 0, 0), (r[i]*1.25, r[i]*.74, r[i]*.62))-.05*r[i]*np.abs(np.sin(Q[..., 0]*g)*np.sin(Q[..., 1]*g+np.floor(Q[..., 0]*g/math.pi)*math.pi/2))**.6, (-r[i]*1.4,)*3, (r[i]*1.4,)*3, r[i]*.022); mesh(place(V, (*(P[i]-O[i]*r[i]*.25), r[i]*.95), math.atan2(T[i][1], T[i][0])-.5, 1), F, mat)
    i = n-1; ang = math.atan2(*(P[-1]-P[-30])[::-1])+turn; head((*(P[-1]+T[-1]*head_sc*.45), r[-1]*.9), ang, head_sc, mat)
    print('TAIL', P[0])

# the plain bezel the dragon lies on
def lathe(prof, mat, n=360, a0=0):
    prof = np.array(prof); a = np.linspace(0, TAU, n, endpoint=False); V = np.stack([np.outer(prof[:, 0], np.sin(a)), np.outer(prof[:, 0], np.cos(a)), np.repeat(prof[:, 1:2], n, 1)], -1); return mesh(V.reshape(-1, 3), grid_faces(len(prof), n), mat)
def rrect(hw, hh, r, n=24):
    P = []
    for cx, cy, a0 in ((hw-r, hh-r, 0), (hw-r, -hh+r, 90), (-hw+r, -hh+r, 180), (-hw+r, hh-r, 270)):
        a = np.radians(np.linspace(a0, a0+90, n)); P.append(np.stack([cx+r*np.sin(a), cy+r*np.cos(a)], -1))
    return np.concatenate(P)
def smoothprof(p, n=8):
    p = np.array(p, float)
    for _ in range(2): q = np.empty((2*len(p)-2, 2)); q[0::2] = p[:-1]*.75+p[1:]*.25; q[1::2] = p[:-1]*.25+p[1:]*.75; p = np.r_[p[:1], q, p[-1:]]
    return p
PROF = [(-.42, -.2), (-.42, .12), (-.36, .2), (-.2, .2), (-.15, .1), (.1, .1), (.46, .1), (.5, .17), (.56, .17), (.6, .1), (.95, .1), (1.02, -.2)]

def do_ring():
    reset(1080, 1080, 10.8); m = bronze(); iron = bronze('iron', '#17171a', '#47474d', '#b9b2a6', .0, .8, .4)
    lathe([(3.72+x, z) for x, z in smoothprof(PROF)], iron)
    dragon(ring_path(4.24, 27, 310, .05), .57, m, [(.40, 1, .15, .56), (.735, -1, -.15, .58)], .86, -.36, .72); shoot('ring')
def do_plate():
    reset(2040, 1240, 20.4); m = bronze(); iron = bronze('iron', '#17171a', '#47474d', '#b9b2a6', .0, .8, .4)
    pr = smoothprof(PROF); n = 96; V = np.stack([np.c_[rrect(8.05+x, 4.05+x, max(.1, .75+x)), np.full(n, z)] for x, z in pr]); mesh(V.reshape(-1, 3), grid_faces(len(pr), n), iron)
    dragon(rect_path(8.62, 4.62, 1.25, 1.9, -5.3), .52, m, [(.36, 1, .1, .5), (.60, -1, -.1, .5), (.80, 1, .1, .5)], .80, -.16, .74, n=5200); shoot('plate')
def slab(pts, z0, z1, mat, bev=.03):
    pts = np.array(pts, float); n = len(pts); V = np.r_[np.c_[pts, np.full(n, z0)], np.c_[pts, np.full(n, z1)]]; me = bpy.data.meshes.new('s')
    me.from_pydata(V.tolist(), [], [list(range(n, 2*n))]+[[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)]); o = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; return o
def rod(a, b, w, z, mat, h=.09): a, b = np.array(a, float), np.array(b, float); d = (b-a)/np.linalg.norm(b-a); q = np.array([-d[1], d[0]])*w; return slab([a-q, b-q, b+q, a+q], z, z+h, mat, .02)
def token(name, enamel, draw):
    reset(200, 200, 2.3); br = flat('brass', '#d9a24a', .26, 1); en = flat('en', enamel, .16)
    lathe([(0.001, .2), (.8, .2), (.82, .3), (.9, .34), (.99, .3), (1.04, .16), (1.05, -.1)], br); lathe([(.001, .215), (.805, .215)], en); draw(.21, br); shoot(name)
def do_t1(): token('t1', '#7c1620', lambda z, m: (rod((-.42, -.42), (.5, .5), .06, z, m), rod((-.36, -.02), (-.02, -.36), .05, z, m), rod((-.56, -.56), (-.3, -.3), .045, z, m), slab([(-.6, -.68), (-.5, -.6), (-.6, -.5), (-.68, -.6)], z, z+.1, m)))
def do_t2():
    def d(z, m): a = np.radians(np.linspace(-68, 68, 24)); o = np.c_[.62*np.cos(a)-.12, .66*np.sin(a)]; i = np.c_[.5*np.cos(a)-.12, .58*np.sin(a)]; slab(np.r_[o, i[::-1]], z, z+.09, m, .02); rod((.1, -.6), (.1, .6), .016, z, m, .05); rod((-.6, 0), (.5, 0), .03, z+.03, m); slab([(.46, -.12), (.68, 0), (.46, .12)], z+.03, z+.12, m, .02); [rod((-.6-.04, s*.12), (-.46, 0), .025, z+.03, m) for s in (-1, 1)]
    token('t2', '#1c5236', d)
def do_t3():
    def d(z, m): a = np.radians(np.arange(16)*22.5+90); r = np.where(np.arange(16) % 2, .2, np.where(np.arange(16) % 4, .4, .66)); slab(np.c_[r*np.cos(a), r*np.sin(a)], z, z+.11, m, .03)
    token('t3', '#24306e', d)
def do_t4():
    def d(z, m): slab([(-.46, .5), (0, .6), (.46, .5), (.44, -.05), (.26, -.42), (0, -.62), (-.26, -.42), (-.44, -.05)], z, z+.07, m, .03); rod((0, -.5), (0, .5), .06, z+.05, flat('en', '', .1), .06); rod((-.36, .12), (.36, .12), .06, z+.05, flat('en', '', .1), .06)
    token('t4', '#5d3a12', d)
def do_candle():
    reset(420, 420, 5.0); br = flat('brass', '#b9843a', .3, 1); wax = flat('wax', '#e9d2a2', .4); wax.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .5
    lathe(smoothprof([(.001, .1), (1.5, .1), (1.75, .16), (2.0, .42), (2.12, .5), (2.2, .4), (2.1, .0)]), br)
    def f(P):
        r = np.hypot(P[..., 0], P[..., 1]); d = np.maximum(r-.92-.05*np.sin(np.arctan2(P[..., 1], P[..., 0])*5+1), P[..., 2]-1.6); d = smin(d, np.maximum(r-1.25-.16*np.sin(np.arctan2(P[..., 1], P[..., 0])*7), P[..., 2]-.3), .25)
        for k, (a, l) in enumerate(((.5, 1.2), (2.1, .7), (3.4, 1.0), (4.9, .5))): d = smin(d, capsule(P, (.95*math.cos(a), .95*math.sin(a), 1.5), (1.12*math.cos(a), 1.12*math.sin(a), 1.5-l), .12, .17), .12)
        return -smin(-d, -(-(np.linalg.norm(P-np.array([0, 0, 2.25]), axis=-1)-.98)), .06)
    V, F = sculpt(f, (-1.6, -1.6, 0), (1.6, 1.6, 1.8), .03); mesh(V, F, wax); horn([(0, 0, 1.2), (.02, .02, 1.6), (.16, .1, 1.9)], .06, flat('wick', '#120d0a', .8)); shoot('candle')
def do_coins():
    reset(620, 420, 7.4); rs = np.random.RandomState(5); g = bronze('gold', '#5a3508', '#d39a35', '#ffe7a0', 0, .95, .3); sv = bronze('silver', '#2c2c30', '#a9abb0', '#ffffff', 0, .95, .32)
    for i in range(30):
        a = rs.rand()*TAU; q = rs.rand()**.8; x, y = 2.9*q*math.cos(a), 1.7*q*math.sin(a); z = max(0, (1-q)*1.0-rs.rand()*.3)
        before = set(bpy.data.objects); R = .46+.05*rs.rand(); lathe([(.001, .07), (.26*R/.46, .07), (.29*R/.46, .1), (.32*R/.46, .07), (.37*R/.46, .07), (.40*R/.46, .11), (R-.02, .1), (R, .05), (R, -.06)], sv if i % 4 == 0 else g, 90)
        mk = [(.2*math.cos(t), .2*math.sin(t)) if k % 2 else (.09*math.cos(t), .09*math.sin(t)) for k, t in enumerate(np.linspace(0, TAU, 10, endpoint=False))]; slab(mk, .06, .11, sv if i % 4 == 0 else g, .01)
        for o in set(bpy.data.objects)-before: o.location = (x, y, z); o.rotation_euler = (rs.rand()*.5-.25, rs.rand()*.5-.25, rs.rand()*6)
    shoot('coins')
NAMES = {k[3:]: v for k, v in globals().items() if k.startswith('do_')}
if __name__ == '__main__':
    for k in ONLY or NAMES: NAMES[k]()
