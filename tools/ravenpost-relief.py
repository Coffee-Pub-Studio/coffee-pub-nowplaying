# Parchment, wax, stone, ravens and quills for the Raven Post theme, in relief, with the tools of tabletop-frames.py.
# python3 tools/ravenpost-relief.py outdir pixels-per-unit charter rookery scroll card panel frame seal quills ravens
# Needs bpy (Blender), numpy, scikit-image, scipy. The renders are saved as public/themes/art/ravenpost-<name>.webp.
import sys, os, math; W0 = sys.argv[3:]; sys.argv = sys.argv[:3]; HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); exec(open(os.path.join(HERE, 'tabletop-frames.py')).read().rsplit('\nfor k in ARGS', 1)[0])
# ---- a spare sheet of the mapmaker's parchment: ruled in ink, sealed with wax, held down by iron tacks ----
def parch(s, HW, HH, inner, name, B, seal):
    rag = .10*noise(s.sh, .55, .55, 5, 51)+.045*noise(s.sh, .10, .10, 3, 52); o = s.box(HW-.10, HH-.10, .05)+.75*rag+.02; big = noise(s.sh, 1.6, 1.6, 5, 53); fib = noise(s.sh, .02, .16, 2, 54)
    s.z = .07*noise(s.sh, 1.5, 1.5, 2, 55)+.002*fib+.10*step(-.5, 0, o)*(.4+.6*noise(s.sh, .7, .7, 2, 56)); s.ro[:] = .82; e = -o
    s.col = mix(C('#c9a266'), C('#e3c48c'), .5+.25*big); s.col = mix(s.col, C('#a87a40'), .30*np.clip(noise(s.sh, .5, .5, 4, 57)-.5, 0, 1.5)); s.col = mix(s.col, C('#7a4a1c'), .75*step(.42, .0, e+.12*rag*4)); s.col = mix(s.col, C('#2e1608'), .8*step(.10, .0, e))
    ink = np.zeros(s.sh); wob = .022*noise(s.sh, .6, .6, 2, 58); mx, my = HW-B*.42, HH-B*.42; r = s.box(mx, my)+wob; heavy = np.clip(.93+.05*noise(s.sh, .2, .2, 3, 59), .8, 1)
    ink = np.maximum(ink, step(.060, .036, np.abs(r))); ink = np.maximum(ink, step(.034, .016, np.abs(r+.16)))
    # little hatches outside the rule, as round the rooms on the map
    rr = np.random.RandomState(8); per = [(1, 0)]*0; d = 9*np.ones(s.sh); P = []
    for side, ln in (((0, -1), mx), ((0, 1), mx), ((-1, 0), my), ((1, 0), my)):
        q = -ln
        while q < ln:
            ang = rr.rand()*1.2-.6
            for j in range(3): P.append((side, q+j*.085, ang, .16+.09*rr.rand()))
            q += .30
    for side, q, ang, l in P:
        nx, ny = side; tx, ty = -ny, nx; bx = nx*mx*abs(nx)+tx*q; by = ny*my*abs(ny)+ty*q; bx += nx*.07; by += ny*.07; dx, dy = nx*math.cos(ang)+tx*math.sin(ang), ny*math.cos(ang)+ty*math.sin(ang)
        i0, i1 = int((by-.4+s.h/2)*PX), int((by+.4+s.h/2)*PX); j0, j1 = int((bx-.4+s.w/2)*PX), int((bx+.4+s.w/2)*PX); k = np.s_[max(0, i0):i1, max(0, j0):j1]; X, Y = s.x[k]-bx, s.y[k]-by; t = np.clip(X*dx+Y*dy, 0, l); d[k] = np.minimum(d[k], np.hypot(X-t*dx, Y-t*dy))
    ink = np.maximum(ink, .8*step(.034, .012, d))
    if inner is not None: ink = np.maximum(ink, step(.075, .05, np.abs(inner-.10)))
    s.col = mix(s.col, C('#1c0d06'), np.clip(ink*heavy, 0, 1)); s.on = o < 0
    if inner is not None: s.on &= inner > 0
    n, ic = iron(s)
    for a in (-1, 1):
        for b in (-1, 1):
            if seal == (a, b): continue
            nail(s, a*(HW-.40*B), b*(HH-.40*B), .15*B, ic*1.2)
    if seal:   # red wax with a dragon's eye pressed in
        x0, y0 = seal[0]*(HW-.56*B), seal[1]*(HH-.56*B); X, Y = s.x-x0, s.y-y0; g = np.hypot(X, Y); th = np.arctan2(Y, X); R0 = .62*B*(1+.07*np.sin(3*th+1)+.05*np.sin(5*th)+.03*np.sin(9*th)); wax = C('#9c1420'); f = (g-R0); s.on |= f < 0; s.lay(f, .22, wax, 0, .28, .20*B, np.full(s.sh, .05)); s.z -= .10*step(.43*B, .39*B, g)
        eye = np.abs(Y)-.17*B*np.clip(1-(X/(.34*B))**2, 0, 1); s.z += .07*step(.03, -.03, eye)*(np.abs(X) < .36*B); s.z -= .08*step(.03, -.01, np.hypot(X*3.2, Y)-.13*B); s.z += .05*step(.035, .01, np.abs(g-.40*B))
    s.shoot(name)

