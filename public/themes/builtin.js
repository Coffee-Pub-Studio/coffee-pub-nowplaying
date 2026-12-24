// Built-in theme items: clock faces and album art frames that ship with the app.
// The server merges this list with the background scenes (public/scenes/manifest.js) into one registry and serves it to
// the pages as /themes/registry.js (window.NP_THEMES). Every hard-coded list of faces / frames reads that registry:
// server validation, the Settings dropdowns, the display and the remote overlay.
//
// Entry: { kind: 'face' | 'frame' | 'background' | 'panel', id, label, group?, src?, core? }
//   id    = the saved setting value (display.clockFace / display.npArtFrame); never rename one, saved settings use it.
//   group = the optgroup it sits in on the Settings dropdown.
//   src   = the file that registers it (NPFrame.register / NPFace.register), loaded on first use. No src = drawn by
//           the core (index.html).
//   A bundle's items all take the bundle's name (labels: {"kind:id": "name"} where one needs another).
//   time = (faces) 'flip' or 'digital' for a theme's own flip or digital clock (public/faces/engine.js); none = hands.
//   chimes = (faces) true when the face has clock chimes (Settings shows the chime options for it).
(function (root) {
  var BUILTIN = [
    // Clock faces (public/faces/<id>.js). Album Covers and the time faces (Flip, Digital) are drawn by index.html.
    { kind: 'face', id: 'classic', label: 'Classic', group: 'Analog', src: '/faces/classic.js', chimes: true },
    { kind: 'face', id: 'sunburst', label: 'Sunburst', group: 'Analog', src: '/faces/sunburst.js', chimes: true },
    { kind: 'face', id: 'ball', label: 'Ball', group: 'Analog', src: '/faces/ball.js', chimes: true },
    { kind: 'face', id: 'modern', label: 'Modern', group: 'Analog', src: '/faces/modern.js', chimes: true },
    { kind: 'face', id: 'button', label: 'Button Dial', group: 'Analog', src: '/faces/button.js', chimes: true },
    { kind: 'face', id: 'covers', label: 'Album Covers', group: 'Analog', chimes: true },
    { kind: 'face', id: 'xmas', label: 'Christmas', group: 'Analog', src: '/faces/xmas.js', chimes: true },
    { kind: 'face', id: 'xmas-flip', label: 'Christmas Flip', group: 'Digital', src: '/faces/xmas.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'xmas-digital', label: 'Christmas Digital', group: 'Digital', src: '/faces/xmas.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'wrap', label: 'Christmas Wrap', group: 'Analog', src: '/faces/wrap.js', chimes: true },
    { kind: 'face', id: 'wrap-flip', label: 'Christmas Wrap Flip', group: 'Digital', src: '/faces/wrap.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'wrap-digital', label: 'Christmas Wrap Digital', group: 'Digital', src: '/faces/wrap.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'rock', label: 'Rock & Roll', group: 'Analog', src: '/faces/rock.js', chimes: true },
    { kind: 'face', id: 'rock-flip', label: 'Rock & Roll Flip', group: 'Digital', src: '/faces/rock.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'rock-digital', label: 'Rock & Roll Digital', group: 'Digital', src: '/faces/rock.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'halloween', label: 'Halloween', group: 'Analog', src: '/faces/halloween.js', chimes: true },
    { kind: 'face', id: 'spring', label: 'Spring', group: 'Analog', src: '/faces/spring.js', chimes: true },
    { kind: 'face', id: 'spring-flip', label: 'Spring Flip', group: 'Digital', src: '/faces/spring.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'spring-digital', label: 'Spring Digital', group: 'Digital', src: '/faces/spring.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'forest', label: 'Forest', group: 'Analog', src: '/faces/forest.js', chimes: true },
    { kind: 'face', id: 'forest-flip', label: 'Forest Flip', group: 'Digital', src: '/faces/forest.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'forest-digital', label: 'Forest Digital', group: 'Digital', src: '/faces/forest.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'lava', label: 'Lava Lamp', group: 'Analog', src: '/faces/lava.js', chimes: true },
    { kind: 'face', id: 'lava-flip', label: 'Lava Lamp Flip', group: 'Digital', src: '/faces/lava.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'lava-digital', label: 'Lava Lamp Digital', group: 'Digital', src: '/faces/lava.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'liquid', label: 'Liquid Light', group: 'Analog', src: '/faces/liquid.js', chimes: true },
    { kind: 'face', id: 'liquid-flip', label: 'Liquid Light Flip', group: 'Digital', src: '/faces/liquid.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'liquid-digital', label: 'Liquid Light Digital', group: 'Digital', src: '/faces/liquid.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'lamps', label: 'Twelve Lamps', group: 'Analog', src: '/faces/lamps.js', chimes: true },
    { kind: 'face', id: 'lamps-flip', label: 'Twelve Lamps Flip', group: 'Digital', src: '/faces/lamps.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'lamps-digital', label: 'Twelve Lamps Digital', group: 'Digital', src: '/faces/lamps.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'glass', label: 'Glass', group: 'Analog', src: '/faces/glass.js', chimes: true },
    { kind: 'face', id: 'glass-flip', label: 'Glass Flip', group: 'Digital', src: '/faces/glass.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'glass-digital', label: 'Glass Digital', group: 'Digital', src: '/faces/glass.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'eclipse', label: 'Eclipse', group: 'Analog', src: '/faces/eclipse.js', chimes: true },
    { kind: 'face', id: 'eclipse-flip', label: 'Eclipse Flip', group: 'Digital', src: '/faces/eclipse.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'eclipse-digital', label: 'Eclipse Digital', group: 'Digital', src: '/faces/eclipse.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'softrooms', label: 'Soft Corners', group: 'Analog', src: '/faces/softrooms.js', chimes: true },
    { kind: 'face', id: 'softrooms-flip', label: 'Soft Corners Flip', group: 'Digital', src: '/faces/softrooms.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'softrooms-digital', label: 'Soft Corners Digital', group: 'Digital', src: '/faces/softrooms.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'winter', label: 'Winter Wonderland', group: 'Analog', src: '/faces/winter.js', chimes: true },
    { kind: 'face', id: 'winter-flip', label: 'Winter Wonderland Flip', group: 'Digital', src: '/faces/winter.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'winter-digital', label: 'Winter Wonderland Digital', group: 'Digital', src: '/faces/winter.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'fjord', label: 'Northern Lights', group: 'Analog', src: '/faces/fjord.js', chimes: true },
    { kind: 'face', id: 'fjord-flip', label: 'Northern Lights Flip', group: 'Digital', src: '/faces/fjord.js', time: 'flip', chimes: true },
    { kind: 'face', id: 'fjord-digital', label: 'Northern Lights Digital', group: 'Digital', src: '/faces/fjord.js', time: 'digital', chimes: true },
    { kind: 'face', id: 'funnies', label: 'Sunday Strip', group: 'Sunday Funnies', src: '/faces/funnies.js', chimes: true },
    { kind: 'face', id: 'pond', label: 'Skating Pond', group: 'Sunday Funnies', src: '/faces/funnies.js', chimes: true },
    { kind: 'face', id: 'panels', label: 'Four Panels', group: 'Sunday Funnies', src: '/faces/funnies.js', chimes: true },
    { kind: 'face', id: 'flip', label: 'Flip', group: 'Digital' },
    { kind: 'face', id: 'digital', label: 'Digital', group: 'Digital' },
    // Album art frames (public/frames/<id>.js). Clean = no frame, the default.
    // The same frames go round photos (Photo widget, Photos background); Soft Corners, Thin Dark Border and Gallery Mat
    // came from there. Clean = no frame ("None (edge to edge)" on photos).
    { kind: 'frame', id: 'clean', label: 'Clean' },
    // 'soft' is the original plain look (frame and panel); the Soft Corners theme has its own, 'softrooms'.
    { kind: 'frame', id: 'soft', label: 'Plain Soft Corners', src: '/frames/soft.js' },
    { kind: 'frame', id: 'softrooms', label: 'Soft Corners', src: '/frames/softrooms.js' },
    { kind: 'frame', id: 'line', label: 'Thin Dark Border', src: '/frames/line.js' },
    { kind: 'frame', id: 'glass', label: 'Frosted Glass', src: '/frames/glass.js' },
    { kind: 'frame', id: 'eclipse', label: 'Eclipse', src: '/frames/eclipse.js' },
    { kind: 'frame', id: 'wood', label: 'Wooden Frame', src: '/frames/wood.js' },
    { kind: 'frame', id: 'shadow', label: 'Shadow Box', src: '/frames/shadow.js' },
    { kind: 'frame', id: 'polaroid', label: 'Polaroid', src: '/frames/polaroid.js' },
    { kind: 'frame', id: 'mat', label: 'Gallery Mat', src: '/frames/mat.js' },
    { kind: 'frame', id: 'holiday', label: 'Holiday', src: '/frames/holiday.js' },
    { kind: 'frame', id: 'wrap', label: 'Christmas Wrap', src: '/frames/wrap.js' },
    { kind: 'frame', id: 'rock', label: 'Rock & Roll', src: '/frames/rock.js' },
    { kind: 'frame', id: 'funnies', label: 'Sunday Funnies', src: '/frames/funnies.js' },
    { kind: 'frame', id: 'halloween', label: 'Halloween', src: '/frames/halloween.js' },
    { kind: 'frame', id: 'winter', label: 'Winter Wonderland', src: '/frames/winter.js' },
    { kind: 'frame', id: 'spring', label: 'Spring', src: '/frames/spring.js' },
    { kind: 'frame', id: 'forest', label: 'Forest', src: '/frames/forest.js' },
    { kind: 'frame', id: 'lava', label: 'Lava Lamp', src: '/frames/lava.js' },
    { kind: 'frame', id: 'liquid', label: 'Liquid Light', src: '/frames/liquid.js' },
    { kind: 'frame', id: 'lamps', label: 'Twelve Lamps', src: '/frames/lamps.js' },
    { kind: 'frame', id: 'fjord', label: 'Northern Lights', src: '/frames/fjord.js' },
    // Backgrounds drawn by the display page itself (core: no file of their own). Scene backgrounds in their own files
    // come from public/scenes/manifest.js. Listed here so the admin can switch them off in Settings > Themes.
    { kind: 'background', id: 'album', label: 'Blurred Album', group: 'Album Art', core: true },
    { kind: 'background', id: 'tiles', label: 'Sliding Tiles', group: 'Album Art', core: true },
    { kind: 'background', id: 'mosaic', label: 'Cover Mosaic', group: 'Album Art', core: true },
    { kind: 'background', id: 'xmas', label: 'Christmas Village', group: 'Holidays', core: true },
    // North Pole was called Northern Lights until the fjord background (scenes/fjord.js) took that name.
    { kind: 'background', id: 'aurora', label: 'North Pole', group: 'Holidays', core: true },
    { kind: 'background', id: 'pat-xmas', label: 'Christmas Wrap', group: 'Holidays', core: true },
    { kind: 'background', id: 'pat-rock', label: 'Rock & Roll', group: 'Patterns', core: true },
    { kind: 'background', id: 'pat-shapes', label: 'New Wave', group: 'Pop Culture', core: true },
    { kind: 'background', id: 'pat-waves', label: 'Waves', group: 'Patterns', core: true },
    { kind: 'background', id: 'pat-plaid', label: 'Holiday Plaid', group: 'Holidays', core: true },
    { kind: 'background', id: 'color', label: 'Solid Colour', group: 'Plain', core: true },
    // Panels: the surface behind a widget (clock backing, Song Info, Lyrics, Weather, Events, Fact Cards). Drawn by the
    // core for now (index.html + widgets/events.js, from the shared --glass-* / --holiday-* values). "None" is not an item.
    { kind: 'panel', id: 'glass', label: 'Frosted Glass', core: true },
    { kind: 'panel', id: 'holiday', label: 'Christmas Village', core: true },
    { kind: 'panel', id: 'wrap', label: 'Christmas Wrap', src: '/panels/wrap.js' },
    { kind: 'panel', id: 'soft', label: 'Plain Soft Corners', src: '/panels/soft.js' },
    { kind: 'panel', id: 'softrooms', label: 'Soft Corners', src: '/panels/softrooms.js' },
    { kind: 'panel', id: 'line', label: 'Thin Dark Border', src: '/panels/line.js' },
    { kind: 'panel', id: 'eclipse', label: 'Eclipse', src: '/panels/eclipse.js' },
    { kind: 'panel', id: 'rock', label: 'Rock & Roll', src: '/panels/rock.js' },
    { kind: 'panel', id: 'funnies', label: 'Sunday Funnies', src: '/frames/funnies.js' },
    { kind: 'panel', id: 'halloween', label: 'Halloween', src: '/panels/halloween.js' },
    { kind: 'panel', id: 'winter', label: 'Winter Wonderland', src: '/frames/winter.js' },
    { kind: 'panel', id: 'spring', label: 'Spring', src: '/panels/spring.js' },
    { kind: 'panel', id: 'forest', label: 'Forest', src: '/panels/forest.js' },
    { kind: 'panel', id: 'lava', label: 'Lava Lamp', src: '/panels/lava.js' },
    { kind: 'panel', id: 'liquid', label: 'Liquid Light', src: '/panels/liquid.js' },
    { kind: 'panel', id: 'lamps', label: 'Twelve Lamps', src: '/panels/lamps.js' },
    { kind: 'panel', id: 'fjord', label: 'Northern Lights', src: '/panels/fjord.js' },
    // Built-in themes: bundles of the items above that belong together. In Settings > Themes each gets its own box
    // (tick boxes, Preview, Apply) and its items sit there instead of the general Built-in list; the dropdowns group
    // them under the theme's name. items = "kind:id" keys.
    // group = the heading the theme sits under in Settings (THEME_GROUPS in config.html has their order).
    // Pictures: public/themes/previews/<theme>-<clock>.webp, taken by tools/theme-previews.js.
    // artStyle = the Now Playing Style the theme suggests (themes.js ART_STYLES). These all have a frame, and frames only
    // show on Album Cover ('standard').
    { kind: 'bundle', id: 'christmas-village', label: 'Christmas Village', group: 'Holidays', artStyle: 'standard',
      description: 'The Christmas village background, three clocks (dial, Flip and Digital) that chime Jingle Bells, the Holiday album art frame, and the red-and-gold present panel with a bow.',
      items: ['background:xmas', 'face:xmas', 'face:xmas-flip', 'face:xmas-digital', 'frame:holiday', 'panel:holiday'],
      labels: { 'face:xmas-flip': 'Christmas Village Flip', 'face:xmas-digital': 'Christmas Village Digital' } },
    { kind: 'bundle', id: 'christmas-wrap', label: 'Christmas Wrap', group: 'Holidays', artStyle: 'standard',
      description: 'The moving Christmas wrapping paper, three kraft-paper clocks (dial, Flip and Digital) with twelve presents that open to The Twelve Days of Christmas, a clear glass album art frame tied with ribbon and a bow, and a cranberry glass panel.',
      items: ['background:pat-xmas', 'face:wrap', 'face:wrap-flip', 'face:wrap-digital', 'frame:wrap', 'panel:wrap'],
      labels: { 'face:wrap-flip': 'Christmas Wrap Flip', 'face:wrap-digital': 'Christmas Wrap Digital' } },
    { kind: 'bundle', id: 'rock-and-roll', label: 'Rock & Roll', group: 'Pop Culture', artStyle: 'standard',
      description: 'The Rock & Roll pattern background, three clocks (a vinyl record dial, Flip and Digital) with a power-chord riff on the hour, an amp-cabinet album art frame, and a black panel with a chrome edge.',
      items: ['background:pat-rock', 'face:rock', 'face:rock-flip', 'face:rock-digital', 'frame:rock', 'panel:rock'],
      labels: { 'face:rock-flip': 'Rock & Roll Flip', 'face:rock-digital': 'Rock & Roll Digital' } },
    { kind: 'bundle', id: 'sunday-funnies', label: 'Sunday Funnies', group: 'Pop Culture', artStyle: 'standard',
      description: 'A Sunday comics page background, the Sunday Strip and Four Panels clock faces with their cool-jazz chimes, and a clear glass comic-panel frame and panel with inked drawings on the edges.',
      items: ['background:sundayfunnies', 'face:funnies', 'face:panels', 'frame:funnies', 'panel:funnies'],
      // Two faces: the second gets a suffix so the dropdown can tell them apart.
      labels: { 'face:panels': 'Sunday Funnies Panels' } },
    { kind: 'bundle', id: 'halloween', label: 'Halloween', group: 'Holidays', artStyle: 'standard',
      description: 'The haunted-hill Halloween background, a carved jack-o\u2019-lantern clock face with a spooky waltz on the hour, and a cobweb album art frame with a spider.',
      items: ['background:halloween', 'face:halloween', 'frame:halloween', 'panel:halloween'] },
    { kind: 'bundle', id: 'winter-wonderland', label: 'Winter Wonderland', group: 'Seasons', artStyle: 'standard',
      description: 'A frozen pond at twilight with snowy spruces, lanterns and falling snow (no holiday decorations), three clocks of ice in a bank of snow (dial, Flip and Digital) with two skaters who waltz round on the hour, and an iced-glass frame and panel with frost, snow crystals and spruce.',
      items: ['background:winter-pond', 'face:winter', 'face:winter-flip', 'face:winter-digital', 'frame:winter', 'panel:winter'],
      labels: { 'face:winter-flip': 'Winter Wonderland Flip', 'face:winter-digital': 'Winter Wonderland Digital' } },
    { kind: 'bundle', id: 'spring', label: 'Spring', group: 'Seasons', artStyle: 'standard',
      description: 'A cherry orchard at sunrise with swaying flowers and drifting petals, three clocks (dial, Flip and Digital) with a vine of twelve blossoms that open with the marimba chimes, a flowering vine album art frame, and a leaf-green panel.',
      items: ['background:spring', 'face:spring', 'face:spring-flip', 'face:spring-digital', 'frame:spring', 'panel:spring'],
      labels: { 'face:spring-flip': 'Spring Flip', 'face:spring-digital': 'Spring Digital' } },
    { kind: 'bundle', id: 'forest', label: 'Forest', group: 'Landscapes', artStyle: 'standard',
      description: 'A pine forest by moonlight with drifting mist and fireflies, three clocks cut from a mossy log (dial, Flip and Digital) with an owl that wakes and hoots on the hour, a clear glass album art frame with a woodland garland, and a dark plank panel edged with bark.',
      items: ['background:forest', 'face:forest', 'face:forest-flip', 'face:forest-digital', 'frame:forest', 'panel:forest'],
      labels: { 'face:forest-flip': 'Forest Flip', 'face:forest-digital': 'Forest Digital' } },
    { kind: 'bundle', id: 'lava-lamp', label: 'Lava Lamp', group: 'Retro', artStyle: 'standard',
      description: 'The moving Lava Lamp background, three clocks made of wax (hands that melt together, Flip, and Digital figures that melt into the next minute) with a slow late-sixties chime, and a clear glass frame and panel with wax in them.',
      items: ['background:amb-lava', 'face:lava', 'face:lava-flip', 'face:lava-digital', 'frame:lava', 'panel:lava'],
      labels: { 'face:lava-flip': 'Lava Lamp Flip', 'face:lava-digital': 'Lava Lamp Digital' } },
    { kind: 'bundle', id: 'liquid-light', label: 'Liquid Light', group: 'Retro', artStyle: 'standard',
      description: 'The moving Liquid Light background, three silver clocks (dial, Flip and Digital) with coloured oils drifting under the glass and a slow, glassy chime, and a clear glass frame and panel with oils pressed into them.',
      items: ['background:amb-liquid', 'face:liquid', 'face:liquid-flip', 'face:liquid-digital', 'frame:liquid', 'panel:liquid'],
      labels: { 'face:liquid-flip': 'Liquid Light Flip', 'face:liquid-digital': 'Liquid Light Digital' } },
    { kind: 'bundle', id: 'twelve-lamps', label: 'Twelve Lamps', group: 'Retro', artStyle: 'standard',
      description: 'A late-fifties lounge at night with twelve lava lamps along a walnut sideboard, three clocks (a starburst of twelve little lamps, Flip, and Digital figures built from lamp tubes) with a space-age cha-cha chime, and a clear glass frame and panel edged in copper.',
      items: ['background:lounge', 'face:lamps', 'face:lamps-flip', 'face:lamps-digital', 'frame:lamps', 'panel:lamps'],
      labels: { 'face:lamps-flip': 'Twelve Lamps Flip', 'face:lamps-digital': 'Twelve Lamps Digital' } },
    // Everything here has the id 'fjord': 'aurora' was already the Christmas scene now called North Pole.
    { kind: 'bundle', id: 'northern-lights', label: 'Northern Lights', group: 'Landscapes', artStyle: 'standard',
      description: 'A still Arctic fjord at night with snowy peaks, red cabins and slow curtains of aurora mirrored in the water, three steel clocks (a dial with the real stars round the Pole Star, Flip, and Digital figures made of light) with a chime plucked on a northern harp, a clear glass frame with aurora caught in it, and a dark glass panel.',
      items: ['background:fjord', 'face:fjord', 'face:fjord-flip', 'face:fjord-digital', 'frame:fjord', 'panel:fjord'],
      labels: { 'face:fjord-flip': 'Northern Lights Flip', 'face:fjord-digital': 'Northern Lights Digital' } },
    // The frame and panel are the app's own Frosted Glass and keep that name, so people who use them still find them.
    { kind: 'bundle', id: 'glass', label: 'Glass', group: 'Classic', artStyle: 'standard',
      description: 'City lights at dusk behind a rainy window, three clocks (a bevelled glass dial, Flip and Digital) with twelve cut prisms that light up in rainbow colours with a crystal chime, and the Frosted Glass album art frame and panel.',
      items: ['background:glass', 'face:glass', 'face:glass-flip', 'face:glass-digital', 'frame:glass', 'panel:glass'],
      labels: { 'face:glass-flip': 'Glass Flip', 'face:glass-digital': 'Glass Digital', 'frame:glass': 'Frosted Glass', 'panel:glass': 'Frosted Glass' } },
    // Grown from the plain Thin Dark Border frame and panel ('line'), which stay in the general list as they were.
    { kind: 'bundle', id: 'eclipse', label: 'Eclipse', group: 'Classic', artStyle: 'standard',
      description: 'The sky above the clouds during a total eclipse, three clocks (a black moon with sunlight round its rim, Flip and Digital) whose twelve lights go out on the hour and come back one with each note, a thin black album art frame with a glow in the cover\u2019s own colour, and a smoked glass panel with a fine bright edge.',
      items: ['background:eclipse', 'face:eclipse', 'face:eclipse-flip', 'face:eclipse-digital', 'frame:eclipse', 'panel:eclipse'],
      labels: { 'face:eclipse-flip': 'Eclipse Flip', 'face:eclipse-digital': 'Eclipse Digital' } },
    { kind: 'bundle', id: 'soft-corners', label: 'Soft Corners', group: 'Classic', artStyle: 'standard',
      description: 'Rounded openings set one inside another, lit by hidden light that drifts slowly through four colours, three soft-cornered satin clocks (dial, Flip and Digital) with twelve lit windows and a slow vibraphone chime, and a frame and panel with a softly lit edge.',
      items: ['background:softrooms', 'face:softrooms', 'face:softrooms-flip', 'face:softrooms-digital', 'frame:softrooms', 'panel:softrooms'],
      labels: { 'face:softrooms-flip': 'Soft Corners Flip', 'face:softrooms-digital': 'Soft Corners Digital' } },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = BUILTIN;
  else root.NP_BUILTIN_THEMES = BUILTIN;
})(this);
