import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOKS, stickerBox, portraitBox, placement } from '../js/festive.js';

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
  const [,py,,ph] = portraitBox();
  assert.ok(py + ph < top);
});

test('rotated accessories stay inside the stage without resizing the pet', () => {
  for (const id of Object.keys(LOOKS)) {
    for (const img of [{width:200,height:500},{width:500,height:300}]) {
      const base = placement(img,id,.55);
      for (const angle of [-70,-15,0,55,70]) for (const side of [-1,1]) {
        const p = placement(img,id,.72,{x:999*side,y:999*side,angle,scale:1.8});
        const a = Math.abs(Math.cos(p.rad)), b = Math.abs(Math.sin(p.rad));
        const rx = (p.w*a+p.h*b)/2, ry = (p.w*b+p.h*a)/2;
        assert.ok(p.x >= rx && 240-p.x >= rx && p.y >= ry && 280-p.y >= ry);
        assert.deepEqual([p.pw,p.ph],[base.pw,base.ph]);
        assert.equal(angle,p.angle);
      }
    }
  }
});
