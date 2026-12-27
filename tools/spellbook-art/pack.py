# Turns the renders into the theme's pictures: python3 pack.py outdir      -> public/themes/art/spellbook-*.webp
import os, sys
from PIL import Image
OUT, ART = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/themes/art')
for src, name, size, q in (('library-land', 'library', None, 84), ('library-port', 'library-tall', None, 82), ('flybook', 'flying', None, 86), ('dial', 'dial', (1200, 1200), 86),
                           ('flip', 'flip', (1568, 928), 86), ('digital', 'digital', (1568, 928), 86), ('key', 'key', (162, 504), 90), ('wand', 'wand', (100, 600), 90),
                           ('leather-frame', 'frame', (960, 960), 86), ('leather-panel', 'panel', (960, 540), 86)):
    if not os.path.exists(f'{OUT}/{src}.png'): print('no', src); continue
    i = Image.open(f'{OUT}/{src}.png').convert('RGBA'); i = i.resize(size, Image.LANCZOS) if size else i; i.save(f'{ART}/spellbook-{name}.webp', quality=q, method=4); print(name, i.size)
