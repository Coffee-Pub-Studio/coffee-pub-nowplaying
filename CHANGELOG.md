# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Custom is a new layout, on Now Playing and every other screen (Layout > Custom, then Edit layout). Start from any of the ready-made layouts, then drag the slots around over a live preview of the screen, resize them by their edges, split them, swap them, or drop in another widget, up to eight slots. Neighbors resize together unless you turn that off. A tall screen gets its own arrangement: it follows the wide one until you move something there. One slot can fill the whole screen behind the others, and News, Sports and Stocks turn into tickers in a thin slot. An arrangement can be kept by name under My Layouts and used on any of the profile's screens. It works with a mouse, a finger or the keyboard.
- Two new layouts, on Now Playing and every other screen. Big Left + Split is Big Left with the right side split into two slots, one above the other, and Big Right + Split is its mirror. The big area takes two thirds of the width, as in Big Left. In portrait they read Big Top + Split and Big Bottom + Split, and the two small slots sit side by side.
- Latin Rock is a new theme (Settings > Theme, under Retro), the last of four in the spirit of 1960s and 70s rock: a hand-inked concert poster that never stops moving, with ribbons of red, gold, teal and plum swirling out of a sun. The clocks are a conga drum with drumsticks for hands, Flip in lacquered drum staves, and Digital printed on a poster, where each new figure is stamped on. On the hour two maracas come up from behind the clock and shake in time with an original tune on congas, organ and guitar. The frame is carved and painted wood and the panel is dark red glass. Theme authors get two new chime sounds, `organ` and `conga`.
- Laser Show is a new theme (Settings > Theme, under Retro), the third of four in the spirit of 1960s and 70s rock: midnight under the dome of a planetarium, in wide and tall versions. Laser beams sweep the haze and draw a figure on the dome that has one loop for each hour, and they move with the music. The clocks are a ring of twelve stage lights with beams for hands, Flip in a flight case, and Digital with figures that a laser draws stroke by stroke. On the hour the ring of lights makes a slow turn, beams fan out from behind the clock and an original tune plays on strings and one long guitar line. The frame and the panel are midnight glass with a neon edge. Theme authors get a new chime sound, `lead`.
- Desert Highway is a new theme (Settings > Theme, under Retro), the second of four in the spirit of 1960s and 70s rock: a two-lane road at dusk, painted like the side of an airbrushed van, in wide and tall versions. Now and then a van drives by. The clocks are a dashboard in stitched leather and chrome: a round gauge whose odometer shows the time with seconds, Flip on cream cards in machine-turned aluminium, and Digital on big odometer drums that roll over. On the hour two headlamps come up from behind the clock, the turn signals blink, a van comes over the horizon and an original tune plays on a twelve-string guitar. The frame is stitched leather and the panel is smoked glass.
- Hi-Fi Den is a new theme (Settings > Theme, under Retro), the first of four in the spirit of 1960s and 70s rock: a walnut listening room with a turntable, a receiver and a tape deck whose reels turn and whose meters follow the music, in wide and tall versions. It has a lit tuner dial with a working meter, Flip cards in a brushed aluminium receiver, and a Digital clock of four glowing tubes. On the hour a record slides up from behind the clock and plays an original tune on a warm electric piano. The album art and photo frame is walnut and chrome, and the panel is black glass between wooden cheeks. Theme authors get two new chime sounds, `shaker` and `needle`.
- Each Now Playing source has an on/off switch: Plex, Spotify, ListenBrainz, Audiobookshelf and Speakers & TVs. They are together at the top of Settings > Sources > Players, and each is on its source's own page too. A source that is off isn't read or shown on that profile's displays, but stays connected, with its players and their order kept. It applies right away. Plex stats, photos, album covers and lyrics keep working with Plex off.
- Art is a new source (Settings > Sources > Art). Pick artists and styles such as Monet, Hokusai or Impressionism, or search for your own, from the free collections of the Art Institute of Chicago, the Met and the Cleveland Museum of Art, or paste a link to a picture you like (or the page it is on) and Mantel keeps a copy for that profile, within its photo storage limit. Nudes are left out unless you ask for them, and any picture can be hidden. Pasted links can't reach addresses inside your own network.
- Art is a choice of its own, beside Photos and Album Art, on every theme that shows pictures: Gallery, Polaroid, Sliding Tiles and Cover Mosaic (Profile > Theme, "Shows" or "Tiles show"), with "Which art" right under it. The Photos theme can show Art too. Picking an artist there turns that art on. There is also an Art background and an Art widget, and each screen can have its own art. Photos lists only photos. A screen that was already showing art keeps it.
- The Polaroid theme can show album art or art instead of your photos, on the theme's card or per screen.
- The Gallery theme can show your photos or album covers instead of its oil paintings. Pick it on the theme's card (Profile > Theme, "Shows") for every screen, or per screen under Background or Clock ("Gallery Shows"). On the wall they hang as they are, in frames cut to each picture's shape. The three clocks take a new one each hour and paint it on, broad strokes first, until it is the photo or cover itself; Flip and Digital show a wide photo or two covers side by side. Photos follow the screen's Photos choice. Oil paintings are still the default, and hang wherever there are no pictures to show.
- Mantel can be saved as an app that opens full screen, without the browser's bars. The Mantel menu has Save as app on tablets, phones and browsers that can install it. Chrome on Android and computers asks to install; an iPad or iPhone doesn't let a page do that, so it shows the steps for the browser in use. The button is gone once Mantel runs as an app, and never shows on a TV or a Raspberry Pi frame.
- Phones, tablets and computers have a Mantel menu, like the one Back opens in the TV app: Config (opens Settings in a new tab), Save as app and Reload. Tap the screen and then the small three-dot button above the remote, or press Esc on a keyboard. The remote itself has only playback and look controls. A TV or a Raspberry Pi frame doesn't have this menu.
- Each profile can hide the themes it doesn't want: the eye on a theme's picture (Profile > Theme) takes it out of the list and off the remote's Theme button, for that profile only. "Show hidden themes" at the top lists them again, faded, to bring them back. It saves right away and doesn't reload the displays. A hidden theme that is in use stays on screen, and its parts can still be picked on their own and in custom themes.
- Settings has two groups of screens now, Now Playing Screens and Idle Screens. Now Playing can have as many views as you like, grouped in Screen Sets like the idle ones. A set shows its default screen, with the others a press of the Screen button away, or its screens take turns every so many minutes, tracks or albums. Turns start on the first screen when the music starts, and all displays change together. Time blocks can play a different Now Playing set.
- Each Now Playing screen has its own album art style, frame, progress bar, Song Info and Lyrics settings. These used to be shared.
- Idle Screen Sets can show just their default screen instead of taking turns, and any screen can be copied within its own set.
- Spell Book is a new theme (Settings > Theme, under Pop Culture): a wizard's library at night, with candles, potion bottles and a window that shows the moon's real phase. Each hour a different spell of light drifts through the room: flying books at twelve, then moths, snow, paper birds, bubbles, fireflies, leaves, shooting stars, fish, butterflies, phoenix feathers and will-o'-the-wisps. The same twelve symbols are the hour marks on its three clocks, and the current one is lit: a round leather cover with a key and a wand for hands, Flip as an open book with the hours on the left page and the minutes on the right, and Digital written in moonlight on a night sky. On the hour the marks light up, pages turn and the next spell bursts out of the clock, to an original tune for harp and bells; on the half hour a book flies out of the clock, and on the quarters a spark crosses it. The album art frame, photo frame and panel are red leather with gold braid and brass corners. Pictures: `tools/spellbook-art`.
- Raven Post is a new theme (Settings > Theme, under Pop Culture): a castle above a misty valley, painted by day, at dusk and by night and faded from one to the next by the clock, with ravens carrying letters to and from the tallest tower. An old raven keeps watch on each of the three clocks: a sealed charter with two quills for hands, a wax seal for every hour that has passed and a small raven for the seconds; Flip on letters in stone pigeonholes, with the place this hour's raven has come from; and Digital on a scroll that a quill writes. On the hour a horn sounds, the seals are stamped one by one and the ravens fly out over an original waltz for flute and lute; the half hour brings a letter, and the quarters drop a feather. The album art frame, photo frame and panel are torn parchment with a red wax seal, and every widget on the panel is written in dark ink. Pictures: `tools/ravenpost-land.py`, `tools/ravenpost-relief.py` and `tools/ravenpost-clouds.py`.
- Tabletop Quest is a new theme (Settings > Theme, under Pop Culture): original tabletop fantasy by candlelight. The background is a dungeon map with twelve rooms, one for each hour. Four adventurers walk to the next room as the minutes pass, the map is inked in behind them, and noon and midnight start a new dungeon. A red dragon curls round the three clocks: a dial with a sword and a dagger for hands and a die that shows the hour, Flip on parchment cards that name the room, and Digital with glowing figures in stone and a potion that fills through the hour. On the hour the die is thrown, the dragon breathes fire round the clock and its shadow crosses the table; the half hour rolls a twenty-sided die (a 20 pays out in gold); on the quarters an arrow hits the rim. The album art frame, photo frame and panel are old oak boards with iron corners. Pictures: `tools/tabletop-art.py` and `tools/tabletop-frames.py`.
- Themes have a performance rating: Low, Medium or High, for how powerful a player they need. Every built-in theme and part was measured the same way (`tools/theme-perf.js`). Profile > Theme shows the rating on each theme and has a "Runs well on" filter at the top: all players, medium-power players (Low and Medium themes) or low-power players (Low themes). A High theme says whether the display's Balanced setting brings it within reach of a smaller player. A custom theme is rated from its parts added up, and the theme builder shows a rating on every part and on the whole theme as you pick. Theme packs are not rated.

### Changed

- The Screen button on the remote says which kind of screen is picked: Now Playing Screen or Idle Screen, with the screen's name below. On Auto it still says Screen.
- An unticked player (Settings > Sources > Players) never shows now. “Any other player” used to bring unticked players back; it covers only players that aren't in the list yet. While it is ticked, a new player shows right away and joins the list ticked. A display's remote offers only the ticked players. When this version first starts, players that were unticked but still showing are ticked once, so no display goes blank; untick the ones you don't want.
- The three Polaroid clocks show your own photos: twelve small prints, one for each hour, with this hour's photo large in the middle (or across the Flip cards and the Digital figures). An hour that has passed gets a new photo. Without photos they show the drawn pictures they had before.
- Everything on a screen that shows your photos follows that screen's Photos choice now. Sliding Tiles, Cover Mosaic and the Album Covers clock used to take from all your photos. The Photos section also appears for screens where only the Polaroid theme, the tiles or the clock use photos; before, those had no place to pick which photos.
- The panel behind the widgets comes from the theme now, like the clock and the background: the separate Panel Style box on Profile > Theme is gone. Each widget still has its own Panel setting, whose first choice is Theme. Profile > Theme lists the widgets that have a panel of their own, and one link makes everything follow the theme. A profile that had picked a different panel than its theme's shows the theme's; one with no theme keeps the panel it had.
- My Displays gives each display a section of its own, with everything in the open instead of behind a More button: name, orientation, performance, volume, lyrics timing, a TV's apps and the schedule. The displays are also listed under My Displays in the left menu, to go straight to one.
- The display's remote overlay has one Screen button instead of Screen Set and Screen. It starts on Auto, which follows what is set up in Settings (the schedule, its Screen Sets and music), and steps through Now Playing and every screen from every set. A picked screen stays on that display, over the schedule and over music, until another screen or Auto is picked. The "A Set Picked on the Remote Stays" choice on the Schedule page is gone, because a pick no longer runs out.
- The Halloween pumpkin clocks look like jack-o'-lanterns now. The round one has carved eyes, a nose and a wide grin lit from inside, clear of the hour marks, on a rounder pumpkin with a stem. Digital has the same face with the time shining out of its mouth; candle light runs along the lower lip through each minute.
- The display's remote overlay is laid out in a new order: Lyrics, previous, play/pause, next and Style on top; lyrics timing under it while lyrics are on; then Player, Theme and Screen. Play/pause stays in the middle, and the highlight stays on the button you are using when the lyrics timing row appears.
- The Ocean theme has a new background, Moonlit Ocean: the same idea as the original, painted. A lighthouse with a turning beam stands on a rocky headland, clouds drift past the full moon, and real-looking swells roll in under its light. A whale comes up now and then, and always when the clock chimes the hour. It replaces the original. Pictures: `tools/ocean-art/night.py`.
- The 4th of July theme has a new background, 4th of July Lake: a small town across a lake at dusk, with a turning Ferris wheel, a lit bandstand, sparklers on the shore and fireworks reflected in the water; a run of shells goes up when the clock chimes the hour. It replaces the original.
- Sliding Tiles and Cover Mosaic now ask plainly what the tiles show, Album Art or Photos, on the Background page of each screen (it was the last entry of the Tile Art list). With Album Art you then pick which albums. With only a few pictures, Sliding Tiles no longer stacks the same one down a column.
- The Summer background (once Beach) is the same scene, better drawn: the same sunset, island, sailboat, three palms, umbrella, shells and starfish in the same places, now with real-looking clouds, sea, foam, sand and palm fronds. It is also a little brighter behind the widgets.
- The AI theme prompt (Settings > Themes > Copy the AI prompt) asks for a complete theme: one background, an analogue, a Flip and a Digital clock that share one chime, one frame and one panel. It has new design advice (glass frames first, art that hugs the edges, nothing across the clock's rings, not cartoonish, original work only) and a complete working example. Both example packs are complete themes now, including the Christmas Village one behind "Download an example".
- The New Year's Eve background is redrawn and replaces the old one: a city across the water at night with fireworks behind it, reflected in the water.
- Profile > Theme and Settings > Themes show a little picture of each theme's screen (album art frame, clock, panel and background), and the themes sit under groups: Classic, Landscapes, Retro, Pop Culture, Seasons and Holidays, with theme packs last. On Profile > Theme the picture follows the clock you pick, clicking it opens the preview, and the description folds away under "What's in it". The background dropdowns use the same groups (Ambient is now Retro, Winter is in Seasons, Christmas is in Holidays).
- The Winter Wonderland theme has a new background, less like paper cut-outs: a frozen pond at twilight with snow-laden spruces, moonlit mountains, two lit lanterns and snow falling near and far. The original background is still there, unchanged, now named Snowy Pines, and screens that used it keep it.
- The Winter Wonderland theme has a clock of its own, a frozen pond in a bank of snow, in place of the Skating Pond comic clock. Skating Pond is still there as a clock face, and screens that use it keep it.
- The Forest background is redrawn, less like paper cut-outs: the same moonlit clearing with real-looking spruces, bark on the near trunks, moonbeams, ferns and toadstools, and the same drifting mist and fireflies.
- Winter Wonderland and Sunday Funnies have new album art frames and panels, both in glass, so the background shows through. Winter is iced glass with frost, snow crystals and frosted spruce in the corners; Sunday Funnies is a clear comic panel with a sun, a moon and a little house on its edges, and its album title moved off the cover to the bottom of the frame. Photos in these frames match. Song text on the Winter panel is easier to read over snow.

- The Christmas background with the tree, the snowman and Santa under the aurora is now called North Pole, because the new Northern Lights theme has that name. The scene itself is the same, and screens that use it keep it.
- Three backgrounds have new names and groups: Geometric Shapes is now New Wave, under Pop Culture; Plaid is now Holiday Plaid, under Holidays; and Beach is now Summer, under Seasons. Screens that use them keep them.

### Removed

- Apply on Settings > Themes (admin), which could change every profile at once, and its server route. Each profile applies themes on its own Profile > Theme page.
- The Panels list on Settings > Themes. Panel Style is picked per profile, on Profile > Theme. A panel that was switched off stays off and is listed there until it is switched on.
- Eight backgrounds: Fireside, Fireplace, Birthday, Easter, St Patrick's Day, Thanksgiving, Farmland and Big City. A screen that used one now shows Blurred Album, and they drop out of any Random or Cycle list.
- The Window View background (the Christmas village seen through a window). A screen that used it now shows Christmas Village, in Random and Cycle lists too.
- The three original drawings behind Ocean, 4th of July and Valentine's Day. Each theme keeps its newer background (Moonlit Ocean, 4th of July Lake and Valentine's Day Roses), and a screen that used an old one now shows the newer one, in Random and Cycle lists too.
- Five plain parts that belonged to no theme. A screen that used one gets the nearest theme part: the Wooden Frame becomes Gallery Mat, the Plain Soft Corners frame and panel become the Soft Corners theme's, and the Thin Dark Border frame and panel become Eclipse. The same goes for photo frames. Photos on Automatic look as before.
- The LED clock face. A screen that used it now shows Digital.
- The Psychedelic background. A screen that used it now shows Neon Swirl, the closest look, in Random and Cycle lists too.

