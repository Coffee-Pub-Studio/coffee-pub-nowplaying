# Make a Now Playing theme pack

Copy everything below the line (---) and paste it into your AI assistant, then say what you want, for example:
"a complete theme called Spooky Season: a misty moonlit night, pumpkin clocks and a spooky tune on the hour".

---

You are helping me make a **theme pack** for Now Playing (also called Mantel), a full-screen music display that runs on
TVs, tablets and picture frames. While music plays it shows the album art and the song; the rest of the time it shows a
clock, photos, weather and so on. The owner of a Now Playing server uploads the pack as a .zip in Settings > Themes. It is
checked against the rules below before it installs, so follow them exactly.

**A complete theme has exactly one of each part**, all designed together:

| Part | What it is | In the pack |
|---|---|---|
| Background | the full-screen scene | one `background` item |
| Analogue clock | a round face with hands | one `face` item |
| Flip clock | the same clock as flip cards | one `face` item with `"time": "flip"` |
| Digital clock | the same clock in figures | one `face` item with `"time": "digital"` |
| Frame | the border round the album art and photos | one `frame` item |
| Panel | the surface behind the clock, song info, lyrics, weather and other widgets | one `panel` item |
| Chime | the music and animation on the hour, half and quarter | one `chimes` function, shared by all three clocks |

Make all seven unless I ask for less (a pack with only some parts still installs). Never put two of the same part in one
pack: a second look is a second theme, so make it a second pack. Don't reuse a part of another theme either.

If I have not said what I want, ask me first: the theme's name, my name (as author), and the place, season or mood it
should have. Then write every file in full, with no placeholders or "rest unchanged". At the end, tell me to put the
files in one folder named after the pack id, zip that folder, upload the zip in Settings > Themes, press Preview there,
and then pick the theme on Settings > Profile > Theme.

## 1. Pack layout

A pack is a folder holding `theme.json` and its .js files (optionally README.md and LICENSE). Nothing else: no images,
fonts, sound files or sub-folders. Embed images and fonts as `data:` URIs inside the .js, or better, draw everything in
SVG or on a canvas.

`theme.json`:

```json
{
  "id": "spooky-season",
  "name": "Spooky Season",
  "author": "Coffee Pub",
  "version": "2.0.0",
  "license": "CC0-1.0",
  "description": "An example of a complete theme: a misty moonlit night, three pumpkin clocks (hands, flip cards and digital) that share one chime, and a smoked glass album art frame and panel with cobwebs in the corners.",
  "artStyle": "standard",
  "items": [
    { "kind": "background", "id": "night", "label": "Spooky Season", "file": "night.js" },
    { "kind": "face", "id": "pumpkin", "label": "Spooky Season", "file": "clocks.js", "chimes": true },
    { "kind": "face", "id": "pumpkin-flip", "label": "Spooky Season Flip", "file": "clocks.js", "time": "flip", "chimes": true },
    { "kind": "face", "id": "pumpkin-digital", "label": "Spooky Season Digital", "file": "clocks.js", "time": "digital", "chimes": true },
    { "kind": "frame", "id": "web", "label": "Spooky Season", "file": "web.js" },
    { "kind": "panel", "id": "candle", "label": "Spooky Season", "file": "candle.js" }
  ]
}
```

- `id` (pack and item): lowercase letters, digits and dashes, max 40. File names: lowercase, ending in `.js`.
- `name`, `author`, `version`, `license`: required text, max 60 characters each. `description`: max 300; say what is in
  the theme, because Settings shows it.
- `label` (max 40): name the parts after the theme, and add Flip and Digital for those two clocks, as above. List the
  analogue clock first: it is the one people get until they pick another.
- `"chimes": true` on all three clocks.
- `"time": "flip"` or `"time": "digital"` on the clocks that show the time in figures instead of hands.
- `"artStyle"` (optional) suggests how the album art is shown while music plays: `standard` (Album Cover), `lp` (LP
  Record), `picture` (Picture Vinyl), `cassette`, `cassette-art` (Picture Cassette), `8track`, `cd`, `cd-art` (Picture
  CD), `zune` (Digital Player) or `phone`. It is only a suggestion. **Frames only show on `standard`**, so a complete
  theme uses `standard`.
- At most 30 items, 40 files, 200 KB per file, 1 MB per pack.
- Each item's full id is `<pack id>/<item id>`, e.g. `spooky-season/pumpkin`. Its file must register **exactly** that
  id, written out as one plain string (`NPFace.register('spooky-season/pumpkin', ...)`), because the checker looks for
  it. In CSS class names the `/` is written `--`: `html.face-spooky-season--pumpkin`, `html.af-spooky-season--web`.
- **One file can register several items.** Put the three clocks in one file so they share the drawing helpers and the
  chime. Give the background, the frame and the panel a file each.
- In Settings, uploaded packs are listed together under "Theme packs", with a small live preview of the Now Playing
  screen: the framed album art, the clock and the song info side by side over your background. The theme should be
  recognisable at that size (about 300 pixels wide).

## 2. Rules every theme follows

The checker rejects a pack that breaks any of these:

- No network: no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, and no URLs to other sites
  anywhere outside comments (only `http://www.w3.org/...` SVG namespaces). No CSS `@import`.
