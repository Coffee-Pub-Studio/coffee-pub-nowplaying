// Cobweb frame: a dark plate with a web in the corner.
NPFrame.register('spooky-season/web', {
  css: 'html.np-std.af-spooky-season--web #art-wrap { padding: calc(var(--art) * 0.06); background: #141018; border-radius: 1vmin; }\n' +
       'html.np-std.af-spooky-season--web #artph { inset: calc(var(--art) * 0.06); }\n' +
       'html.np-std.af-spooky-season--web #affront { display: block; inset: 0; }\n',
  front: function () { return '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 L30 0 M0 0 L0 30 M0 0 L22 22 M0 12 Q8 8 12 0 M0 22 Q16 16 22 0" stroke="#ddd" stroke-width="0.5" fill="none"/></svg>'; }
});