### Fixed

- Text no longer runs over the picture frame of a panel. On Hi-Fi Den, Desert Highway, Laser Show, Latin Rock, Spell Book, Tabletop Quest, Raven Post and Valentine's Day the frame round a small card (News, Scores, Markets, Events, Weather, Fact Cards) now gets thinner with the card, and the card keeps its text clear of it. A single News story with a picture no longer squashes its source line or runs over the bottom: the picture gives way instead.
- Space Opera's light speed jump on the hour happens once and always lands. It used to start a second time while the last notes were playing, and end on the wrong world; on a display that can't draw the worlds with WebGL it never came out of light speed at all.
- Clock chimes play on an iPad again after a tap. The page asked for sound at the start of a touch, which an iPad doesn't count as a tap, and it never recovered when the iPad stopped its sound (the screen locked, or another app played something). Every full tap now starts the sound, afresh if it is stuck, and the clock test no longer asks for a tap you have just made. The Test and chime Preview buttons in Settings recover the same way. An iPad in Silent Mode still stays quiet.
- The last row of a Sports, News or Stocks list no longer touches the bottom edge of its panel in a short slot.
- Clock chimes should no longer crackle on a TV box. Each song is now worked out a few seconds ahead and only played back while the clock animates, instead of every note being made live. A chime starts a moment later (about half a second on a fast computer), and its animation waits for the first note.
- Clock chimes no longer go silent after the first note on a TV box or a Pi. A whole song was handed to the browser at once, and a long one (Christmas Wrap, Waves, Christmas Village) could be more than the screen's processor kept up with until the song was nearly over. Notes are now handed over just before they play, for every clock and theme pack. The songs themselves are unchanged.
- On Settings > Themes, the Enabled switch of a theme that holds one of the app's defaults (Glass) turns off when it is switched off.
- Every progress bar style has the same shadow as the song text over drawn backgrounds and patterns, and like the text has none on a panel. The unplayed part of the Line, Ring and Silhouette bars is solid there, so it reads over a busy picture.
- Letters that hang below the line (g, p, y) are no longer cut off at the bottom of the song title.
- On Balanced and Light, the Northern Lights and New Year's Eve panels drew their decoration across the whole screen when the Weather widget was showing. It stays on the panel now, for theme packs too.
- Photos no longer say "No photos yet" when photos are set up. The Photo widget and Photos background now say why nothing shows: "Loading photos…" while a big library (Plex) is still being read, "No photo sources are turned on" or "This screen's photo album isn't set up any more" when nothing is mapped, "Photos couldn't be loaded: <reason>" when the source fails, and "Photos are set up, but they didn't load: <reason>" when the list is fine but the pictures fail. One picture that fails no longer leaves the space empty (up to four are tried), and a failed or still-loading list is asked for again in seconds instead of after 20 minutes. /api/photos answers within a few seconds while a slow source keeps loading.

### Added

