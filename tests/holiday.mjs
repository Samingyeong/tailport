import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOKS, stickerBox, coverLayers, faceFit, portraitBox, placement } from '../js/festive.js';

test('plain and dressed cutouts overlap the top of the lettering slightly', () => {
  const d = { look:'deer', stickers:{ bori:true, letter:true, postmark:true } };
  const [x,y,r,w] = stickerBox('letter', null, d);
  for (const img of [{width:100,height:100},{width:120,height:300},{width:300,height:155}]) {
    const { cx, cy, height } = faceFit(img);
    const labelTop = y + (cx-x-w/2)*Math.tan(r*Math.PI/180);
    const overlap = cy+height/2-labelTop;
    assert.ok(overlap > 5 && overlap < 11);
    for (const postmark of [true,false]) {
      const [left,top,width] = portraitBox(img, {stickers:{postmark}});
      const scale = width/120;
      assert.ok(Math.abs(left+60*scale-cx) < .01);
      assert.ok(Math.abs(top+(94+height/2)*scale-(cy+height/2)) < .01);
      if (postmark) assert.ok(height*scale <= 66.01);
    }
  }
});

test('stamp stays on the right above gifts and headwear, lettering goes last', () => {
  const items = ['postmark','letter','bori','gift','merry'].map(id => ({kind:'sticker',id}));
  for (const look of [null, ...Object.keys(LOOKS)]) {
    const stickers = { gift:true, letter:true, merry:true, postmark:true, bori:!look };
    const d = { look, stickers };
    const [x,y,,w,h] = stickerBox('postmark', null, d);
    assert.ok(x >= 75 && x+w <= 150 && y+h/2 >= 85 && y+h/2 <= 110);
    const layers = coverLayers(items,d,!!look);
    assert.deepEqual(layers.map(it=>it.id),['gift','merry','bori','postmark','letter']);
  }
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
