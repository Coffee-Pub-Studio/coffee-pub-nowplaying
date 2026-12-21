// Album art frame: Thin Dark Border: a slim near-black border with a faint light edge (the Photo widget's Thin Dark
// Border, now on album art too). Built-in frame; see public/frames/engine.js for the contract.
// Photos draw Thin Dark Border themselves (public/widgets/photos.js), so no photo look is needed here.
NPFrame.register('line', { css:
  '/* Thin Dark Border: slim black border with a faint light edge. */\n' +
  'html.np-std.af-line #art-wrap { padding: calc(var(--art) * 0.022); border-radius: calc(var(--art) * 0.016); background: #0d0f13;\n' +
  '  box-shadow: 0 0.6vmin 1.8vmin rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.09); }\n' +
  'html.np-std.af-line #art, html.np-std.af-line #artph { border-radius: calc(var(--art) * 0.008); }\n' +
  'html.np-std.af-line #artph { inset: calc(var(--art) * 0.022); overflow: hidden; }\n' +
  'html.np-std.af-line #art-wrap::after { border-radius: inherit; background: none; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.09); }\n'
});
