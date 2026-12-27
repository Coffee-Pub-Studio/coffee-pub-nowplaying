# The Spell Book theme's pictures

Everything is an original design, modelled and rendered in Blender. Needs `bpy` (Blender as a Python module), numpy, scipy,
scikit-image and Pillow, and Playwright for the stamps. From this folder, with `O` an empty folder:

    node masks.js $O                                         # the symbols, numerals and page ornaments to stamp (fonts from Google Fonts)
    python3 library.py $O land 1 96                          # the room; also port. Last two: scale, samples
    python3 relief.py $O 96                                  # album frame and panel. Last one: pixels per unit
    python3 clocks.py $O 80 dial flip digital key wand
    python3 flybook.py $O 1                                  # ten pictures of one beat of the flying book
    python3 pack.py $O                                       # writes public/themes/art/spellbook-*.webp

`library.py` also writes `library-land.json` and `library-port.json`: where the flames, bottles and window are, for `LAND` and
`PORT` in `public/scenes/spellbook.js`. The Blender helpers come from `tools/tabletop-art.py`.
