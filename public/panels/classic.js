// Panel: Classic. A dark, warm card with one fine brass line just inside its edge, like the rim of the Classic clock.
// The Classic dial already has that rim, so its backing goes without the line.
// Built-in panel; see public/panels/engine.js for the contract.
NPPanel.register('classic', { css:
  '.np-panel { background: linear-gradient(rgba(34,27,22,.62), rgba(24,19,16,.7)); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); box-shadow: 0 1.2vmin 3.6vmin rgba(0,0,0,.42); }\n' +
  '.np-panel::before { content: ""; position: absolute; inset: .9vmin; border-radius: 1.5vmin; padding: max(1px, .16vmin); pointer-events: none; z-index: -1; background: linear-gradient(135deg, #f6e3b0, #c79a4b 45%, #7d5a27); opacity: .85; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }\n' +
  'html.shape-circle .np-panel#clockface::before { border-radius: 50%; }\n' +
  'html.face-classic .np-panel#clockface::before { content: none; }\n' +
  'html.face-flip .np-panel#clockface #aweather, html.face-digital .np-panel#clockface #aweather { bottom: 9%; }\n' +
  '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(30,24,20,.88); }\n' });
