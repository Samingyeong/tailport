// One palette for the sky, the printed landscape, the paper and the ink.
export const THEMES = {
  sky:   { name: '하늘', top: '#91c6ed', base: '#ffefd0', ink: '#173f70', paper: '#e3f1fa', far: '#90bdd5', mid: '#578fb7', hill: '#387675', tree: '#14505a', sun: '#ffb35e', seal: '#c94332' },
  peach: { name: '노을', top: '#f6adb1', base: '#fff0cd', ink: '#79354a', paper: '#ffe8dd', far: '#ecaba4', mid: '#bf7582', hill: '#935577', tree: '#583957', sun: '#ff9143', seal: '#b73629' },
  mint:  { name: '숲', top: '#98d4c9', base: '#fff1c9', ink: '#144f49', paper: '#e2f4e6', far: '#90c6b6', mid: '#5fa29a', hill: '#388071', tree: '#12534b', sun: '#ffae4d', seal: '#c64829' },
  lilac: { name: '라일락', top: '#bcaaf0', base: '#ffe2d6', ink: '#4d397f', paper: '#eee8ff', far: '#bcaddf', mid: '#9087c8', hill: '#67609f', tree: '#433d73', sun: '#ffac85', seal: '#bb3649' },
  eve:   { name: '겨울밤', top: '#15304a', base: '#51978b', ink: '#173d54', paper: '#deeeeb', far: '#86b4bb', mid: '#548495', hill: '#296076', tree: '#123d4a', sun: '#ffebae', seal: '#bb3d35', night: true },
};
export function matchTheme(id) {
  return ({ pink: 'peach', doodle: 'mint', marble: 'lilac', knit: 'eve' })[id] || 'sky';
}
export const skyFill = (t) => `linear-gradient(165deg,${t.top},${t.base})`;
