// Panel: Soft Corners: a dark, softly shadowed card with a hairline rim (matches the Soft Corners frame). No blur.
// Built-in panel; see public/panels/engine.js for the contract.
NPPanel.register('soft', {
  css: '.np-panel { background-color: rgba(10, 12, 16, 0.5); background-image: none; -webkit-backdrop-filter: none; backdrop-filter: none;' +
       ' box-shadow: 0 0.6vmin 1.8vmin rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(255, 255, 255, 0.06); }\n'
});