# ---- Raven Post ----
def poly(X, Y, P):   # signed distance to a polygon, minus inside
    d = np.full(X.shape, 1e9); ins = np.zeros(X.shape, bool); n = len(P)
    for i in range(n):
        (x0, y0), (x1, y1) = P[i], P[(i+1) % n]; ex, ey = x1-x0, y1-y0; t = np.clip(((X-x0)*ex+(Y-y0)*ey)/(ex*ex+ey*ey+1e-9), 0, 1); d = np.minimum(d, np.hypot(X-x0-t*ex, Y-y0-t*ey)); k = ((y0 > Y) != (y1 > Y)) & (X < ex*(Y-y0)/(ey+1e-12)+x0); ins ^= k
    return np.where(ins, -d, d)
def curve(P, n=14):   # a closed smooth outline through points
    P = np.array(P, float); m = len(P); o = []
    for i in range(m):
        a, b, c, d = P[i-1], P[i], P[(i+1) % m], P[(i+2) % m]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
# a raven in flight with a letter, for the seal: x right, y down, about 2 wide
BODY = curve([(-.98, .02), (-.70, -.12), (-.50, -.13), (-.26, -.05), (.10, .02), (.50, .14), (.95, .16), (.88, .30), (.97, .42), (.55, .36), (.15, .34), (-.22, .24), (-.52, .09), (-.72, .04)])
WING1 = curve([(-.18, .02), (-.10, -.42), (.12, -.86), (.52, -1.02), (.42, -.80), (.66, -.76), (.50, -.58), (.68, -.48), (.48, -.32), (.60, -.18), (.38, .10)], 8)
WING2 = curve([(-.24, .0), (-.42, -.40), (-.42, -.78), (-.24, -1.0), (-.20, -.74), (-.04, -.60), (-.06, -.1)], 8)
def raven(X, Y): return np.minimum(np.minimum(poly(X, Y, BODY), poly(X, Y, WING1)), poly(X, Y, WING2)), np.maximum(np.abs(X+.02)-.24, np.abs(Y-.56)-.15)
def paperise(s, o, seed=0, soft=.0):   # the parchment of the frame he liked
    big = noise(s.sh, 1.6, 1.6, 5, 53+seed); fib = noise(s.sh, .02, .16, 2, 54+seed); e = -o; q = o < 0
    z = .07*noise(s.sh, 1.5, 1.5, 2, 55+seed)*(1-soft)+.002*fib+.10*step(-.5, 0, o)*(.4+.6*noise(s.sh, .7, .7, 2, 56+seed))
    c = mix(C('#c9a266'), C('#e3c48c'), .5+.25*big); c = mix(c, C('#a87a40'), .30*np.clip(noise(s.sh, .5, .5, 4, 57+seed)-.5, 0, 1.5)); c = mix(c, C('#7a4a1c'), .75*step(.42, .0, e)); c = mix(c, C('#2e1608'), .8*step(.10, .0, e)); return z, c
