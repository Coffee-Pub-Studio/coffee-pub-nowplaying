// Panel: Lava Lamp. See-through plum glass lit from below, with a little wax pooled along the bottom edge.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  function uri(s) { return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  var X = '<svg xmlns="http://www.w3.org/2000/svg" ';
  var pool = uri(X + 'viewBox="0 0 400 40" preserveAspectRatio="none"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a3a"/><stop offset=".55" stop-color="#ff7d26"/><stop offset="1" stop-color="#ffc04a"/></linearGradient></defs>' +
    '<path d="M0 12C18 2 34 6 48 18C66 32 92 31 122 27C150 23 166 31 196 32C232 33 246 24 274 25C304 26 314 33 338 27C360 21 368 4 386 4C392 4 397 6 400 9V40H0Z" fill="url(#a)"/><path d="M8 11.5C18 6 28 8 36 13.5M374 10.5C379 7 384 6.6 389 7.4" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/></svg>');
  function g(id, a, b, c) { return '<radialGradient id="' + id + '" cx=".46" cy=".62" r=".68"><stop offset="0" stop-color="' + a + '"/><stop offset=".62" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'; }
  var drops = uri(X + 'viewBox="0 0 60 90"><defs>' + g('a', '#ffb24a', '#ff6a1f', '#e02f2a') + g('b', '#ff8a9c', '#ff2f6c', '#b3125a') + '<radialGradient id="h"><stop offset=".3" stop-color="#ff6a3a" stop-opacity=".4"/><stop offset="1" stop-color="#ff6a3a" stop-opacity="0"/></radialGradient></defs>' +
    '<circle cx="38" cy="58" r="21" fill="url(#h)"/><ellipse cx="38" cy="58" rx="9.5" ry="11" fill="url(#a)"/><ellipse cx="34.5" cy="52.5" rx="2.6" ry="1.7" fill="#fff" fill-opacity=".75" transform="rotate(-32 34.5 52.500)"/>' +
    '<circle cx="44" cy="25" r="12" fill="url(#h)"/><ellipse cx="44" cy="25" rx="5" ry="5.8" fill="url(#b)"/><ellipse cx="42.2" cy="22" rx="1.4" ry=".9" fill="#fff" fill-opacity=".75"/></svg>');
  NPPanel.register('lava', { css:
    '.np-panel { background-color: rgba(48,12,58,0.46); background-image: ' + pool + ', ' + drops + ', linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.03) 28%, rgba(255,255,255,0) 44%), radial-gradient(90% 75% at 50% 108%, rgba(255,86,44,0.50), rgba(210,30,96,0.20) 55%, rgba(210,30,96,0) 100%);' +
    ' background-repeat: no-repeat; background-size: 100% 3vmin, 6vmin 9vmin, auto, auto; background-position: 0 100%, right 0.2vmin bottom 2vmin, 0 0, 0 0;' +
    ' -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 6vmin rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,220,190,0.30), inset 0 1px 0 rgba(255,255,255,0.45); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(48,12,58,0.82); }\n' });
})();
