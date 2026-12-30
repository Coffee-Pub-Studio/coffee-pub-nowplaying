# The rock themes' pictures

Hi-Fi Den and the 1960s and 70s rock themes that follow it. Everything is an original design, modelled and rendered in Blender.
Needs `bpy` (Blender as a Python module), numpy, scipy and Pillow. From this folder:

    python3 den.py            # Hi-Fi Den's room; add `tall` for the portrait one
    python3 obj.py den_dial den_flip den_digital den_frame den_panel den_reel
    python3 pack.py den den-tall den-dial den-flip den-digital den-frame den-panel den-reel   # writes public/themes/art/hifi-*.webp
    python3 land.py; python3 land.py tall             # Desert Highway's land, then the sky painted behind it
    python3 sky.py land; python3 sky.py land tall
    python3 obj.py road_dial road_flip road_digital road_frame road_panel road_lamp road_van
    python3 pack.py land land-tall van road-dial road-flip road-digital road-frame road-panel road-lamp   # road-*.webp
    python3 dome.py; python3 dome.py tall             # Laser Show's planetarium, then the stars painted behind it
    python3 sky.py dome; python3 sky.py dome tall
    python3 obj.py laser_dial laser_flip laser_digital laser_frame laser_panel
    python3 pack.py dome dome-tall laser-dial laser-flip laser-digital laser-frame laser-panel            # laser-*.webp

The renders go to `out/` (or the folder in `O`). `K=.4 SM=.3` in front makes a small, quick one. `den.py` also writes
`den.json` and `den-tall.json`: where the meters, reels, lamps and the record are, for `WIDE` and `TALL` in
`public/scenes/hifi.js`. `lib.py` holds the Blender helpers. `obj.py` has the objects of all four themes.
