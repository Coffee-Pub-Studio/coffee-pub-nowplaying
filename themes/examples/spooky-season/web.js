// Smoked glass with a cobweb in two corners. The background shows through, and the web stays on the border, off the cover.
NPFrame.register('spooky-season/web', {
  css: 'html.np-std.af-spooky-season--web #art-wrap { padding: calc(var(--art) * 0.085); border-radius: calc(var(--art) * 0.04); background: linear-gradient(145deg, rgba(214,196,240,0.24), rgba(60,34,84,0.22) 50%, rgba(255,170,90,0.16)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 6vmin rgba(0,0,0,0.5), inset 0 0 0 0.15vmin rgba(240,228,255,0.4); }\n' +
       'html.np-std.af-spooky-season--web #artph { inset: calc(var(--art) * 0.085); }\n' +
       'html.np-std.af-spooky-season--web #affront { display: block; inset: 0; }\n' +
       'html.lite.np-std.af-spooky-season--web #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(48,30,66,0.86); }\n',
  front: function () {
    var web = '<path d="M1 1L34 1.6M1 1L1.6 34M1 1L8 8M1 1L18 5M1 1L5 18M8 1.1Q6 6 1.1 8M16 1.3Q7 7 1.3 16M26 1.5Q3 3 1.5 26"/>';
    return '<svg viewBox="0 0 100 100"><g fill="none" stroke="#f0e6ff" stroke-opacity=".75" stroke-width=".28" stroke-linecap="round">' + web + '<g transform="rotate(180 50 50)">' + web + '</g></g></svg>';
  },
  photo: { pad: 0.02, css:
    '.np-photo { background: linear-gradient(145deg, rgba(214,196,240,0.26), rgba(60,34,84,0.24) 50%, rgba(255,170,90,0.18)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: inset 0 0 0 0.14vmin rgba(240,228,255,0.4), 0 0.8vmin 2vmin rgba(0,0,0,0.5); }\n' +
    '.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(48,30,66,0.86); }\n' }
});
