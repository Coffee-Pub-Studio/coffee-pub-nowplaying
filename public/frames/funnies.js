// Album art frame: Sunday Funnies: the cover as a comic panel. Heavy ink border on newsprint, a cheap-press colour
// misregistration (cyan and red offset outlines), and a yellow caption box with the album title, hand lettered.
// Original design. Built-in frame; see public/frames/engine.js for the contract.
NPFrame.register('funnies', { css:
  '/* Sunday Funnies: comic-panel frame. */\n' +
  'html.np-std.af-funnies #art-wrap { padding: calc(var(--art) * 0.05); border-radius: 0.2vmin; background: #fffaf0;\n' +
  '  border: calc(var(--art) * 0.022) solid #1f1a17;\n' +
  '  box-shadow: 0.9vmin 0.9vmin 0 -0.1vmin rgba(95,179,217,0.85), -0.5vmin 0.6vmin 0 -0.1vmin rgba(224,96,90,0.75), 0 2vmin 5vmin rgba(0,0,0,0.45); }\n' +
  'html.np-std.af-funnies #art, html.np-std.af-funnies #artph { border-radius: 0; box-shadow: 0 0 0 calc(var(--art) * 0.01) #1f1a17; }\n' +
  'html.np-std.af-funnies #artph { inset: calc(var(--art) * 0.05); overflow: hidden; }\n' +
  'html.np-std.af-funnies #afcap { display: block; top: calc(var(--art) * 0.075); left: calc(var(--art) * 0.075); max-width: 72%;\n' +
  '  padding: calc(var(--art) * 0.012) calc(var(--art) * 0.03); background: #f8e08a; border: calc(var(--art) * 0.01) solid #1f1a17;\n' +
  '  box-shadow: calc(var(--art) * 0.012) calc(var(--art) * 0.012) 0 #1f1a17; transform: rotate(-2deg); z-index: 3;\n' +
  '  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: none; text-transform: uppercase; letter-spacing: 0.04em;\n' +
  '  font-family: "NP Hand", "Comic Sans MS", "Segoe Print", "Marker Felt", cursive; font-size: calc(var(--art) * 0.045); line-height: 1.2; color: #1f1a17; }\n' +
  'html.np-std.af-funnies #art-wrap::after { border-radius: 0; box-shadow: none; background: none; }\n',
  photo: { pad: 0.016, css:
    // Round a photo: an inked comic panel on newsprint with off-register cyan and red print shadows.
    '.np-photo { background: #fffaf0; border: 0.45vmin solid #1f1a17; border-radius: 2px;' +
    ' box-shadow: 0.7vmin 0.7vmin 0 -0.1vmin rgba(95,179,217,0.85), -0.4vmin 0.5vmin 0 -0.1vmin rgba(224,96,90,0.75), 0 1.4vmin 3vmin rgba(0,0,0,0.45); }\n' +
    '.np-photo-img { border-radius: 0; box-shadow: 0 0 0 0.35vmin #1f1a17; }\n' }
});
