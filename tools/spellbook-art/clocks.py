# The clocks of the Spell Book theme, worked in relief like its frame: python3 clocks.py outdir pixels-per-unit {dial|flip|digital|key|wand} ...
import sys, json; WANT = sys.argv[3:]; sys.argv = sys.argv[:3]
from relief import *
from PIL import Image
OUT = ARGS[0]; ENAMEL = C('#0c1c46'); GOLDC = C('#e6b04a')
def stamp(s, name): im = Image.open(f'{OUT}/m-{name}.png').convert('L').resize((s.m, s.n), Image.LANCZOS); return np.asarray(im, 'f')/255
def brass(s, seed=31): return mix(C('#7a4814'), C('#dda04c'), .5+.2*noise(s.sh, .12, .12, 4, seed))
def tool(s, t, deep=.05, wear=None, col=None):   # press a mark into the leather and fill it with gold leaf
    w = 1 if wear is None else wear; s.z -= deep*blur(t, .8); s.col = mix(s.col, GOLDC if col is None else col, np.clip(t*w, 0, 1)); s.met = np.maximum(s.met*(1-t), t*.85*w); s.ro = np.where(t > .4, .32, s.ro)
def medal(s, x, y, r, br, sym):   # a brass medal, enamelled night blue, with the symbol standing up in gold
    g = np.hypot(s.x-x, s.y-y); base = np.full(s.sh, float(s.z[np.unravel_index(np.argmin(g), s.sh)]))
    s.lay(g-r, .16, br, .95, .30, .07, np.maximum(blur(s.z, 5), base)); k = g < r*.84; s.z = np.where(k, s.z-.05, s.z); s.col = np.where(k[..., None], ENAMEL, s.col); s.met = np.where(k, .1, s.met); s.ro = np.where(k, .22, s.ro)
    t = sym*k; s.z += .05*blur(t, 1); s.col = mix(s.col, GOLDC*1.05, t); s.met = np.maximum(s.met, .9*t); s.ro = np.where(t > .4, .3, s.ro)
def dial():
    s = R(10.4, 10.4); r = np.hypot(s.x, s.y); th = np.arctan2(s.x, -s.y); h, c = hide(s, 5); s.z = h.copy(); s.col = c; s.ro[:] = .52; br = brass(s)
    s.col *= (1-.42*step(3.85, 3.6, r))[..., None]; s.col *= (.72+.28*step(0, 2.4, r))[..., None]*(1-.35*step(3.2, 3.8, r))[..., None]
    band = np.abs(r-4.28); s.z += .22*step(.60, .40, band)                                # a raised collar for the braid
    dent = step(.36, .32, band); s.z -= .07*dent; L = TAU*4.28/48; o = np.zeros(s.sh); u = th*4.28; v = r-4.28; ph = u/L*TAU; w = .19
    for sg in (1, -1): y = sg*w*np.sin(ph/2); sl = np.sqrt(1+(w*math.pi/L*np.cos(ph/2))**2); o = np.maximum(o, np.clip(1-(np.abs(v-y)/sl/(w*.42))**2, 0, 1)**.5)
    s.z += .10*o*dent; t = step(.35, .75, o)*dent; s.col = mix(s.col*(1-.45*dent)[..., None], GOLDC, t); s.met = t*.9; s.ro = np.where(t > .4, .34, s.ro)
    tool(s, step(.025, .010, np.abs(band-.46)), .03)
    s.lay(np.abs(r-4.98)-.20, .30, br, .95, .30, .16, np.full(s.sh, .10)); s.z -= .05*step(.03, .012, np.abs(r-4.98)); s.lay(np.abs(r-3.80)-.055, .12, br*1.05, .95, .3, .055, blur(s.z, 4))
    for i in range(48): a = i*TAU/48; nail(s, 4.98*math.sin(a), 4.98*math.cos(a), .052, br*1.15, .95) if i % 4 else nail(s, 4.98*math.sin(a), 4.98*math.cos(a), .10, C('#a30d1e'), 0)
    t = stamp(s, 'dialnum'); s.z += .035*blur(t, 1.2); s.col = mix(s.col, C('#f6cf74'), t); s.met = np.maximum(s.met*(1-t), .55*t); s.ro = np.where(t > .4, .45, s.ro); sym = stamp(s, 'dialsym')
    for i in range(12): a = i*TAU/12; medal(s, 4.3*math.sin(a), -4.3*math.cos(a), .52, br, sym)
    s.on = r < 5.17; s.shoot('dial')