def rag(s, seed=0): return .075*noise(s.sh, .55, .55, 5, 51+seed)+.034*noise(s.sh, .10, .10, 3, 52+seed)
def ink(s, k, a=1, col='#1c0d06'): s.col = mix(s.col, C(col), np.clip(k*a*np.clip(.93+.05*noise(s.sh, .2, .2, 3, 59), .8, 1), 0, 1))
def wax(s, x0, y0, R1, seed=0, emblem=True, col='#9c1420', z0=.05):
    X, Y = s.x-x0, s.y-y0; g = np.hypot(X, Y); th = np.arctan2(Y, X)+seed; R0 = R1*(1+.07*np.sin(3*th+1)+.05*np.sin(5*th)+.03*np.sin(9*th)); f = g-R0; s.on |= f < 0; s.lay(f, .36*R1, C(col), 0, .28, .32*R1, np.full(s.sh, z0)); s.z -= .16*R1*step(.72*R1, .64*R1, g); s.z += .07*R1*step(.05*R1, .015*R1, np.abs(g-.65*R1))
    if emblem:   # a raven with its wings open, pressed into the wax
        half = [(0, -.60), (.09, -.57), (.14, -.46), (.10, -.33), (.21, -.30), (.38, -.50), (.62, -.60), (.60, -.42), (.68, -.32), (.57, -.22), (.61, -.10), (.47, -.04), (.46, .08), (.32, .08), (.26, .20), (.13, .18), (.12, .30), (.23, .56), (.08, .50), (0, .60)]
        d = poly(X/R1, Y/R1+.01, half+[(-x, y) for x, y in half[-2:0:-1]]); s.z += .16*R1*step(.015, -.07, d); s.z += .06*R1*step(.02, -.10, np.hypot(X/R1/.11, (Y/R1+.02)/.36)-1)
def frame():
    globals()['iron'] = globals()['iron']; s = R(10, 10); parch2(s, 4.95, 4.95, s.box(3.78, 3.78), 'frame', 1.16)
def panel(): s = R(16, 9); parch2(s, 7.95, 4.45, None, 'panel', .92)
def parch2(s, HW, HH, inner, name, B):   # the same sheet, with the raven pressed into the wax instead of the eye
    global wax_hook; o_shoot = s.shoot; s.shoot = lambda n: (wax(s, HW-.56*B, HH-.56*B, .62*B*1.06), o_shoot(name)); real = R.lay
    parch(s, HW, HH, inner, name, B, (1, 1))
def ringhatch(s, r, n, seed, l0=.16):   # little pen strokes standing out from a circle
    rr = np.random.RandomState(seed); th = np.arctan2(s.y, s.x); g = np.hypot(s.x, s.y); u = (th/TAU*n) % n; i = np.floor(u).astype(int); a = rr.uniform(-.35, .35, n); a = np.repeat(a[::3], 3)[:n] if n % 3 == 0 else a; L = l0*rr.uniform(.6, 1.5, n); t = (g-r); c = (u-i-.5)*TAU/n*r-a[i]*t; return step(.024, .010, np.abs(c))*(t > .02)*(t < L[i])
