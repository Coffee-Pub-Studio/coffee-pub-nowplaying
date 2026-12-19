// Panel: Sunday Funnies: an inked comic panel: a white border with off-register red and cyan print shadows over
// a halftone night-blue fill (white text stays easy to read). Matches the comic-panel frame.
// Built-in panel; see public/panels/engine.js for the contract.
NPPanel.register('funnies', {
  css: '.np-panel { background-color: #1d2340; background-image: radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1.5px); background-size: 7px 7px;' +
       ' -webkit-backdrop-filter: none; backdrop-filter: none; border: 0.5vmin solid #fffaf0;' +
       ' box-shadow: 0.8vmin 0.8vmin 0 #e8413c, -0.45vmin -0.45vmin 0 #2fb4d6, 0 1.2vmin 3vmin rgba(0, 0, 0, 0.5); }\n'
});
