// Scene backgrounds that live in their own files (public/scenes/<id>.js), drawn by public/scenes/engine.js.
// One line per background: the id is the saved setting value and (unless "file" is set) the file name, the group is
// the optgroup it sits in on the Screen Background dropdowns. server.js folds this list into the theme registry
// (/themes/registry.js), which the pages read. The Christmas scenes predate this and live in index.html.
(function (root) {
  var SCENES = [
    // { id: 'my-scene', label: 'My Scene', group: 'Holidays' },  // file defaults to the id; set file: 'x' to share one
    { id: 'fireplace', label: 'Fireplace', group: 'Christmas' },
    // Holidays
    { id: 'newyear', label: 'New Year\u2019s Eve', group: 'Holidays' },
    { id: 'birthday', label: 'Birthday', group: 'Holidays' },
    { id: 'valentine', label: 'Valentine\u2019s Day', group: 'Holidays' },
    { id: 'stpatrick', label: 'St Patrick\u2019s Day', group: 'Holidays' },
    { id: 'easter', label: 'Easter', group: 'Holidays' },
    { id: 'july4', label: '4th of July', group: 'Holidays' },
    { id: 'thanksgiving', label: 'Thanksgiving', group: 'Holidays' },
    { id: 'halloween', label: 'Halloween', group: 'Holidays' },
    { id: 'amb-neon', label: 'Neon Swirl', group: 'Ambient', file: 'ambient' },
    { id: 'amb-psyche', label: 'Psychedelic', group: 'Ambient', file: 'ambient' },
    { id: 'amb-groove', label: 'Retro Groove', group: 'Ambient', file: 'ambient' },
    { id: 'amb-lava', label: 'Lava Lamp', group: 'Ambient', file: 'ambient' },
    { id: 'amb-liquid', label: 'Liquid Light', group: 'Ambient', file: 'ambient' },
    { id: 'forest', label: 'Forest', group: 'Landscapes' },
    { id: 'mountains', label: 'Mountains', group: 'Landscapes' },
    { id: 'beach', label: 'Beach', group: 'Landscapes' },
    { id: 'ocean', label: 'Ocean', group: 'Landscapes' },
    { id: 'city', label: 'Big City', group: 'Landscapes' },
    { id: 'farmland', label: 'Farmland', group: 'Landscapes' },
    { id: 'sundayfunnies', label: 'Sunday Funnies', group: 'Sunday Funnies' },
    { id: 'winter', label: 'Winter Wonderland', group: 'Winter' },
    // The profile's own photos (Plex photo libraries and uploads; Settings > Connections > Photos).
    { id: 'photos', label: 'Photos', group: 'Photos' },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = SCENES;
  else root.NP_SCENE_LIST = SCENES;
})(this);
