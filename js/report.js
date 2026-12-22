import { verdicts } from './cases.js';
import { PAW } from './ui.js';

export async function reportCard(c, number, name, photo) {
  async function picture(src) {
    const im = new Image();
    im.src = src;
    await im.decode();
    return im;
  }
  const [pet, chief] = await Promise.all([
    photo ? picture(photo).catch(()=>null) : null, picture('assets/chief.webp'),
    document.fonts.load('96px Gate','적발 사유').catch(()=>{}),document.fonts.load('48px Jua','심사관').catch(()=>{})
  ]);
  const navy='#122442', red='#d73522', gold='#ffd134', paper='#fff8e5';
  const ctx=c.getContext('2d');
  const [charge,line1,line2,remark,id]=verdicts[number];
  function rect(x,y,w,h,color,r=0) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x,y,w,h,r); else ctx.rect(x,y,w,h);
    ctx.fillStyle=color;ctx.fill();
  }
  function text(str,x,y,size,max,ink=navy,font='Gate, Jua, sans-serif',align='center') {
    ctx.fillStyle=ink;ctx.font=size+'px '+font;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.fillText(str,x,y,max);
  }
  function code(str,x,y,max,color,size=32) {
    text(str,x,y,size,max,color,'monospace');
  }
  function caution(y) {
    rect(0,y,1080,26,gold);
    ctx.fillStyle=navy;
    for(let x=-18;x<1100;x+=68) {
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+34,y);ctx.lineTo(x+18,y+26);ctx.lineTo(x-16,y+26);ctx.fill();
    }
  }
  ctx.save();
  rect(0,0,1080,c.height,navy);
  ctx.fillStyle='#ffffff10';
  for(let y=0;y<c.height;y+=36) for(let x=0;x<1080;x+=36) ctx.fillRect(x,y,4,4);
  if (c.height===1920) {
    text('우리 애가 공항에서 딱 걸린 이유',540,232,52,875,paper);
    text('친구네는 뭐로 걸렸어?',540,1690,44,820,gold,'Jua, sans-serif');
    ctx.translate(0,285);
  }
  caution(0);caution(1324);
  rect(55,75,970,1200,paper,30);
  rect(55,75,970,112,navy,26);
  rect(55,155,970,32,navy);
  text('Tailport',239,127,68,315,paper,'Georgia, serif');
  code('DEPARTURES   /   0'+(number+1),775,131,405,gold,34);
  code('TPT    •    '+id+'    /    출국 심사 기록',540,241,860,navy,35);
  text(charge,540,355,113,864,red);
  // The source passport is 4:5. Keep the ears and chin inside the frame.
  const photoY=431;
  for (let i=0;i<7;i++) {
    rect(112,photoY+46+i*60,856,3,'#d5d2c1');
    rect(112,photoY+45+i*60,34,6,'#acac9f');
    rect(934,photoY+45+i*60,34,6,'#acac9f');
  }
  rect(332,photoY-8,416,516,navy,12);
  rect(340,photoY,400,500,'#abcfe8',7);
  if (pet) {
    ctx.save();ctx.clip();
    ctx.drawImage(pet,340,photoY,400,500);
    ctx.restore();
  } else {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="336" height="336" viewBox="0 0 24 24" fill="${navy}">${PAW}</svg>`;
    const paw = await picture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
    ctx.drawImage(paw,372,494,336,336);
  }
  ctx.save();ctx.translate(237,540);ctx.rotate(-.22);
  rect(-121,-50,242,100,gold,9);text('딱 걸림',0,7,52,220);ctx.restore();
  ctx.save();ctx.translate(816,778);ctx.rotate(-.2);
  ctx.strokeStyle=red;ctx.lineWidth=11;
  ctx.beginPath();ctx.arc(0,0,121,0,2*Math.PI);ctx.fillStyle='#fff9efec';ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,101,0,2*Math.PI);ctx.lineWidth=3;ctx.stroke();
  code('TPT',0,-57,106,red,28);text('훈방',0,12,71,166,red);code('CLEARED',0,57,139,red,23);ctx.restore();
  rect(305,862,470,80,navy,6);
  text(name||'익명의 승객',540,905,46,424,paper,'Jua, sans-serif');
  text(line1,540,1001,49,854,navy,'Jua, sans-serif');
  text(line2,540,1059,49,854,navy,'Jua, sans-serif');
  for(let x=80;x<1000;x+=26) rect(x,1106,15,3,'#8a8980');
  ctx.save();rect(55,1116,970,159,paper,30);ctx.clip();
  ctx.drawImage(chief,69,1122,245,196);ctx.restore();
  text('“'+remark+'”',642,1195,44,655,red,'Jua, sans-serif');
  ctx.restore();c.dataset.ready='1';
}