def charter():   # the round clock: a great sealed charter, 10.8 units across (dial = 10)
    s = R(10.8, 10.8); g = np.hypot(s.x, s.y); th = np.arctan2(s.y, s.x); o = g-5.12+1.25*rag(s, 30); z, c = paperise(s, o, 30); s.z, s.col = z, c; s.ro[:] = .82; s.on = o < 0
    for r, w in ((4.72, .045), (4.60, .018), (3.52, .018), (3.44, .040), (2.62, .014)): ink(s, step(w, w*.55, np.abs(g+.02*noise(s.sh, .8, .8, 2, 58)-r)))
    ink(s, ringhatch(s, 4.74, 240, 5), .8); m = np.abs(((th/TAU*60) % 1)-.5); mn = np.abs((th/TAU*60)-np.round(th/TAU*60))*TAU/60*g; ink(s, step(.026, .012, mn)*(g > 4.42)*(g < 4.6)); ink(s, step(.05, .028, np.abs((th/TAU*12)-np.round(th/TAU*12))*TAU/12*g)*(g > 4.36)*(g < 4.6))
    # twelve feathers in ink and gold leaf
    gold, k = C('#d79a30'), 12; ph = th/TAU*k; n_ = np.round(ph); v = (ph-n_)*TAU/k*g+.05*np.sin((g-1.1)*2.6); u = (g-.92)/1.52; hw = .175*np.clip(u*5, 0, 1)**.6*np.sqrt(np.clip(1-((u-.36)/.64)**2, 0, 1)); inn_ = (u > 0) & (u < 1); d = np.where(inn_, np.abs(v)-hw, 9); odd = (n_.astype(int) % 2 == 0); barb = np.abs(((u*1.52-np.abs(v)*.9)*11) % 1-.5)
    t = step(.0, -.02, d)*odd; s.col = mix(s.col, gold, t*.42); s.met = np.maximum(s.met, t*.25); t2 = step(0, -.02, d)*(~odd); s.col = mix(s.col, C('#7c1d1a'), t2*.30)
    ink(s, step(.016, .006, np.abs(d))); ink(s, step(.13, .03, barb)*(d < 0), .30); ink(s, step(.018, .008, np.abs(v))*(u > -.05)*(u < 1.05))
    ink(s, step(.03, .014, np.abs(g-.86))); ink(s, step(.016, .007, np.abs(g-.78)))
    s.shoot('charter')
def seal():   # one wax seal, for the hours
    s = R(2.4, 2.4); s.on[:] = False; s.z[:] = 0; wax(s, 0, 0, 1.0); s.shoot('seal')
def dark():
    s = R(2.4, 2.4); s.on[:] = False; s.z[:] = 0; wax(s, 0, 0, 1.0, 1.4, True, '#4a2a18'); s.shoot('dark')
def stonework(s, blocks, seed):   # blocks = [(x, y, hw, hh)]
    s.z[:] = -.30; s.col[:] = C('#2a2622'); s.ro[:] = .9; n = noise(s.sh, .10, .10, 5, seed); big = noise(s.sh, 1.2, 1.2, 4, seed+1); rr = np.random.RandomState(seed); w = .02*noise(s.sh, .3, .3, 3, seed+2)
    for x, y, hw, hh in blocks: d = s.box(hw-.035, hh-.035, .09, x, y)+w; k = d < 0; t = rr.uniform(-.18, .18); c = mix(C('#5f584f'), C('#a89c88'), .5+.22*n+.18*big+t); s.lay(d, .26, c, 0, .88, .16, np.zeros(s.sh)); s.z += np.where(k, .022*n+.03*big, 0)
    ms = step(.7, 1.6, noise(s.sh, .5, .5, 5, seed+4))*step(-.02, .10, s.z); s.col = mix(s.col, C('#4a5a2c'), .6*ms)
