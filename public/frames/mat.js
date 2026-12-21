// Album art frame: Gallery Mat: a thin black frame round a wide cream mat with a bevelled window, as in a gallery (the
// Photo widget's Gallery Mat, now on album art too). Built-in frame; see public/frames/engine.js for the contract.
// Photos draw Gallery Mat themselves (public/widgets/photos.js), so no photo look is needed here.
NPFrame.register('mat', { css:
  '/* Gallery Mat: black frame, cream mat, bevelled window. */\n' +
  'html.np-std.af-mat #art-wrap { padding: calc(var(--art) * 0.075); border: calc(var(--art) * 0.02) solid #16130f; border-radius: 0.2vmin; background: #f2eee6;\n' +
  '  box-shadow: 0 0.8vmin 2.4vmin rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.15); }\n' +
  'html.np-std.af-mat #art, html.np-std.af-mat #artph { border-radius: 0; outline: 1px solid rgba(0,0,0,0.25);\n' +
  '  box-shadow: 0 0 0 calc(var(--art) * 0.008 + 1px) #e6e0d4, 0 0 0 calc(var(--art) * 0.008 + 2px) rgba(0,0,0,0.12); }\n' +
  'html.np-std.af-mat #artph { inset: calc(var(--art) * 0.075); }\n' +
  'html.np-std.af-mat #art-wrap::after { border-radius: 0; background: linear-gradient(150deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 35%); box-shadow: none; }\n'
});
