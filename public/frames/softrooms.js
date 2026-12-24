// Album art frame: Soft Corners (the theme's). The cover lies in a soft-cornered recess with a hidden light round it, in
// the cover's own colour (--artglow). The plain rounded cover is a frame of its own, public/frames/soft.js.
// Built-in frame; see public/frames/engine.js for the contract.
NPFrame.register('softrooms', { css:
  'html.np-std.af-softrooms #art-wrap { padding: calc(var(--art) * .062); border-radius: calc(var(--art) * .125); background: linear-gradient(165deg, rgba(84,80,98,.74), rgba(34,32,44,.8)); box-shadow: 0 1.6vmin 4.4vmin rgba(8,6,18,.45), 0 .4vmin 1vmin rgba(8,6,18,.35); }\n' +
  'html.np-std.af-softrooms #art, html.np-std.af-softrooms #artph { border-radius: calc(var(--art) * .068); box-shadow: 0 0 0 calc(var(--art) * .01) rgba(var(--artglow, 240,150,110), .7), 0 0 calc(var(--art) * .028) calc(var(--art) * .014) rgba(var(--artglow, 240,150,110), .85); }\n' +
  'html.np-std.af-softrooms #artph { inset: calc(var(--art) * .062); overflow: hidden; }\n' +
  'html.np-std.af-softrooms #art-wrap::after { border-radius: inherit; background: none; box-shadow: inset 0 calc(var(--art) * .004) calc(var(--art) * .003) rgba(255,255,255,.34), inset 0 0 0 1px rgba(255,255,255,.1), inset 0 calc(var(--art) * -.006) calc(var(--art) * .012) rgba(0,0,0,.3); }\n',
  // Photos have no sampled colour, so their light is a warm cream.
  photo: { pad: .016, css:
    '.np-photo { border-radius: calc(var(--rad, 10px) * 1.5 + var(--pb, 0px)); background: linear-gradient(165deg, rgba(84,80,98,.78), rgba(34,32,44,.84)); box-shadow: 0 .8vmin 2.4vmin rgba(8,6,18,.45), inset 0 .15vmin .15vmin rgba(255,255,255,.32), inset 0 0 0 1px rgba(255,255,255,.1); }\n' +
    '.np-photo-img { border-radius: calc(var(--rad, 10px) * 1.5); box-shadow: 0 0 0 calc(var(--pb, 4px) * .16) rgba(255,214,176,.75), 0 0 calc(var(--pb, 4px) * .6) calc(var(--pb, 4px) * .2) rgba(255,190,140,.55); }\n' }
});
