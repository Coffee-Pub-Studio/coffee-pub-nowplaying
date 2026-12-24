// Smoked plum glass, warm along the bottom edge as if a candle stood behind it. Dark enough for white text.
NPPanel.register('spooky-season/candle', {
  css: '.np-panel { background-color: rgba(24,12,34,0.62); background-image: linear-gradient(0deg, rgba(255,150,60,0.22), transparent 26%);' +
       ' -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur);' +
       ' box-shadow: inset 0 0 0 0.15vmin rgba(255,190,120,0.45), 0 1.6vmin 4vmin rgba(0,0,0,0.45); }\n' +
       '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(24,12,34,0.9); }\n'
});
