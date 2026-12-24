# Make a Now Playing theme pack

Copy everything below the line (---) and paste it into your AI assistant, then say what you want, for example:
"a pack called Spooky Season with a pumpkin clock face that plays a spooky tune on the hour, and a haunted night
background".

---

You are helping me make a **theme pack** for Now Playing, a full-screen "now playing" music display (it runs on TVs,
tablets and picture frames). A theme pack adds any mix of **backgrounds**, **clock faces** (with their own chime
music), **album art frames** and **panels** (the surface behind the clock, song info, lyrics, weather, events and fact
cards). The owner of a Now Playing server uploads the pack as a .zip in Settings > Themes; it
is checked against the rules below before it installs, so follow them exactly.

If I have not said what I want, ask me first: the pack's name, my name (as author), and which backgrounds, faces and
frames to make. Then write every file in full. At the end, tell me to put the files in one folder named after the pack
id, zip that folder, and upload the zip in Settings > Themes.

## 1. Pack layout

A pack is a folder holding `theme.json` plus one .js file per item (optionally README.md and LICENSE). Nothing else:
no images, fonts, sound files or sub-folders. Embed images and fonts as `data:` URIs inside the .js, or better, draw
everything in SVG or on a canvas.

`theme.json`:

```json
{
  "id": "spooky-season",
  "name": "Spooky Season",
  "author": "Your Name",
  "version": "1.0.0",
  "license": "CC0-1.0",
  "description": "One or two sentences (max 300 characters).",
  "artStyle": "standard",
  "items": [
    { "kind": "face", "id": "pumpkin", "label": "Pumpkin", "file": "pumpkin.js", "chimes": true },
    { "kind": "frame", "id": "web", "label": "Cobweb", "file": "web.js" },
    { "kind": "background", "id": "night", "label": "Haunted Night", "file": "night.js", "group": "Spooky Season" },
    { "kind": "panel", "id": "candle", "label": "Candlelit", "file": "candle.js" }
  ]
}
```

- `id` (pack and item): lowercase letters, digits and dashes, max 40. File names: lowercase, ending in `.js`.
- `name`, `author`, `version`, `license`: required text, max 60 characters each. `label`: max 40. `group`
  (optional, max 30) is the dropdown group; it defaults to the pack name.
