// Panel: Spring. Deep leaf green (the clock hands' colour) with a sage rim, and a flowering sprig in two corners.
// Dark on purpose: every widget's text is light.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  var sprig = window.NPSpring.sprig;
  NPPanel.register('spring', {
    css: '.np-panel { background-color: #1f3f2a; background-image: ' + sprig(false) + ', ' + sprig(true) + ', radial-gradient(120% 110% at 30% 0%, #35614099, #1f3f2a00 70%), linear-gradient(160deg, #2c5238, #17311f);' +
      ' background-repeat: no-repeat; background-size: 13vmin 13vmin, 13vmin 13vmin, auto, auto; background-position: right bottom, left top, 0 0, 0 0;' +
      ' -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: 0 0 0 0.45vmin #8db07d, 0 0 0 0.65vmin #3d6545, inset 0 0 3vmin rgba(0,0,0,0.25), 0 1.6vmin 4vmin rgba(10,25,15,0.5); }\n'
  });
})();
