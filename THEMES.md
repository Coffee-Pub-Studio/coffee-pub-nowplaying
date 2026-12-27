# Themes

Now Playing's look is built from **themes**. A complete theme has exactly one of each part: a background, an analogue, a
Flip and a Digital clock, a frame (album art and photos), a panel, and a chime that all three clocks share. The built-in
themes ship with the app; anyone can add more as a **theme pack**.

## Making a pack (the easy way)

Most packs will be written by an AI assistant:

1. In Settings > Themes, press **Copy the AI prompt** (or open [`public/themes/ai-prompt.md`](public/themes/ai-prompt.md)
   and copy everything below the `---` line).
2. Paste it into your AI assistant and say what you want, e.g. "a complete theme called Spooky Season: a misty
   moonlit night, pumpkin clocks and a spooky tune on the hour".
3. Put the files it writes in one folder named after the pack id (e.g. `spooky-season/`) and zip that folder.
4. In Settings > Themes press **Add a pack (.zip)**. The pack is checked first; if something is wrong, the page lists
   what to fix (you can paste that list back to the assistant).

The prompt is the full contract: pack format, every rule, the drawing kits, the chime music kit and a complete example.
Keep it up to date when an engine changes. Its complete example (sections 1, 6 and 7) is a copy of the files in
`themes/examples/spooky-season/`: change both together, and run the checker on the folder.

A short worked example lives in [`themes/examples/spooky-season/`](themes/examples/spooky-season/): one of every part,
with the three clocks and their chime in one file.

A full-size example is [`themes/examples/christmas-village/`](themes/examples/christmas-village/): the built-in Christmas
Village as a pack (an own-DOM village background with snow, lights, smoke and Santa; the holly-wreath, Flip and Digital
clocks with Jingle Bells; the garland frame; the green and gold panel). Settings > Themes has a "Download an example" button that serves it as `christmas-village.zip`
(`/themes/example.zip`), ready to upload or to hand to an AI assistant as a model.

## Checking a pack yourself

```sh
node themes.js path/to/pack-folder     # or a .zip
npm run check-themes -- path/to/pack-folder
```

It runs the same checks as the upload.

## How it fits together

| Piece | Where |
| --- | --- |
| Theme registry served to the pages as `/themes/registry.js` (`window.NP_THEMES`, `window.NP_SCENE_LIST`) | `server.js` (`loadPacks`, `rebuildThemes`) |
| Built-in faces and frames | `public/themes/builtin.js` |
| Built-in backgrounds | `public/scenes/manifest.js` |
| Background engine (`NPScene.register`) | `public/scenes/engine.js` |
| Clock face engine (`NPFace.register`) and drawing kit | `public/faces/engine.js` |
| Album art frame engine (`NPFrame.register`) | `public/frames/engine.js` |
| Panel engine (`NPPanel.register`, CSS on `.np-panel`) | `public/panels/engine.js` |
| Chime music (voices, `Seq`, `NPChimes.kit`) | `public/scenes/chimes.js` |
| Pack reader and checker (zip, rules, CLI) | `themes.js` |
| Installed packs | `DATA_DIR/themes/<pack>/`, on/off state in `DATA_DIR/themes/state.json` |
| Settings > Themes (upload, on/off, remove, copy the prompt) | `public/config.html` (`#themesSec`) |

- Each pack item is saved as `<pack>/<item>` (e.g. `spooky-season/pumpkin`). In CSS classes the `/` becomes `--`
  (`html.face-spooky-season--pumpkin`, `html.af-spooky-season--web`).
- A pack's files are served from `/themes/packs/<pack>/<file>.js` only while the pack is installed, passed its checks
  and is switched on. A switched-off pack still counts as a valid id on the server, so a profile's pick comes back when
  it is switched on again; displays show the defaults meanwhile.
- The checker accepts a pack with only some parts, or with two of one part; "one of each" is a rule for authors.
- Packs have no group and no stored picture: Settings lists them last, under "Theme packs", each with a live preview.
- Removing a pack resets any profile using it to the defaults (Classic face, Clean frame, Blurred Album background).
- Uploading a pack with the same id replaces it (an update).
- Built-in items can be switched off too (Settings > Themes > Built-in themes), stored as `builtinOff: ["kind:id"]` in
  `DATA_DIR/themes/state.json`. They leave `NP_THEMES` and are listed in `window.NP_THEMES_OFF` (Settings shows a saved
  pick as "(off)"); the ids stay valid so picks come back. Classic, Clean, Blurred Album and Solid Colour can't be
  switched off. Backgrounds drawn by the page itself are listed in `builtin.js` with `core: true`.

## Suggested album art style

A theme can suggest a Now Playing Style with `"artStyle"` in `theme.json` (or `artStyle` on a built-in bundle):
`standard` (Album Cover), `lp`, `picture`, `cassette`, `cassette-art`, `8track`, `cd`, `cd-art`, `zune` or `phone`. Use
`standard` for any theme with a frame, because frames only show on Album Cover.

- Profile > Theme shows it with a "Keep" choice; applying it saves `display.npStyle` as `theme`, which follows the theme
  (Album Cover when the theme suggests nothing). A style picked on its own, in Settings or on the remote, always wins.
- It reaches the pages as a `style:<id>` entry in the theme's items (`window.NP_THEME_SETS`).

## Built-in themes (bundles)

Built-in items that belong together are bundled into a theme with one line in `public/themes/builtin.js`:
`{ kind: 'bundle', id, label, description, artStyle: 'standard', items: ['background:xmas', 'face:xmas', 'frame:holiday'] }`.
Settings > Themes shows each bundle in its own box (an Enabled switch for the whole theme, a switch per item, Preview)
and leaves its items out of the general Built-in list; the dropdowns group them under the theme's name. Applying a
theme is per profile, on Profile > Theme; there is no apply-to-everyone. Every
item takes the theme's name; when a theme has two items of the same kind, name the extra one with
`labels: { 'face:panels-flip': 'Christmas Comics Flip' }`.