- Every file stands on its own: no `import`, `importScripts`, `<script>`, `<iframe>`, `<object>`, `<embed>`.
- No `eval`, `new Function`, `Function(...)`, or `setTimeout`/`setInterval` with a string.
- No `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, `document.write`, `window.open`,
  `postMessage`, service workers, and never change `location`.
- Don't touch `NP_THEMES` or `NP_SCENE_LIST`.
- The checker reads the file as text, comments included, so don't write these names in a comment either.
- Use only what this document describes. The built-in themes have drawing helpers of their own (`window.NPSpring` and
  the like), but they are not there when your pack runs.
- The file must be valid JavaScript (plain ES5-style functions are safest; some displays are old Android TV WebViews).

House rules (not machine-checked, but follow them):

- **Only original work or public domain.** Never copy copyrighted characters, logos, artwork, fonts or melodies
  (no film, TV, game or pop-song tunes), and don't imitate a living artist's or a studio's recognisable style.
  Public-domain folk tunes and carols are fine.
- **Scope your CSS.** Every rule starts with `html.face-<pack>--<item>` (faces) or `html.np-std.af-<pack>--<item>`
  (frames), and every id or class you invent is prefixed with something unique to your pack, so you never restyle
  anything else. Keyframe names too.
- **Go for full detail.** Design for a normal TV or tablet: rich scenes, layered animation and effects are welcome,
  so don't hold back for weak hardware. Just avoid waste (draw static things once, don't create new objects or
  re-run canvas `filter`/`shadowBlur` every frame). Slower devices are handled by the Performance setting below,
  which is the only place to simplify.
- **Honour the Performance setting.** Every display has one (Settings > Profile > My Displays; a
  `?perf=full|balanced|light` link overrides it for testing):
  - **Full**: every effect and animation, 30 frames a second. This is what you design for.
  - **Balanced**: `K.lite` / `E.lite` / `opts.lite` is true and `html` has the class `lite`. The core runs scenes at
    18 frames a second, drops frosted-glass blur and slows the progress bar and tile swaps. Your part: draw fewer
    particles, skip blur and heavy shadows (`.lite …` CSS rules), keep the look.
  - **Light**: everything in Balanced, plus `html` has the class `light` and backgrounds hold still. A drawn scene
    gets one frame and then stops, so it must look good frozen (no half-faded sprites). An own-DOM scene gets
    `opts.still` = true: render one good frame and start no timers or animation loops. Stop CSS animations with
    `html.light …` rules (`animation: none`).
- Keep text off the art: the display shows the time, date and weather itself.
- **Nothing lines up with anything else.** Every widget can move. Both screens (Now Playing and Idle) use layouts
  the owner picks (Single, Dual, Big Left, Big Right, Big Left + Split, Big Right + Split, Hero, Triple, Corners, Full + Corners, Full + Crawls, Quadrants, or a Custom one the owner draws), made of slots, and the
  owner chooses what goes in each slot: clock, album art, song info, lyrics, weather, fact cards, calendars, photos, news,
  sports, stocks or nothing. Slot sizes change with the layout, and the screen may be landscape or portrait. So a background never knows where any widget will be (the
  clock is just one example), and a face, frame or panel never knows what is behind it. Don't draw a spot, hole,
  table, wall, frame or spotlight meant for any widget, and don't put the scene's one important detail where a widget
  might cover it. Make the background work as a whole picture with anything on top of it anywhere, and make each
  face, frame and panel look right on its own, at any size, over any background.
- The background may be the person's own photos: test your clocks, frame and panel over a bright photo (snow, sky), a dark
  one and a busy one. See-through parts need enough dark tint of their own behind text and hands.
- **Make one set of pieces and use it everywhere.** If the theme has a pattern background or a cast of objects, let the hour marks,
  the frame's corners and the panel use the same pieces in the same colours, drawn with more depth than the background so they
  stand out from it (a shadow, an edge, a highlight).
- To wrap a pattern of tiles or scales round a dial without squashing it, use the angle as x and `Math.log(radius)` as y (both in
  radians): every tile keeps its shape and just gets smaller towards the centre.
- Draw a natural thing in several kinds, not one stamped twelve times: twelve different leaves, each with its own veins, blotches
  and lean, look real where twelve copies look like clip art. Build a landscape in layers from far to near, each a little less
  hazy, with patches of sun and cloud shadow over it.
- If a round object spins, keep its highlights and shadow in a separate layer on top that stays still. Light that turns with the
  object is what makes it look like a sticker.
- For neon or anything that glows, draw the line three to six times in widening, fainter strokes with a pale thin one on top. It
  looks like light, costs nothing, and needs no SVG `filter` or animated `box-shadow`.
- Parts are also drawn small, in the Settings previews. Inside an SVG animate `scale` and `rotate`, not `translate` in px,
  and put an element with `backdrop-filter` before any masked elements beside it, or it can draw wrongly at small sizes.

### What makes a theme good

These come from building the themes that ship with the app, and from what the people who use them liked:

- **One idea, carried through every part.** Pick a place, a material and a small cast, and use them everywhere. A pine
  forest at night becomes clocks cut from a mossy log, a glass frame with a sprig of pine along it, a bark-edged panel,
  and an owl who wakes on the hour. The same colours and the same twelve hour marks (blossoms, lamps, crystals) on all
  three clocks make them one family.
- **Not cartoonish.** Avoid flat clip-art shapes, thick black outlines, bright primary colours and smiley faces. Build
  things from light: gradients, soft shadows, a consistent light source, texture, haze between near and far, uneven
  natural shapes. Small and finely drawn beats big and simple. (A comic-strip theme is fine when that is the idea.)
- **Glass first for the frame.** Glass is the most popular frame: a clear or lightly tinted pane with blur behind it,
  a fine bright edge, and the background showing through. Start there and add the theme as fine detail on the border.
  Use an opaque frame only when the material is the whole point (wood, wool, wrapping paper).
- **Art hugs the edges.** On panels and frames, keep drawings tight in the corners and along the edges. On a panel, song
  titles start near the top left and the song times sit about 4.5vmin from the bottom corners, so anything reaching
  further in gets covered or makes the text hard to read. On a frame, keep it on the border, off the album cover.
- **Nothing crosses the clock's rings.** The rim, the minute ring and other circles stay clean and unbroken: no
  ornament, card, bubble or picture sits half over a ring line. Put decoration fully inside a band or fully outside it,
  and leave a clear band for the hour marks. (Hands sweep over the dial, and a chime's moving parts may pass.)
- **The time reads first.** From across a room, the hands or figures must stand out against the dial at once: strong
  contrast, no busy art behind them, plain readable numerals.
- **A plain theme is a good theme.** The idea can be as small as one material and one line. If you go quiet, keep one
  detail and repeat it: a fine brass rim on the clock, the same brass line just inside the panel's edge, and nothing
  else. Leave a part undecorated rather than fill it.
- **Quiet most of the day.** The theme hangs in a living room for hours. Slow, small background movement; save the big
  moment for the chime.

## 3. Backgrounds (`"kind": "background"`)

Full-screen scenes behind the now-playing screen and the idle clock. Register a function that builds the scene:

```js
NPScene.register('spooky-season/night', function (VW, VH, K) {
  // VW x VH = the screen in "units"; the short side is always 900 units, so layouts work at any size.
  return {
    bg: '#1d0f33',                   // optional page colour behind everything
    defs: '<linearGradient id="ssSky">...</linearGradient>', // optional SVG <defs> content
    svg: '<rect .../>',              // static SVG markup, painted once, behind everything (viewBox 0 0 VW VH)
    drawBack: function (c, t, dt, E) {}, // optional canvas just above the svg (moving clouds, water)
    over: '<path .../>',             // optional static SVG above drawBack (foreground silhouettes)
    light: true,                      // optional: a daylight scene; the page dims it about half as much
    draw: function (c, t, dt, E) {}  // optional canvas on top of the dimming scrim (lights, stars, snow, sparks)
  };
});
```

- Both canvases are cleared and pre-scaled to units every frame; `t` = seconds since start, `dt` = seconds since
  the last frame. 30 frames a second (18 in Balanced); paused while hidden. In Light performance only one frame is
  drawn, so the scene must look good still.
- `E = { key: 'np' | 'am', d: display settings, lite, port (true = portrait), VW, VH }`.
- `K` kit: `VW, VH, s` (pixels per unit), `port`, `lite`, `rng(seed)` (repeatable random 0-1),
  `sprite(color, a0, mid)` (a cached soft glow image), `glow(c, x, y, r, color, alpha)` (draws a soft glow),
  `twinkle(c, list, t)` (twinkling stars: list of `{x, y, r, c}`), `fireworks(o)` (returns `draw(c, t, dt)`;
  `o = {area:{x,y,w,h}, y0, colors:['#rrggbb'], every:[min,max], size, lite}`; draw it with
  `c.globalCompositeOperation = 'lighter'`).
- A scene that follows the clock or the calendar (a sunset, a midnight show) should read the time from
  `window.NPClockNow ? window.NPClockNow() : new Date()`: a Date in the owner's own time zone. Ask it a few times a second at
  most, not every frame.
- The page dims the scene behind the text with a scrim; anything in `draw` stays bright above it.
- Advanced: an own-DOM scene registers an object instead: `{ mount(host, opts), unmount(), update(opts) }`, where
  `host` is an empty full-screen div you fill and `opts = {id, key, d, lite, still, port, W, H, VW, VH, s}`. Use this
  for WebGL or something the two canvases cannot do. `unmount` must remove everything and stop all timers. `light: true` works on the
  object too.

### Animated wallpaper and shader backgrounds (like the built-in Lava Lamp)

Both kinds work in a pack. Pick the simplest that does the job:

- **Animated wallpaper** (drifting clouds, water, falling snow, twinkling lights, a slow pan): use the drawn scene
  above. `drawBack` and `draw` run every frame, so the whole picture can move; the core handles the frame rate,
  pausing, Lite, Light and dimming for you.
- **Still water that mirrors a scene**: paint everything above the shore upside down on a small canvas, then copy it to the
  water in thin rows (1 unit high far off, 5 close by), each shifted a little by a slow `Math.sin`. It looks like a real
  reflection, and moving things (fireworks, lights) are mirrored for free.
- **A sea that rolls**: one small WebGL shader and one repeating 512-pixel wave picture (red and green = slope, blue = height) make
  convincing open water. For each pixel below the horizon work out the spot on the water (`distance = eye height / pixels below the
  horizon`), add up three or four samples of the picture at different sizes moving at different speeds, plus a few long sine swells,
  and use that slope to mirror the sky colour and the moon or sun. Draw it on one WebGL canvas that you keep for the life of the page,
  and copy it into `drawBack` with `drawImage`. Land goes over it as a see-through picture. Include a still picture for screens
  without WebGL, and in Light mode (`E.still`) draw once more when the pictures have loaded.
- **Light that comes and goes on a painted scene**: make the picture twice, dull and sunlit, lay one on the other and change only
  the top one's opacity, in small steps every second or so. While `html.ev-hour` is set, let it rise to full.
- **A picture that follows the day, for almost nothing**: an own-DOM scene can be two still pictures of the same view in different
  light (morning, noon, evening, night), one fading over the other by the real time, checked twice a minute. Movement is then a
  few small elements that only change `opacity` and `transform` in CSS (a spark on the metal, a patch that brightens). No canvas
  and no frame loop, so it stays smooth on slow displays.
- **Glow without blur**: a neon line or a blade of light is a dozen strokes on the same path, wide and faint to narrow and bright, with
  a white one on top. It looks like a blur filter, and costs next to nothing to turn or move.
- **A visitor**: something small that looks in every five or ten minutes (a robot who polishes a mark, a bird that lands) keeps a clock
  alive for years. Run its frame loop only while it is there, and send it away when a chime starts.
- **A background that answers the clock**: listen for `animationstart` on `document`. When `event.target.closest('#clockface [data-h]')`
  finds a mark, a chime has just played that hour's note, so light up something in the scene in the same direction. Remove
  the listener in `unmount`, and leave it out when `opts.still`.
- **Shader or full custom backgrounds** (lava lamp, liquid colour, plasma, neon fields, anything in WebGL): use an
  own-DOM scene. Here the core only gives you the empty `host` div, so you take over what it normally does:
  - Make one `<canvas>` filling `host` at `W` x `H` CSS pixels, with a backing size of up to 1.5x the device pixel
    ratio (1x, or even half size, in Lite).
  - Run your own `requestAnimationFrame` loop that skips frames while `document.hidden`, and draws at 30 frames a
    second (18 when `opts.lite`).
  - `opts.still` (Light performance): draw one good frame and start no loop.
  - Dimming: own-DOM scenes get no scrim, so darken your own output by the owner's "Background dimming",
    `opts.d[opts.key + 'BgDim']` (0 = none, default 0.5; e.g. multiply your colour by `1 - dim * 0.8`).
  - `update(opts)` is called when settings change without a rebuild: re-read `lite`, `still` and the dim value.
  - WebGL can be missing or lost: if `getContext('webgl')` returns null, draw a simple 2D-canvas version (slow
    gradients) instead of a blank screen; listen for `webglcontextlost` (call `preventDefault()`) and rebuild on
    `webglcontextrestored`.
  - `unmount()`: cancel the animation frame, remove listeners, release the GL context
    (`gl.getExtension('WEBGL_lose_context')?.loseContext()`) and empty `host`.
  - Keep shaders cheap enough for a TV's GPU: a few octaves of noise, no loops over hundreds of items per pixel.

```js
NPScene.register('my-pack/goo', {
  mount: function (host, o) {
    var cv = document.createElement('canvas'), gl = cv.getContext('webgl'), raf = 0, last = 0, t = 0, me = this;
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    host.appendChild(cv); this.cv = cv; this.gl = gl; this.o = o;
    var k = Math.min(window.devicePixelRatio || 1, o.lite ? 1 : 1.5); cv.width = o.W * k; cv.height = o.H * k;
    if (!gl) { /* draw a 2D gradient fallback on cv.getContext('2d') and return */ return; }
    // ... compile a full-screen quad + fragment shader with uniforms u_t, u_res, u_dim ...
    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (document.hidden) { last = 0; return; }
      if (ts - last < 1000 / (me.o.lite ? 18 : 30)) return;
      t += last ? (ts - last) / 1000 : 0; last = ts;
      // gl.uniform1f(uT, t); gl.uniform1f(uDim, me.o.d[me.o.key + 'BgDim'] ?? 0.5); gl.drawArrays(...);
    }
    if (o.still) frame(performance.now()), cancelAnimationFrame(raf); else raf = requestAnimationFrame(frame);
    this.stop = function () { cancelAnimationFrame(raf); };
  },
  update: function (o) { this.o = o; },
  unmount: function () {
    if (this.stop) this.stop();
    var x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    if (this.cv) this.cv.remove();
  }
});
```

## 4. Clocks (`"kind": "face"`)

A theme has three clocks: analogue, flip and digital. They share the materials, the twelve hour marks and the chime, so
write them in one file. The core keeps the time, shows the weather, puts the panel behind the clock and plays your
chimes. You draw the face.

### The analogue clock

The core also turns the hands, runs the second hand, and shows the digital time:

```js
NPFace.register('spooky-season/pumpkin', {
  dial: function (K) { return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%">...</svg>'; },
  analog: function (K) { return '...hour marks...' + K.handsSteel(); },
  tick: function (date, K) {},   // optional, every second
  css: '...',                    // optional, scoped rules
  snow: { hour: 30, half: 10 },  // optional: snowflakes over the face during a chime (gold: true adds gold sparkles)
  digital: false,                // optional: hide the core's digital time on this face (default: shown)
  weather: false,                // optional: hide the core's weather on this face (default: shown)
  chimes: function (C) { return { hour: fn, half: fn, quarter: fn, strike: { gap: 1, fn: fn } }; }
});
```

- **dial** (optional): a static layer in `#dial`, a circle (`inset: 8%`, round, frosted by default). The weather and
  digital time sit on top of it. To draw your own full dial, clear the default look in css:
  `html.face-<pack>--<item> #dial { inset: 2%; background: none; box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none; }`
  The theme's panel shows as a thin ring round your dial. If your clock has a case of its own, you can drop that ring
  from the panel's css: `html.face-<pack>--<item> .np-panel#clockface { background: none; box-shadow: none;
  -webkit-backdrop-filter: none; backdrop-filter: none; }` (list all three clocks).
- **analog**: SVG content (no `<svg>` wrapper) in a 0-100 box, centre (50, 50), 12 o'clock at the top. It must
  contain the three hands drawn **pointing at 12**, with ids `hhour`, `hmin`, `hsec`; the core rotates them about
  (50, 50). Give hour marks `data-h="0"` to `"11"` (0 = 12 o'clock) so chime cues can pulse them.
- `K` kit (all in the 0-100 box): `pol(r, deg)` -> `[x, y]` on a circle (deg clockwise from 12); `f(n)` rounds to 2
  decimals for markup; `minuteTicks(r1, r2, color, opacity, width)`; `hourBars(y, hMajor, hMinor, width, fill, edge)`
  (12 bars with `data-h`); `handsSteel()` (complete steel hour, minute and second hands with a brass cap);
  `secHand(color)` + `capHub()` (a second hand and cap: `secHand` opens a group that `capHub` closes, so always use
  them as a pair, after your own hour and minute hands); `defs()` (gradients `gBrass`, `gSteel`, `gCap`, `gBall`,
  `gBallA` are always available as `url(#gSteel)` etc.); `lite`.
  Your own hands: `<g class="hlow"><g id="hhour" class="hand">...</g><g id="hmin" class="hand">...</g></g>` then
  `K.secHand('#ff8264') + K.capHub()`.
- Your own gradient or element ids must start with a prefix unique to your pack.
- The core puts a drop shadow on the hands (`#analog .hlow` and `.hhigh`) that turns into a grey smudge round the middle of a pale dial. Give
  your face its own: `html.face-<pack>--<item> #analog .hlow { filter: drop-shadow(.3px .6px .4px rgba(0,0,0,.4)); }` (SVG units).
- **Cut and folded paper** is easy to get right in flat shapes: pile up sheets, each with its own colour, a soft shadow on the sheet
  behind and a thin pale line on the edge that faces the light. Cut each sheet's opening a little wider than the one behind and the clock
  becomes a deep box with a scene at the back. For a fold, split the shape along the crease and give the two sides a light and a
  darker tone; ten such triangles make a folded star, a handful a crane. Clip whatever moves to the opening, so that it comes out
  from behind the paper.
- **Small solid things** (sweets, buttons, coins, shells) look far more real as a height map than as SVG gradients. Once, when the
  face is drawn: for each pixel of a small canvas work out a height (a dome or a bevel from the distance to the shape's edge,
  plus ridges or grain), take its slope from the neighbouring pixels, light it from the top left with a soft highlight, and use
  `canvas.toDataURL()` in an SVG `<image>`. About 200 pixels square is plenty; keep the result in a variable so it is made once. It works for a
  background too: folds of cloth, flowers or shells seen from above, laid round the edges with a calm middle.
- **Digital time and weather.** The core puts two text blocks on every round face, over your dial and under the
  hands: `#aweather` (`.wt` big temperature with `.wic` icon, `.wsub` details line) sits centred in the upper part
  of the face (about 29% from the top, up to 34% wide), and `#digital` (`.dtm` time with `.dap` AM/PM, `.ddt` date)
  sits centred in the lower part (about 63% from the top). The owner can turn each off per profile ("Show digital
  time", "Show weather on the clock"), so your face must look complete without them. Plan your dial around those
  two zones: keep busy art, cut-outs and moving objects out of them, or move the text to a clear spot of your
  design with `html.face-<pack>--<item>.face-analog #aweather { top: 62%; color: ... }` (and `#digital`). The core's
  text is light with a dark shadow: on a pale dial give both a dark `color` and `text-shadow: none`. If text
  over your face can't work (a busy scene, or the face shows the time its own way), set `digital: false` and/or
  `weather: false` in the register call and the core hides them on your face whatever the owner picked.
- Animation hooks during a chime: the element hit by a cue gets the class `evp` for one animation, so style
  `.yourmark.evp { animation: ... }` (with a prefixed class; the marks are in `#analog` on the round clock and in `#dial`
  on the other two, so leave those ids out and one rule serves all three). While any chime plays the page has
  `html.clock-ev` plus `ev-hour`, `ev-half` or `ev-quarter`, and `--ev-dur` on `:root` holds the song's length
  (for example `animation: pk-door var(--ev-dur) ease-in-out 1`).
- **A dial that is alive.** `dial` may hold a `<canvas>` you draw yourself: water, a sky, a fish tank behind glass. Start your
  own `requestAnimationFrame` loop from `tick(date)`, find the canvas by its id on every frame and stop when it is gone,
  size it from `offsetWidth` times the device pixel ratio, and skip frames as for shader backgrounds (30 a second, 18 with
  `html.lite`, one still picture with `html.light`, nothing while `document.hidden`). To let things on the canvas answer the
  chime, give the marks with `data-h` an invisible animation on `.evp` with a name of your own and listen for `animationstart`
  on `document`: it fires on every cue, and `event.target.getAttribute('data-h')` says which mark. Keep the picture darker
  and quieter than the hands: light hands with a dark edge read over anything that moves.
- A digital clock's figures may be drawn on such a canvas too (from the time `tick` gives you; leave `data-d` out). They must
  be readable from across a room, and settle within a few seconds when the minute changes.

### The flip and digital clocks

These are the two face items with `"time": "flip"` and `"time": "digital"` in theme.json. They sit on a wide plate you
draw, made of the same material as the round face, and use the same `chimes` function, so all three play the same songs.
They register with `dial`, `css`, `tick`, `weather`, `snow` and `chimes` like the round face, but never `analog`.

```js
NPFace.register('spooky-season/pumpkin-digital', {
  dial: function (K) { return '<svg viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%">...</svg>'; },
  face: function (K) { return '<div class="pkd"><b data-d="0"></b><b data-d="1"></b>:<b data-d="2"></b><b data-d="3"></b> <i data-ap></i><p data-date></p></div>'; },
  digit: function (n, K) { return '...numeral n...'; },
  css: '...', chimes: sameChimes
});
```

- **dial**: the plate behind the time, an SVG with `viewBox="0 0 188 108"` that fills `#dial`. The core clears the default
  dial look for you. Put twelve marks with `data-h` round its edge, clockwise: 0 top middle, 3 right, 6 bottom middle,
  9 left. Chime cues pulse them just like the marks on a round face. Keep the middle, roughly x 15-173 and y 15-93, calm
  and plain for the time.
- **Flip** (`"time": "flip"`): the core draws and turns the cards; no `face` or `digit`. Dress them in css: `.fl` (the row),
  `.fc` (a card), its halves `.u` and `.fu` (top), `.l` and `.fb` (bottom), `.fcol i` (the colon dots), `.fc.fapc` (AM/PM).
- **Digital** (`"time": "digital"`): `face` is your layout. The core fills `data-d="0"` to `"3"` (the four figures; the
  first is empty for a one-figure hour, and `#timeface` then has the class `h1`), `data-ap` (AM/PM) and `data-date`.
  `digit(n)` returns one numeral, 0 to 9: SVG shapes or plain text. If `data-d` sits on an SVG `<g>`,
  return SVG content. `tick(date)` can move extras, such as a line that fills through each minute.
  Don't draw the figures as an old seven-segment LED clock; give them the theme's own character.
  One line per figure is enough for a rich numeral: draw the same path several times on top of itself, each time with a
  thinner stroke in another colour, and it becomes nested stripes, a tube or a carved channel.
- **Make the three clocks relatives, not copies.** Take the lettering, colours and hour marks from the round face, then give
  Flip and Digital one idea each that a dial can't have. Two that work well: a small picture on each flip card (one
  `background-image` per card with `.fl > :nth-child(1)`, `(2)`, `(4)`, `(5)`; the colon is 3 and AM/PM is 6; give both
  halves `background-size: 100% 200%` and put the top half at `50% 0`, the bottom half at `50% 100%`, so the picture splits at the
  hinge), and a scene that follows the clock's own hour from `tick(date)` (morning, day, evening, night). Over a picture
  the figures need a thick outline, and they must read at every hour, by day and by night.
- Size everything with `calc(var(--art) * 0.2)` (`--art` is the clock's width). When weather is on, a one-line
  `#aweather` sits at the bottom of the plate and the page has `html.has-wx`. The core lifts the time for it
  (`html.face-time.has-wx #timeface { bottom: 20%; }`); set your own amounts so both sit inside your plate, as the
  example in section 7 does. Check the clock with weather on and off,
  and with a one-figure and a two-figure hour. Weather is the only extra the core adds here (`weather: false` hides it).
- The weather line is cut with an ellipsis when it is long, so to hang something outside its box (a speech bubble's tail) use
  `overflow: clip` with `overflow-clip-margin: 60px`.
- The digital clock's `data-date` is optional; the core puts no date on the flip clock, but your `tick` can.
- Minute marks round a rectangular plate look right when each lies on the line from the middle at its real angle (minute x 6
  degrees) and runs between two round-cornered rectangles, one inside the other. The 2, 4, 8 and 10 then land in the corners.
- A flip clock doesn't have to flip. To let the figures arrive another way (slide up, drop in, fade), hide the core's halves
  (`.fc .h`, `.fc::after { display: none; }`) and in `tick` read each card's figure from its `.u span`; when it changes, put your own
  element in the card, bring it in and push the old one out. Give the card `overflow: hidden`. No figure means a one-figure hour.
- Something that keeps time with the tune (a puzzle solving, a door opening bit by bit) works best in steps: give the clock a
  few invisible elements with ids, cue them from the notes (`s.cue(t, '#pkstep3')`), and take one step on each `animationstart`.
  Work out where things stand from the clock's own time in `tick`, so a page that has just loaded is right at once.
- Look at 1:11, 10:09, 12:58 and 12:34: no figure, date or weather line should touch
  the twelve marks or the edge of its window. Text over a textured or shaded drawing needs a light colour with a dark outline
  (in SVG: `stroke` with `paint-order: stroke`).
- Give the figures something of the theme to be made of (carved through a pumpkin, printed on old paper, bulbs in a sign, piped in icing),
  rather than a themed font on a plain plate, and let one part of the drawing count the seconds.
- One picture can run across all four flip cards or all four figures (one wide `background-image` or SVG `pattern`, each part
  showing its own slice), and it can change with the hour from `tick(date)`. On figures filled with a picture, a thick pale
  outline is what makes them readable, whatever the picture.
- Figures can also be holes: `color: transparent; -webkit-background-clip: text; background-clip: text` with a picture (darkened by about
  half) as the `background-image` shows it through the numbers of a pale card, and two small `filter: drop-shadow`s, one light and one
  dark, make the cut edge. Turn the filter off in `html.lite`.
- A face can keep going through the hour, not only on it: a picture that is painted, a candle that burns down, a glass that fills. Work
  out how far along it is from the time in `tick(date)`, so it is right after a reload, and keep the finished state up while
  the hour's chime plays (`html.ev-hour`) before starting again.
- If a picture takes long to draw (more than about 20 ms on a computer; a TV is many times slower), draw it in small pieces with
  `setTimeout` between them, keep the canvas, and only add to it.
- A crowd of small people or animals reads best as one flat, inked silhouette each: draw every figure once per view (side, front, back) to
  its own small canvas, then only move, scale and flip those pictures along slow paths, the far ones smaller and drawn first. Give
  them different coats, skin tones, sizes and speeds, and a faint upside-down copy for a reflection. Draw fewer in `lite`.
- A figure can be written instead of switched: keep each numeral as one path, and move the thing that writes it (a skater, a pen, a
  chalk) along that path with `getPointAtLength` while `stroke-dashoffset` uncovers the line behind it. Finish in two or three
  seconds, and show the finished figures at once when the page loads.
- When something hangs and sways (a mitten on a line, a sign), put the `transform` that places it on an outer `<g>` and the swaying
  animation on an inner one. A CSS animation replaces the `transform` attribute of the same element, so it would fly off to the corner.
- The marks can do more than chime: `tick(date)` can keep the one for the current hour lit.
- The twelve marks can be one continuous scene instead of twelve separate objects: a skyline, a coast or a hedge that runs round
  the dial and joins up with itself, with its high points at the hours. Draw it twice, plain and lit, and give each hour a
  `data-h` group that shows only its own slice of the lit one, fading out before the next hour so no seam shows.
- The plate can be an object instead of a plain board (the side of a drum, a jar, a barrel). To make it look round, space things
  across it by the sine of their angle so they crowd at the sides, let its bands sag a little in the middle, and shade both sides.
- Figures drawn as one stroke can write themselves when they change: `pathLength="100"`, `stroke-dasharray: 100 200`, and an
  animation of `stroke-dashoffset` from 100 to 0. Keep it to about a second, and let only the figure that changed do it.
- Something may change slowly through the hour and reset with the hour's chime (a tide that creeps in, a candle burning down):
  set a CSS variable from the minutes in `tick(date)`. Keep it clear of the digital time and weather at both ends.
- A tune need not keep a steady beat. Notes that come a little sooner each time (each gap about 5% shorter) sound like something
  rolling, spinning or falling. Work the note times out once and build both the song and the `@keyframes` percentages from the same
  list, and the moving thing passes each hour mark exactly on its note.
- For a second hand that isn't a hand (a marble in a channel, a boat, a comet), leave `#hsec` as an empty `<g>` and put an element in
  `dial` with a 60-second linear CSS rotation, its `animation-delay` set from the seconds in `tick`. It glides, and costs almost nothing.
- Let the thing that counts the seconds be something that really measures or moves by itself: a tape measure that slides out of its
  case a mark a second (nought at the tip, so the number at the mouth of the case is the second), a candle, a filling glass. One
  long picture in a box with `overflow: hidden`, moved by a 60-second linear CSS animation, is all it takes.
- To send something along a path in time with the tune (a needle sewing round the edge, a train), use `offset-path: path('...')` and
  write the `offset-distance` keyframes from the note times, so it reaches each hour mark on that mark's note. A line that appears
  behind it is a second copy of the path inside a `mask` whose `stroke-dashoffset` uses the same keyframes.
- For a wave of light that runs round the dial or across the plate, lay a brighter copy of the pattern over the dial and show it
  through a soft `mask-image` (`conic-gradient` for a round dial, `linear-gradient` for a plate). Move the masked box and move the
  copy inside it the opposite way, so the picture stays put and only the light travels. Keep the hour marks above it.
- The three clocks' styles are all on the page at once, so if they share one css function, give any keyframes that differ between
  them different names, or the last clock's will win.
- When the marks themselves take part in the show (leaves that fall, flakes that melt), let them go on the beat, and land each one
  back on its own hour by the end, so the clock is whole again.
- For something that crosses the plate during a chime (bats, birds, a sleigh), add plain HTML elements after the dial's
  `<svg>` and move them with percentages, shown only under `html.clock-ev`. They pass behind the time, so it stays readable.

### A clock made of the listener's own album covers (optional)

Any of the three clocks can show covers from the listener's own music. Register `covers` beside the other functions:

```js
covers: function (urls, o) { /* put them into elements your dial, face or analog drew */ },
```

- The core calls it when the clock goes up and whenever the covers change. `urls` = up to 60 picture addresses, shuffled,
  no cover twice. `o.tiles` = 1, 9 or 25, how many the listener likes to see; `o.big` = the first cover in full size (for
  one large picture); `o.ease` = true when you should crossfade or flip to the new ones instead of jumping.
- **`urls` can be short or empty** (someone new, or no music server). Always draw a few plain sleeves of your own and use
  them in the gaps: put one as a second `background-image` under each cover, so a cover that is loading or missing never
  leaves a hole. Don't let one cover touch itself.
- Covers come in every colour. Put a dark wash over them (`background: var(--covers-overlay)` is the one the listener
  chose), and give figures and marks a dark outline as well as a shadow. Try all-white, all-black and very busy covers.
- For the chime, give the element that holds them `data-tiles`: the cue `'tiles'` adds the class `tglow` to it for you to
  animate, and the cue `'reshuffle'` brings a new set through `covers` with `o.ease` true.

### Special dates (optional)

A theme tied to a day can have a moment of its own: a countdown at the end of December 31, a different song on the day.
`tick(date)` gets the clock's own date and time every second (the owner's time zone), so use that, never `new Date()`. Keep
what it says in a variable if your `chimes` need it, turn the moment on with a class on `html` that starts with your prefix, and
turn it off again from `tick` too. The clock must still show the time within half a minute, and look normal the rest of the
year. Try it by opening the display with `?clockat=2026-12-31T23:59:30`, which starts the clock at that moment.

### Chime animation (make it a little show)

The animation is half of a chime, and it also plays with the sound off. Make it interesting and about the theme, not
a flickering dot or a glow on every hour mark:

- **Things that move.** Objects that travel around or across the face (a sleigh circling the rim, a bat looping past
  the hands, a train running along the edge), a door or shutters in the dial that open to reveal something (a
  cuckoo, a dancer, a jack-o'-lantern) and close again, a character that pops up, spins or waves, a curtain, a
  rising moon, falling leaves. Draw these as extra elements in your `analog` or `dial` markup, hidden or parked
  until the chime, with ids you can target.
- **Line it up with the music.** Plan the motion on the song's timeline. Big events (the door opening, the object
  setting off) start on a note: put a cue `'#yourElementId'` on that note so it gets `evp` at exactly that moment,
  and give its `.evp` animation a length that matches the phrase. Smaller hits (a mark lighting, a bounce) go on
  the strong beats with cues `0`-`11`, `'hour'` or `'pos'`. Motion that spans the whole song keys off
  `html.clock-ev.ev-hour` and `var(--ev-dur)`, with keyframes that come back to rest at 100% so nothing is left
  half-open when the chime ends.
- **Move on the beat.** Give a looping movement (marching, tapping sticks, a bounce) a length of exactly one beat of the song, and
  start it on a beat, so it stays in step to the end.
- **Scale it.** The hour gets the full show, the half a shorter version, the quarter a small gesture (a peek, a
  wiggle).
- **All three clocks need a show.** An animation written for the round face has nothing to move on the wide plate, so
  give the plate its own version (the bat crosses it, the owl sits on its edge), or at least light the marks.
- Stay inside the face and don't cover the hands or figures for long. Use `.lite` rules to drop blur and heavy
  shadows from the animation, and stop long-running motion with `html.light` rules.

### Chime music (how sound works)

No sound files. Every note is synthesised in the browser from a note list, in shared instrument voices, so a song is
a few lines of code. `C` is the chime kit:

- `var s = new C.Seq();` then:
  - `s.note(t, voice, note, len, vol, cue)`: play `note` (`'C4'`, `'F#5'`, `'Bb3'`) at `t` seconds for about `len`
    seconds at `vol` (0.1-0.3 is normal; keep it under 0.4). `cue` is optional (below). It works for the voices and for the
    sounds that have a pitch.
  - `s.hit(t, drum, vol, len)`: a drum hit or a sound without a pitch (`cue` goes on a separate `s.cue`).
  - `s.shake(t, count, gap, vol)`: sleigh-bell jingles.
  - `s.cue(t, cue)`: an animation cue with no sound.
  - `return s.done(minSeconds)` at the end of every song.
- For `note`: `bell`, `tower` (big church bell), `glock`, `vib` (vibraphone), `marimba`, `soft`, `epiano`, `piano`,
  `kantele` (a plucked northern harp), `zither` (steel strings that ring over a wooden box; good for a waltz: one low note, then two quiet chords near 0.03), `guitar` (a steel-string acoustic; rings for up to 3 seconds, good for picked chords), `musicbox` (a plucked steel comb: sweet and plain; slow the last bars down, as if the spring
  runs out), `bass`, `wah` (a wah-wah guitar; quiet chops of about 0.16 seconds, `vol` 0.04 to
  0.06, make a groove), `rim` (a finger round a wine glass; swells in slowly, so give it 1 second
  or more), `flute` (wooden; holds its note, so give it the length you want to hear), `gtr` (distorted power chord),
  `synth` (an early-eighties synth: bright and short for a melody, or low for a bass line), `strings` (a soft string machine
  that holds its note; keep each note of a chord near 0.05), `uke` (a ukulele string: strum a chord by starting its notes about
  0.02 seconds apart, each near 0.05), `pan` (a steel drum),
  `concertina` (a squeezebox; holds its note, so give it the length you want to hear), `whale` (a whale far off, with its echo;
  a note from D3 to G3, 2 seconds or more),
  `brass` (an orchestra's trumpets and trombones: bright and bold; a fanfare near 0.25, chords near 0.1), `timp` (a kettledrum; D2 or A1),
  `warp` (engines winding up: give it D2 and the seconds until they let go), `zap` (two blades of light meet; frequency 1, `len` = how long they stay locked), `bolt` (a far-off laser shot; frequency 1, about 0.16 seconds, `vol` 0.04),
  `horn` (an alphorn: warm brass that slides up into place; best from C4 to G5, 0.4 seconds or longer),
  `cello` (a warm bowed string; holds its note, best from C3 to B4 for a slow tune),
  `organ` (a drawbar organ through a turning speaker, holds its note; near 0.055 for each note of a chord), `conga` (a conga drum: `f` is the pitch of the skin, about 165 low and 232 high; `len` under 0.1 is a slap; near 0.3),
  `lead` (a singing, sustained electric guitar that slides up into each note; near 0.12. `f` can be `[from, to]` in Hz for a bend, and quiet repeats 0.75 seconds apart make an echo),
  `twang` (a surf guitar: a bright string with tremolo and a spring echo; best from A2 to B4, for a lively tune),
  `hoot` (an owl; a note around G4 suits it) and `chirp` (a bird; its note is `[fromHz, toHz]`, e.g. `[3300, 4300]`,
  about 0.1 seconds long).
- For `hit`: `kick`, `snare`, `crash`, `stick`, `brush`, `shaker` (an egg shaker, or a closed cymbal; near 0.06), `needle` (a needle set down on a record: a thump, then the crackle of the groove for `len` seconds), `cowbell`, `gate` (an eighties gated snare), `pop` (a champagne cork), `boom` (a firework far off), `shutter` (a camera's click), `wind` (winding film on: small ratchet clicks for `len` seconds), `rustle` (dry leaves in a gust: rises and falls over `len` seconds), `clink` (two glass marbles touching; lay it quietly under a `glock` note), `roll` (a marble rolling in a bowl for `len` seconds, quicker and higher towards the end), `card` (a photo or playing card put down on a table), `splash` (something light dropped in a pool, with a few bubbles; `len` about 1.5), `surf` (a wave running up a beach and sliding back over `len` seconds, about 5; pair it with something that rises and falls on the dial).
- A drum roll is a run of quiet `snare` hits about 0.05 seconds apart, growing from `vol` 0.03 to 0.06. A march is a `snare` on
  every beat with lighter taps between, and a soft `kick` under it.
- `C.voices` lists them all; `C.n('A4')` gives Hz.
- `C.bars([[['C4', 1], ['E4', 1], ['G4', 2]], [...]])` turns bars of `[note, beats]` (4 beats a bar) into
  `[note, startBeat, beats]` triples; multiply beats by your beat length in seconds.
- Cues pulse the face in time with the music: `0`-`11` (the mark with that `data-h`), `'all'` (every mark), `'hour'`
  (the current hour's mark), `'pos'` (a quarter's mark: 3 or 9), `'#yourElementId'` (any element on your face),
  `'shake'` (gives `#dial`, `#analog` and `#timeface` the class `rkhit`; write the shake yourself in css, e.g.
  `html.face-<pack>--<item> #analog.rkhit { animation: ... }`).
- A cue restarts the animation of what it hits. For something that should change once and stay changed until the song ends (a
  picture coming up, a lamp staying lit), give that part of the mark its own id, cue the id as well as the mark
  (`s.cue(t, '#pkm3')`) and end its keyframes in the changed state with `animation-fill-mode: both`. The core clears it all
  when the chime is over, so its resting style must look the same as the last keyframe.
- Each song function gets `info = { hour: 1-12, pos: 3 | 9 }`. Return songs for `hour`, `half` and `quarter`.
- **Lengths.** A chime is a short signal, not a song to listen to:

  | Song | Aim for | Hard limit |
  |---|---|---|
  | hour | 10-30 seconds (plus the hour count) | 45 seconds |
  | half | 4-10 seconds | 20 seconds |
  | quarter | 1.5-5 seconds | 8 seconds |

  The core cuts a theme's song off at the hard limit, so anything past it is never heard. With `ownCount: true` the
  hour limit is 60 seconds, counting included.
- `strike: { gap: seconds, fn: function (s, t) { s.note(t, 'bell', 'E3', 2, 0.25, 'hour'); } }` is one stroke of
  the hour count; when the owner turns on "Chime the Hour" the core plays it once per hour after your hour song.
  If your hour song already counts the hour itself, return `ownCount: true` instead.
- Only original melodies or public-domain tunes.

### Writing good chimes

- **How the owner hears them.** Each profile's Clock settings have "Chime Frequency" (on the hour, hour and half
  hour, or every quarter hour), "Play Sounds" (off by default), "Play Animations" and "Chime the Hour". So your quarter song may play four times an
  hour for years, in a living room, and the animation cues also run with the sound off.
- **One idea, three sizes.** Write a short motif (a theme's signature, 4-8 notes) and build all three songs from it:
  the hour song is the full statement, the half is a shorter answer, the quarter is a two- or three-note tag. They
  should sound like the same clock.
- **Pleasant, not an alarm.** Stay in a comfortable middle range (roughly C3 to C6), avoid harsh repeated high
  notes and sudden loud hits. Let the last note ring out and fade rather than stopping dead.
- **An echo gives a place its size.** Play each note of the tune again about 1.3 seconds later at a quarter of the volume, and
  once more fainter still, and leave gaps between phrases for it. Put cues only on the first one.
- **Keep the mix clean.** A melody voice plus at most one or two supporting parts (bass, a soft chord, light drums).
  Notes that sound together should add up to well under 0.5 volume; lower each voice when you stack them.
- **Fit the theme.** Choose voices that match it (`tower`/`bell` for a village, `vib`/`marimba`/`piano` for jazz,
  `gtr` + drums for rock, `glock` for a toy or winter feel). Folk-tune style is fine; a recognisable copyrighted
  tune is not.
- **Write the song and the animation together** (see Chime animation above): cues on the notes where something
  should happen, so the motion and the music land together.
- **Hour count.** Make your `strike` a single low, clear stroke (bell or tower) with a `gap` of about 1 second, so
  twelve strokes stay short.
- The Preview links in Settings > Themes play the hour, half and quarter songs with their animations. Tell me to try them
  on all three clocks.

## 5. Frames (`"kind": "frame"`)

The border around the album cover on the now-playing screen (Album Cover style) and round photos. Done mostly with CSS.
Start from glass (section 2, "What makes a theme good"):

```js
NPFrame.register('my-pack/pane', {
  css: 'html.np-std.af-my-pack--pane #art-wrap { padding: calc(var(--art) * 0.085); border-radius: calc(var(--art) * 0.04); background: linear-gradient(145deg, rgba(255,255,255,0.24), rgba(150,180,200,0.12) 45%, rgba(255,255,255,0.18)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 6vmin rgba(0,0,0,0.5), inset 0 0 0 0.15vmin rgba(255,255,255,0.4); }\n' +
       'html.np-std.af-my-pack--pane #artph { inset: calc(var(--art) * 0.085); }\n' +
       'html.np-std.af-my-pack--pane #affront { display: block; inset: 0; }\n' +
       'html.lite.np-std.af-my-pack--pane #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(40,50,60,0.86); }\n',
  front: function (K) { return '<svg viewBox="0 0 100 100">...fine detail on the outer 8.5 units...</svg>'; }, // optional
  back: function (K) { return '<svg ...>...</svg>'; },                                                        // optional
  photo: { pad: 0.02, css: '...' }                                                                           // below
});
```

- `#art-wrap` is the square the cover sits in; `var(--art)` is its size, so size everything from it. `#art` is the
  cover image and `#artph` its placeholder: when you add padding, give `#artph` the same inset.
- `#affront` (over the cover) and `#afback` (under it) are your decoration layers, filled with `front`/`back`
  markup; they are hidden until your CSS gives them `display: block`. `#afcap` holds the album title as text if you
  want a caption (Polaroid style). `#art-wrap::before` and `::after` are free for you.
- Glass is `backdrop-filter: var(--glass-blur)` over a see-through gradient, with a thin light inner edge. Tint it with
  the theme's colour, and keep the tint light enough that the background shows.
- Balanced and Light: add `html.lite.np-std.af-<pack>--<item>` rules that drop blur and heavy shadows. Without
  blur, glass needs a nearly solid background instead.
- Shared colours you may use: `--glass-bg`, `--glass-blur`, `--glass-sheen`, `--glass-shadow` (frosted glass),
  `--woodH` / `--woodV` (walnut grain), `--artglow` (the cover's average colour as `r, g, b`, e.g.
  `rgba(var(--artglow), 0.5)`).
- `K = { id, lite, rng(seed) }`.
- **Photos.** The same frames go round photos (the Photo widget and the Photos background, from one big photo to a
  wall of small ones), so give your frame a `photo` look too. It is CSS only, written against two placeholder classes:
  `.np-photo` is one framed photo (its padding is the border, set for you: don't set padding or size) and
  `.np-photo-img` is the picture inside it. `.np-photo::before` / `::after` are free for a small decoration (a bow, a
  cobweb). Inside, `var(--pb)` is the border width and `var(--rad)` a corner radius that suits the photo's size.
  `pad` is the border width as a share of the screen's short side (0.01 to 0.03 looks right; default 0.012), the same
  on every photo; `bottom` makes the bottom border that many times wider (about 3.4 for an instant-photo print).
  `edge: true` leaves a single photo that fills the whole screen without a frame, which suits a see-through frame.
  Add `.lite .np-photo` rules that drop blur and big glows. A frame without `photo` gets plain soft corners on photos.

## 6. Panels (`"kind": "panel"`)

The surface behind a widget: the clock's round (or rectangular) backing, the Song Info and Lyrics boxes, the Weather
box, and each Fact Card, Events card and News, Sports or Stocks card. Every widget takes the panel of the profile's theme, so one panel styles them all, from a small card to a tall lyrics box. A panel is CSS only, written against the
placeholder class `.np-panel` (the display rewrites it to every surface):

```js
// Smoked plum glass, warm along the bottom edge as if a candle stood behind it. Dark enough for white text.
NPPanel.register('spooky-season/candle', {
  css: '.np-panel { background-color: rgba(24,12,34,0.62); background-image: linear-gradient(0deg, rgba(255,150,60,0.22), transparent 26%);' +
       ' -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur);' +
       ' box-shadow: inset 0 0 0 0.15vmin rgba(255,190,120,0.45), 0 1.6vmin 4vmin rgba(0,0,0,0.45); }\n' +
       '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(24,12,34,0.9); }\n'
});
```

- Set only how it looks: `background`, `border`, `box-shadow`, `backdrop-filter`, a subtle `color`. Never set size,
  padding, position, `border-radius` or `display`: the surface already has its layout (and the clock is round).
- The text on a panel is white, so keep the panel dark or strongly tinted enough to read white text on.
- **Drawings hug the edges.** Put them in as small background images (SVG `data:` URIs) pinned to the corners, e.g.
  `background-size: 13vmin 13vmin; background-position: right bottom, right top`, with the detail within about 4vmin of
  the edge. Leave the top left corner clear: song titles often start there.
- The clock's backing is a circle for the analogue clock, so corner drawings are cut off there. Give it a plain version:
  `html:not(.shape-rect) .np-panel#clockface { background-image: none; }`.
- A picture frame (`border-image` on `::before`) must never reach under the text, and the cards for News, Events, Weather and
  facts can be small. Write its size as `calc(var(--k) * 3)` instead of `3vmin`, and add `NPPanel.rim(3, 3)` after your own rules
  in `css` (how far the frame reaches in, top and sides): the frame then gets thinner with a small card and the text keeps clear.
- `.np-panel::before` / `::after` are free for a small decoration. Position them with `position: absolute` (they are placed
  against the panel) and `z-index: -1` (behind the text). `.lite .np-panel` rules for Balanced and Light (no blur).
- A light panel (paper, parchment, linen) needs dark ink in every widget, whose own colours are made for dark panels. Set
  `color`, `text-shadow: none`, `--fg`, `--muted`, `--dim`, `--accent` (a colour dark enough to read), `--bar-rest`, `--up` and
  `--down` on `.np-panel:not(#clockface)`, then darken what is left: `.np-panel #album`, `.fk`, `.fctx`, `.fsub`, `.flab`, `.wtx`, `.whl`
  and `#wave .bar:not(.played)`. Leave `#clockface` dark: another theme's clock may have light figures.
- Shared colours: `--glass-bg`, `--glass-blur`, `--glass-sheen`, `--glass-shadow` (frosted glass). A dark tinted glass is a
  good default here too.

## 7. A complete example

This is the whole Spooky Season theme, one of every part (its `theme.json` is in section 1 and `candle.js` in section 6).
It passes the checks and runs. It is kept short to show how the pieces fit, so follow its structure, but **go much further
in the drawing**: richer scenes, finer detail, more texture, and a chime show on the wide plates too.

`night.js`:

```js
// Haunted Night: a full moon behind drifting mist, stars, and two lines of dark hills. No detail sits anywhere special,
// because clocks, album art and text can cover any part of it.
NPScene.register('spooky-season/night', function (VW, VH, K) {
  var R = K.rng(9), stars = [], mist = [], i;
  for (i = 0; i < (K.lite ? 40 : 90); i++) stars.push({ x: R() * VW, y: R() * VH * 0.55, r: 0.8 + R() * 1.4, c: '#fff6d8' });
  for (i = 0; i < (K.lite ? 5 : 12); i++) mist.push({ x: R() * VW, y: VH * (0.66 + R() * 0.24), r: 180 + R() * 200, v: 5 + R() * 9 });
  function hill(y, h, step, fill) {   // a soft ridge from edge to edge, at any screen shape
    var d = 'M0 ' + VH + 'V' + Math.round(y), x, y2;
    for (x = 0; x < VW; x += step) { y2 = y - R() * h; d += 'Q' + Math.round(x + step / 2) + ' ' + Math.round(y2) + ' ' + Math.round(x + step) + ' ' + Math.round(y); }
    return '<path d="' + d + 'V' + VH + 'Z" fill="' + fill + '"/>';
  }
  return {
    bg: '#120a22',
    defs: '<linearGradient id="ssSky" x2="0" y2="1"><stop offset="0" stop-color="#0d0820"/><stop offset=".6" stop-color="#2c1a48"/><stop offset="1" stop-color="#54305a"/></linearGradient>' +
      '<radialGradient id="ssHalo"><stop offset="0" stop-color="#f6e6c0" stop-opacity=".5"/><stop offset="1" stop-color="#f6e6c0" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ssMoon" cx=".4" cy=".35"><stop offset="0" stop-color="#fffbe9"/><stop offset="1" stop-color="#d9c79c"/></radialGradient>',
    svg: '<rect width="' + VW + '" height="' + VH + '" fill="url(#ssSky)"/>' +
      '<circle cx="' + VW * 0.78 + '" cy="170" r="260" fill="url(#ssHalo)"/><circle cx="' + VW * 0.78 + '" cy="170" r="62" fill="url(#ssMoon)"/>' +
      hill(VH * 0.8, 120, 320, '#1c1030'),
    drawBack: function (c, t) {   // the mist drifts between the hills and wraps round
      mist.forEach(function (m) { var w = VW + m.r * 2; K.glow(c, (m.x + t * m.v) % w - m.r, m.y, m.r, '#b9a6d8', 0.13); });
    },
    over: hill(VH * 0.92, 90, 230, '#0c0618'),
    draw: function (c, t) { c.globalCompositeOperation = 'lighter'; K.twinkle(c, stars, t); c.globalCompositeOperation = 'source-over'; }
  };
});
```

`clocks.js`:

```js
// Three pumpkin clocks in one file: hands, flip cards and digital. They share the lamps, the colours and the chime.
// On the hour a bat flies once round the clock while the lamps light up note by note.
// Original drawing and original tunes (no copyrighted music).
(function () {
  var ID = 'html.face-spooky-season--pumpkin', FLIP = ID + '-flip ', DIGI = ID + '-digital ';
  var GRAD = '<radialGradient id="ssSkin" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#f29a3e"/><stop offset=".6" stop-color="#d9681c"/><stop offset="1" stop-color="#8f3a0c"/></radialGradient>';
  var BAT = '<path d="M0 0C-1 -1.6 -3 -2.6 -6 -2C-5 -1 -5 0 -5 1C-3.6 .2 -2.4 .6 -1.6 1.8L0 .9L1.6 1.8C2.4 .6 3.6 .2 5 1C5 0 5 -1 6 -2C3 -2.6 1 -1.6 0 0Z" fill="#1b0b02"/><path d="M-1 -2L-.4 -1.2H.4L1 -2L1.1 .8Q0 3.4 -1.1 .8Z" fill="#1b0b02"/>';

  function lamp(h, x, y, K) { return '<g data-h="' + h + '" class="sslamp"><circle cx="' + K.f(x) + '" cy="' + K.f(y) + '" r="2.3" fill="#3a1503"/><circle class="ssglow" cx="' + K.f(x) + '" cy="' + K.f(y) + '" r="1.5" fill="#ffd24a"/></g>'; }

  // ---- the round clock ----
  function dial() {   // under the weather, the digital time and the hands
    var ribs = [12, 25, 38].map(function (r) { return '<ellipse cx="50" cy="50" rx="' + r + '" ry="45.6" fill="none" stroke="#7a2f08" stroke-opacity=".28" stroke-width=".9"/>'; }).join('');
    return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%"><defs>' + GRAD + '</defs>' +
      '<circle cx="50" cy="50" r="48" fill="#5b2307"/><circle cx="50" cy="50" r="46" fill="url(#ssSkin)"/>' + ribs + '</svg>';
  }
  function analog(K) {   // hour marks, the bat (hidden until the chime) and the hands
    var s = K.minuteTicks(43, 45, '#3a1503', 0.7, 0.35), i, p;
    for (i = 0; i < 12; i++) { p = K.pol(41, i * 30); s += lamp(i, p[0], p[1], K); }
    return s + '<g id="ssbat"><g transform="translate(50 17) scale(1.1)">' + BAT + '</g></g>' + K.handsSteel();
  }

  // ---- the plate behind the flip cards and the digital figures: the same twelve lamps, clockwise from the top middle ----
  var SPOT = [[94, 8], [137, 8], [180, 8], [180, 54], [180, 100], [137, 100], [94, 100], [51, 100], [8, 100], [8, 54], [8, 8], [51, 8]];
  function plate(K) {
    return '<svg viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%"><defs>' + GRAD + '</defs>' +
      '<rect width="188" height="108" rx="14" fill="#5b2307"/><rect x="2" y="2" width="184" height="104" rx="12" fill="url(#ssSkin)"/>' +
      '<rect x="15" y="15" width="158" height="78" rx="8" fill="#1b0b02" fill-opacity=".82"/>' +
      SPOT.map(function (p, i) { return lamp(i, p[0], p[1], K); }).join('') + '</svg>';
  }
  function face() {   // digital: the core fills data-d, data-ap and data-date
    return '<div class="ssdg"><div class="sstime"><b data-d="0"></b><b data-d="1"></b><i>:</i><b data-d="2"></b><b data-d="3"></b><small data-ap></small></div><div class="ssdate" data-date></div></div>';
  }

  var SHARED = '.sslamp .ssglow { opacity: .25; }\n.sslamp.evp .ssglow { animation: sslight 1.2s ease-out 1; }\n' +
    '@keyframes sslight { 0% { opacity: .25; } 20% { opacity: 1; } 100% { opacity: .25; } }\n';
  var ROUND = ID + ' #dial { inset: 2%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    ID + '.face-analog #aweather, ' + ID + '.face-analog #digital { color: #2a1200; text-shadow: none; }\n' +
    '#ssbat { opacity: 0; transform-origin: 50px 50px; }\n' +
    ID + '.ev-hour #ssbat { animation: ssfly var(--ev-dur) ease-in-out 1; }\n' +
    '@keyframes ssfly { 0% { opacity: 0; transform: rotate(0deg); } 8% { opacity: 1; } 92% { opacity: 1; } 100% { opacity: 0; transform: rotate(360deg); } }\n' +
    'html.light #ssbat { animation: none !important; }\n';
  // Weather on = one line at the bottom of the plate: lift the time and put the line inside the dark window.
  var WX = FLIP + '#aweather, ' + DIGI + '#aweather { bottom: 19%; color: #ffc98a; max-width: 74%; }\n' +
    'html.has-wx.face-spooky-season--pumpkin-flip #timeface, html.has-wx.face-spooky-season--pumpkin-digital #timeface { bottom: 12%; }\n';
  var CARDS = FLIP + '.fl { transform: scale(.82); }\n' + FLIP + '.fc { color: #ffb347; }\n' +
    FLIP + '.fc .u, ' + FLIP + '.fc .fu { background: linear-gradient(#4a2412, #35180a); }\n' + FLIP + '.fc .l, ' + FLIP + '.fc .fb { background: linear-gradient(#2a1207, #1c0b03); }\n' +
    FLIP + '.fcol i { background: #ffb347; }\n';
  var FIGURES = '.ssdg { text-align: center; color: #ffb347; font-family: Georgia, serif; }\n' +
    '.sstime { display: flex; align-items: baseline; justify-content: center; font-size: calc(var(--art) * .23); line-height: 1; font-variant-numeric: lining-nums tabular-nums; }\n' +
    '.sstime i { font-style: normal; } .sstime small { font-size: 20%; margin-left: .5em; }\n.ssdate { font-size: calc(var(--art) * .034); margin-top: calc(var(--art) * .012); opacity: .85; }\n';

  // One motif in three sizes. Cues: 0-11 = that lamp, 'all', 'pos' = the quarter's lamp, 'hour' = the hour's lamp.
  function chimes(C) {
    return {
      hour: function () {
        var s = new C.Seq(), tune = ['E4', 'G4', 'Bb4', 'A4', 'E4', 'G4', 'B4', 'E5'];
        tune.forEach(function (n, i) { s.note(i * 0.6, 'vib', n, 1.6, 0.2, Math.round(i * 1.5) % 12); if (i % 4 === 0) s.note(i * 0.6, 'bass', i ? 'C3' : 'E3', 2.2, 0.16); });
        tune.slice(0, 4).forEach(function (n, i) { s.note(5.4 + i * 0.6, 'marimba', n, 1.2, 0.18, 6 + i); });
        s.note(8.1, 'vib', 'E4', 3, 0.16, 'all'); s.note(8.1, 'vib', 'B4', 3, 0.12);
        return s.done(11);
      },
      half: function () { var s = new C.Seq(); ['E4', 'G4', 'Bb4', 'A4', 'E4'].forEach(function (n, i) { s.note(i * 0.6, 'vib', n, i === 4 ? 2.6 : 1.4, 0.2, i === 4 ? 'all' : i * 3); }); return s.done(5); },
      quarter: function () { var s = new C.Seq(); s.note(0, 'vib', 'Bb4', 1.2, 0.18, 'pos'); s.note(0.5, 'vib', 'A4', 1.8, 0.18, 'pos'); return s.done(2.4); },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'bell', 'E3', 2, 0.22, 'hour'); } }   // "Chime the Hour"
    };
  }

  // The checker looks for each full id written out like this.
  NPFace.register('spooky-season/pumpkin', { dial: dial, analog: analog, css: SHARED + ROUND, chimes: chimes });
  NPFace.register('spooky-season/pumpkin-flip', { dial: plate, css: SHARED + WX + CARDS, chimes: chimes });
  NPFace.register('spooky-season/pumpkin-digital', { dial: plate, face: face, css: SHARED + WX + FIGURES, chimes: chimes });
})();
```

`web.js`:

```js
// Smoked glass with a cobweb in two corners. The background shows through, and the web stays on the border, off the cover.
NPFrame.register('spooky-season/web', {
  css: 'html.np-std.af-spooky-season--web #art-wrap { padding: calc(var(--art) * 0.085); border-radius: calc(var(--art) * 0.04); background: linear-gradient(145deg, rgba(214,196,240,0.24), rgba(60,34,84,0.22) 50%, rgba(255,170,90,0.16)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 6vmin rgba(0,0,0,0.5), inset 0 0 0 0.15vmin rgba(240,228,255,0.4); }\n' +
       'html.np-std.af-spooky-season--web #artph { inset: calc(var(--art) * 0.085); }\n' +
       'html.np-std.af-spooky-season--web #affront { display: block; inset: 0; }\n' +
       'html.lite.np-std.af-spooky-season--web #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(48,30,66,0.86); }\n',
  front: function () {
    var web = '<path d="M1 1L34 1.6M1 1L1.6 34M1 1L8 8M1 1L18 5M1 1L5 18M8 1.1Q6 6 1.1 8M16 1.3Q7 7 1.3 16M26 1.5Q3 3 1.5 26"/>';
    return '<svg viewBox="0 0 100 100"><g fill="none" stroke="#f0e6ff" stroke-opacity=".75" stroke-width=".28" stroke-linecap="round">' + web + '<g transform="rotate(180 50 50)">' + web + '</g></g></svg>';
  },
  photo: { pad: 0.02, css:
    '.np-photo { background: linear-gradient(145deg, rgba(214,196,240,0.26), rgba(60,34,84,0.24) 50%, rgba(255,170,90,0.18)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: inset 0 0 0 0.14vmin rgba(240,228,255,0.4), 0 0.8vmin 2vmin rgba(0,0,0,0.5); }\n' +
    '.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(48,30,66,0.86); }\n' }
});
```

## 8. Before you hand me the files

Check each one:

- The theme is complete: one background, three clocks (analogue, flip, digital) with the same chime, one frame, one panel.
- Every register call has the exact `<pack id>/<item id>` written out; every item's file is there and every file is used.
- The CSS is scoped, and classes, ids, gradients and keyframes are prefixed. No URLs, network calls or storage.
- All art and music is original or public domain.
- The three songs share one motif, stay within the lengths, and come with a themed animation in time with the music.
- The clocks read at a glance, look right with and without the weather (and the digital time on the round one), and
  nothing sits across a ring line.
- The frame is glass, or has a good reason not to be; its art stays off the cover; it has a `photo` look.
- White text reads well on the panel, and its art stays at the edges.
- Balanced drops blur and draws less, and Light holds still.
- Nothing assumes where any widget sits, and it works in portrait.

If I can run Node, tell me I can check the folder with `node themes.js <folder>` from the Now Playing source code before
uploading. If the upload page lists problems, I will paste them back to you: fix them and give me the changed files in full.
