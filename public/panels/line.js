// Panel: Thin Dark Border: near-black with a faint light edge (matches the Thin Dark Border frame). No blur.
// Built-in panel; see public/panels/engine.js for the contract.
NPPanel.register('line', {
  css: '.np-panel { background-color: rgba(13, 15, 19, 0.9); background-image: none; -webkit-backdrop-filter: none; backdrop-filter: none;' +
       ' box-shadow: 0 0.6vmin 1.8vmin rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.09); }\n'
});