- Custom themes: Profile > Theme has a Custom Themes group with a builder. Pick a background, a clock (Analogue, Flip or Digital), an album art frame, a panel and an album art style, each from pictures, and watch a live preview change as you go; then name it and save. Custom themes belong to your profile, can be edited or deleted, and come first on the remote's Theme button. The pictures are in `public/themes/parts/` (`node tools/theme-previews.js --parts`).
- An Apps widget for any slot of a layout: the apps ticked for that TV, ready to open with the TV remote. An arrow highlights an app, the arrows move, OK opens it; OK with nothing highlighted, or Down past the last row, brings up the display's menu, and Up from the menu goes back to the apps. A slot that rotates waits while an app is highlighted. Its look is its own: Tiles, List or Icons Only, and a Panel. Tiles and icons fill the slot in rows, left to right. It needs the Android TV app; under the slot you pick what a screen without it shows there instead (a free widget is picked to start with), and rotations skip it.
- Open other apps from Mantel on a TV. The display's menu gets an Apps row, last, with the apps you tick for that TV under My Displays, listed from what is installed on it, with their icons. Only screens running the Android TV app have it, and the app needs this update first. While another app is on the screen, Mantel's clock no longer chimes over it.
- Two new layouts, on Now Playing and every other screen. Full + Crawls has one big area with a thin strip above and below it, all the same width. The strips only take widgets that can crawl (News, Sports, Stocks, or a Rotate of them), and those always show as a Ticker there, whatever their Style is set to. Quadrants splits the screen into four equal quarters and takes any widget. Layout ids `crawls` and `quad`.
- Skating Pond is a full theme (Seasons), built around the Skating Pond clock, which is unchanged and moves out of the Sunday Funnies list. The background is a village pond on a winter afternoon in ink and watercolour, with about fifteen skaters going round on the ice, their reflections and blade marks, smoke from the warming hut and a little snow; there are no holiday decorations in it. The Flip clock hangs on the red wall of the hut with twelve pairs of mittens pegged out for the hours. On the Digital clock a skater goes round a figure of eight once a minute, then cuts the new figures into the ice. All three play the dial's waltz, and the skaters and mittens join in on the hour. The album art frame is clear glass with a snowy bank along its foot and a pair of skates hung over the corner (photos get the skates too), and the panel is deep blue ice. Pictures: `tools/pond-art.html`, run by `tools/pond-art.js`.
- Gallery is a new theme (Settings > Theme, under Everyday), built around the Gallery Mat frame, which is unchanged. The background is a museum room after hours: oil paintings on a deep green wall, a lamp that brightens one picture after another, now and then a different painting, and a herringbone floor. Three clocks (dial, Flip and Digital) sit in a black frame and cream mat round a painting that is painted stroke by stroke through the hour, a different one for each of the twelve hours, with twelve round windows of paint for the hour marks. Flip has the figures cut out of mat board; Digital has them painted with a flat brush. The chime is the Promenade from Mussorgsky's Pictures at an Exhibition (public domain) on the piano: each note brushes one paint on. The panel is smoked glass on four brass pins. All the paintings are original and drawn by the app (public/scenes/atelier.js).
- Ball is a full theme (Retro), built round the fifties ball clock, which is unchanged. New are a background, hundreds of ivory balls on fine threads that rise and fall so slow shapes pass through them, one of them coral, against cobalt blue (on the hour a ripple runs out from the coral one); a Flip clock with ivory cards and a Digital clock whose figures swell up out of a board of small dimples, both ringed by the same twelve balls with the coral one going round once a minute; a clear glass album art frame with a curtain of balls hanging round the cover; and a deep blue glass panel. All three clocks share the dial's marimba chime, and the balls bounce to it. Pictures: `tools/ball-art.html`.
- Modern is a full theme (Settings > Theme, under Classic), built round the Modern clock and Solid Colour, which are unchanged. New are two more cream and ink clocks (Modern Flip, like a station board, and Modern Digital, which counts the seconds round the minute marks on its edge) with the same station chime, a clear glass album art frame that carries the clock's minute marks round the cover, and a dark glass panel to match. The colour is still each profile's own pick on the Background page.
- Clock tests in the display's on-screen menu: a last row that plays the hour, half hour or quarter hour chime and its animation right away. Turn it on under Settings > Remote Control (Show clock tests in the menu; off by default). If something keeps a test silent or out of sight (Play Sounds off, quiet hours, sound blocked until the first tap, no clock on screen), the display says so.
- Button Dial is a full theme (Everyday), built around the Button Dial clock, which stays as it was. New are a haberdasher's table for the background, dark cloth strewn with buttons, reels of thread and a tape measure, where a button now and then hops up and turns over; a Flip clock on the cards that shops sell buttons on; a Digital clock with figures made of buttons, over a tape measure that slides out of its case a mark a second; a clear glass album art frame with a tape measure along its foot and a spill of buttons in two corners (photos get the buttons too); and a slate-green glass panel. All three clocks play the marimba tune the round one had. On the hour a needle sews round the edge of the two new clocks, each button it passes turns over on its note, and the buttons on the table hop along. Pictures: `tools/button-art.py`.
- Neon Swirl is a full theme (Retro). Its background is unchanged; new are three clocks with twelve swirl glass marbles for the hours, going round the colour wheel, in a rim of twisted glass cane (a dial of dark marbled glass where a small marble rolls out the seconds, a Flip clock with cards of marbled glass, and a Digital clock with figures bent from glass cane and a marble that rolls along under them), a clear glass album art frame with marbles in two corners, and a violet glass panel edged with cane. On the hour a marble is let go: it circles the dial faster and faster, each hour it passes lights and spins on its note, and it drops into the middle on the last chord. Pictures: tools/neon-art.html. Theme packs can use two new chime sounds, `clink` and `roll`.
- Sliding Tiles is a complete theme now (Everyday), made from the toy itself, a sliding number puzzle with ivory tiles in a petrol blue enamel tray: a round clock over a picture puzzle that mixes itself up every minute and slides back together by the end of it (one of your album covers or photos, from Clock Art), a Flip clock whose figures slide up into place, and a Digital clock whose small tiles rearrange into the time; a frame of clear glass tiles with one missing, a blue glass panel, and a marimba chime that starts out of order and sorts itself out while the puzzle solves in time with it. The Sliding Tiles background is the same.
- Profile > Theme asks what the tiles show, Album Art or Photos, on the cards of Sliding Tiles and Cover Mosaic. Apply sets it for the background on both screens and for the clocks that show pictures.
- Valentine's Day Roses, a second background for the Valentine's Day theme: red satin seen from above, with roses, paper lace, chocolates and flickering tea lights round the edges and a few petals drifting down. The first background is unchanged and stays the theme's default; pick between them on Profile > Theme.
- Waves is a complete theme (Settings > Profile > Theme, under Patterns). The moving scallop pattern stays as it was; it now has three clocks made like a tiled seaside pool (a dial with twelve glazed tiles, Flip on white depth-marker tiles, and Digital in glass mosaic with a lane rope that counts the seconds), a clear glass album art frame with tiles rising along its foot, a deep blue glass panel with a tiled edge, and a surf guitar chime: on the hour a wave runs through the tiles with a beach ball riding on it.
- Space Opera is a new theme (Settings > Theme, under Pop Culture): an original space adventure. The background is the view from an old starship, with twelve painted worlds, one for each hour; on the hour the stars stretch into light speed and the next world comes up. Three clocks sit in worn, painted steel: a dial whose hands are two laser swords, Flip as a port's departures board, and Digital as an amber scope; on the last two a blade of light grows through each hour. The hour plays an original brass fanfare. On the half hour the swords come off their pin and fight, in time with the music, and on the quarters two fighters chase a small courier round the edge of the screen. Every five minutes, unless a chime is playing, a robot built from an old coffee pot climbs over the rim to tighten a bolt or polish a lamp. The album art frame is a glass viewport held by steel clamps, and the panel is dark cabin glass. New chime voices for theme packs: `brass`, `timp`, `warp`, `zap` and `bolt`. Pictures: `tools/spaceopera-art.py`.
- Paper Peaks is a new theme (Landscapes), built round the first Mountains background, the cut-paper one. The scene is unchanged and screens that use it keep it; it is now named Paper Peaks in the lists. New are three clocks made like a box of stacked paper sheets with the same mountains and lake inside: a dial, Flip on folded cards, and Digital with figures folded from one strip of paper that stand in the lake while a paper boat crosses it each minute. Twelve folded stars mark the hours. When the clock chimes, each note of an original little waltz on a zither folds the next star open, and three paper cranes fly by. The album art frame and the panel are dusk-coloured vellum with paper hills and pines in the corners. The Mountains theme keeps the painted lake, Mountains at Last Light, and its own clocks, frame and panel. New chime voice for theme packs: `zither`. Pictures: `tools/paper-peaks.py`.
- The Valentine's Day theme has a new background, Valentine's Day Roses: red satin seen from above, with roses, paper lace, chocolates and flickering tea lights round the edges and a few petals drifting down. It replaces the original.
- A new built-in theme, Autumn (Seasons): wooded hills in full colour round a misty river, with leaves tumbling down and now and then a skein of geese; three clocks with twelve different leaves set in dark amber and a hammered copper rim (a dial, a Flip clock whose cards go from late summer green to the last deep red, and a Digital clock with figures swept together out of fallen leaves and a twig that loses a leaf every five seconds); a clear glass album art frame with two sprigs of turning leaves (photos get one too); and a dark amber glass panel. On the hour the leaves let go one by one to a slow tune for cello, a gust whirls them home, and geese fly over. Theme packs can use two new chime sounds, `cello` and `rustle`.
- The Polaroid theme is complete (Settings > Theme, under Everyday). Its frame is unchanged; new are a walnut table scattered with instant prints that show your own photos (or twelve drawn ones until photos are connected), with a new print laid down and developing every so often; three clocks on black photo-album paper with twelve small prints for the hours (a dial whose picture changes with the hour, Flip cards that make up one wide print, and Digital figures cut from a photo); an album-page panel with paper corners; and a guitar chime on which the prints go milky and develop one by one. Drawing kit: public/scenes/snapshots.js. New chime voices: guitar and card.
- On Profile > Theme, picking a theme's other background now shows it in the theme's little picture.
- Mountains has a second background, Mountains at Last Light: a snowy range worn by water, with a forest on its feet and a lit hut, over a still lake that mirrors it. The last sun on the peaks slowly comes and goes and blazes up on the hour. The first background now has its own theme, Paper Peaks.
- Mountains is a full theme (Landscapes). New are three clocks made like the viewpoint table on a summit, in slate and copper with the whole horizon standing round the edge: a dial, Flip on cards cut from a walker's map of the same peaks, and Digital with figures like sunlit ridges and a lamp that climbs to a summit each minute. The hour's own summit holds the last of the sun. The frame and panel are dusk-coloured glass with the range along the foot and contour lines in a corner. The chime is an original alphorn call with its echo: each note lights another summit while an eagle flies round.
- Cover Mosaic is a full theme (Everyday). Its background, the round Album Covers clock, the Shadow Box frame and the electric piano chime are unchanged and now sit together; new are a Flip clock whose cards are album covers (every new figure turns up another one, and the hour chime deals a new set), a Digital clock on a wall of covers that light up one by one through each minute, and a record-sleeve panel in smoked glass with a spine and the record sliding out at the side. The Clock Art settings (which covers, how many, how often they change, the overlay) work on all three clocks. With few covers or none, plain drawn sleeves fill the gaps on the two new clocks. Theme packs can make clocks out of the listener's covers too (`covers` in a face file).
- Valentine's Day is a complete theme (Holidays). Its background is unchanged; new are three clocks made like a box of chocolates: a dial on a paper lace doily with twelve different sweets for the hours, a Flip clock on squares of a chocolate bar, and a Digital clock with figures piped in icing and sixty sugar pearls for the seconds. The current hour's sweet sits in a gold cup. The chime is a music box waltz that slows down as the spring runs out: each note makes one chocolate jump, and a honeycomb paper heart folds open in the middle of the dial. The album art frame is rose glass with the cover on paper lace, and the panel is rose glass with a lace edge. Theme packs can use the new `musicbox` voice.
- 4th of July is a full theme. Its background is unchanged; new are three parade clocks with twelve painted stars (a calfskin drumhead ringed with sixty pleats of bunting, one a minute; a Flip clock on the side of a marching drum; and a Digital clock whose figures are written with a sparkler, while another burns down through each minute), a clear glass album art frame hung with bunting, a navy glass panel with a flag's folds in it, and a chime: Yankee Doodle on fife and drum, with a sparkler that lights the stars one by one, sticks that play the drum, and bunting that turns like a pinwheel.
- Classic is a full theme, first in the list: the app's plain default look (Blurred Album, the Classic clock, no frame) with the plain Flip and Digital clocks, now named Classic Flip and Classic Digital, and a new Classic panel, a dark warm card with a fine brass line inside its edge. Nothing that was already there looks different. Classic Flip and Classic Digital can play the Westminster chime, with a warm light that passes over the figures; a screen that uses them stays silent and still unless its profile has Play Sounds on.
- Ocean is a full theme (Settings > Theme, under Landscapes). New are three clocks that look into the deep through heavy brass: a porthole with glowing hands, Flip with navy enamel cards, and Digital, whose figures are a school of small bright fish that swims into the next minute. Twelve jellyfish mark the hours and flare with the notes, and a humpback crosses while the chime plays: My Bonnie Lies over the Ocean (public domain) on a concertina, with a ship's bell and a whale far off. With them come an album art frame of sea glass bolted at the corners, with water standing in it, and a panel of dark deep-water glass in a brass bead. Drawing kit: public/scenes/deep.js; art: tools/ocean-art/. New chime voices for theme packs: `concertina` and `whale`.
- Summer is a full theme. New are three clocks of sand in driftwood and rope (a dial with surfboard hands, Flip with beach-hut boards, and Digital with figures drawn in the sand while a small crab leaves a track of the seconds), with twelve pieces of sea glass for the hours and a tide that comes in a little through each hour. On the hour a crab sidles round to a steel-drum tune and a wave washes the sand clean. With them come a sea-glass album art frame with a starfish and shells along its foot, and a panel of sunlit shallows. Pictures: tools/summer-art.py. New chime sounds: `uke`, `pan` and `surf`.
- New Wave is a full theme. Its background is unchanged; new are three early-eighties clocks whose hours are the background's own shapes in glossy acrylic (a dark glass dial in a pink and teal neon ring, a Flip clock in squiggle-print laminate with a card of each colour, and a Digital clock with double neon figures and a neon zigzag that fills up through each minute), a smoked glass album art frame with a neon tube round it, a dark glass panel with a neon edge, and an original synth chime: the neon goes out, each note lights the next shape, and a zigzag strikes across the clock as it comes back on. The plain Digital clock is still there. Theme packs can use the three new chime voices, `synth`, `strings` and `gate`. Drawing kit: public/scenes/newwave.js.
- Sunburst is a complete theme (Retro), built round the Sunburst clock, which is unchanged and keeps its vibraphone chime. New are a petrol-green wall of brass sunburst sculptures lit by the time of day (morning sun through a window, noon, a low evening sun, lamps at night), a Flip clock with enamel cards, a Digital clock with brass house numbers and a little sun that goes round its rim once a minute, an album art frame like a sunburst mirror in clear glass, and a petrol glass panel. When the clock chimes, each note lights up one of the sculptures on the wall. The wall is still pictures and a few fading sparks, so it is light work for any display. Pictures: `tools/sunburst-art.py`.
- Retro Groove is a complete theme (Retro). Its background of rolling pastel waves is unchanged; new are three clocks in cream seventies plastic (a sunburst of twelve petals in nested stripes, a Flip clock, and a Digital clock with figures drawn in five stripes), a clear glass album art frame and a plum glass panel with stripes round the corners, and a soul groove on electric piano with a wah-wah guitar. Each note ripples the stripes of one petal while a pinwheel of colour turns in the middle. The Sunburst clock is still there, unchanged. Theme packs can use the new `wah` guitar voice.
- Sunday Funnies Flip and Sunday Funnies Digital: two more clocks, which make Sunday Funnies a full theme. Flip is the Sunday Strip dial opened out into a page, with the same red dot band and lettered hours round the edge, and four comic-panel cards that run from sunrise to night. Digital is one wide panel with big cut-out figures over a street whose sky follows the time of day; its twelve houses put a light on for every hour, and a paper plane crosses the sky once a minute. The weather is in a speech bubble on both. They play the dial's stride-piano chime: the hours and houses hop on their notes, and the DING! burst pops on the last chord. The dial, background, frame and panel are unchanged.
- Halloween has Flip and Digital clocks, with the same waltz as the round one. Both sit in the album art frame's dark boards and cobwebs, with twelve little jack-o'-lanterns for the hours: each note lights one, and the current hour's stays lit. Flip has spell-book cards under a harvest moon and a spider on its thread; Digital has the time carved through a wide pumpkin, and its grin fills with candle light through each minute. On the hour bats cross the clock.
- New Year's Eve is a full theme: three black-and-gold Art Deco clocks (dial, Flip and Digital) with twelve fireworks for the hours and a crystal ball that drops to Auld Lang Syne, an album art frame of champagne glass with rising bubbles, and a midnight-blue panel. In the last minute of December 31 the ball comes down and the last ten seconds are counted; at midnight (the profile's time zone) the new year lights up on the clock and is written across the sky in fireworks. Opening a display with `?clockat=2026-12-31T23:59:30` starts its clock at that moment, to see it early.
- Photos theme (Settings > Theme, under Everyday): your own photos fill the screen, with a camera's worth of clocks on top. The dial is a lens: the photo shows softly through the glass inside a nine-blade iris. Flip is a chrome rangefinder with flip cards in its window, and Digital is a viewfinder with the time in the orange figures of a camera's date stamp and a light meter that counts the seconds. On a chime the shutter fires, the iris closes and opens, and each note lights its hour with a soft out-of-focus light. The album art frame is a clear glass viewfinder and the panel is smoked glass, both dark enough at the text to read over snow or a night sky. The Gallery Mat frame, the Modern clock and the Polaroid frame are unchanged.
- The Photos background shows out-of-focus evening lights while photos load or when none are connected, instead of a black screen.
- The North Pole theme is complete. Its background is unchanged; new are three clocks of red velvet and white fur (a dial, Flip and Digital) with twelve brass sleigh bells for the hours and Santa's sleigh flying round as the second hand, a clear glass album art frame with Santa's hat on the corner and a strap of sleigh bells, a velvet panel trimmed with fur, and a chime: Up on the Housetop (1864, public domain). Drawing kit: public/scenes/santa.js.
- Holiday Plaid is a complete theme. The plaid background is unchanged; with it come three clocks of cream wool on tartan (a dial, Flip with green wool patches, and Digital with figures cut from tartan and a needle that sews one stitch a second), a clear glass album art frame with tartan corners and a felt Scottie, and a bottle-green glass panel with cream stitching. Twelve felt ornaments mark the hours, each with its own note, and swing as they play Deck the Halls on the hour.
- Snowy Pines is a complete theme (Seasons). Its background is unchanged; new are three clocks knitted in wool (a dial with twelve pines and knitting-needle hands, Flip, and Digital, which knits one more stitch each second), a clear glass album art frame with the pines stitched along its foot, a navy wool panel, and a wooden-flute chime: on the hour a fox trots round, each pine he passes shakes off its snow, and then it snows until they are white again.
- Three clocks for the Winter Wonderland theme: a dial, a Flip clock and a Digital clock, all a frozen pond with twelve snow crystals for the hours. On the hour two skaters glide round to a waltz on bells while frost grows out from each crystal. Flip has cards of white ice; Digital has snowy figures and a skater who crosses the pond once a minute.
- A new built-in theme, Spring: a cherry orchard at sunrise (swaying flowers, drifting petals, two butterflies), a clock face with a vine of twelve blossoms that fold to buds and open with the chime (two birds sing at the end of the hour tune), an album art frame with a flowering vine (photos get one too), and a leaf-green panel. Apply it from Profile > Theme, or pick its parts one by one.
- A new built-in theme, Forest, built round the Forest background: a clock cut from a mossy log, with growth rings, a woodland garland and feather hands, and an owl asleep in a hollow at 6. On the hour the wood goes dark, fireflies come out, and the owl wakes and hoots before and after a short lullaby, then once for each hour. The album art frame is clear glass with the same garland over two corners (photos get one too), and the panel is a dark plank edged with bark. Apply it from Profile > Theme, or pick its parts one by one.
- Forest Flip and Forest Digital: two more clocks for the Forest theme, on a bark-edged board with the same garland, owl and chime. Flip has dark wooden cards lettered like a park sign; Digital has numerals built from branches, and a fox's paw prints cross the board once a minute.
- A new built-in theme, Lava Lamp, round the existing Lava Lamp background: a clock whose hands and hour marks are melting wax, a Flip clock with plum glass flaps, a Digital clock whose wax figures melt into the next minute, a slow late-sixties chime with bubbles, and a clear glass album art frame and panel with wax in them (photos get the frame too).
- Two more lava themes. Liquid Light goes with the existing Liquid Light background: a silver dial, a Flip clock and a Digital clock with coloured oils drifting under the glass, a slow glassy chime, and a glass frame and panel with oils pressed into them. Twelve Lamps brings a new background, a late-fifties lounge with twelve lava lamps along a sideboard, with a starburst dial of twelve little lamps, a Flip clock, a Digital clock built from lamp tubes, a space-age cha-cha chime, and a copper-edged glass frame and panel. Photos get both frames too.
- A new built-in theme, Glass, round the existing Frosted Glass frame and panel: city lights at dusk behind a rainy window (drops bead, run and leave tracks), a bevelled glass dial, a Flip clock with smoked glass cards and a Digital clock with lit glass-tube figures. All three have twelve cut prisms for the hours; each note of the crystal chime lights one, which throws its colour across the clock. The frame and panel keep the name Frosted Glass but are now listed under Glass.
- A new built-in theme, Eclipse, grown from the Thin Dark Border: the sky above the clouds during a total eclipse, a clock that is a black moon with twelve points of sunlight on its rim, a Flip clock and a Digital clock on a black slab lit from behind, a thin black album art frame with a glow in the cover's own colour (photos get a frame too), and a smoked glass panel with a fine bright edge. On the hour the lights go out and come back one with each note, and the last flares at the hour it now is.
- A new built-in theme, Soft Corners: rounded openings set one inside another, lit by hidden light that drifts slowly through four colours, and a soft-cornered square clock with twelve little lit windows, where the window of the current hour stays lit. Flip has ivory cards, and Digital has figures cut in as channels of light, with the windows counting the minute. All three play a slow vibraphone tune that lights a window a note. The album art frame has a light round the cover in the cover's own colour, with a matching panel.
- A new built-in theme, Northern Lights: a still Arctic fjord with snowy peaks, red cabins and slow curtains of aurora mirrored in the water, with no Christmas in it. Its three steel clocks are a dial with the real stars round the Pole Star (the chart turns once a day), Flip cards cut from one view of the sky, and Digital figures made of light over a curtain that fills through each minute. Each note of the chime, plucked on a northern harp, lifts a flare at its hour, and the sky brightens with it. The album art frame is clear glass with aurora caught inside (photos get one too), and the panel is dark glass with peaks along the foot.
- Spring Flip and Spring Digital: two more clocks for the Spring theme, flip cards and numerals grown from vines, on a plate with the same twelve blossoms. Both play the Spring chimes, the first clocks without hands to chime.
- Rock & Roll Flip and Rock & Roll Digital: two more clocks for the Rock & Roll theme, on the front of a guitar amp with the dial's picks and lightning bolt round the edge. Flip has gig-poster cards; Digital has marquee-bulb numerals over a guitar neck, with a pick that slides along it once a minute. Both play the Rock & Roll riff: the picks light up, and the speakers thump on the power chords.
- Christmas Village Flip and Christmas Village Digital: two more clocks for the Christmas Village theme, on a dark green plate with an evergreen garland, eleven baubles and a gold star. Flip has red cards with snow along the top; Digital has candy-cane numerals over a string of lights that comes on bulb by bulb through each minute. Both chime Jingle Bells like the dial.
- A new built-in theme, Christmas Comics, round the Four Panels clock, which moves here from Sunday Funnies unchanged. The background is a snowy street told as a four-panel strip without words, from afternoon to a starry night, while a snowman goes up; snow falls, chimneys smoke, and now and then a car with a tree on its roof drives through all the panels (upright screens stack them). Two more clocks share the dial's four pictures and its cool-jazz chime: Flip, on cards with snow on top, and Digital, in snow-capped title lettering with a robin that hops along the strip once a minute; both have twelve lights, one lit for each hour. The album art frame is clear glass with a string of lights, a robin and a caption box with holly, photos in it match, and the panel is a pine-green caption box. Screens that use Four Panels keep it, also those that follow the Sunday Funnies theme with it.
- A new built-in theme, Christmas Wrap, round the existing wrapping paper background: three kraft-paper clocks tied with baker's twine, with twelve wrapped presents for the hours. The dial's hands are the ribbon ends of a bow, Flip has gift tags, and Digital has figures folded from ribbon and a spool that unrolls through each minute. On the hour they play The Twelve Days of Christmas, counting down from the hour to the partridge, and each present opens to show its gift (with Chime the Hour off, only the hour's own gift and the partridge); quarters play "five gold rings". The album art frame is clear glass tied with ribbon, a bow and a gift tag (photos get one too), and the panel is cranberry glass.
- Themes can bring their own flip and digital clocks: `"time": "flip"` or `"digital"` on a face, with the theme's own plate, numerals and chimes (see the AI prompt in Settings > Themes).

- A new analogue clock face, Button Dial: a cream dial with coloured buttons for the hours, taken from the Neighborhood Notes theme pack. It comes with its own chimes, a marimba tune on the hour that pops the buttons in turn.

- Themes can suggest an album art style. A theme pack says so with `"artStyle"` in theme.json (Album Cover, LP Record, Cassette, ...). Profile > Theme shows the suggestion when you apply a theme, with a choice to keep your own style. Now Playing Style has a new "Theme" option that follows whatever the theme suggests (Album Cover when it suggests nothing). A style you pick yourself always wins, and saved profiles are unchanged. The built-in themes all suggest Album Cover, the only style that shows their frames.

- The remote has a Style button again on Now Playing: it cycles Album Cover, LP Record, Picture Vinyl, Cassette, Picture Cassette, 8-Track, CD, Picture CD, Digital Player, Phone, Random, Cycle and By Era. It shows whenever album art is on screen (in a layout slot or rotation, or classic Now Playing not set to Details Only) and, like the remote's other look changes, lasts on that display until it reloads without touching saved settings.

- The TV app updates itself. It checks for a newer version when it starts and every 6 hours, downloads it in the background, then shows a banner at the bottom of the screen: press OK on the remote to install, Back for later. Android always asks before installing, so you press Install on its prompt too. The first time, Android may ask you to allow Mantel to install apps. Settings and the address are kept. The Back menu has Check for updates (and shows the version). CI now publishes version.json next to NowPlayingTV.apk on the android-tv release. Apps from before this change need one last install by hand.

- Speakers & TVs as a source, which is how YouTube Music shows up (it has no API of its own). The Android TV app now watches the Google Cast devices (Chromecast, Google TV, Nest speakers and groups) and Sonos speakers on its own home network and reports what they play to the server (POST /api/speakers/report and /api/speakers/art, with the display's own device token), so it works in every home that has the TV app, not just the server's. Speakers show under Players as Google Cast / Sonos rows for the profile the display belongs to, with cover art, progress and paused state. Films and TV shows cast to a TV are left out, a song another source already shows isn't shown twice, and grouped Sonos speakers show once. Read-only for now. New page Settings > Sources > Speakers & TVs lists what each TV app hears; the TV app's Back menu shows how many speakers it found and can turn it off. The ListenBrainz page now explains the YouTube Music scrobbler route (Web Scrobbler, Pano Scrobbler).

- Settings > Profile > Sound: a volume for everything the displays play (the clock chimes), with a Test button, and Quiet Hours: between two times (profile time zone, may cross midnight) sounds play at a lower volume or not at all, while animations still play. Each display can also have its own volume (My Displays or Admin > Displays, More): Same as profile, 10% to 100%, or Muted. Quiet hours still turn a display's own volume down. The chime Preview plays at the profile's volume.

### Fixed

- Sports: a team you follow that's in its off-season (an MLB team in December) no longer shows next season's opener months away. New setting Connections > Sports > Show a Team's Next Game: Never, within 3 days, a week (default), 2 weeks or a month (sports.nextDays).
- Settings has one Save button again. The extra Save buttons are gone: iCal names and addresses (Connections > Calendar), the Google Calendar keys and Spotify keys (Admin), and the photo folders and storage limit (Admin > Photo Folders) now save as soon as you change them. Saving the Spotify keys no longer throws away profile edits you hadn't saved yet.
- Connections > Calendar: ticking a calendar (e.g. Holidays in United States), Hide events I declined and the privacy picks now save as soon as you change them. Before, they only saved with the section's own Save button, so ticking one and pressing the page's Save settings lost it. iCal names and addresses still save with the section's Save button.

### Changed

- Profile > Android TV app is now **TV app**, and its install guide is split by kind of TV, each in its own fold-out: **Android TV** (Shield and other Android TV boxes), **Google TV** (Chromecast with Google TV, Google TV Streamer; the Downloader permission is usually granted from the prompt when the download finishes) and **Fire TV** (developer options via the device name, Downloader from the Amazon Appstore, Install unknown apps). The Fire TV steps warn that Vega OS models (Fire TV Stick 4K Select, 2026 Fire TV Stick HD and 4K) can't sideload, and how to check under My Fire TV > About. The adb steps say where debugging is on each kind. New displays running the app are named "TV app".
- Photo frames and album art frames are now one shared list. Photos (the Photo widget, Photo 2 / 3 and the Photos background) can use every album art frame, including the theme ones (Wooden Frame, Shadow Box, Christmas Village, Rock & Roll, Sunday Funnies, Halloween, Winter Wonderland, and theme packs), and album art gets the photo frames Soft Corners, Thin Dark Border and Gallery Mat. Soft Corners and Thin Dark Border are Panel Styles too. Photo frames have a "Theme" option that follows the profile's theme; applying a theme (Profile > Theme) or "Make them all follow the theme" sets photo frames to Theme as well. Saved photo frames keep their look. Frames give photos their look with `photo: { css, pad, bottom }` (CSS on `.np-photo` / `.np-photo-img`), documented in the AI prompt for theme packs.
- Photo can go in more than one slot (up to three: Photo, Photo 2, Photo 3). Picking Photo in a second slot makes it Photo 2 instead of moving the first one. Photo 2 and 3 get their own card in the screen's Photos section (photos, size, layout, animation, timing, frame; "Same as Photo" by default), stored per screen in amPhoto2/amPhoto3/npPhoto2/npPhoto3. Every other widget still appears once per screen.
- "Your Photos" as tile art: Sliding Tiles, Cover Mosaic and the Album Covers clock face can show the profile's photos (All photos) instead of album covers, with the same animations. Up to 48 photos are loaded small and refreshed every 30 minutes; most-played covers show until they arrive. TilesArt / clockArt accept "photos".
- Photos: frame borders, corners and the gap between photos are now the same size on every photo, big or small (measured against the screen; only tiny Wall tiles get a thinner one so the photo still shows). Mosaic: every few changes the big photo moves to another spot; the small photos it lands on fade out and new ones load where it was.
- Week calendar: smaller type across the whole widget (about a quarter smaller in a wide slot, a little less in a tall one), so event titles like "William blood draw" fit on one line instead of wrapping.
- The Android TV app install guide is now under Profile > Android TV app (next to My Displays) for everyone, not only the admin. It opens by saying the app is only for Android TV boxes, and that any other screen just opens the site in its browser. First launch now uses the site address plus the 6-character code added under My Displays, instead of a profile link. My Displays links to the guide.
- The app is now called **Coffee Pub Mantel** (Mantel for short) everywhere people see its name: browser tab titles, the Settings header, the Android TV app's name and dialogs, the Pi's own control page, setup instructions, and the name Plex shows for remote commands. Now Playing stays the name of the music screen. Addresses, the Docker image, the APK file name, the Android app id and the Pi's setup hotspot are unchanged.

### Added

- Stocks: Yahoo Finance as a second quote source, no key needed. The admin picks under Connections > Stocks > Quotes From: Automatic (Finnhub when there's a key, else Yahoo), Finnhub, or Yahoo Finance. Yahoo also has market indexes (^GSPC, ^DJI, ^IXIC, shown by name) and crypto as BTC-USD; crypto typed either way (BTC-USD or BINANCE:BTCUSDT) works with both sources. Yahoo is unofficial, so it can change or block without warning. POST /api/feeds/key { source }.
- News, Sports and Stocks widgets for any slot (Now Playing and every other screen, also in Rotate). Each has its own look per screen: List (as many as fit), One at a Time (bigger, changes every few seconds) or Ticker (one scrolling line), a Panel, and for News, pictures on or off. Sources are per profile under Connections and save as they change:
  - News: RSS / Atom feeds, no key. Tick Google News sections, BBC, NPR, New York Times or The Guardian, or paste any feed address (a local paper, a Google News search for your town). Headlines are newest first, taking turns between feeds.
  - Sports: ESPN's public scoreboards, no key (unofficial, so ESPN can change them without warning). NFL, NBA, MLB, NHL, WNBA, MLS, NWSL, college football and basketball, Premier League, La Liga, Bundesliga, Serie A, Champions League, World Cup. Optional teams to follow per league: then only their games, yesterday's result and their next game. Live games first, refreshed every 30-45 seconds while one is on.
  - Stocks: Finnhub quotes. The admin pastes a free Finnhub key once (Connections > Stocks, or FINNHUB_KEY); each profile lists up to 12 symbols (funds like SPY for the indexes, BINANCE:BTCUSDT for crypto). Shows price, change and today's range, and whether the market is open.
  Everything is fetched by the server only while a display shows it, and shared between displays. New feeds.js; DATA_DIR/feeds.json; GET /api/news|sports|stocks, GET/POST /api/feeds/settings, GET /api/feeds/teams, POST /api/feeds/key. Feed addresses that point inside the home network are refused.
- Corners and Full + Corners layouts (were Corner and Full + Corner): every corner of the screen is a slot now (top left, top right, bottom left, bottom right), and Full + Corners puts all four over a full-screen slot. Set the corners you don't want to Empty. Saved layouts keep their widget in the bottom-right corner. Settings lists the corners as they sit on screen; layouts can have up to 5 slots.
- Each profile can use its own Plex (Sources > Plex > Sign in with Plex): Plex's own sign-in page opens (no token to paste), then the profile picks one of its account's servers; its addresses are tried local first, then over the internet, then Plex's relay, and a server that stops answering gets its other addresses tried again every few minutes. What's playing (only that Plex account's own plays, not others on the same server), listening stats, Fact Cards, album tiles, cover mosaic, ratings, Plex lyrics, Plex photos and play/pause/skip then use that server. Profiles that don't sign in keep using the shared server from PLEX_BASE_URL / PLEX_TOKEN, unchanged. Tokens live only in DATA_DIR/plex.json. Art from a profile's own server is /art?path=px/<profile>/library/... A server that's only shared with the account (not owned) can't show what's playing; Settings says so. New plexauth.js; POST /api/plex/pin|pin/check|servers|server|test|disconnect.
- Full + Corner layout (Now Playing and every other screen): slot 1 fills the whole screen like Single, slot 2 sits over it in the bottom-right corner like Corner. For a clock over photos, the time over the album art, and so on. Any widget goes in either slot. New screens default to Photo + Clock (Idle) and Album Art + Song Info (Now Playing). Layout id 'fullcorner'.
- Sources > Players: rename any player (pencil button); the name is kept per profile (players[].label) and used in the list and on the remote's Player picker. Empty = the device's own name.
- Spotify: a profile can connect more than one Spotify account (Sources > Spotify > Add another account), for Family plans where an Echo or speaker is signed in as another family member. Whichever account is playing shows; play/pause/skip go to that account. Each account has Reconnect / Remove / Test; the admin Spotify check lists every account. A stalled Spotify request no longer blocks polling for good.
- Audiobookshelf as a source, per profile (Sources > Audiobookshelf): the profile's own server address and an API key for its own Audiobookshelf user (Audiobookshelf 2.26+), kept only in DATA_DIR/audiobookshelf.json. Audiobooks and podcasts show on the Now Playing screen chapter by chapter: title, author, "Chapter 7 of 32 · <chapter name>", a progress bar for the chapter, and "Read by … · 43% of the book · 37m left" under it. Each Audiobookshelf app (phone, browser) is a row on Sources > Players. Read-only (no pause or skip from here); playing vs paused is worked out from the position moving, and a session that hasn't moved in 10 minutes counts as stopped. No lyrics for books. Tall book covers show whole over a blurred copy instead of being cropped square. New audiobookshelf.js; POST /api/abs/connect|test|disconnect; /art?path=abs/<profile>/<item>.

### Changed

- Photos: "How Many at Once" became Photo Size (Single photo, Large, Medium, Small, Tiny, Wall): photos of that size fill the screen or slot, from one photo to a wall of 100+ (Lite stops at 24). Sizes are measured against the screen, so Medium looks the same in a slot. Mosaic puts one big photo among them. New frames replace the white print: None (edge to edge), Soft corners, Thin dark border, Polaroid, Frosted glass, Gallery mat; Automatic = Soft corners for the widget, Polaroid for Askew, none behind. New per-screen key PhotoSize (old PhotoCount maps 1 = Single, 2-3 = Large, 4-6 = Medium, more = Small); the old "print" frame is Polaroid. Framed photos now clip the slow pan-and-zoom inside the frame. Settings now keeps the photo choices per screen when editing a screen that is not the first one.
- Remote overlay: the Player button is back (pin this display to one player, or Auto), and a new Screen button steps through every screen (any set) and back to Schedule. Shown with 2+ screens; Screen Set still needs 2+ sets.
- Follow the theme. Background, clock face, album art frame and Panel Style each have a "Theme" choice at the top of their dropdown, shown as "Theme (Christmas Village)". It follows the profile's theme (Profile > Theme, display.theme + display.themeItems) and the remote's Theme button; picking anything else overrides it for that screen. Applying a theme on Profile > Theme makes the profile follow it, and the page lists what was picked on its own with "Make them all follow the theme". Profiles whose picks matched a whole theme moved over once (display.themeV), including the screens in their sets that used that theme's background or clock face. If nothing on a screen follows the theme, the remote's Theme button swaps everything as before.
- Sources > Players shows which player is on screen: its row is highlighted with an "On screen · Playing" (or "Paused") badge, other players playing get "Playing · not shown" or "Paused", and each playing row shows the song and artist. It updates every few seconds (new GET /api/players/status).
- Profile > My Displays: every profile manages its own displays without the admin. A screen with no profile shows a 6-character code; typing it into My Displays makes the screen yours. Opening your own profile link on a display while signed in does the same. Each display card is compact (name, status, Identify, More, Remove); More holds orientation, performance, lyrics timing, the display's own schedule and, on a Pi, its controls. Remove gives the screen back (it shows a new code). Admin > Displays uses the same card plus the profile picker and Forget.
- Orientation (Layout) and Performance are set per display now, not per profile; existing displays took their profile's values once. Missing Cover Art moved to Profile > Theme and Pause Grace to Sources > Players; the Profile > Display page is gone.
- The display's remote overlay is trimmed to couch controls: play/pause/skip, Lyrics on/off, lyrics timing, Theme and Screen Set (only with 2+ sets). Theme cycles through the switched-on themes (built-in and packs), swapping background, clock face, album art frame and panel together until the page reloads; it starts from the theme the saved settings match. Layout, Style, Art, Panel, Progress, Background, Player, Profile and the Settings link are gone from the remote and stay in Settings. A player pinned with the old Player button is cleared, so the display follows the profile's player list again.
- Screen Sets. Now Playing stands on its own; every other screen belongs to a Screen Set (display.sets, screen.set) and the screens of a set take turns, each staying up for its own time (screen.secs: 30 s to 1 h, picked between the screens on Screen Configuration > Manage). One set is the default (schedule.set) and plays when nothing is scheduled; a time block now plays a set (block.set, replacing screens + rotateMin); the remote's Screen Set button picks a set; a display's own schedule picks its default set. A set can't be deleted when it is the only one, and keeps at least one screen. "Copy to..." puts a copy of a screen in another set. Old profiles get one set, "Everyday", holding their screens (old time blocks play the set of their first screen).
- Connections > Photos: tick uploaded photos and Delete selected, or Delete all (both ask first).
- Photos: a screen's photo choices moved from Background into its own Photos section (shown when the screen has the Photos background or a Photo widget). New choices: how many at once (1-12), photo layout (Tiles, Mosaic with one big photo, Askew prints on a table, Side by side), animation (Fade, Fade then slow pan and zoom, Slide in, Flip over, Drop in, Instant), fit and frame per screen. With several photos one changes at a time. The Photos background and the Photo widget share one photo wall (widgets/photos.js). New per-screen keys PhotoCount, PhotoArr, PhotoAnim, PhotoFrame.
- The profile's link moved from the top of every page to Profile > Account. "Default profile" is now Admin > Profiles & links (Make default).
- Rock & Roll face: weather and time are lettered in arcs round the red record label (weather over the top, time and date along the bottom) instead of sitting on the vinyl; a long forecast drops the high/low, then shrinks to fit.
- Settings menu: "Screen Configuration" (Manage, Schedule) then "Screens" (Now Playing, marked "while music plays", then 1, 2, 3).
- Events settings: "Calendars on this screen" moved from the Layout section into the screen's Events section. The Events section's own Save button is gone (its look saves as you change it; the calendar ticks save with Save settings), and Refresh now sits under the preview. A widget's section now appears on a screen's page as soon as the layout gains it.
- Settings > Screens is simpler. The menu lists Screen Settings, Schedule, then every screen: Now Playing, then 1, 2, 3 in the order they show (Screen 1 is the one that shows when nothing else is scheduled; reorder with the arrows). Clicking a screen opens one page with everything for it: background, layout and the settings of each widget it uses. Adding a screen is a name and an Add button (it starts as a big clock). The Now Playing / Idle Mode / Widgets menu groups, the "Start From" list and the Music / Default / Editing tags are gone.
- Each screen keeps its own widget look (clock face, fact cards, weather), not one look shared by every non-music screen. Events and Photo looks are still shared.
- Remote Control moved from Sources to Profile.

### Fixed

- Audiobookshelf books flipped to paused (and off the screen) between the phone app's reports: some apps (Absorb on iPhone) report less often than every 45 s. Each session's reporting rhythm is now learned from its syncs (a book counts as playing for 1.5x its gap + 15 s, up to 6 min). New GET /api/abs/debug?user= shows what the server sees.
- The remote overlay no longer rebuilds on every poll, which made its buttons flicker while focused.
- Settings > Displays / My Displays say why a display isn't following the music: pinned to one player with the remote's Player button, a screen picked with the remote's Screen button (music doesn't take over until Screen is back on Schedule), or a time block that doesn't interrupt for music. A display pinned to a player the profile no longer lists goes back to Auto.
- Audiobookshelf covers: a session synced from a phone's download can come without its book's id; the book is now found among the user's items in progress, and the cover shows whenever the book has one. Test on Sources > Audiobookshelf now says whether covers come through.
- Connections > Photos says clearly that Google Photos picks are copied onto the server (button: "Upload a copy from Google Photos"), and where Google's Done button is. New Storage line: space this profile's photo copies use, the admin's limit and the server's free disk space. Admin > Photo Folders: "Photo storage limit" per profile (MB, default 2048, 0 = none) covering uploads, Google copies and Apple albums; uploads and copies stop at the limit with a clear message.
- Admin > Tools: "Plex photos check" (/api/photos/plexdebug) shows what Plex answers for a photo library and how many photos the app finds, to track down libraries that list nothing.
- Google Photos: when Google refused to start a pick (for example the Photos Picker API not enabled), Settings stayed on "Waiting for your picks…" until the server restarted. It now shows Google's own error with the Pick button again, and a Cancel (Stop while copying) button ends a pick at any time.
- Plex photo libraries showed "0 photos". The listing now tries Plex's flat photo list, then search, then walks the library's folders and albums, and tells photos from albums by their Media entry. An empty answer is asked again after 2 minutes (not 30), and Settings shows what Plex returned when it finds nothing.

### Added

- Week calendar and Month calendar widgets (public/widgets/calview.js): pick them for any slot, on Idle Mode, Now Playing or any screen, like Events. Month shows the whole month grid (today ringed, all-day events as colour bars, "+2 more" when a day is full; a narrow side slot shows coloured dots; a portrait screen drops the times). Week shows seven columns ("Today and the next 6 days" or "This week"), or seven rows in a tall slot. Month + Day = a two-slot layout with Month calendar and Events. Their look (week starts Sunday/Monday, what Week shows, panel, start times) is its own "Week and Month calendars" section on a screen's page whenever its layout uses either, with previews; which calendars show is the screen's Events calendar choice. /api/calendar?view=grid returns the whole month grid; the server now fetches from a week before the 1st to seven weeks after it.
- Screens, step 5: more photo sources. Admin > Photo Folders shares folders from the server (map a share at PHOTOS_ROOT, default /photos, e.g. `/share/Photos:/photos:ro`; hidden and @ folders skipped; up to 5000 photos a folder, sent full size) with chosen profiles, which tick them on Connections > Photos. Google Photos: "Pick from Google Photos" signs in with the Google Calendar app (photospicker scope, no token kept), opens Google's picker, and copies the picked photos into the profile's uploads (Admin > Google Calendar now says to enable the Google Photos Picker API). Apple: paste a public iCloud Shared Album link; its photos are copied to DATA_DIR/photos/<profile>/apple-<album>/ and synced hourly (unofficial iCloud web endpoints). Each folder and album is also a choice under a screen's Photos setting.
- Screens, step 4: photos. Settings > Connections > Photos picks Plex photo libraries and holds uploaded photos (shrunk in the browser to 2560 px, kept in DATA_DIR/photos/<profile>/, list in DATA_DIR/photos.json; server module photos.js). New Photos background (public/scenes/photos.js: cross-fade, slow pan-and-zoom or still, fill or whole photo over a blurred copy, darkening from Background Dimming; Lite = no motion or blur) and a Photo widget for any slot (public/widgets/photos.js, white print or no frame, Widgets > Photo). Each screen picks which photos (All, Uploaded, one Plex library), seconds each, motion and fit on its Background page. Photos are gated like lyrics (/api/photos, /api/photo: only the profile's own displays and sign-ins) and fetched with the device token header, never in a URL. New Corner layout (one small slot in the bottom-right corner) and a Photo Frame screen template (Corner + clock over Photos). The Events widget can show only some calendars on each screen (checklist on the Layout page; calendar.js tags events with a calendar key).
- Screens, step 3: time blocks. Settings > Screens > Schedule adds time blocks (days, from/to in the profile's time zone, past midnight allowed, one or more screens taking turns every 1-60 min, "Don't interrupt for music") with a today strip, and how long a screen picked on the remote stays (1 hour, until the scheduled screen changes, or until switched back). Admin > Displays: each display can follow its profile's schedule or have its own, and shows what it is showing now and why (it reports X-Display-Showing). The display works out its screen every 20 s.
- Screens, step 2: Settings > Screens > All Screens lists a profile's screens (rename, Edit, Duplicate, reorder, Delete) and adds new ones from a copy or a template (Time and Info, Family Calendar, Listening Stats, Big Clock, Now Playing, Blank). Schedule picks the default screen and the screen shown while music plays. The Now Playing and Idle nav groups are now named after the screen being edited (Edit swaps another screen into those pages); the Clock, Fact Cards, Weather and Events pages sit under Widgets and are shared by every non-music screen. The display remote gets a Screen button (Schedule or any screen) when a profile has more than two screens; a picked non-music screen stays up even while music plays, until switched back to Schedule.
- Screens, step 1 (design: https://claude.ai/artifact/DcVWKG4DCdoUqwHD446NWp): each profile now keeps a list of saved screens (`display.screens`, at most 8) and a `display.schedule` ({music, default}). Existing profiles get two screens, "Now Playing" and "Time and Info", made from their current Now Playing and Idle settings, and today's rule (music shows Now Playing, otherwise Time and Info), so nothing on screen changes. The schedule's music and default screens are linked to the old np*/am* keys (Settings still edits those); other screens keep their own background, layout, slots and background options. `?screen=<id>` shows any screen on a display for testing. Applying a theme background also sets it on every screen.
- Clock faces can opt out of the core's digital time and weather: `digital: false` / `weather: false` in `NPFace.register` hides them on that face (html.face-nodigital / face-noweather).
- `--ev-dur` (the chime song's length) is set on :root during a chime, so face CSS can run an animation across the whole song.

### Changed

- Theme AI prompt and THEMES.md no longer tell contributors to design for a Raspberry Pi: themes aim for full detail on a normal TV or tablet. A new "Honour the Performance setting" rule explains Full / Balanced / Light (where it is set and what each level does) so themes draw less in Balanced and hold still in Light. A new rule says layouts and slots move every widget, so a theme must never assume its background lines up with any widget. New guidance on chimes: a length table (hour 10-30 s, half 4-10 s, quarter 1.5-5 s), "Chime animation" (themed motion such as objects circling the face or a door opening, timed to the music with cues and --ev-dur), "Writing good chimes", and where the digital time and weather sit on a face and how to move or hide them.
- AI prompt: new "Animated wallpaper and shader backgrounds" section (drawn scenes vs own-DOM WebGL like Lava Lamp, with what an own-DOM scene must handle and a skeleton).
- Theme-pack chime songs are cut off at 45 s (hour, 60 s with ownCount), 20 s (half) and 8 s (quarter). Built-in faces are unchanged.

### Added

- Weather widget: an "Also Show" list on its Settings page (Idle Mode and Now Playing each have their own) to add feels like, humidity, wind, barometer (pressure with a rising/falling/steady trend), chance of rain, UV index, sunrise and sunset, air quality (US AQI), cloud cover, visibility and a 5-day forecast under the usual temperature, sky and high/low. The widget shrinks to fit its slot. The clock's weather line is unchanged. All from Open-Meteo, still no API key.
- Settings: a live Preview beside every Now Playing Mode and Idle Mode page. It shows the display with a made-up song (and made-up lyrics) and updates as you change things, before you press Save settings. Switch between Now Playing and Idle, Landscape and Portrait, or hide it. It sits on the right on wide screens and above the settings on narrower ones.

### Changed

- Settings: in Portrait (the Preview set to Portrait, or Display > Layout set to Vertical) the Layout pickers draw the slots stacked, name them Top / Middle / Bottom, and call Big Right / Big Left "Big Bottom" / "Big Top", matching how the display already stacks slots on a tall screen.

- "Show weather on the clock" is now a setting of each clock, next to "Show digital time", on both Idle Mode > Clock and Now Playing Mode > Clock, so the two screens can differ. Connections > Weather keeps the location and a "Get weather for this profile" switch for the profile as a whole.
- A profile with no Plex username no longer picks up everyone's Plex playback (and players) when there is more than one profile. It follows only its own account id if one is set by hand; a server with just one profile still follows every Plex session.
- Settings > Players: each player has a remove (✕) button. A removed player comes back on its own if that profile plays on it again.

- Profiles are now private from each other. A display shows a profile only if the admin is signed in on it (sees every profile), that profile is signed in on it (sees only itself), Settings > Displays gave it that profile, or it is paired with that profile for remote control. Anyone else opening the link gets a "This screen isn't set up yet" page with a Sign in button, and Now Playing, stats, weather, lyrics and the profile list (remote overlay) are refused. The remote's profile picker lists only the profiles the screen may show. On first start, every display already in Settings > Displays with no profile set is given the profile it was showing, so screens in use keep working.

### Added

- Theme panels: Rock & Roll (black amp tolex, chrome edge, neon-pink glow), Sunday Funnies (inked comic panel with off-register print shadows), Halloween (dark plum with a jack-o'-lantern glow) and Winter Wonderland (frosted ice). Each built-in theme now includes its panel, so Apply sets the profile's Panel Style too. Theme packs can add panels (`"kind": "panel"`, `NPPanel.register` with CSS on `.np-panel`; see `public/panels/engine.js`), covered in the AI prompt, THEMES.md and the Spooky Season example (a new Candlelit panel).

- Panels: one setting for the surface behind every widget. Clock Fill, the Song Info and Lyrics panels, the Weather and Events backgrounds and the Fact Card background are now all called **Panel**, with the same choices everywhere: Same as profile, None, Frosted Glass, Christmas Village (the red-and-gold present with a bow, formerly "Holiday"). Each profile picks a **Panel Style** on Profile > Theme; every widget follows it unless set on its own, and the Theme page lists those and can make them all follow again. The clock can now have no panel (just the face over the background). Themes can set the panel: Christmas Village now includes its panel. Saved settings keep their look: Frosted Glass picks follow the profile's Frosted Glass style, other picks stay as the widget's own.

- Remote control popup: on screens with a mouse or keyboard (computers, not Android or TV boxes) a "Config: Settings ↗" button opens Settings in a new tab (sign-in still required).
- Example theme pack: the Christmas Village theme (village background, Jingle Bells clock face, garland frame) as an uploadable pack in `themes/examples/christmas-village/`. Settings > Themes has a "Download an example" button beside "Copy the AI prompt" that downloads it as `christmas-village.zip`, so people can see a finished pack or give it to an AI assistant as a model.

- Settings > Profile > Theme: every profile can pick a whole theme (built-in themes and switched-on packs) and apply it in one click. Apply sets that profile's clock face (Idle Mode and Now Playing), album art frame and background on both screens, then saves. Each theme shows what it holds, a Preview of the clock (with chimes) and of the album art, and an "In use" badge when the profile is using it. A theme with two of one kind (Sunday Funnies' two faces) lets you pick which. Profiles can sign in and do this themselves; anything can still be changed on its own page afterwards.

- Three more built-in themes. Sunday Funnies: a new Sunday comics page background, the Sunday Strip and Four Panels clock faces, and a new comic-panel album art frame with a caption box. Halloween: the Halloween background, a new carved jack-o'-lantern clock face with an original spooky waltz on the hour, and a new cobweb frame with a spider. Winter Wonderland: a new snowy night background (pines, frozen pond, falling snow, no holiday decorations), the Skating Pond clock face, and a new frosted ice-blue frame with snow and icicles.
- Every item in a built-in theme now carries the theme's name (Christmas Village, Rock & Roll, ...). Sunday Funnies has two clock faces, so the second is "Sunday Funnies Panels".
- Settings > Themes: the "On" tick boxes are now switches. Packs and built-in themes have an "Enabled" switch that turns the whole theme on or off; each item has its own switch.

- Rock & Roll built-in theme: the Rock & Roll pattern background, the Rock & Roll clock face and a new Rock & Roll album art frame (an amp cabinet: black tolex, chrome corner protectors, chrome piping with a neon-pink glow, and a lightning-bolt badge). The Rock and Roll background is renamed Rock & Roll.
- Built-in themes: bundles of built-in items that belong together, each with its own box in Settings > Themes (a tick per item, All on/off, Preview, Apply). The first is Christmas Village: the Christmas Village background, the Christmas clock face and the Holiday album art frame. Bundled items leave the general Built-in list and sit under the theme's name in the dropdowns. A new bundle is one `kind: 'bundle'` line in `public/themes/builtin.js`.
- Settings > Themes: every pack item and built-in theme has a Preview that opens the same preview as Clock settings: clock faces with their chime buttons and sound, album art frames on a Now Playing screen with a sample song and cover, backgrounds behind the clock. Packs get an Apply button that sets the pack's clock face (Idle Mode and Now Playing), album art frame and background (both screens) on one profile or all of them; anyone can change them again afterwards.
- Settings > Themes: switch built-in themes on and off. Every built-in background, clock face and album art frame has a tick box (All on / All off per kind); the defaults (Classic face, Clean frame, Blurred Album and Solid Colour backgrounds) stay on. A switched-off item leaves the dropdowns, the remote and Random/Cycle; a profile that already picked it shows the default until it is on again, and its pick is kept.
- Make your own themes: Settings > Themes has a "Copy the AI prompt" button. Paste the prompt into an AI assistant, say what you want, and it writes a pack that follows every rule (pack format, drawing kits, chime music, a complete example). `THEMES.md` explains the system and the rules; `themes/examples/spooky-season/` is a worked example pack (face with chimes, frame, background).
- Theme packs: Settings > Themes (admin) installs a pack from a .zip (a `theme.json` plus one .js file per background, clock face or album art frame), switches packs on and off, and removes them. Every upload is checked first (`themes.js`: required fields, ids, sizes, each file registers its own `pack/item` id, no network, storage, eval or outside URLs); a failed check installs nothing and lists what to fix. Packs live in `DATA_DIR/themes/` and survive updates. A pack's items appear in the dropdowns under the pack's name; removing a pack sends profiles that used it back to the defaults. `npm run check-themes -- <folder or .zip>` runs the same check.
- Themes, step 2: clock faces are plug-ins. Classic, Sunburst, Ball, Modern, Christmas, Rock & Roll and the three Sunday Funnies faces moved into `public/faces/<id>.js`, each registering its drawing, CSS, chime songs and snow with `NPFace.register` (loaded on first use, so displays no longer download faces they don't show). Chime songs moved with their faces (`NPChimes.register` + `NPChimes.kit`). Album Covers and the time faces stay in the page. Nothing looks or sounds different.
- Themes, step 1: one theme registry (`/themes/registry.js`, built by the server from `public/themes/builtin.js` and the scene manifest) now feeds the clock face and album art frame lists in the server, Settings and the remote. Album art frames moved out of the display page into their own files (`public/frames/<id>.js`, registered with `NPFrame.register`, loaded on first use). Nothing looks different; saved settings keep their ids.
- Clock chimes: a "Chime the Hour" checkbox (on by default) for every analogue face. After the hour tune the clock strikes once per hour in that face's own voice (Christmas bells, vibraphone, marimba, soft chime, electric piano, power chord); Westminster and the Sunday Funnies faces keep their own count. Untick it for just the tune. The Settings preview follows the box before you save.

### Fixed

- Remote control overlay no longer runs off the screen: it now uses the full screen width, and when the settings buttons still don't fit they split into even rows (remote up/down follows the rows).
- Sunday Funnies faces: the Sunday Strip speech bubble is a rounded box with a proper inked tail; Skating Pond and Four Panels letter their hours in a clean band inside the outer ring (no paper discs or number cards over the rings, panel gutters stop at the panels); Four Panels' weather tag fits on one line without cutting off.

### Changed

- Digital time on the round clock faces: bigger time with a small AM/PM, and the date on a small line under it (Sunday Strip already shows the date on its dial, Panels keeps its small time box).
- Sunday Funnies faces: a clean outer ring with smoother hand-inked lines inside; each face has its own shorter tune (Sunday Strip: stride piano with a DING! burst; Skating Pond: a waltz; Four Panels: a four-bar jazz phrase, one bar per panel) and livelier chime animations (bouncing page and wiggling caption, skaters skating loops with shivering pines and chimney puffs, panel pictures that come to life).

### Added

- Progress bar styles: Settings > Now Playing Mode > Song Info > Progress Bar picks Waveform (default), Hairline, Dots, Reflected Wave, LED Meter, Pill, Tape Ruler, Ring or Silhouette (display.npProgress, test with ?progress=). All use the accent colour; Pill, Ring and Silhouette carry their own times.
- Sunday Funnies clock faces: Sunday Strip (newsprint dial, date caption box, weather in a speech bubble), Skating Pond (snowy pond scene with skaters) and Four Panels (a four-panel winter strip; the current quarter hour's panel is lit). Original hand-inked designs with an embedded OFL hand-lettering font (public/scenes/funnies.js). Their chime is an original swung cool-jazz piano trio: an 8-bar tune and a counted hour on the hour, a turnaround lick on the half hour and a blue-note figure on the quarters, with hopping numerals, a popping speech bubble, gliding skaters with snow, and flashing panels.

### Changed
- Ring progress: the elapsed time now sits inside the ring, and the ring is centred under the details when the text is centred. Every progress style now sits as far below the format/bitrate/stars line as that line sits below the album.

- Settings works on phones: under 860px wide the left nav is a slide-in drawer behind a Menu button in a sticky top bar that shows the current section and page (it closes on pick, tap outside or Escape). Fields are 16px so iOS no longer zooms when one is tapped, copy-link bars no longer push the page sideways, and the top bar and Save bar respect the notch and home indicator.
- Progress bar no longer bounces: segments now light up whole (each fades in) instead of filling bit by bit, and small timing drift from the server is absorbed by running the local clock slightly faster or slower, so the bar and elapsed time never step backwards except on a seek or a new track.
- Song Info can switch to lyrics again: Settings > Now Playing Mode > Song
  Info has "Auto Switch to Lyrics When Available" (display.npInfoLyr). When the
  layout has no Lyrics slot, Song Info shows the lyrics whenever a track has
  them, and the remote's Lyrics button switches back and forth, as the classic
  view did. Greyed out when Lyrics has its own slot. On for profiles that had
  lyrics on before.
- Every layout shape remembers its own slots and Rotate picks, on both screens
  (display.npLayouts / amLayouts). Switching shapes in Settings or on the
  remote brings back what that shape last had; shapes never seen before start
  from the current picks plus defaults.

- Christmas clock chimes: the hour now plays the whole of "Jingle Bells" (verse and chorus, public domain) with the ornaments swinging and snow falling throughout; the half hour now plays the old hour chime ("Jingle bells, jingle bells, jingle all the way").

### Fixed
- Fact Cards: the big number shrinks to fit its card and slot, so long values
  (like 1,234,567 all-time plays) never spill out of the box at any slot size.
- Settings > Events: the Background (and the other look settings) now save the
  moment you change them. Before, they only saved with the Events card's own
  Save button, so using the page's main Save settings lost the choice.

### Changed
- Now Playing widgets have their own settings, separate from Idle Mode.
  Settings > Now Playing Mode now has Album Art, Song Info, Lyrics, Clock,
  Fact Cards, Weather and Events pages, each shown only when the Now Playing
  layout uses that widget; Layout only picks the shape and what goes in each
  slot. Clock, Fact Cards and Weather start as a copy of each profile's Idle
  Mode settings (display.npW); Now Playing Events settings default to "Same
  as Idle Mode". Idle Mode's widget pages now follow only the Idle layout.
- Settings page and card headings are in all caps.
- Holiday album art frame: the plate behind the garland is now the shared
  frosted glass instead of a solid green.

### Added
- Holiday is now an option wherever Frosted Glass is: Clock Fill, Track
  Details, Fact Cards, Events and the new Weather background. They all share
  one Holiday look (green wrapped paper, a gold edge and a red bow) defined
  once, like the glass.
- Settings > Idle Mode > Weather: Weather Style (Stacked, Side by Side,
  Temperature Only) and Background (None, Frosted Glass, Holiday) for the
  Weather widget.

### Changed
- Settings regrouped. Profile: Account and Display. Sources: Players, Plex,
  Spotify, ListenBrainz and Remote Control, each source on its own page.
  Connections (was General): Time Zone, Weather and Calendar. "Now Playing"
  is now "Now Playing Mode" to match Idle Mode. "Person & Plex" is gone.
- The sign-in account is no longer tied to a Plex username. Each profile has
  its own sign-in name (Profile > Account), which starts as the old one (the
  profile id), so nobody's sign-in changes. Renaming it doesn't change the
  profile id, so ?user= links, paired displays and Spotify keep working. New
  profiles get their id from the sign-in name or label, never from Plex.

### Changed
- Stats is gone from Idle Mode. Its pages are now Fact Cards: the #1 artist,
  song and album (single winners), the play totals, last 30 days, and a small
  "When you listen" heat map. A slot that showed Stats now shows Fact Cards,
  and the Stats settings page is removed.
- Frosted Glass is one shared definition (tint, blur, sheen and shadow) used by
  the Clock Fill, Track Details, Album Art Frame, Fact Cards and Events, so they
  all match.

### Added
- Lyrics Panel (No Panel, Frosted Glass, Holiday) in the Now Playing Lyrics
  settings, from the shared Frosted Glass and Holiday definitions.
- Triple layout (three equal slots, a third each) for Idle Mode and Now Playing.
- Lyrics Alignment (Auto, Left, Center) in the Now Playing Lyrics settings. Auto
  is left when the Lyrics slot has another slot to its left (beside the album
  art), centred in a centre, single or stacked slot.
- Now Playing layouts: the same five shapes as Idle Mode (Single, Dual, Big
  Right, Big Left, Hero Center) with fixed slot sizes. Album Art, Song Info and
  Lyrics go only here; the Clock, Fact Cards, Weather and Events can go here
  too (they move over from Idle Mode while a track plays and look the way their
  own settings say). Each widget is centred in its slot. Lyrics and Song Info
  can each have a slot. When a track has no lyrics, the Lyrics slot shows its
  failover, picked in the Lyrics section (Song Info, Fact Cards, Clock, Weather,
  Events or Empty; default Song Info if it has no slot of its own, else Empty). Lyrics is never part of a rotation; Rotate works as
  in Idle Mode for everything else. A profile keeps its classic Now Playing
  view until a layout is picked or a slot is changed.
- Settings > Now Playing > Layout is one page: the layout at the top, then a
  section for each widget it uses (Album Art style and frame, Song Info panel,
  Lyrics, links to the Clock / Fact Cards / Weather / Events settings). The
  separate Style page is folded in, and Track Details (now Song Info) no longer
  sits beside the old view picker. The remote's View button becomes Layout for
  profiles with a layout.
- Rotate in the Idle Mode slot menu: tick which widgets take turns in that
  slot (Clock, Fact Cards, Weather, Events), with a Rotate Every setting. Each
  widget appears once, in one slot or one rotation.

### Fixed
- Idle Mode Hero Center layout is now a fixed 25% / 50% / 25%, so both side
  slots are the same width and whatever is in the middle sits dead centre on
  the screen. Slot sizes never change with what is in them.

### Changed
- The calendar connection moved to its own always-visible page, Settings >
  General > Calendar (next to Weather): Google connect / disconnect, which
  calendars, iCal addresses, hide declined, and privacy. Idle Mode > Events now
  holds only the widget's look. A connected calendar shows on the Events widget
  with no separate on/off switch.

### Added
- Idle Mode layouts: pick a shape (Single, Dual, Big Right, Big Left, Hero
  Center) from little thumbnails in Settings > Idle Mode > Layout, then what
  goes in each slot (Clock, Fact Cards, Stats, Weather or Empty). A slot is only
  a place: each thing is centred in it and keeps its own look from its own
  settings. Old "Clock and Stats / Clock Only / Stats Only / None" settings
  carry over and look exactly as before. The remote overlay's View option is
  now Layout.
- Fact Cards: one fact from your play history at a time (top album this week,
  artist of the month, plays this year vs last year, listening streak, next
  milestone, song on repeat, when you listen, night owl / early bird, new
  artists this month, and more), rotating with a fade. New Settings > Idle Mode
  > Fact Cards page: Card Style (Mix, Big Number, Spotlight, Sentence,
  Caption), Card Background (Frosted Glass, None, Holiday: a wrapped present
  with a bow), Next Fact Every, and which kinds of facts to show. The server now
  counts plays by week, month and year in the profile's time zone.
- Weather can sit in a slot of its own as a big icon and temperature.
- Calendar events for Idle Mode (Events widget). Each profile connects its
  Google Calendar once from Settings > Idle Mode > Events (read-only Google
  sign-in; the refresh token stays in `DATA_DIR/calendar.json`) and/or pastes
  private iCal addresses (recurring events expanded on the server). The
  Events page holds the widget's own look: Next up / Agenda / both / one line,
  range, most events, Glass or None background, colour dots, 24-hour times.
  Privacy: events only reach signed-in browsers, paired displays and displays
  given the profile in Displays; each profile picks titles / "Busy" / nothing,
  with a per-display override. Admin > Google Calendar has the one-time
  Google Cloud setup guide. The widget (`public/widgets/events.js`) is a
  slot choice in Idle Mode > Layout; its Settings page shows when a slot uses it.
- Holiday album art frame: the cover set in an evergreen garland with red
  berries, gold baubles, twinkling warm lights and a red bow on top.

### Fixed
- Spotify playback that `/me/player` leaves empty (Alexa / Echo playing by
  voice, some Connect speakers) now falls back to Spotify's currently-playing
  endpoint, so it still shows. New Settings > Tools > Spotify link shows what
  Spotify reports for a profile right now (playback, track, devices), to find
  devices that don't appear.

### Added
- Settings > Players shows each player's source icon (Plex, Spotify,
  ListenBrainz) so it's easy to tell them apart.
- ListenBrainz as a music source. Each profile can follow a public ListenBrainz
  username under Players (with a Check button), so Spotify, Apple Music,
  YouTube Music and anything else that reaches ListenBrainz shows on the
  display, with no developer app or paid account. It shows up as a
  "ListenBrainz" player in the list, read-only (no pause/skip), with an
  estimated progress bar and album art from Spotify or the Cover Art Archive.
- Settings > Spotify is now a five-step setup guide: the https Redirect URI to
  copy, exactly what to fill in on Spotify's dashboard, Save and test for the
  keys, a reminder to add people under User Management, and every profile with
  Connect and Test buttons. Players has a Spotify Test button too, and errors
  are explained in plain words.
- Plex is optional. Without `PLEX_BASE_URL` / `PLEX_TOKEN` the server runs on
  Spotify and ListenBrainz alone (stats, tiles and the mosaic stay empty).
- Spotify as a music source. The admin pastes a Spotify app's keys under
  Settings > Spotify (with the Redirect URI to register shown there), and each
  person connects their own Spotify account under Players. Their Spotify devices
  appear in the player list next to the Plex players and follow the same ticks
  and order (playing beats paused, then priority). Track, artist, album, year,
  progress and album art come through to every Now Playing style, and
  play/pause/skip on a display works for Premium accounts. Keys and tokens are
  kept in `DATA_DIR/spotify.json`, never in the settings browsers can read.
  Stats, album tiles and the mosaic still come from Plex only.

### Fixed
- Settings > Displays no longer fills up with every browser tab that opened Now
  Playing. A new screen appears right away only if it's the Android TV app, a
  Pi frame, a home-screen/full-screen app or a display paired for remote
  control; any other browser appears after 10 minutes of showing the page
  (background tabs don't count). Unset entries that were only passing tabs are
  forgotten when the server starts (and hourly), and unset displays unseen for
  30 days go too. A browser that blocks storage no longer makes a new display
  on every poll.

### Changed
- Settings has a left navigation. Admin pages (Displays, Lyrics, Android TV
  app) sit on top and only show for the admin; below them, the profile picker
  (with Add / Remove) and that profile's pages: Person & Plex, General (display,
  performance, weather and time zone), Now Playing, Clock & Stats. One page
  shows at a time, with links to its sub-headings, and the page is kept in the
  address (`/config#nowplaying`) and remembered between visits. On a phone the
  menu becomes rows of buttons above the page. Save settings still saves
  everything at once.

### Added
- Performance modes replace the Lite mode checkbox: Full (every effect),
  Balanced (the old Lite: fewer particles, lower frame rates, no glass blur, no
  spinning records) and Light (Balanced plus still backgrounds: animated
  scenes, the Christmas scenes, Ambient shaders and patterns draw one frame and
  stop, and tiles change every 15 s). Set per profile in General, or per
  display in Settings > Displays (which wins). Profiles and displays that had
  Lite on are now Balanced. `?perf=full|balanced|light` overrides for testing;
  `?lite=1` still works and means Balanced.
- Screen resolution for Raspberry Pi displays (Settings > Displays): 1080p,
  900p or 720p. The Pi's helper edits `video=` in cmdline.txt and reboots once.
- Album art is served scaled down to what the screen shows (`/art?w=`, using
  Plex's photo transcoder, with the original as a fallback): a tiny copy for
  the blurred backdrop, small ones for tiles, mosaics and lists.
- Lyrics on the Now Playing screen: timed lyrics replace the track details
  beside the art, the current line highlighted and scrolling with the song.
  Off by default. An admin picks the source in Settings > Lyrics (Plex Pass
  lyrics, LRCLIB, or Plex then LRCLIB) and each profile turns lyrics on under
  Now Playing > Lyrics. No lyrics ship with the app: they are fetched while a
  song plays, kept only on this server, and served only to signed-in, paired or
  set-up displays. Songs without timed lyrics show the normal details.
- Lyrics timing per display: a slider in Settings > Displays, and Earlier /
  Later nudges in the remote overlay while a song plays.
- Cover Mosaic background (Album Art group, both screens): an edge-to-edge wall
  of album covers that flip in one by one, then keep swapping one cover at a
  time. Uses the Sliding Tiles settings (tile art, change interval, speed).

### Changed
- Christmas Wrap now sits in the Christmas group of the Screen Background
  dropdowns (it still scrolls the same way).

### Changed
- Fireplace now sits in the Christmas group of the Screen Background dropdowns.

### Changed

- Weather on the round clock faces: a big temperature on top with the conditions and high/low on a smaller line under it (Panels keeps its one-line caption; Pond, Sunburst and Rock nudged up to fit).
- Album Covers face is round: the covers sit in a circle behind the hands, inside a frosted glass rim. Clock Fill now shows for this face too, like the other analogue faces.
- Rock & Roll face: the "Now Playing" and "45 RPM" label text is gone; the record now sits under the weather and the digital time, which show on the label when they are turned on. Sunburst shows them too, inside the inner ring.
- Flip face: AM/PM is its own flip card, and the four digit cards are always there (a single-digit hour leaves the first card blank, so nothing shifts).
- Digital face redesigned: big heavy digits with a two-dot colon, AM/PM indicator lamps, a hairline that fills across each minute, and a bold small-caps date.
- Flip, Digital and LED: with weather on, the glass rectangle grows and the weather gets its own single line underneath (no more overlap or wrapping).

### Changed
- Settings: the Android TV app section is collapsed by default ("Show install guide").
- Android TV app: every build is signed with one permanent key (kept in the repo's
  Actions secrets, never committed), so new APKs install over the old app. Each build
  also gets a rising version number. One last uninstall is needed for apps installed
  before this change.

### Changed

- Time zone is now a per-profile setting in General > Time Zone (Automatic = the weather location's zone). The clock shows the time in it, and a Raspberry Pi showing the profile sets its system clock to it. The per-Pi picker on Settings > Displays is gone (the row shows the zone in effect); a time zone set there before moves onto the display's profile on the next start.

### Changed

- Settings: "Show weather on the clock" moved from General > Weather to the Clock section, next to "Show digital time on analog clocks". General > Weather keeps the location and units, now always shown (picking a location still turns the weather on).

### Changed

- Each clock face owns its backing shape: the analogue faces sit on a round backing, Album Covers on a rounded square, and Flip, Digital and LED on a rectangle that wraps the digits. The Clock Background (shape) setting is gone; Clock Fill (Frosted Glass for now) is the material applied to that shape, including the rectangle of the time faces.

### Changed
- Fireplace background: the opening and fire now fill most of the screen, and a
  mantel across the top is dressed for Christmas with pine garland swags,
  twinkling lights, gold bells, red bows, baubles, stockings, candles and little
  paper trees.

### Added

- **Album Covers** analogue clock face: the album-cover grid is the dial, with bold white outlined markers and hands. Its options (Album Covers count, Clock Art, Change Clock Art, overlay colour and dimming) show only when this face is picked. Chimes: warm electric-piano chords; on the hour the markers light in turn, the covers brighten and shuffle to a new set.

### Changed

- Clock Fill now styles the other faces' dials and keeps Frosted Glass (more styles to come); Album Tiles moved out of it into the Album Covers face. Saved settings with the Album Tiles fill on the Classic face (the old default) switch to Album Covers. The see-through dials from the previous build are reverted.

### Added
- **Fireplace** background (Scenes): a fieldstone fireplace filling the screen,
  with a crackling fire on iron dogs, glowing coals, rising sparks, the room's
  light flickering with the fire, and candles on the mantel. Not seasonal, so it
  works all year.

### Fixed

- Clock Fill "Album Tiles" showed empty glass when the profile's Clock tiles was set to "None — no album art". That option is gone (Frosted Glass is the no-art fill); old "None" settings now get 3 x 3. The analogue dials are see-through over the tiles, so the covers show behind the hands on every face, also with the Circle shape.

### Added

- **Rock & Roll** analogue clock face: a black vinyl record dial with a red label, guitar picks for the hours and a lightning bolt at 12, a drumstick hour hand and an electric-guitar minute hand. Chimes: a drumstick count-in, a power-chord riff and a big ringing chord with a crash on the hour (the label spins, the picks light up, the dial shakes); two power chords on the half hour; a cowbell on the quarters that lights the pick at 3 or 9.

### Fixed
- Santa flyby (all scenes): the reindeer now fly level with the sleigh, and the
  reins run from the sleigh through each reindeer's harness instead of hanging
  below them. Rudolph's nose sits on his nose.

### Changed

- Clock chimes reworked. Settings > Clock has **Chime Frequency** (On the Hour / Hour and Half Hour / Every Quarter Hour), **Play Sounds** and **Play Animations**, with a **Preview** button (On the Hour, Half Hour, Quarter Past, Quarter To). Each analogue face has its own big hour chime, shorter half-hour chime and little quarter chime, synthesised in `public/scenes/chimes.js`:
  - Christmas: "Jingle Bells, Jingle Bells, Jingle all the way" with sleigh bells on the hour (wreath swings, snow), "Jingle Bells" on the half hour (gentler sway, light snow), a little bell on the quarters that shakes the ornament at 3 or 9.
  - Classic: Westminster Quarters on tower bells, striking the hour; the hour bars glow with each note.
  - Sunburst: vibraphone arpeggios that burst the rays in turn.
  - Ball: bouncy marimba, one ball bounces per note.
  - Modern: soft station chime; the numerals light up in turn.
  Old "Off" settings become both switches off.
- Remote menu: "Art Frame" is now "Art" and "Track Details" is "Details". Settings: "Default frame" is now "Default".

### Fixed

- Raspberry Pi setup hotspot listed no networks: the Pi 3's Wi-Fi can't scan while it is the hotspot. The Pi helper now saves a scan before the hotspot starts (and every 5 min while connected) and Comitup falls back to it; the setup page is retitled "Connect Now Playing to your Wi-Fi". Applied by the helper's self-update, no card needed.

### Removed
- Record Crate album art frame (saved settings fall back to Clean).

### Added

- Settings > Displays: per-display **Lite mode** (from link/profile, On, Off) that wins over `?lite=1`, and on a Pi's row a **Time zone** picker (Automatic = the shown profile's weather location). The Pi helper applies it with `timedatectl` and restarts the display.
- Pi helper updates itself: when the server's `kiosk/` helper files differ from the installed ones, it downloads them from `/kiosk/<file>` and restarts (the image now includes `kiosk/`).

### Fixed

- Lite mode no longer hides the clock's second hand. The clock ticks every second in lite mode too.

### Changed
- Wooden Frame now uses the wood turntable's grain, with mitred corners.
- Record Crate redrawn as a real crate seen from the front: four boards around
  the records, the cover as the front record and the other sleeves' edges
  stacked behind it.

### Added

- **Raspberry Pi management**: a small helper on the Pi (`kiosk/np-agent.sh`, `np-ctl.sh`) checks in with the server, so the Pi's row in Settings > Displays shows Wi-Fi, temperature, power and uptime, with Reload display, Reboot, Shut down and Wi-Fi setup mode buttons. A local page on the Pi (`http://<pi-ip>/np/`, locked with a code from Settings) has the same controls. New `POST /api/agent`, `POST /api/displays/command`; stored in `DATA_DIR/agents.json`.

### Added

- **Settings > Displays** (admin): every screen that opens Now Playing checks in and is listed (name, online/last seen, profile it shows, screen size, IP). Give a display a name and a profile from Settings and it switches within seconds, with no keyboard or mouse on the display; **Identify** puts its name on its screen. Stored in `DATA_DIR/displays.json`.
- Raspberry Pi kiosk: `kiosk/` first-boot scripts (no screen blanking, Wi-Fi help screen, Comitup `NowPlaying-Setup` fallback hotspot).

### Docs

- KIOSK.md (Raspberry Pi frame) rewritten for current FullPageOS 0.14 (Bookworm): WiFi via `wifi.nmconnection`, HDMI forcing via `cmdline.txt`, public URL.

### Added
- Track Details setting (Settings > Now Playing, remote overlay, `?infopanel=`):
  No Panel, or Frosted Glass, which puts the title, artist and progress on a
  frosted panel. Works with every now-playing style.
- Album Art Frame: four more frames, Wooden Frame (wood moulding + cream mat),
  Record Crate (cover tilted in a crate with other sleeves behind), Shadow Box
  (black frame with a brass lip, cover floating) and Polaroid (album title
  handwritten underneath).

### Added
- Album Art Frame setting (Settings > Now Playing, next to Style; also in the
  remote overlay and `?artframe=`): Clean, or Frosted Glass, which sets the
  cover on a frosted plate like the clock's.

### Changed
- Plain album-art view: the cover is about 15% smaller and sits beside the
  track text as one centred group, with a thin light rim, a soft sheen and a
  faint glow in the cover's own colour instead of a flat black shadow.

### Fixed
- Ambient backgrounds sometimes stayed frozen after switching background,
  switching screens or resizing: the old canvas's "context lost" event arrived
  after the new canvas started and paused it.

### Added
- **Christmas clock face**: holly wreath around the edge, glass baubles for the
  hours, a gold star at 12 and candy-cane hands.
- **Clock Event** (Christmas face, shown only when that face is picked): On the
  Hour (default), Half Hour, Quarter Hour or Off. The baubles swing, the star
  flares and snow and gold sparkles drift across the clock for a few seconds.
  Optional **Play a sound** (off by default): a tower-bell chime then sleigh
  bells, synthesised in the browser. Browsers allow sound only after the page
  has been tapped once. `?clockevent=1` fires one on load for testing.

### Added
- Clock & Stats: Stat Pages list in Settings (shown when the view includes stats).
  Tick the pages to show and use the arrows to set the rotation order.
- "Top lists show" setting: Top 5, 8 or 10. Top 5 is a big #1 with four tiles beside it.
- Settings: an "Android TV app" section with a Download APK button, a short link
  (`/tv`) for the Downloader app, and a step-by-step install guide (developer
  options and unknown sources, Downloader or adb, entering the display address,
  pairing the remote).
- The "Build Android TV app" workflow now publishes each plain build to the
  `android-tv` GitHub Release as `NowPlayingTV.apk`; the server's `/tv` link
  redirects there (override with `TV_APK_URL`).

### Changed
- The stats panel uses the same frosted glass as the clock plate.
- Titles on bigger stat tiles wrap to two lines instead of cutting off.

### Added
- Players: an "Any other player" row in each person's Players list. Tick it to fall
  back to whatever else is playing when your ticked players are quiet, untick it to
  follow only the ticked ones, and move it up or down like a player.
- Remote overlay: Player picker. Auto follows the profile's list, or pin this
  display to one player (remembered on the display).

### Added
- Random and Cycle backgrounds (new "Mix" group in both Screen Background
  dropdowns): tick which backgrounds to use, grouped like the dropdown. Random
  picks a new one for each song on Now Playing and each time the Clock & Stats
  screen comes up; Cycle steps through the list every 1, 5, 10, 15, 30 or 60
  minutes. The options for the ticked kinds (snow, pattern speed, flow speed,
  tile art, colour) show while a mix is on.

### Fixed
- Backgrounds saved in Settings from the Holidays, Landscapes and Ambient groups
  fell back to Blurred Album on the display (only the address-bar test worked).
- Backgrounds stay the bottom layer: both screens get their own compositing
  layer above them, and over a drawn scene or pattern the track text gets a
  soft shadow and the unplayed waveform bars are solid so the scene doesn't
  show through.

- Holiday backgrounds (new "Holidays" group in Screen Background): New Year's
  Eve (skyline at midnight, fireworks, gold swags, champagne), Birthday
  (bunting, bobbing balloons, cake with flickering candles, confetti),
  Valentine's Day (heart lights, rising hearts, roses, candles), St Patrick's
  Day (green hills, rainbow, pot of gold, drifting shamrocks), Easter (meadow,
  painted eggs, basket, butterflies, a bunny hopping past), 4th of July
  (red/white/blue fireworks over a lake, waving flag, bunting fans),
  Thanksgiving (harvest fields at sunset, falling leaves, geese, pumpkins,
  cornucopia) and Halloween (full moon, haunted house, jack-o'-lanterns, bats,
  dangling spider, fog). Code-drawn, gentle motion, dark open centre; each in
  public/scenes/<id>.js.
- Ambient backgrounds (new "Ambient" group in Screen Background): Neon Swirl,
  Psychedelic, Retro Groove, Lava Lamp and Liquid Light. Slow psychedelic
  swirls, contour blobs, pastel 70s waves, rising lava-lamp wax and a calm
  oil-projector glow, drawn by a WebGL shader below screen resolution (half;
  a third in Lite mode, at 20 fps) with a simple fallback where WebGL is
  missing. Flow Speed (Slow/Normal/Fast) per screen; follows Background
  dimming. Code lives in public/scenes/ambient.js.
- Landscape backgrounds (new "Landscapes" group in Screen Background): Forest,
  Mountains, Beach, Ocean, Big City and Farmland. Code-drawn paper-cut scenes
  with gentle motion and the busy parts kept to the edges so the middle stays
  open for the text. Forest: moonlit pines, drifting mist, fireflies. Mountains:
  alpenglow peaks mirrored in a lake, thin clouds, a circling hawk. Beach: sunset,
  waves washing up the sand, swaying palms, a sailboat and gulls. Ocean: full
  moon, rolling swells, a lighthouse with a slow sweeping beam, a distant ship and
  the odd whale. Big City: skyline across a river, windows switching on and off,
  tower beacons, bridge traffic, reflections. Farmland: patchwork fields at golden
  hour, barn and silo, a turning windpump, swaying wheat, geese and fireflies.
  Each lives in its own file in public/scenes/.
- Scene engine for backgrounds in their own files (`public/scenes/`): one line
  in `scenes/manifest.js` adds a background to the server's checks, both Screen
  Background dropdowns (grouped) and the remote overlay; the scene file loads
  only when it is picked. The Christmas dropdown group is now called Christmas.
- Pattern backgrounds (new "Patterns" group in Screen Background): Christmas
  Wrap, Rock and Roll, Geometric Shapes, Waves and Plaid. Code-drawn seamless
  tiles that scroll like animated wrapping paper, with Scroll Speed
  (Still/Slow/Normal/Fast) and Scroll Direction options per screen. The tile is
  painted once and slid by a CSS transform, so there is no per-frame drawing.
  Code lives in public/scenes/patterns.js; the server now serves /scenes/*.js.
- Players per profile: Settings lists every Plex player a person has played from
  (found automatically). Tick the ones to follow and order them; if two are
  playing at once, playing beats paused, then the higher one wins. None ticked
  follows any player. Replaces the player name text filter, which carries over.

### Changed
- Wood turntable base: the grain is now organic: wavy lines with uneven
  spacing and weight, soft colour streaks, and a few knots the grain bends around.

### Changed
- Christmas lights twinkle gently now: each bulb slowly brightens and dims on
  its own rhythm, with a rare soft sparkle (the last build flashed too fast).
- Northern Lights: the lanterns are replaced by a snowy stone path to the cabin
  door, lined with lit candy canes joined by garland. Two deer and a few rabbits
  stand in the open yard to the left.

### Added
- **Profile** button in the remote overlay (shown when there is more than one person): choose whose listening this display follows. Presses cycle the names; after a short pause the display switches and remembers the choice. Picking the profile in the display's address clears the override.

### Added
- **Bronze Glass** turntable base: smoked brown/bronze glass that frosts the background like Glass.

### Changed
- Window View: the garland, bows, ribbon, wreath, sill greenery and ledge snow
  are about twice as large, and the sill garland has lights.
- Christmas lights in every scene now twinkle: strings chase in groups and
  single bulbs flicker now and then. Unlit bulbs show as dim glass.

### Fixed
- LP tonearm pivot moved left (x 93 → 90) so its bearing sits inside the turntable base instead of hanging over the right edge, most visible on the Glass base. The arm's start/end angles were recomputed so the stylus still lands on the same grooves.

### Fixed
- Settings: the browser's password manager no longer fills your sign-in username into a person's Plex account ID. A hidden username field next to the password box takes the autofill instead, and the server now ignores account IDs that aren't numbers, so a bad saved value is dropped and the ID is found automatically again.
- The Plex username box no longer shows "Drowbe" as its example text.

### Added
- **Look up** button next to Plex account ID (admin): lists the accounts on your Plex server by name and ID. Click one to fill it in.

### Changed
- **Album tiles in the clock are now a clock setting, not a background.** "Album Tiles in a Frame" is gone from Screen Background. Clock & Stats → Presentation has a new **Clock Fill** (Album Tiles / Frosted Glass), with Clock Art, Change Clock Art, Clock tiles and the overlay shown under it when Album Tiles is picked. So the tiled clock now works over any background. Saved settings move over on their own: the old framed background becomes Blurred Album + Album Tiles, and every other background keeps its frosted clock. The remote overlay has a Clock Fill button too.

### Fixed
- Image builds no longer fail on Docker Hub rate limits (429): QEMU binfmt,
  BuildKit and the node:20-alpine base image are pulled from Google's
  Docker Hub mirror (mirror.gcr.io).

### Added
- **Window View** scene: the whole screen is a six-pane window (portrait: 2x3)
  looking out on the snowy village, with frost creeping in from the pane
  corners, snow on the ledges, a garland with lights along the top, a lit
  wreath, and candles and greenery on the sill. Snowfall, extras and Santa
  Flyby all work here.

### Changed
- Snowy ground (Village bank and hills, Northern Lights snowfield) now has
  texture: soft blue drift shadows with bright crests, faint specks and
  glinting sparkles, instead of a flat white band.

### Added
- **Turntable Base** option for the LP and Picture Vinyl styles: Classic (dark), Glass (smoked, frosts the background behind it) or Wood (walnut). Shown under Now Playing Style when an LP style can appear. `?lpbase=` overrides for testing.

### Fixed
- LP turntable corners: the frame behind the plinth now matches its rounded corners, so no tint, edge line or square shadow shows past them.

### Changed
- **Remote control now uses pairing instead of a typed key.** The first time a
  display's playback button is pressed it shows a 4-digit code; approve it in
  Settings → Person & Plex → Remote Control and that display can control
  playback from then on. Paired displays are listed there and can be removed.
  The remote key address (`?key=`) is gone.

### Changed
- **More festive scenes.** Fireside: a fully dressed tree (bead garlands, more
  ornaments, candy canes, many more twinkling lights), a lit wreath above the
  mantel and on the window, lights on the curtain rod, bows on the garlands.
  Northern Lights: a bigger cabin with roofline and fence lights, wreaths, door
  lanterns, a decorated tree, a snowman and a lantern-lit path. Village: a lit
  town tree by the church, a wreath and lights on the church, wreaths on nearly
  every door and lights on more roofs.
- Settings: Santa Flyby only shows for the Village and Northern Lights; the
  scene option labels are shorter.

### Added
- **Two more Christmas scenes** (Screen Background > Scenes), drawn in code like
  the village:
  - **Fireside**: a cozy room with a crackling fire, swaying stockings and
    flickering candles on the mantel, a lit tree with presents, and snow falling
    past the window. Extras: embers rising from the fire.
  - **Northern Lights**: rippling aurora over moonlit mountains, a snowy pine
    forest and a cabin with a smoking chimney. Extras: reindeer cross the ridge
    now and then.
- **Santa Flyby** option (Off / On the Hour / Every Half Hour / Every Quarter
  Hour) for the Village and Northern Lights: Santa's sleigh and reindeer cross
  the sky with a gold sparkle trail. `?santa=1` sends him once on load.
- **Christmas Village:** the moon's glow now breathes softly, and a few clouds
  drift across the sky.

### Changed
- The scene options (Snowfall, Extra Effects, Santa Flyby) now apply to all
  three scenes.

### Changed
- **Christmas Village:** brighter window glow; about a third of the windows now
  switch on and off now and then; most chimneys smoke steadily (the rest puff
  now and then).
- **Screen Background dropdowns are grouped**: Album Art, Scenes, Plain.

### Added
- **Background dimming slider** for each screen (Now Playing, Clock & Stats).
  It controls the dark overlay over whichever background is showing (and the
  sliding tiles' brightness and the village's centre shade). 50% is the
  original look.

### Changed
- **Sliding Tiles background has its own settings per screen.** Now Playing and
  Clock & Stats each get Tile Art (Most Played / Recently Played / Random from
  Library), Change Tile Art (Never to 60 min) and Slide Speed, shown under the
  Screen Background when Sliding Tiles is picked. Clock Art now applies only to
  the framed clock tiles.

### Fixed
- Sliding tiles no longer rebuild every minute when stats refresh, and no longer
  follow the Change Clock Art timer.

### Added
- **Christmas Village background** for Now Playing and Clock & Stats. A paper-cut
  snowy village at night, drawn entirely in code (no images, no album art): snowy
  rooftops, glowing windows, a church steeple against the mountains, and pine
  branches with hanging ornaments across the top corners. Snow falls in three
  depths, windows and string lights twinkle, ornaments sway, and now and then a
  chimney puffs smoke or a shooting star crosses the sky. Options under it:
  Snowfall (Off / Light / Normal / Heavy) and Chimney Smoke & Shooting Stars
  (On / Off), set per screen. The scene is a static layer painted once; motion
  runs on one canvas at 30 fps (18 fps and half the snow in Lite mode). Also in
  the remote overlay and as `?npbg=xmas` / `?ambg=xmas`.
- **None (Background Only)** option for the Clock & Stats view.
- **Remote control overlay.** Any remote or keyboard press (or a tap on a touch
  screen) brings up a panel with Previous / Play-Pause / Next and this screen's
  View, Style (or Clock Face) and Background. Arrows move, Select changes, and it
  hides after 6 seconds. Look changes apply to that display only until it
  reloads. Media keys (play/pause, next, previous) act straight away.
- **Playback control** (`POST /api/control`): sends play, pause, next and
  previous to the person's Plex player, through the Plex server first and then
  straight to the player on the LAN. Allowed for a signed-in owner/admin, or a
  display opened with the profile's remote key (Settings → Person & Plex →
  Remote Control). Players that won't take commands show the buttons greyed out.
- **Notifications layer** (`#notice`): short messages at the top of the screen,
  used for command results for now.

## [1.0.0] - 2026-12-14

First release. A plug-it-in-and-forget "now playing" shelf display that mirrors
one person's Plexamp listening, served from the QNAP and shown full-screen on a
wall-mounted tablet.

### Added
- **Now-playing screen** — album art with a blurred art backdrop, title, artist,
  and album · year.
- **Detail row** — audio format, bitrate, and the track's star rating (hidden
  gracefully when a track is unrated).
- **Waveform progress bar** — Plexamp-style amber waveform, seeded per track so
  it's stable, with a smooth elapsed/remaining time counter.
- **Play stats** on the now-playing view.
- **Ambient screen** (shown when paused/idle) — large clock over the last-played
  cover plus all-time listening stats: top artists, top tracks, top albums, and
  totals (tracks played · distinct artists).
- **20-second pause grace** before the display switches from now-playing to the
  ambient screen, so brief pauses don't flip the frame.
- **Responsive layouts** — landscape puts art on the left and info on the right;
  portrait stacks them. Screen Wake Lock keeps the display awake.
- **One-user filter** — only the configured Plex username's music is shown, so
  the owner's own playback elsewhere is ignored.
- **Privacy by design** — Plex is polled locally and the token stays server-side;
  the tablet only ever loads one URL, with no token on the device.
- **Zero runtime dependencies** — a single Node service; config is all via
  environment variables.
- **Deployment** — QNAP Container Station compose files (prebuilt GHCR image, and
  a run-from-source alternative), a `Dockerfile` with a `/healthz` healthcheck,
  and a GitHub Actions workflow that builds and publishes a multi-arch
  (amd64 + arm64) image to GHCR on every push to `main` and on version tags.
- **Hardware guide** — `FLASHING.md` for putting LineageOS on a Fire HD 8
  (8th gen, "karnak") to run the frame without Fire OS.

[Unreleased]: https://github.com/coffee-pub-studio/coffee-pub-nowplaying/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/coffee-pub-studio/coffee-pub-nowplaying/releases/tag/v1.0.0
