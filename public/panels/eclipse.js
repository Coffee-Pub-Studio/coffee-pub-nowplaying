// Panel: Eclipse. Smoked glass with a hairline of light round it, brightest at the top right where the sun gets past.
// The theme's clocks bring their own black moon or slab, so the panel steps aside there.
NPPanel.register('eclipse', { css:
  '.np-panel { position: relative; background: radial-gradient(60% 90% at 100% 0, rgba(255,226,184,.15), rgba(255,226,184,0) 70%), linear-gradient(rgba(6,8,15,.66), rgba(6,8,15,.78)); -webkit-backdrop-filter: blur(16px) saturate(1.15); backdrop-filter: blur(16px) saturate(1.15);\n' +
  ' box-shadow: 0 1.4vmin 4vmin rgba(0,0,0,.45), 0 0 3.4vmin rgba(255,232,200,.17), inset 0 0 0 1px rgba(255,255,255,.1); }\n' +
  '.np-panel::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: max(1.5px, .2vmin); pointer-events: none; background: radial-gradient(75% 130% at 97% 0, #fffaf0 0 6%, rgba(255,232,200,.75) 30%, rgba(214,226,255,.16) 78%); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }\n' +
  '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(8,10,18,.88); }\n' +
  'html.face-eclipse .np-panel#clockface, html.face-eclipse-flip .np-panel#clockface, html.face-eclipse-digital .np-panel#clockface { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' +
  'html.face-eclipse .np-panel#clockface::before, html.face-eclipse-flip .np-panel#clockface::before, html.face-eclipse-digital .np-panel#clockface::before { content: none; }\n'
});
