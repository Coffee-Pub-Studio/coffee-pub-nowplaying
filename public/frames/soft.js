// Album art frame: Soft Corners: the cover with gently rounded corners, a hairline rim and a soft drop shadow (the
// Photo widget's Soft Corners, now on album art too). Built-in frame; see public/frames/engine.js for the contract.
// Photos draw Soft Corners themselves (public/widgets/photos.js), so no photo look is needed here.
NPFrame.register('soft', { css:
  '/* Soft Corners: rounded cover, hairline rim, soft shadow. */\n' +
  'html.np-std.af-soft #art-wrap { border-radius: calc(var(--art) * 0.045); background: none;\n' +
  '  box-shadow: 0 0.6vmin 1.8vmin rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.06); }\n' +
  'html.np-std.af-soft #art, html.np-std.af-soft #artph { border-radius: inherit; }\n' +
  'html.np-std.af-soft #art-wrap::after { border-radius: inherit; background: none; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06); }\n'
});