`group` on the bundle is the heading the theme sits under in Settings: Classic, Everyday, Landscapes, Retro, Patterns,
Pop Culture, Seasons or Holidays (`THEME_GROUPS` in `public/config.html` has the order). Each theme also has a little
picture of its screen per clock, `public/themes/previews/<theme>-<clock>.webp`. Take them with
`node tools/theme-previews.js` (see the top of that file) when you add a theme or change its looks. Without a picture,
and for theme packs, Settings shows a small live preview.
Run it with `--parts <theme id>` as well: it takes the picture of each part for the theme builder (Profile > Theme >
Custom Themes), `public/themes/parts/<kind>-<id>.webp`.

## Performance ratings

Every built-in theme and part is rated Low, Medium or High: how powerful a player it needs at Full performance.

- `tools/theme-perf.js` measures the processor time each one takes and writes the scores to `public/themes/perf.json`
  (`parts`, `themes` at Full, `balanced` = the same themes at Balanced). Run it with the theme's id when you add a theme or
  change its looks; how it measures is at the top of the file. The scores only compare themes with each other.
- `LEVELS` in `themes.js` says at which score Medium and High begin. Change those two numbers to move the ratings. When a
  real player shows a rating to be wrong, put the theme's id (and the part to blame) under `seen` there.
- Settings gets them as `power` on `NP_THEMES` and `NP_THEME_SETS` entries (`powerBalanced` too, for the tip on High themes).
- A built-in theme is rated as a whole, with its first clock. A custom theme is rated from its parts' scores added up, and
  never under its most demanding part.
- What costs the most: anything that moves over the whole screen, shaders, and clear glass (a frame or panel with
  `backdrop-filter`) over a background that moves. Glass over a still background costs next to nothing, and Balanced has
  no glass blur.
- Theme packs aren't measured, so they show "Not rated", and so does a custom theme with a pack's part in it (unless
  another part is High already). The filter leaves out themes with no rating.

## The rules

The checker (a text check: a guard rail, not a sandbox; only the admin can install packs) rejects a pack that:

- has anything but `theme.json`, `.js` files, README and LICENSE; goes over 40 files, 30 items, 200 KB a file or 1 MB in
  all; or has an item whose file does not register its exact `<pack>/<item>` id;
- reaches the network (`fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, outside URLs, CSS
  `@import`), imports code, adds `<script>`/`<iframe>`/`<object>`/`<embed>`, runs strings as code (`eval`,
  `Function`, string timers), touches storage or cookies, opens windows, changes the location, uses `postMessage` or
  service workers, or changes the theme registry;
- is not valid JavaScript.

House rules for everyone, built-in themes included:

- Only original work or public domain. Never bundle copyrighted characters, art, fonts or melodies.
- Music is synthesised from note lists in the shared voices (no sound files). Chimes are short signals: hour 10-30 s, half 4-10 s, quarter 1.5-5 s (theme-pack songs are cut at 45 / 20 / 8 s). Hour, half and quarter share one motif, stay gentle and mid-range, and keep the mix under about 0.5 volume.
- Animated wallpaper = a drawn scene (the core runs and pauses it); shader backgrounds like Lava Lamp = an own-DOM WebGL scene that handles its own loop, pause-while-hidden, Lite/Light, dimming (`BgDim`), a 2D fallback, context loss and cleanup.
- Chime animations are themed little shows (objects moving round the face, a door opening to reveal something), timed to the music with cues and `--ev-dur`, and coming back to rest at the end.
- Faces leave room for the core's digital time and weather (or move them, or opt out with `digital: false` / `weather: false`) and look complete with them turned off.
- CSS is scoped to the theme's own class (`html.face-…`, `html.np-std.af-…`) and invented ids and classes are prefixed.
- Never assume the background lines up with any widget (clock, art, song info, lyrics, weather, facts, events): layouts and slots move every one of them, in landscape or portrait. Backgrounds work as a whole picture under anything; faces, frames and panels look right over any background.
- Full detail is welcome; avoid waste (don't redraw static things every frame). Honour the Performance setting (Full / Balanced / Light, per profile or per display): Balanced (`lite`, `html.lite`) draws fewer particles and no blur; Light (`html.light`, own-DOM `opts.still`) shows one still frame with no animation.

## Adding a built-in theme

- Background: one line in `public/scenes/manifest.js` plus `public/scenes/<id>.js` (restart the server).
- Clock face: one line in `public/themes/builtin.js` (`kind: 'face'`, `src`, `chimes: true`) plus
  `public/faces/<id>.js` calling `NPFace.register`.
- Album art frame: one line in `public/themes/builtin.js` (`kind: 'frame'`) plus `public/frames/<id>.js` calling
  `NPFrame.register`. Frames also go round photos (Photo widget, Photos background): give the frame a `photo` look
  (`photo: { css, pad, bottom }`, CSS on `.np-photo` / `.np-photo-img`, see `public/frames/engine.js`). None,
  Polaroid, Frosted Glass and Gallery Mat are drawn by the photo wall itself
  (`public/widgets/photos.js`). A photo frame saved as `theme` takes the profile theme's frame.
- Panel: one line in `public/themes/builtin.js` (`kind: 'panel'`, `src`) plus `public/panels/<id>.js` calling
  `NPPanel.register` with CSS on `.np-panel` (looks only: background, border, shadow, blur). Add `panel:<id>` to the
  theme's bundle so applying the theme on Profile > Theme sets it for every widget.

Built-in files are not run through the pack checker, but follow the same contracts and house rules.