- `"chimes": true` on a face that has chime music.
- `"time": "flip"` or `"time": "digital"` on a face that shows the time in figures instead of hands (section 4, "Flip
  and digital clocks").
- `"artStyle"` (optional) suggests how the album art is shown while music plays: `standard` (Album Cover), `lp` (LP
  Record), `picture` (Picture Vinyl), `cassette`, `cassette-art` (Picture Cassette), `8track`, `cd`, `cd-art` (Picture
  CD), `zune` (Digital Player) or `phone`. It is only a suggestion: the owner can keep their own. **Album art frames
  only show on `standard`**, so use `standard` for any pack with a frame; pick another only when the pack has no frame
  and the style really suits it. Leave it out and the pack suggests nothing.
- At most 30 items, 40 files, 200 KB per file, 1 MB per pack.
- Each item's full id is `<pack id>/<item id>`, e.g. `spooky-season/pumpkin`. Its file must register **exactly** that
  id. In CSS class names the `/` is written `--`: `html.face-spooky-season--pumpkin`, `html.af-spooky-season--web`.

## 2. Rules every theme follows

The checker rejects a pack that breaks any of these:

- No network: no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, and no URLs to other sites
  anywhere outside comments (only `http://www.w3.org/...` SVG namespaces). No CSS `@import`.
- One self-contained file per item: no `import`, `importScripts`, `<script>`, `<iframe>`, `<object>`, `<embed>`.
- No `eval`, `new Function`, `Function(...)`, or `setTimeout`/`setInterval` with a string.
- No `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, `document.write`, `window.open`,
  `postMessage`, service workers, and never change `location`.
- Don't touch `NP_THEMES` or `NP_SCENE_LIST`.
- The file must be valid JavaScript (plain ES5-style functions are safest; some displays are old Android TV WebViews).

House rules (not machine-checked, but follow them):

- **Only original work or public domain.** Never copy copyrighted characters, logos, artwork, fonts or melodies
  (no film, TV, game or pop-song tunes). Public-domain folk tunes and carols are fine.
- **Scope your CSS.** Every rule starts with `html.face-<pack>--<item>` (faces) or `html.np-std.af-<pack>--<item>`
  (frames), and every id or class you invent is prefixed with something unique to your pack, so you never restyle
  anything else. Keyframe names too.
- **Go for full detail.** Design for a normal TV or tablet: rich scenes, layered animation and effects are welcome,
  so don't hold back for weak hardware. Just avoid waste (draw static things once, don't create new objects or
  re-run canvas `filter`/`shadowBlur` every frame). Slower devices are handled by the Performance setting below,
  which is the only place to simplify.
- **Honour the Performance setting.** Every profile has a Performance setting (Settings > Profile > Display), and
  Settings > Displays can override it per screen (a `?perf=full|balanced|light` link does too):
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
  the owner picks (Single, Dual, Big left, Big right, Hero, Triple, Corners, Full + Corners), made of slots, and the owner chooses what goes in
  each slot: clock, album art, song info, lyrics, weather, fact cards, events or nothing. Slot sizes change with the
  layout, and the screen may be landscape or portrait. So a background never knows where any widget will be (the
  clock is just one example), and a face, frame or panel never knows what is behind it. Don't draw a spot, hole,
  table, wall, frame or spotlight meant for any widget, and don't put the scene's one important detail where a widget
  might cover it. Make the background work as a whole picture with anything on top of it anywhere, and make each
  face, frame and panel look right on its own, at any size, over any background.
- The background may be the person's own photos: test your clocks, frame and panel over a bright photo (snow, sky), a dark
  one and a busy one. See-through parts need enough dark tint of their own behind text and hands.
- Parts are also drawn small, in the Settings previews. Inside an SVG animate `scale` and `rotate`, not `translate` in px,
  and put an element with `backdrop-filter` before any masked elements beside it, or it can draw wrongly at small sizes.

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

## 4. Clock faces (`"kind": "face"`)

Analogue faces for the idle clock. The core turns the hands, runs the second hand, handles the Performance setting, the round frosted
backing (Clock Fill), the weather and digital time, and plays your chimes. You draw the face:

```js
NPFace.register('spooky-season/pumpkin', {
  dial: function (K) { return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%">...</svg>'; },
  analog: function (K) { return '...hour marks...' + K.handsSteel(); },
  tick: function (date, K) {},   // optional, every second
  css: '...',                    // optional, scoped rules
  snow: { hour: 30, half: 10 },  // optional: flakes over the face during a chime (gold: true for gold sparkles)
  digital: false,                // optional: hide the core's digital time on this face (default: shown)
  weather: false,                // optional: hide the core's weather on this face (default: shown)
  chimes: function (C) { return { hour: fn, half: fn, quarter: fn, strike: { gap: 1, fn: fn } }; }
});
```

- **dial** (optional): a static layer in `#dial`, a circle (`inset: 8%`, round, frosted by default). The weather and
  digital time sit on top of it. To draw your own full dial, clear the default look in css:
  `html.face-<pack>--<item> #dial { inset: 2%; background: none; box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none; }`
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
- **Digital time and weather.** The core puts two text blocks on every round face, over your dial and under the
  hands: `#aweather` (`.wt` big temperature with `.wic` icon, `.wsub` details line) sits centred in the upper part
  of the face (about 29% from the top, up to 34% wide), and `#digital` (`.dtm` time with `.dap` AM/PM, `.ddt` date)
  sits centred in the lower part (about 63% from the top). The owner can turn each off per profile ("Show digital
  time", "Show weather on the clock"), so your face must look complete without them. Plan your dial around those
  two zones: keep busy art, cut-outs and moving objects out of them, or move the text to a clear spot of your
  design with `html.face-<pack>--<item>.face-analog #aweather { top: 62%; color: ... }` (and `#digital`). If text
  over your face can't work (a busy scene, or the face shows the time its own way), set `digital: false` and/or
  `weather: false` in the register call and the core hides them on your face whatever the owner picked.
- Animation hooks during a chime: the element hit by a cue gets the class `evp` for one animation, so style
  `html.face-<pack>--<item> #analog .yourmark.evp { animation: ... }`. While any chime plays the page has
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

### Flip and digital clocks (optional)

A theme can offer the same clock three ways: with hands, as flip cards, and as digital figures. The flip and digital ones
are extra face items with `"time": "flip"` or `"time": "digital"` in theme.json. They sit on a wide plate you draw, and can
use the same `chimes` function as your round face, so all three play the same songs.

```js
NPFace.register('spooky-season/pumpkin-digital', {
  dial: function (K) { return '<svg viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%">...</svg>'; },
  face: function (K) { return '<div class="pkd"><b data-d="0"></b><b data-d="1"></b>:<b data-d="2"></b><b data-d="3"></b> <i data-ap></i><p data-date></p></div>'; },
  digit: function (n, K) { return '...numeral n...'; },
  css: '...', chimes: sameChimes
});
```

- **dial**: the plate behind the time, 188 x 108. Put twelve marks with `data-h` round its edge, clockwise: 0 top middle,
  3 right, 6 bottom middle, 9 left. Chime cues pulse them just like the marks on a round face.
- **Flip** (`"time": "flip"`): the core draws and turns the cards; no `face` or `digit`. Dress them in css: `.fl` (the row),
  `.fc` (a card), its halves `.u` and `.fu` (top), `.l` and `.fb` (bottom), `.fcol i` (the colon dots), `.fc.fapc` (AM/PM).
- **Digital** (`"time": "digital"`): `face` is your layout. The core fills `data-d="0"` to `"3"` (the four figures; the
  first is empty for a one-figure hour, and `#timeface` then has the class `h1`), `data-ap` (AM/PM) and `data-date`.
  `digit(n)` returns one numeral, 0 to 9: SVG shapes, LED segments, or plain text. If `data-d` sits on an SVG `<g>`,
  return SVG content. `tick(date)` can move extras, such as a line that fills through each minute.
- Size everything with `calc(var(--art) * 0.2)` (`--art` is the clock's width). When weather is on, a one-line
  `#aweather` sits at the bottom of the plate and the page has `html.has-wx`; leave room or move it in css.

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
- **Scale it.** The hour gets the full show, the half a shorter version, the quarter a small gesture (a peek, a
  wiggle).
- Stay inside the face's circle and don't cover the hands for long. Use `.lite` rules to drop blur and heavy
  shadows from the animation, and stop long-running motion with `html.light` rules.

### Chime music (how sound works)

No sound files. Every note is synthesised in the browser from a note list, in shared instrument voices, so a song is
a few lines of code. `C` is the chime kit:

- `var s = new C.Seq();` then:
  - `s.note(t, voice, note, len, vol, cue)`: play `note` (`'C4'`, `'F#5'`, `'Bb3'`) at `t` seconds for about `len`
    seconds at `vol` (0.1-0.3 is normal; keep it under 0.4). `cue` is optional (below).
  - `s.hit(t, drum, vol, len)`: a drum hit.
  - `s.shake(t, count, gap, vol)`: sleigh-bell jingles.
  - `s.cue(t, cue)`: an animation cue with no sound.
  - `return s.done(minSeconds)` at the end of every song.
- Voices for `note`: `bell`, `tower` (big church bell), `glock`, `vib` (vibraphone), `marimba`, `soft`, `epiano`,
  `piano`, `kantele` (a plucked northern harp), `flute` (wooden; holds its note, so give it the length you want to hear), `bass`, `rim` (a finger round a wine glass; swells in slowly, so give it 1 second or more), and `gtr` (distorted power chord). Drums for `hit`: `kick`, `snare`, `crash`, `stick`, `brush`,
  `cowbell`, `pop` (a champagne cork), `boom` (a firework far off), `chirp` (a bird; its note is `[fromHz, toHz]`), `hoot` (an owl; a note around G4 suits it), `shutter` (a camera's click), `wind` (winding film on: small ratchet clicks for `len` seconds), `concertina` (a squeezebox; holds its note, so give it the length you want to hear), `whale` (a whale far off, with its echo; a note around D3 to G3 and 2 seconds or more), `surf` (a wave running up and drawing back over `len` seconds, 3 or more; it has no note, so use `hit`). `C.voices` lists them all; `C.n('A4')` gives Hz.
- `C.bars([[['C4', 1], ['E4', 1], ['G4', 2]], [...]])` turns bars of `[note, beats]` (4 beats a bar) into
  `[note, startBeat, beats]` triples; multiply beats by your beat length in seconds.
- Cues pulse the face in time with the music: `0`-`11` (the mark with that `data-h`), `'all'` (every mark), `'hour'`
  (the current hour's mark), `'pos'` (a quarter's mark: 3 or 9), `'#yourElementId'` (any element on your face),
  `'shake'` (a little shake of the whole face).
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
- **Keep the mix clean.** A melody voice plus at most one or two supporting parts (bass, a soft chord, light drums).
  Notes that sound together should add up to well under 0.5 volume; lower each voice when you stack them.
- **Fit the theme.** Choose voices that match it (`tower`/`bell` for a village, `vib`/`marimba`/`piano` for jazz,
  `gtr` + drums for rock, `glock` for a toy or winter feel). Folk-tune style is fine; a recognisable copyrighted
  tune is not.
- **Write the song and the animation together** (see Chime animation above): cues on the notes where something
  should happen, so the motion and the music land together.
- **Hour count.** Make your `strike` a single low, clear stroke (bell or tower) with a `gap` of about 1 second, so
  twelve strokes stay short.
- Preview each song in Settings > Themes (the Preview button plays the hour, half and quarter) before you ship.

## 5. Album art frames (`"kind": "frame"`)

Decoration around the album cover on the now-playing screen (Album Cover style). Done mostly with CSS:

```js
NPFrame.register('spooky-season/web', {
  css: 'html.np-std.af-spooky-season--web #art-wrap { padding: calc(var(--art) * 0.06); background: #141018; }\n' +
       'html.np-std.af-spooky-season--web #artph { inset: calc(var(--art) * 0.06); }\n' +
       'html.np-std.af-spooky-season--web #affront { display: block; inset: 0; }\n',
  front: function (K) { return '<svg viewBox="0 0 100 100" preserveAspectRatio="none">...</svg>'; }, // optional
  back: function (K) { return '<svg ...>...</svg>'; }                                                  // optional
});
```

- `#art-wrap` is the square the cover sits in; `var(--art)` is its size, so size everything from it. `#art` is the
  cover image and `#artph` its placeholder: when you add padding, give `#artph` the same inset.
- `#affront` (over the cover) and `#afback` (under it) are your decoration layers, filled with `front`/`back`
  markup; they are hidden until your CSS gives them `display: block`. `#afcap` holds the album title as text if you
  want a caption (Polaroid style). `#art-wrap::before` and `::after` are free for you.
- Balanced and Light: add `html.lite.np-std.af-<pack>--<item>` rules that drop blur and heavy shadows.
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

```js
NPFrame.register('spooky-season/web', {
  css: '...',                      // the album art look, as above
  photo: { pad: 0.02, css:
    '.np-photo { background: #141018; box-shadow: inset 0 0 0 0.2vmin #3b2a45, 0 0.8vmin 2vmin rgba(0,0,0,0.5); }\n' +
    '.np-photo-img { box-shadow: 0 0 0 0.3vmin #0a0610; }\n' }
});
```

## 6. Panels (`"kind": "panel"`)

The surface behind a widget: the clock's round (or rectangular) backing, the Song Info and Lyrics boxes, the Weather
box, each Fact Card and each Events card. A profile picks one Panel Style and every widget uses it, so one panel
styles them all. A panel is CSS only, written against the placeholder class `.np-panel` (the display rewrites it to
every surface):

```js
NPPanel.register('spooky-season/candle', {
  css: '.np-panel { background-color: #140c18; background-image: radial-gradient(ellipse at 50% 0%, rgba(255,150,60,0.2), transparent 65%);' +
       ' -webkit-backdrop-filter: none; backdrop-filter: none; border: 0.2vmin solid rgba(255,170,80,0.6);' +
       ' box-shadow: 0 0 2vmin rgba(255,150,60,0.35); }\n' +
       '.lite .np-panel { box-shadow: none; }\n'
});
```

- Set only how it looks: `background`, `border`, `box-shadow`, `backdrop-filter`, a subtle `color`. Never set size,
  padding, position, `border-radius` or `display`: the surface already has its layout (and the clock is round).
- The text on a panel is white, so keep the panel dark or strongly tinted enough to read white text on.
- `.np-panel::before` / `::after` are free for a small decoration. `.lite .np-panel` rules for Balanced and Light (no blur).
- Shared colours: `--glass-bg`, `--glass-blur`, `--glass-sheen`, `--glass-shadow` (frosted glass).

## 7. A complete example

`spooky-season/night.js`:

```js
// Haunted Night: a purple sky, a moon and twinkling stars.
NPScene.register('spooky-season/night', function (VW, VH, K) {
  var R = K.rng(9), stars = [];
  for (var i = 0; i < (K.lite ? 40 : 80); i++) stars.push({ x: R() * VW, y: R() * VH * 0.6, r: 1 + R() * 2, c: '#fff6d8' });
  return {
    svg: '<rect width="' + VW + '" height="' + VH + '" fill="#1d0f33"/><circle cx="' + (VW * 0.8) + '" cy="160" r="70" fill="#f6efd0"/>',
    draw: function (c, t) { c.globalCompositeOperation = 'lighter'; K.twinkle(c, stars, t); c.globalCompositeOperation = 'source-over'; }
  };
});
```

`spooky-season/pumpkin.js`:

```js
NPFace.register('spooky-season/pumpkin', {
  dial: function (K) {
    return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%">' +
      '<circle cx="50" cy="50" r="47" fill="#e8731c" stroke="#9c4710" stroke-width="1.2"/>' +
      '<path d="M33 80 Q50 91 67 80 Q50 86 33 80Z" fill="#2a1200"/></svg>';
  },
  analog: function (K) {
    var s = K.minuteTicks(42, 45, '#2a1200', 0.8, 0.4);
    for (var i = 0; i < 12; i++) {
      var p = K.pol(40, i * 30);
      s += '<circle class="ssdot" data-h="' + i + '" cx="' + K.f(p[0]) + '" cy="' + K.f(p[1]) + '" r="2.4" fill="#2a1200"/>';
    }
    return s + K.handsSteel();
  },
  css: 'html.face-spooky-season--pumpkin #dial { inset: 2%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
       'html.face-spooky-season--pumpkin #analog .ssdot { transform-box: fill-box; transform-origin: 50% 50%; }\n' +
       'html.face-spooky-season--pumpkin #analog .ssdot.evp { animation: ssglow 1s ease-out 1; }\n' +
       '@keyframes ssglow { 0% { fill: #2a1200; transform: scale(1); } 25% { fill: #ffd24a; transform: scale(1.5); } 100% { fill: #2a1200; transform: scale(1); } }\n' +
       'html.face-spooky-season--pumpkin #aweather, html.face-spooky-season--pumpkin #digital { color: #2a1200; text-shadow: none; }\n',
  snow: { hour: 30, half: 10 },
  chimes: function (C) {
    return {
      hour: function () {
        var s = new C.Seq();
        ['E4', 'G4', 'Bb4', 'D5', 'Db5', 'Bb4', 'G4', 'E4'].forEach(function (nt, i) { s.note(i * 0.35, 'vib', nt, 1.6, 0.2, (i * 3) % 12); });
        s.note(3, 'tower', 'E3', 3, 0.25, 'all');
        return s.done();
      },
      half: function () { var s = new C.Seq(); s.note(0, 'vib', 'D5', 1.6, 0.2, 'all'); s.note(0.4, 'vib', 'Bb4', 2, 0.2, 'all'); return s.done(); },
      quarter: function () { var s = new C.Seq(); s.note(0, 'glock', 'A5', 1.2, 0.15, 'pos'); return s.done(); },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'bell', 'E3', 2, 0.25, 'hour'); } }
    };
  }
});
```

`spooky-season/web.js`:

```js
NPFrame.register('spooky-season/web', {
  css: 'html.np-std.af-spooky-season--web #art-wrap { padding: calc(var(--art) * 0.06); background: #141018; border-radius: 1vmin; }\n' +
       'html.np-std.af-spooky-season--web #artph { inset: calc(var(--art) * 0.06); }\n' +
       'html.np-std.af-spooky-season--web #affront { display: block; inset: 0; }\n',
  front: function () {
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 L30 0 M0 0 L0 30 M0 0 L22 22 M0 12 Q8 8 12 0 M0 22 Q16 16 22 0" stroke="#ddd" stroke-width="0.5" fill="none"/></svg>';
  }
});
```

## 8. Before you hand me the files

Check each one: the register call uses the exact `<pack id>/<item id>`; every item in theme.json has its file and
every file is used; the CSS is scoped and the ids are prefixed; no URLs, network calls or storage; the music is
original or public domain, and the hour, half and quarter songs share one motif, stay within the lengths and come with a themed animation in time with the music; the face looks right with and without the digital time and weather (or opts out); Balanced draws less and Light holds still; nothing assumes where any widget sits. If I can run Node, tell me I can check the folder with
`node themes.js <folder>` from the Now Playing source code before uploading.
