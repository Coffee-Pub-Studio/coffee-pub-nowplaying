// Panel: Winter Wonderland: frosted ice: pale blue glass with a bright frozen edge (matches the ice frame).
// Built-in panel; see public/panels/engine.js for the contract.
NPPanel.register('winter', {
  css: '.np-panel { background-color: rgba(120, 170, 215, 0.2); background-image: linear-gradient(160deg, rgba(235, 248, 255, 0.28), rgba(140, 190, 230, 0.08) 55%, rgba(235, 248, 255, 0.16));' +
       ' -webkit-backdrop-filter: blur(1.6vmin) saturate(1.2); backdrop-filter: blur(1.6vmin) saturate(1.2); border: 0.2vmin solid rgba(235, 248, 255, 0.7);' +
       ' box-shadow: inset 0 0.2vmin 0 rgba(255, 255, 255, 0.6), 0 1vmin 3vmin rgba(10, 40, 70, 0.45); }\n' +
       '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(40, 80, 120, 0.62); }\n'
});
