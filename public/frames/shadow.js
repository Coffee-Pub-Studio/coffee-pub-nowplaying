// Album art frame: Shadow Box: thin black frame with a brass lip, the cover floating over a deep backing.
// Built-in frame; see public/frames/engine.js for the contract.
NPFrame.register('shadow', { css: "/* Shadow Box: thin black frame with a brass lip, the cover floating over a deep backing. */\nhtml.np-std.af-shadow #art-wrap {\n  padding: calc(var(--art) * 0.12); border: calc(var(--art) * 0.028) solid #0c0c0e; border-radius: 0.3vmin;\n  background: linear-gradient(160deg, #2a2a2e, #151517);\n  box-shadow: inset 0 0 0 0.25vmin #b08d57, inset 0 2.4vmin 4vmin rgba(0,0,0,0.6), 0 1vmin 2vmin rgba(0,0,0,0.4), 0 3vmin 7vmin rgba(0,0,0,0.55);\n}\nhtml.np-std.af-shadow #art, html.np-std.af-shadow #artph { border-radius: 0.3vmin; box-shadow: 0 1.4vmin 2.6vmin rgba(0,0,0,0.7), 0 0.3vmin 0.6vmin rgba(0,0,0,0.5); }\nhtml.np-std.af-shadow #artph { inset: calc(var(--art) * 0.12); overflow: hidden; }\nhtml.np-std.af-shadow #art-wrap::after { border-radius: 0; box-shadow: none; background: linear-gradient(125deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 32%, rgba(255,255,255,0) 48%); }\n",
  photo: { pad: 0.026, css:
    // Round a photo: thin black frame with a brass lip over a deep backing, the photo floating on it.
    '.np-photo { background: linear-gradient(160deg, #2a2a2e, #151517); border-radius: 2px;' +
    ' box-shadow: inset 0 0 0 calc(var(--pb) * 0.22) #0c0c0e, inset 0 0 0 calc(var(--pb) * 0.22 + 0.2vmin) #b08d57, inset 0 1.4vmin 2.4vmin rgba(0,0,0,0.6), 0 0.8vmin 2vmin rgba(0,0,0,0.5); }\n' +
    '.np-photo-img { border-radius: 2px; box-shadow: 0 1vmin 2vmin rgba(0,0,0,0.7), 0 0.3vmin 0.6vmin rgba(0,0,0,0.5); }\n' +
    '.lite .np-photo-img { box-shadow: 0 0.3vmin 0.6vmin rgba(0,0,0,0.6); }\n' }
});
