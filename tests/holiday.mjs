import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOKS, stickerBox, portraitBox, photoPlacement } from '../js/festive.js';

test('portrait and lettering remain separate at their rotated bounds', () => {
  const halfHeight = (w,h,degrees) => {
    const a = degrees * Math.PI / 180;
    return (w * Math.abs(Math.sin(a)) + h * Math.cos(a)) / 2;
  };
  const d = { stickers: { bori:true, letter:true } };
  const [,y,r,w,h] = stickerBox('letter', null, d);
  const top = y + h/2 - halfHeight(w,h,r);
  const [,fy,fr,fw,fh] = stickerBox('bori', null, d);
  assert.ok(fy + fh/2 + halfHeight(fw,fh,fr) < top);
  for (const look of Object.keys(LOOKS)) {
    for (const merry of [true,false]) {
      const [,py,pw] = portraitBox({ look, stickers:{merry} });
      assert.ok(py + pw*.55 + halfHeight(pw,pw*1.1,5) < top);
    }
  }
});

test('even extreme pans keep the whole photo aperture covered', () => {
  for (const zoom of [.4,1,1.5,2.5,9]) {
    for (const side of [-1,1]) {
      const p = photoPlacement({width:480,height:600},{zoom,x:999*side,y:999*side});
      assert.ok(p.w/2 - Math.abs(p.x) >= 72);
      assert.ok(p.h/2 - Math.abs(p.y) >= 72);
    }
  }
});