def corners(s, HW, HH, B, br, o):
    for a in (-1, 1):
        for b in (-1, 1):
            X, Y = HW-a*s.x, HH-b*s.y; q = X+Y; sc = .13*B*np.abs(np.sin((X-Y)/B*3.3)); d = np.maximum(np.maximum(o-.05, q-2.05*B), q-1.92*B-sc); s.lay(d, .13, br, .95, .34, .06, np.maximum(blur(s.z, 4), .30)); e = np.abs(q-1.70*B-sc*.8); s.z -= np.where(d < -.05, .05*step(.05, .01, e), 0)
            cx, cy = a*(HW-.60*B), b*(HH-.60*B); g = np.hypot(s.x-cx, s.y-cy); s.lay(g-.25*B, .11, br*1.1, .95, .28, .06, s.z); s.lay(g-.18*B, .17, C('#a30d1e'), 0, .06, .18*B, s.z)
def flip():   # an open book, seen from above
    s = R(19.6, 11.6); HW, HH = 9.3, 5.3; o = s.box(HW, HH, .30); h, c = hide(s, 5); s.z = h; s.col = c*1.05; s.ro[:] = .5; br = brass(s); s.z += .30*np.sqrt(np.clip(1-(1-np.clip(-o/.26, 0, 1))**2, 0, 1)); s.col *= (1-.35*step(.34, .1, np.abs(s.x)))[..., None]; s.z += .10*step(.42, .3, np.abs(s.x))
    line = step(.028, .012, np.abs(s.box(HW-.24, HH-.24, .14)))+step(.02, .008, np.abs(s.box(HW-.32, HH-.32, .10))); tool(s, np.clip(line, 0, 1), .03); tool(s, stamp(s, 'flip'), .05); corners(s, HW, HH, .74, br, o)
    ax = np.abs(s.x); p = np.maximum(np.maximum(ax-8.2, np.abs(s.y)-4.17-.03*np.sin(ax*.5)), .035-ax); k = p < 0; t = np.clip(ax/8.2, 0, 1); arch = .46*np.clip(t/.10, 0, 1)**.55*(1-.46*np.clip((t-.10)/.90, 0, 1)**1.3)+.34   # the leaves rise out of the fold and fall away to the edge
    sheet = noise(s.sh, .012, .012, 2, 61); edge = step(.30, .06, -p); lines = .5+.5*np.sin(np.clip(-p, 0, .4)*TAU/.045)
    col = mix(C('#dcc393'), C('#efdcb4'), .5+.22*noise(s.sh, 1.4, 1.4, 4, 62)); col = mix(col, C('#a87c45'), .35*np.clip(noise(s.sh, .6, .6, 4, 63)-.9, 0, 1)); col *= (1-.62*step(1.0, .0, ax)-.13*step(1.2, 6.5, ax)+.07*np.exp(-((ax-1.5)/.8)**2))[..., None]; col = mix(col, C('#a9854f'), .5*edge*lines)
    s.z = np.where(k, arch+.0025*sheet-.20*edge**1.6-.018*edge*lines, s.z); s.col = np.where(k[..., None], col, s.col); s.met = np.where(k, 0, s.met); s.ro = np.where(k, .8, s.ro)
    ink = stamp(s, 'pages')*k; red = C('#7c1a14'); s.col = mix(s.col, red, ink*.85)
    rx = np.abs(s.x-.16-.05*np.sin(s.y*1.3))-.11; rib = (rx < 0) & (s.y > -4.1) & (s.y < 5.62-.16*np.clip(1-np.abs(s.x-.16)/.11, 0, 1)); s.z = np.where(rib, np.maximum(s.z, .42)+.04+.02*np.cos((s.x-.16)*14), s.z); s.col = np.where(rib[..., None], C('#1b3f86')*(.8+.2*np.sin(s.y*60))[..., None], s.col); s.met = np.where(rib, 0, s.met); s.ro = np.where(rib, .4, s.ro)
    s.on = (o < .05) | rib; s.shoot('flip')
def digital():   # the cover of the book, with a night sky let into it
    s = R(19.6, 11.6); HW, HH, B = 9.3, 5.3, 1.35; o = s.box(HW, HH, .30); h, c = hide(s, 5); s.z = h; s.col = c; s.ro[:] = .52; br = brass(s); s.z += .34*np.sqrt(np.clip(1-(1-np.clip(-o/.28, 0, 1))**2, 0, 1)); mx, my = HW-.68, HH-.68; w = .19
    band = np.zeros(s.sh); lx, ly = 2*mx/round(2*mx/.56), 2*my/round(2*my/.56)
    for a in (-1, 1): band = np.maximum(band, braid(s, 'x', a*my, w, lx)*(np.abs(s.x) < mx-.95)); band = np.maximum(band, braid(s, 'y', a*mx, w, ly)*(np.abs(s.y) < my-.95))
    r = np.abs(s.box(mx, my, .1)); dent = step(.36, .32, r); s.z += -.06*dent+.10*band*dent; t = step(.35, .75, band)*dent; s.col = mix(s.col*(1-.45*dent)[..., None], GOLDC, t); s.met = t*.9; s.ro = np.where(t > .4, .34, s.ro); tool(s, step(.025, .010, np.abs(r-.46)), .03)
    f = s.box(HW-1.36, HH-1.36, .35); k = f < 0; sky = mix(C('#081230'), C('#142a5c'), .45+.22*noise(s.sh, 1.5, 1.5, 4, 71)); s.z = np.where(k, .10+.002*noise(s.sh, .05, .05, 2, 72), s.z); s.col = np.where(k[..., None], sky, s.col); s.met = np.where(k, 0, s.met); s.ro = np.where(k, .3, s.ro); st = stamp(s, 'sky')*k*.75; s.col = mix(s.col, GOLDC, st); s.met = np.maximum(s.met, .6*st)
    s.lay(np.abs(f)-.10, .20, br*1.05, .95, .3, .09, np.full(s.sh, .30)); corners(s, HW, HH, .95, br, o); sym = stamp(s, 'digital')
    for x, y in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'places.json')))['digital']: medal(s, x, y, .52, br, sym)
    s.on = o < .05; s.shoot('digital')
