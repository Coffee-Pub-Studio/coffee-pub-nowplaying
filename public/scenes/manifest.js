// Scene backgrounds that live in their own files (public/scenes/<id>.js), drawn by public/scenes/engine.js.
// One line per background: the id is the saved setting value and (unless "file" is set) the file name, the group is
// the optgroup it sits in on the Screen Background dropdowns. server.js folds this list into the theme registry
// (/themes/registry.js), which the pages read. The Christmas scenes predate this and live in index.html.
(function (root) {
  var SCENES = [
    // { id: 'my-scene', label: 'My Scene', group: 'Holidays' },  // file defaults to the id; set file: 'x' to share one
    // Holidays
    { id: 'newyear', label: 'New Year\u2019s Eve', group: 'Holidays' },
    { id: 'valentine-roses', label: 'Valentine\u2019s Day Roses', group: 'Holidays' },
    { id: 'july4-lake', label: '4th of July Lake', group: 'Holidays' },
    { id: 'halloween', label: 'Halloween', group: 'Holidays' },
    { id: 'comics', label: 'Christmas Comics', group: 'Holidays' },
    { id: 'amb-neon', label: 'Neon Swirl', group: 'Retro', file: 'ambient' },
    { id: 'amb-groove', label: 'Retro Groove', group: 'Retro', file: 'ambient' },
    { id: 'amb-lava', label: 'Lava Lamp', group: 'Retro', file: 'ambient' },
    { id: 'amb-liquid', label: 'Liquid Light', group: 'Retro', file: 'ambient' },
    { id: 'lounge', label: 'Twelve Lamps', group: 'Retro' },
    { id: 'sunburst', label: 'Sunburst', group: 'Retro' },
    { id: 'ball', label: 'Ball', group: 'Retro' },
    { id: 'hifi', label: 'Hi-Fi Den', group: 'Retro' },
    { id: 'road', label: 'Desert Highway', group: 'Retro' },
    { id: 'laser', label: 'Laser Show', group: 'Retro' },
    { id: 'latin', label: 'Latin Rock', group: 'Retro' },
    { id: 'spaceopera', label: 'Space Opera', group: 'Pop Culture' },
    { id: 'spellbook', label: 'Spell Book', group: 'Pop Culture' },
    { id: 'tabletop', label: 'Tabletop Quest', group: 'Pop Culture' },
    { id: 'ravenpost', label: 'Raven Post', group: 'Pop Culture' },
    { id: 'forest', label: 'Forest', group: 'Landscapes' },
    // 'mountains-lake' belongs to the Mountains theme; 'mountains' is the first, cut-paper scene, now the Paper Peaks theme's.
    { id: 'mountains-lake', label: 'Mountains at Last Light', group: 'Landscapes' },
    { id: 'mountains', label: 'Paper Peaks', group: 'Landscapes' },
    { id: 'fjord', label: 'Northern Lights', group: 'Landscapes' },
    { id: 'ocean-night', label: 'Moonlit Ocean', group: 'Landscapes' },
    { id: 'spring', label: 'Spring', group: 'Seasons' },
    { id: 'beach', label: 'Summer', group: 'Seasons' },
    { id: 'autumn', label: 'Autumn', group: 'Seasons' },
    { id: 'glass', label: 'Glass', group: 'Classic' },
    { id: 'eclipse', label: 'Eclipse', group: 'Classic' },
    { id: 'softrooms', label: 'Soft Corners', group: 'Classic' },
    { id: 'sundayfunnies', label: 'Sunday Funnies', group: 'Sunday Funnies' },
    // Two winters, two themes: 'winter' is the original drawing (now Snowy Pines), 'winter-pond' the painted one (Winter Wonderland).
    { id: 'winter-pond', label: 'Winter Wonderland', group: 'Seasons' },
    { id: 'winter', label: 'Snowy Pines', group: 'Seasons' },
    // The village pond by day, round the Skating Pond clock; nothing to do with 'winter-pond'.
    { id: 'pond', label: 'Skating Pond', group: 'Seasons' },
    // The profile's own photos (Plex photo libraries and uploads; Settings > Connections > Photos).
    { id: 'photos', label: 'Photos', group: 'Everyday' },
    // The same wall with the screen's art (museum collections and own finds; Settings > Sources > Art).
    { id: 'artwall', label: 'Art', group: 'Everyday', file: 'photos' },
    // Prints on a table: the same photos when there are any, else the theme's own pictures.
    { id: 'polaroid', label: 'Polaroid', group: 'Everyday' },
    { id: 'gallery', label: 'Gallery', group: 'Everyday' },
    { id: 'button', label: 'Button Dial', group: 'Everyday' },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = SCENES;
  else root.NP_SCENE_LIST = SCENES;
})(this);
