// Panel: Soft Corners (the theme's). Dark satin with a stepped, softly lit edge, matching the frame. The plain card is a
// panel of its own, public/panels/soft.js. The clock keeps the shape its face gives it.
// Built-in panel; see public/panels/engine.js for the contract.
NPPanel.register('softrooms', { css:
  '.np-panel:not(#clockface) { border-radius: 4.4vmin; }\n' +
  '.np-panel { background: linear-gradient(165deg, rgba(62,57,74,.76), rgba(26,24,35,.84)); -webkit-backdrop-filter: blur(1.4vmin); backdrop-filter: blur(1.4vmin); box-shadow: 0 1.6vmin 4.4vmin rgba(8,6,18,.42), 0 .4vmin 1vmin rgba(8,6,18,.3), inset 0 .22vmin .2vmin rgba(255,255,255,.32), inset 0 0 0 1px rgba(255,255,255,.1), inset 0 0 0 1.15vmin rgba(255,255,255,.045), inset 0 0 0 1.35vmin rgba(255,230,204,.24), inset 0 0 2.6vmin 1.2vmin rgba(255,220,190,.12); }\n' +
  '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(38,35,48,.88); }\n' });
