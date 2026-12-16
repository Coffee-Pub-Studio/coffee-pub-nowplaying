// Scene backgrounds that live in their own files (public/scenes/<id>.js), drawn by public/scenes/engine.js.
// One line per background: the id is the saved setting value and (unless "file" is set) the file name, the group is
// the optgroup it sits in on the Screen Background dropdowns. Used by server.js (validation), index.html
// (engine + remote overlay) and config.html (dropdowns). The Christmas scenes predate this and live in index.html.
(function (root) {
  var SCENES = [
    // { id: 'my-scene', label: 'My Scene', group: 'Holidays' },  // file defaults to the id; set file: 'x' to share one
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = SCENES;
  else root.NP_SCENE_LIST = SCENES;
})(this);