def key():    # the hour hand. 10 dial units to the unit, the middle of the clock at y = 0, pointing up
    s = R(1.8, 5.6); s.y = s.y-.1; g = C('#ffd98a')*(1+.06*noise(s.sh, .1, .1, 3, 3))[..., None]; n = np.zeros(s.sh); s.z[:] = 0; s.on[:] = False
    def add(d, h, col=g, met=.45, ro=.3, bev=.09): s.on |= d < 0; s.lay(d, h, col, met, ro, bev, s.z*.6)
    x, y = s.x*.82, s.y; add(np.maximum(np.abs(x)-.085, np.maximum(-2.62-y, y-1.2)), .16)
    b = np.maximum(np.abs(x-.30)-.27, np.abs(y+2.14)-.31); b = np.maximum(b, -(np.maximum(np.abs(x-.52)-.12, np.abs(y+2.14)-.075))); b = np.maximum(b, -(np.maximum(np.abs(x-.30)-.045, np.abs(y+1.93)-.10))); b = np.maximum(b, -(np.maximum(np.abs(x-.30)-.045, np.abs(y+2.35)-.10))); add(b, .10, bev=.04)
    for yy, hw, hh in ((-2.68, .13, .10), (-1.66, .15, .055), (-1.52, .12, .04), (.52, .15, .05), (.68, .20, .07), (.84, .14, .04)): add(np.maximum(np.abs(x)-hw, np.abs(y-yy)-hh), .20, bev=.05)
    for a, q in ((-.36, 1.52), (.36, 1.52), (0, 2.06)): add(np.abs(np.hypot(x-a, y-q)-.285)-.088, .19)
    add(np.hypot(x, y-1.62)-.20, .24, bev=.08); add(np.hypot(x, y-1.62)-.13, .16, C('#a30d1e'), 0, .06, .13); add(np.hypot(x, y-2.46)-.09, .18)
    add(np.hypot(x, y)-.27, .20); add(np.hypot(x, y)-.17, .10, g*.8); s.shoot('key')
def wand():   # the minute hand
    s = R(1.0, 6.0); s.y = s.y-1.05; g = C('#ffd37a')*np.ones(s.sh+(1,)); x, y = s.x*.68, s.y; s.on[:] = False; grain = noise(s.sh, .5, .012, 3, 5); wood = mix(C('#c79a66'), C('#f3ddb4'), .5+.2*grain)
    def add(d, h, col, met=.45, ro=.28, bev=.09): s.on |= d < 0; s.lay(d, h, col, met, ro, bev, s.z*.5)
    q = np.clip((y+3.75)/4.1, 0, 1); hw = .045+.075*q+.012*np.sin(y*9+x*16)*q; add(np.maximum(np.abs(x+.025*np.sin(y*2.1)*(1-q))-hw, np.maximum(-3.72-y, y-.5)), .17, wood, 0, .38, .09); s.z += np.where(s.on, .03*np.sin(y*17+x*24), 0)
    gh = .125+.03*np.sin((y-.45)*5.2); add(np.maximum(np.abs(x)-gh, np.maximum(.42-y, y-1.60)), .22, wood*.72, 0, .4, .12); s.z += np.where((np.abs(x) < gh-.02) & (y > .5) & (y < 1.5), .02*np.sin(y*46+x*30), 0)
    for yy, w, hh in ((-3.70, .085, .06), (-2.6, .10, .03), (-1.2, .13, .035), (.42, .17, .06), (1.62, .18, .06)): add(np.maximum(np.abs(x)-w, np.abs(y-yy)-hh), .24, g, bev=.05)
    add(np.hypot(x, y-1.76)-.13, .2, C('#2f6fd8'), 0, .06, .13); add(np.hypot(x, y)-.20, .24, g, bev=.1); add(np.hypot(x, y)-.12, .10, C('#a30d1e'), 0, .06, .12); s.shoot('wand')
for k in WANT: globals()[k]()