def rookery():   # the Flip clock: pigeonholes in the raven tower's wall, 20.4 x 12.4 units (dial = 18.8 x 10.8)
    s = R(20.4, 12.4); B = []; H = [(-6.33, -.35), (-3.10, -.35), (1.05, -.35), (4.28, -.35), (7.17, .77)]; rr = np.random.RandomState(3); HW, HH = 9.55, 5.55
    y = -HH; row = 0
    while y < HH-.1:
        h = min([1.05, .95, 1.1, 1.0][row % 4], HH-y); x = -HW-(row % 2)*.9
        while x < HW-.05: w = rr.uniform(1.5, 2.5); x1 = min(x+w, HW); x1 = HW if HW-x1 < .6 else x1; x0 = max(x, -HW); (x1-x0 > .3) and B.append(((x0+x1)/2, y+h/2, (x1-x0)/2, h/2)); x = x1
        y += h; row += 1
    stonework(s, B, 12); out = s.box(HW, HH, .15)+.03*noise(s.sh, .3, .3, 3, 19)
    n = noise(s.sh, .10, .10, 5, 90)
    for i, (x, y) in enumerate(H):   # each hole has a dressed stone surround and a sill, and goes back into the dark
        hw, hh = (1.50, 2.10) if i < 4 else (1.02, .98); d = s.box(hw+.24, hh+.24, .12, x, y)+.012*noise(s.sh, .3, .3, 2, 91+i); s.lay(d, .22, mix(C('#8c8272'), C('#c4b8a0'), .5+.25*n), 0, .85, .12, np.full(s.sh, .22)); s.z += np.where(d < 0, .014*n, 0); q = s.box(hw, hh, .10, x, y); s.z = np.where(q < 0, .28-1.5*step(0, -.16, q), s.z); s.col = np.where((q < 0)[..., None], mix(C('#5a5145'), C('#17120e'), step(0, -.35, q)), s.col)
    nx0, ny0, nw, nh = 0, 3.98, 6.1, .82; e = s.box(nw, nh, .04, nx0, ny0)+.6*rag(s, 20); z, c = paperise(s, e, 20, .3); q = e < 0; s.z = np.where(q, .40+z, s.z); s.col = np.where(q[..., None], c, s.col)
    for a in (-1, 1): nail(s, a*(nw-.35), ny0, .15, C('#4a4b50')*1.2)
    s.on = (out < 0) | q; s.shoot('rookery')
def scroll():   # the Digital clock: a long letter unrolled between two turned rollers, 20.4 x 12.4
    s = R(20.4, 12.4); HW, HH = 8.75, 4.75; o = np.maximum(np.abs(s.x)-HW, np.abs(s.y)-HH+1.0*rag(s, 60)+.05*np.sin(s.x*1.1)); z, c = paperise(s, np.where(np.abs(s.x) < HW-.3, np.abs(s.y)-HH+1.0*rag(s, 60)+.05*np.sin(s.x*1.1), o), 60, .4); s.z, s.col = z+.05*np.sin(s.x*.9+1), c; s.ro[:] = .82; s.on = o < 0
    r = s.box(7.45, 3.98)+.022*noise(s.sh, .6, .6, 2, 58); ink(s, step(.052, .03, np.abs(r))); ink(s, step(.026, .012, np.abs(r+.15)))
    for a in (-1, 1):   # curls: the sheet rolled round each end
        X = (s.x-a*8.72); k = np.clip(1-(X/.70)**2, 0, 1); edge = np.abs(s.y)-HH-.10+.9*rag(s, 70); d = np.maximum(np.abs(X)-.70, edge); q = d < 0; zz = .95*np.sqrt(k)+.03*noise(s.sh, .8, .3, 3, 71); cc = mix(C('#b98f54'), C('#e6c88f'), .5+.25*noise(s.sh, .9, .4, 4, 72)); cc = mix(cc, C('#5a3414'), .8*step(.35, 0, -edge)); s.z = np.where(q, zz, s.z); s.col = np.where(q[..., None], cc, s.col); s.on |= q
        sh_ = np.abs(X+a*.70); s.col = mix(s.col, C('#3a200c'), .55*step(.30, 0, np.abs(s.x*a-8.02))*(s.x*a < 8.02)*(~q))
        for b in (-1, 1):   # turned walnut knobs with a brass collar
            Yk = s.y*b-HH; prof = np.interp(Yk, [-.12, .10, .18, .30, .42, .62, .86, 1.04, 1.16, 1.24], [.42, .42, .52, .52, .30, .46, .50, .36, .16, 0]); d = np.abs(X)-prof; q = (d < 0) & (Yk > -.02) & (Yk < 1.24); br = (Yk < .34); zz = .25+.95*np.sqrt(np.clip(prof**2-X**2, 0, 1)); wd = mix(C('#3a1c0e'), C('#7a4422'), .5+.25*noise(s.sh, .5, .04, 3, 80)); s.z = np.where(q, zz, s.z); s.col = np.where(q[..., None], np.where(br[..., None], C('#d29a3c'), wd), s.col); s.met = np.where(q, br*.9, s.met); s.ro = np.where(q, .32, s.ro); s.on |= q
    s.shoot('scroll')
