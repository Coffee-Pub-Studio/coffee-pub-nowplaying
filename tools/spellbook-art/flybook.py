# A spell book on the wing: ten pictures of one beat. See README.md.
import sys; ARGS = sys.argv[1:]; sys.argv = ['art', ARGS[0], ARGS[1]]
import os, importlib; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); globals().update({k: v for k, v in vars(importlib.import_module('tabletop-art')).items() if k[:2] != '__'})   # the Blender helpers
from PIL import Image
N = 10; ims = []
for f in range(N):
    reset(300, 260, 5.2); ph = f/N*TAU; up = .30+.72*math.sin(ph); lag = .30+.72*math.sin(ph-.75)
    root = bpy.data.objects.new('root', None); bpy.context.scene.collection.objects.link(root)
    def wing(sd, a0, a1, L, hw, th, lift, m, frill=0):   # a leaf hinged on the spine, bending from angle a0 at the fold to a1 at the edge
        n, k = 26, 14; u = np.linspace(0, 1, n); ang = a0+(a1-a0)*u; x = np.cumsum(np.cos(ang))*L/n; z = np.cumsum(np.sin(ang))*L/n; V = []
        for t in (0, 1):
            for i in range(n):
                for j in range(k): v = j/(k-1)*2-1; V.append((sd*(x[i]-math.sin(ang[i])*(lift+t*th*(1-.5*u[i]))), v*hw*(1+frill*u[i]*.04), z[i]+math.cos(ang[i])*(lift+t*th*(1-.5*u[i]))+frill*.05*math.sin(v*4+f)*u[i]))
        F = []; g = lambda t, i, j: t*n*k+i*k+j
        for i in range(n-1):
            for j in range(k-1): F += [(g(1, i, j), g(1, i+1, j), g(1, i+1, j+1), g(1, i, j+1)), (g(0, i, j+1), g(0, i+1, j+1), g(0, i+1, j), g(0, i, j))]
            for j in (0, k-1): F.append((g(0, i, j), g(0, i+1, j), g(1, i+1, j), g(1, i, j)))
        for j in range(k-1): F.append((g(0, n-1, j), g(0, n-1, j+1), g(1, n-1, j+1), g(1, n-1, j)))
        o = mesh(V, F, m); o.parent = root
    hide, gold, page, page2 = flat('hide', '#6b2016', .45), flat('gold', '#d9a043', .3, .95), flat('page', '#efdcb4', .8), flat('page2', '#e0c690', .8)
    for sd in (-1, 1):
        wing(sd, up-.10, up-.02, 2.0, 1.32, .07, -.06, hide); wing(sd, up+.10, lag+.25, 1.80, 1.20, .26, .02, page2); wing(sd, up+.32, lag+.62, 1.74, 1.18, .02, .28, page, 1); wing(sd, up+.55, lag+1.05, 1.62, 1.16, .02, .26, page, 1)
        for q in (-1, 1): 
            a = up-.03; c = mesh([(sd*(math.cos(a)*r+math.sin(a)*.03*0), q*y, math.sin(a)*r+.03) for r, y in ((2.03, 1.36), (1.55, 1.36), (2.03, .9))]+[(sd*math.cos(a)*r, q*y, math.sin(a)*r-.09) for r, y in ((2.03, 1.36), (1.55, 1.36), (2.03, .9))], [(0, 1, 2), (3, 5, 4)], gold, False); c.parent = root
    root.rotation_euler = (-.95, .12, .42); root.location = (0, -.35-.18*math.sin(ph-.4), 0); shoot(f'fb{f}'); ims.append(Image.open(f'{OUT}/fb{f}.png'))
w, h = ims[0].size; s = Image.new('RGBA', (w*N, h)); [s.paste(i, (w*k, 0)) for k, i in enumerate(ims)]; s.save(f'{OUT}/flybook.png')