def feather(name, dark, seed, w=1.0):   # a quill, nib up, 2.6 x 11 units
    s = R(2.6, 11); y, x = s.y, s.x; cv = .20*np.sin((y+5.2)/10.4*math.pi)-.10; X = x-cv; u = (y+1.9)/7.0; rr = np.random.RandomState(seed); hwL = .66*w*np.clip(u*6, 0, 1)**.7*np.clip((1-u)*2.4, 0, 1)**.6; hwR = hwL*.72; hw = np.where(X < 0, hwL, hwR); b = u*7-np.abs(X)*1.15; spl = np.zeros(s.sh)
    for i in range(9): c, sd, L = rr.uniform(.6, 6.6), rr.choice((-1, 1)), rr.uniform(.25, .7); spl = np.maximum(spl, step(.055, .0, np.abs(b-c)-.10*np.clip(np.abs(X)/np.maximum(hw, .01)-(1-L), 0, 1))*(np.sign(X) == sd)*(np.abs(X) > hw*(1-L)))
    ed = np.abs(X)-hw+.035*np.sin(b*9)+.02*noise(s.sh, .06, .06, 2, seed); q = (u > 0) & (u < 1) & (ed < 0) & (spl < .5); s.on[:] = q; bf = np.sin(b*62)*.5+.5; s.z = .10+.16*np.sin(np.clip(np.abs(X)/np.maximum(hw, .05), 0, 1)*math.pi*.8)*.8+.022*bf-.05*spl
    if dark: c = mix(C('#0b0d14'), C('#2c3a5c'), .30+.35*bf*np.clip(np.abs(X)/.6, 0, 1)+.12*noise(s.sh, .5, .2, 3, seed)); s.ro[:] = .38
    else: c = mix(C('#c9c0b2'), C('#fbf6ea'), .45+.4*bf+.1*noise(s.sh, .5, .2, 3, seed)); c = mix(c, C('#b58a5a'), .55*step(.62, 1, u)); s.ro[:] = .6
    s.col = c; r_ = np.interp(y, [-5.35, -5.0, -4.6, -4.2, -1.9, 5.0], [.015, .05, .115, .135, .12, .02]); k = np.abs(X)-r_; m = (k < 0) & (y > -5.35) & (y < 5.05); s.z = np.where(m, .26+np.sqrt(np.clip(r_**2-X**2, 0, 1)), s.z); sh = mix(C('#e6d3ac'), C('#8a6a44'), step(-2, 3, y)) if dark else mix(C('#efe0be'), C('#d8c096'), step(-2, 3, y)); s.col = np.where(m[..., None], sh, s.col); s.on |= m
    tip = step(-4.55, -4.75, y+.06*np.sin(X*20)); s.col = mix(s.col, C('#1a0d08') if dark else C('#8c1418'), tip*m); s.col = mix(s.col, C('#1a0d08'), step(.02, .008, np.abs(X))*(y < -4.45)*(y > -5.1)); s.ro = np.where(m, .4, s.ro); s.shoot(name)
def quills(): feather('raven-quill', True, 5); feather('swan-quill', False, 9, 1.22)
def sweep(s, P, n=60):   # a string of balls: P = [(x, y, z, r)...]; returns the height of their skin, -9 where there is none
    P = np.array(P, float); t = np.linspace(0, len(P)-1, n); o = np.full(s.sh, -9.); i = np.clip(t.astype(int), 0, len(P)-2); f = (t-i)[:, None]; g = lambda j: P[np.clip(j, 0, len(P)-1)]; a, b, c, d = g(i-1), g(i), g(i+1), g(i+2); Q = .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
    for x, y, z, r in Q: q = r*r-(s.x-x)**2-(s.y-y)**2; k = q > 0; o[k] = np.maximum(o[k], z+np.sqrt(q[k]))
    return o
def plume(s, x0, y0, ang, L, w, lift, col, base):   # one laid feather from its root along ang
    c, sn = math.cos(ang), math.sin(ang); u, v = ((s.x-x0)*c+(s.y-y0)*sn)/L, -(s.x-x0)*sn+(s.y-y0)*c; hw = w*np.clip(u*4+.35, 0, 1)**.5*np.sqrt(np.clip(1-np.clip((u-.72)/.28, 0, 1)**2, 0, 1)); d = np.where((u > -.05) & (u < 1), np.abs(v)-hw, 9); k = d < 0; barb = .5+.5*np.sin((u*L-np.abs(v)*1.1)*46); z = base+lift*(.35+.65*np.clip(1-(v/(w+1e-6))**2, 0, 1))+.010*barb+.03*step(.035, .01, np.abs(v)); s.z = np.where(k, np.maximum(z, s.z*0+z), s.z); s.col = np.where(k[..., None], col*(.62+.5*barb*np.clip(np.abs(v)/w, 0, 1)+.25*step(.12, 0, -d))[..., None], s.col); s.on |= k
def raven(name, look):   # an old raven on a perch, seen from the side. look: 1 ahead, -1 over its shoulder, 2 calling
    s = R(10.4, 10.8); s.on[:] = False; s.z[:] = -.5; s.ro[:] = .56; NIGHT, BLUE, VIO = C('#0b0c12'), C('#28365a'), C('#33294e'); rr = np.random.RandomState(6)
    def coat(o, ax, size, ln, seed):   # short overlapping feathers running along ax
        k = o > -8; c, sn = math.cos(ax), math.sin(ax); u, v = s.x*c+s.y*sn, -s.x*sn+s.y*c; u = u+.12*noise(s.sh, .6, .6, 2, seed); best = np.zeros(s.sh); bz = np.full(s.sh, -9.)
        for sh in range(3):   # each pixel looks at the rows that could cover it
            row = np.floor(u/(size*ln))-sh; off = (row % 2)*.5; j = np.floor(v/size+off)+.5-off; lu = (u-row*size*ln)/(size*ln*2.2); lv = v/size-j; ed = lu+(np.abs(lv)*1.7)**2*.45; z = np.where((ed < 1) & (lu >= 0), sh*-.0+(1-sh*.33)*.0+.055*lu*size*1.9-.03*np.abs(lv)*size, -9); on = z > bz; best = np.where(on, ed, best); bz = np.maximum(bz, z)
        s.z = np.where(k, o+np.maximum(bz, 0)+.006*np.sin((u-np.abs(v))*50), s.z); t = .25+.5*best+.18*noise(s.sh, .7, .7, 3, seed+1); cc = mix(NIGHT, mix(BLUE, VIO, .5+.4*noise(s.sh, 1.2, 1.2, 2, seed+2)), t*.8); s.col = np.where(k[..., None], cc, s.col); s.on |= k
    for i, (a, L) in enumerate(((2.28, 3.0), (2.20, 3.3), (2.12, 3.5), (2.04, 3.55), (1.96, 3.4))): plume(s, -1.30+.12*i, 1.95+.06*i, a, L, .40, .16, mix(NIGHT, BLUE, np.full(s.sh, .55)), np.full(s.sh, -.2+.05*i))
    for dx, z0 in ((.75, -.6), (0, .35)):   # legs and toes
        o = sweep(s, [(.1+dx, 1.9, z0, .42), (.22+dx, 2.7, z0, .22), (.12+dx, 3.4, z0, .15), (.18+dx, 4.05, z0, .16)]); toes = [[(.18+dx, 4.0, z0+.1, .16), (.18+dx+a, 4.02, z0+.3, .15), (.18+dx+1.55*a, 4.22, z0+.3, .11), (.18+dx+1.8*a, 4.45, z0+.2, .03)] for a in (-.42, .02, .46)]
        for t in toes: o = np.maximum(o, sweep(s, t, 30))
        k = o > -8; k = k & (o > s.z); sc = .5+.5*np.sin(s.y*30); s.z = np.where(k, o+.015*sc, s.z); s.col = np.where(k[..., None], mix(C('#14141a'), C('#4a4a54'), .25+.4*sc), s.col); s.on |= k
    coat(sweep(s, [(1.55, -2.7, 0, 1.0), (1.35, -1.7, 0, 1.30), (1.05, -.5, 0, 1.72), (.45, .75, 0, 1.70), (-.45, 1.75, 0, 1.22), (-1.25, 2.55, -.1, .68)]), 2.05, .30, .75, 70)
    B = blur(s.z, 5)   # the folded wing: long flight feathers, then three rows of coverts
    base = np.interp(s.x*.45-s.y*.9, [-4, 0, 3], [.55, 1.35, 1.35])
    fl = mix(NIGHT, BLUE, np.full(s.sh, .62))
    for i in range(9): plume(s, -.10-.09*i, .55+.07*i, 2.33-.036*i, 4.15-.30*i, .27, .06, fl*(1-.03*(i % 2)), base-.45+.05*i)
    w1 = sweep(s, [(1.05, -1.45, .35, .62), (.70, -.75, .55, .98), (.05, .15, .60, 1.02), (-.75, 1.05, .45, .80), (-1.35, 1.75, .25, .42)]); coat(np.where(w1 > s.z-.3, w1, -9), 2.28, .42, 1.15, 90)
    w2 = sweep(s, [(1.10, -1.55, .5, .55), (.80, -.95, .72, .80), (.25, -.25, .72, .74), (-.25, .35, .6, .42)]); coat(np.where(w2 > s.z-.1, w2, -9), 2.28, .24, .9, 95)
    m = -1 if look < 0 else 1; hx = 1.75 if m > 0 else 1.45; X = lambda x: hx+(x-1.75)*m   # head, beak, eye
    def horn(o): k = (o > -8) & (o > s.z); s.z = np.where(k, o, s.z); s.col = np.where(k[..., None], mix(C('#0c0c10'), C('#34343e'), .3+.2*noise(s.sh, .3, .05, 3, 33)), s.col); s.ro = np.where(k, .24, s.ro); s.on |= k
    op = .42 if look == 2 else 0; horn(sweep(s, [(X(2.45), -2.98+op*.3, .15, .34), (X(3.2), -2.82+op*.8, .12, .25), (X(3.9), -2.66+op*1.3, .1, .13), (X(4.3), -2.60+op*1.55, .1, .03)])); horn(sweep(s, [(X(2.35), -3.30-op*.1, .2, .47), (X(3.0), -3.32-op*.3, .2, .42), (X(3.7), -3.14-op*.45, .18, .29), (X(4.25), -2.86-op*.5, .15, .14), (X(4.55), -2.58-op*.5, .12, .03)]))
    o = np.maximum(sweep(s, [(X(1.35), -2.35, .1, 1.05), (X(1.70), -3.02, .1, 1.08), (X(1.98), -3.30, .1, .92), (X(2.3), -3.30, .12, .66), (X(2.75), -3.22, .15, .47)]), -9); coat(np.where(o > s.z-.35, o, -9), 2.0 if m > 0 else 1.2, .20, .9, 110)
    B = blur(s.z, 4)+.01
    for i in range(13): a = 1.72+.16*rr.rand()+(0 if m > 0 else -.3); plume(s, 2.35-.17*i, -2.20+.16*(i % 3)-.015*i, a, 1.0, .10, .035, mix(NIGHT, BLUE, np.full(s.sh, .5)), B)
    g = np.hypot(s.x-X(2.22), s.y+3.42); s.lay(g-.235, .05, C('#24262e'), 0, .5, .10, np.full(s.sh, .98)); s.lay(g-.17, .17, C('#1c0e06'), 0, .03, .17, np.full(s.sh, .99)); s.shoot(name)
def r1(): raven('raven-a', 1)
def ravens(): raven('raven-a', 1); raven('raven-b', -1); raven('raven-c', 2)
def card(): s = R(2.8, 4.0); o = s.box(1.32, 1.92, .04)+.62*rag(s, 84); z, c = paperise(s, o, 84, .5); s.z, s.col = z, c; s.ro[:] = .82; s.on = o < 0; r = s.box(1.13, 1.73)+.010*noise(s.sh, .4, .4, 2, 85); ink(s, step(.024, .012, np.abs(r))); ink(s, step(.013, .005, np.abs(r+.075)), .8); s.shoot('card')
for k in W0: globals()[k]()
