import {feeLabel} from './facility-fees.mjs?v=4.12.1';
import {testRig} from './board-yard.mjs?v=4.20.0';
import {doorReady} from './rooms.mjs?v=4.14.0';
const alloy='#b8cbd1',slot='#344a55',mint='#72edbe',gold='#ffbd67';
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function disc(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function line(c,x,y,tx,ty,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();}
function label(c,x,y,text,color,size=14){c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign='center';c.fillText(text,x,y);}
function frame(c,x,y,w){box(c,x,y,w,12,alloy);box(c,x,y+3,w,2,'#edf7f3');box(c,x,y+6,w,3,slot);}
function receipt(c,x,y,device){
 const caption=feeLabel(device);c.font='bold 14px monospace';
 const w=Math.ceil(c.measureText(caption).width)+22;
 box(c,x-w/2,y-17,w,24,'#0a1c23');box(c,x-w/2,y-17,4,24,device.feePaid?mint:gold);
 label(c,x+2,y,caption,device.feePaid?mint:gold);
}
function board(c,x,y,w,light,phase){
 for(const xx of [x+12,x+w-12]){disc(c,xx,y+17,10,'#0c1822');disc(c,xx,y+17,5,'#718893');line(c,xx-4*Math.cos(phase),y+17-4*Math.sin(phase),xx+4*Math.cos(phase),y+17+4*Math.sin(phase),alloy);}
 box(c,x+14,y+12,w-28,7,'#26393e');
 for(let k=16;k<w-12;k+=24){box(c,x+k,y-5,13,4,'#859598');line(c,x+k+2,y-2,x+k+6,y-5,'#c3cdca',1);}
 frame(c,x,y,w);for(let k=8;k<w-5;k+=29){disc(c,x+k,y+6,2,'#50646c');box(c,x+k-1,y+6,2,1,'#ccd8d7');}
 box(c,x+8,y-6,w-16,6,'#2d776d');box(c,x+12,y-5,6,3,light);box(c,x+w-24,y-5,7,3,light);
}
function stack(c,x,y,n,light){
 for(let i=0;i<n;i++){const h=y-i*11;box(c,x+3,h-6,4,8,'#d5b98a');box(c,x+37,h-6,4,8,'#d5b98a');box(c,x,h,44,5,['#31776b','#365879','#3c806c'][i%3]);box(c,x+9,h-4,14,5,'#152832');box(c,x+31,h-3,4,3,light);
  for(let k=1;k<=4;k++){box(c,x+8+k*3,h-1,1,2,'#cbc8af');box(c,x+22+k*3,h+2,2,1,'#c3a16a');}
  box(c,x+24,h-4,4,3,'#bc9e76');box(c,x+9,h-5,12,1,'#748a90');}
}
export function boardBackdrop(c,g,w,h){
 const room=g.level.rooms.find(r=>r.id===g.rooms.active),x=g.camera,y=g.cameraY,col=room.color;
 const wash=c.createLinearGradient(0,y,0,y+h);
 wash.addColorStop(0,room.color+'38');wash.addColorStop(.58,'#172b36');wash.addColorStop(1,'#07141d');
 box(c,x,y,w,h,'#0e1e29');box(c,x,y,w,h,wash);
 for(let i=Math.floor(x/240)*240;i<x+w;i+=240){
  const yy=y+65;box(c,i+10,yy,218,h-95,'#172f3b');box(c,i+17,yy+6,204,5,'#34505b');
  for(let k=0;k<6;k++)box(c,i+30+k*29,yy+25,17,4,'#2e4852');
  for(let k=0;k<3;k++){const base=yy+80+k*95;line(c,i+23,base,i+59,base,'#365060');line(c,i+59,base,i+83,base+24,'#365060');line(c,i+83,base+24,i+200,base+24,'#365060');disc(c,i+200,base+24,3,'#567078');}
  box(c,i+4,y,4,h,'#425b66');box(c,i+1,yy+3,12,7,'#687e84');
 }
 // Behind the playable decks, expose different hardware in each bay.
 for(let i=Math.floor(x/500)*500;i<x+w;i+=500){
  const left=i+85,top=y+175;
  if(room.id==='tunnel'||room.id==='shaft'){
   for(let k=0;k<3;k++){const yy=top+35+k*31;box(c,i,yy,500,18,'#18323e');box(c,i,yy+2,500,3,'#42606a');box(c,i+84+k*62,yy-3,12,24,'#51646a');box(c,i+87+k*62,yy,3,16,'#293f48');}
  }else if(room.id==='audit'){
   box(c,left,top,230,165,'#0e202b');for(let n=0;n<6;n++){const yy=top+8+n*26;box(c,left+6,yy,218,22,'#27404d');for(let k=0;k<12;k++)box(c,left+15+k*9,yy+6,4,10,'#142a33');box(c,left+185,yy+7,6,4,n%3?'#628e87':'#ac8370');}
  }else if(['rail','sprint','drive'].includes(room.id)){
   disc(c,left+84,top+130,71,'#263e48');disc(c,left+84,top+130,53,'#142a34');
   for(let n=0;n<10;n++){const angle=n*Math.PI/5;line(c,left+84+Math.cos(angle)*25,top+130+Math.sin(angle)*25,left+84+Math.cos(angle)*48,top+130+Math.sin(angle)*48,'#3c5156',7);}
   disc(c,left+84,top+130,22,'#40545c');disc(c,left+84,top+130,9,'#203842');
  }else if(room.id==='scan'){
   for(let j=0;j<6;j++)for(let k=0;k<18;k++){const height=Math.sin(k*.6+j*.25)*18;box(c,left+8*k+j*3,top+52+j*9+height,2,2,'#4a897e');}
  }else{
   for(let k=0;k<3;k++){const yy=top+48*k;box(c,left,yy,190,10,'#275750');box(c,left+18,yy-17,53,15,'#233c46');box(c,left+145,yy-22,19,21,'#49616b');box(c,left+6,yy+10,7,36,'#695e49');}
  }
 }
 for(let i=Math.floor(x/600)*600;i<x+w;i+=600){box(c,i+54,y+36,98,4,col);box(c,i+54,y+40,98,4,'#334d5b');}
}
export function boardDeck(c,g,p){
 const {x,y,w,h}=p;if(p.bulkhead&&g.level.boardYard.loadTravel>=370)return;
 if(p.blastWall&&g.level.boardYard.broken||p.coverSwitch&&!g.level.boardYard.obstacle)return;
 if(p.blastWall){box(c,x,y,w,h,'#855c51');
  for(let j=0;j<h-18;j+=31){box(c,x+2,y+j+2,w-4,3,'#c28a6c');disc(c,x+7,y+j+9,2,'#d7b89f');disc(c,x+w-7,y+j+9,2,'#412e30');}
  for(let j=10;j<h;j+=27)line(c,x+5,y+j,x+w-7,y+j+12,'#402d35',4);return;}
 if(p.shuttle||p.boardLift){board(c,x,y,w,mint,g.time);return;}
 box(c,x,y,w,h,'#20323b');frame(c,x,y,w);
 const left=Math.max(x,x+Math.floor((g.camera-x)/64)*64),end=Math.min(x+w,g.camera+1700);
 for(let a=left;a<end;a+=64){box(c,a+4,y+14,Math.min(46,x+w-a-4),4,'#536b75');disc(c,a+8,y+5,2,'#223845');
  if(a+55<x+w){
   if(p.belt||p.routingBelt){box(c,a+2,y+1,58,9,'#28373f');for(let k=0;k<5;k++)line(c,a+5+k*11,y+8,a+10+k*11,y+3,'#627078',2);}
   else if(p.room==='tunnel'||p.room==='shaft'){for(let k=0;k<5;k++)box(c,a+5+k*10,y+9,6,6,'#0f242e');}
   else if(p.room==='scan'||p.room==='rack'){line(c,a+12,y+12,a+19,y+18,'#ab9463');line(c,a+19,y+18,a+42,y+18,'#ab9463');disc(c,a+43,y+18,2,'#d4bd8e');}
   else{for(let k=0;k<4;k++)line(c,a+7+k*13,y+4,a+11+k*13,y+1,'#dee5de',1);}
  }
  if(h>60){line(c,a+4,y+26,Math.min(a+57,x+w),y+68,'#3c525d',3);if(p.bulkhead)for(let j=35;j<h;j+=54)box(c,a+6,y+j,Math.min(35,w-10),8,gold);}}
 if(p.belt)for(let a=x+16;a<x+w-15;a+=35){const tip=a+Math.sign(p.belt)*7;line(c,a,y+17,tip,y+21,gold);line(c,tip,y+21,a,y+25,gold);}
}
export function boardObjects(c,g){
 const L=g.level,s=L.boardYard,room=g.rooms.active;c.save();
 for(const d of L.doors.filter(d=>d.room===room)){
  const ready=doorReady(g,d),col=ready?mint:gold;box(c,d.x-37,d.y-98,74,98,'#485e6a');box(c,d.x-30,d.y-89,60,89,'#101e29');frame(c,d.x-39,d.y-99,78);line(c,d.x-26,d.y-86,d.x-26,d.y-6,col,3);
  for(const side of [-1,1]){const edge=d.x+side*33;for(let k=0;k<3;k++){box(c,edge-3,d.y-75+k*22,6,12,'#22323a');box(c,edge-3,d.y-74+k*22,6,2,'#a1b0ae');}disc(c,edge,d.y-91,2,alloy);}
  box(c,d.x-22,d.y-7,44,4,'#667f86');label(c,d.x,d.y-39,d.symbol,col,24);
  if(d.requires)d.requires.forEach((id,i)=>disc(c,d.x-9+i*18,d.y-77,5,L.relays.find(r=>r.id===id).on?mint:'#9d6455'));
  if(Math.hypot(g.player.x+14-d.x,g.player.y+40-d.y)<82)label(c,d.x,d.y-110,ready?'ACTION':d.requires?'M + IO':'◎ MARKER',col);
 }
 if(room==='tunnel'){
  receipt(c,24380,137,s.fees.marker);stack(c,24358,215,2,s.marker?mint:gold);label(c,24380,164,s.marker?'✓ IO':'◎  PULSE',s.marker?mint:gold);

  for(const a of L.spikes)for(let x=a.x;x<a.x+a.w;x+=16){c.fillStyle='#dc8b84';c.beginPath();c.moveTo(x,a.y+a.h);c.lineTo(x+8,a.y);c.lineTo(x+16,a.y+a.h);c.fill();}
 }
 if(room==='drive'){
  const r=L.relays.find(r=>r.id==='motor'),dispatch=r.x-650;board(c,dispatch-50+s.loadTravel,483,130,gold,s.loadTravel/8);box(c,dispatch-27+s.loadTravel,444,77,38,'#80634c');line(c,dispatch-26+s.loadTravel,447,dispatch+47+s.loadTravel,479,'#bea078',4);
  box(c,12659,503,56,7,s.weight?mint:gold);label(c,12685,470,'⇄',s.weight?mint:gold);
  for(let i=1;i<4&&s.loadReleased;i++)board(c,dispatch-50+s.loadTravel-i*95,483,78,mint,s.loadTravel/8);
  receipt(c,dispatch,365,s.fees.dispatch);label(c,dispatch,398,s.parked?'✓ DOCK':s.weight?'PULSE ▧':'⇄ → ▧',gold);
  if(s.bonus>0&&!s.bonusPaid){stack(c,13112,505-s.bonus*32,1,gold);label(c,13135,482-s.bonus*32,s.bonus.toFixed(1),gold);}
  if(s.golem){const t=s.golemTime%4.8,open=t>=3;
   c.save();c.translate(r.x-50,472);c.scale(2.2,2.2);stack(c,0,0,s.golem,open?mint:gold);c.restore();
   for(const sign of [-1,1]){const reach=t>1&&t<2.7?36+s.golem*18:55;box(c,r.x+sign*reach-14,441,28,34,open?alloy:gold);disc(c,r.x+sign*30,490,15,slot);}
   label(c,r.x,345,'POWER STACK  /  '+['','PWR','DRV','IO'][s.golem],alloy);
   if(t<.8&&s.golem===3)line(c,r.x-220,400,r.x+220,400,gold);
   if(t>2.7&&t<3&&s.golem>=2)line(c,r.x-98,504,r.x+98,504,gold,5);
   label(c,r.x,374,open?'PULSE ⚡':'!',open?mint:gold,20);
  }else label(c,r.x,405,'STACK OFFLINE',mint);

 }
 if(room==='scan'){
  const a=L.platforms.find(p=>p.boardLift);receipt(c,a.x+105,a.y-60,s.fees.lift);line(c,a.x+105,a.baseY,a.x+105,a.baseY-399,'#53656e',7);label(c,a.x+110,a.y-28,'↑ PULSE',mint);
  const r=L.relays.find(r=>r.id==='sensor'),ref=r.x+720;
  box(c,ref-16,68,32,37,'#49606a');disc(c,ref,66,13,'#314759');disc(c,ref,66,6,s.scanReference?mint:gold);
  for(let j=0;j<12;j++){const a=Math.PI+((j+g.time*.6)%12)*Math.PI/12;disc(c,ref+Math.cos(a)*65,66+Math.sin(a)*65,2,s.scanReference?mint:'#94b7aa');}
  label(c,ref,18,s.scanReference?'✓  ← IO':L.enemies.some(e=>e.kind==='board-drone'&&e.alive)?'⚠ GPS JAM':'◎ PULSE',mint);
  stack(c,r.x-22,r.y+25,3,r.on?mint:gold);label(c,r.x,r.y-25,'IO · PULSE',mint);
 }
 if(room==='audit'){
  const b=testRig(g),col=b.open?mint:gold,x=21770;
  box(c,x-206,155,416,145,'#06191f');c.strokeStyle='#5eaaa2';c.strokeRect(x-206,155,416,145);
  label(c,x,181,'UGOKUITA CONTROL SYSTEM',mint);
  label(c,x,210,s.cores?'NAVIGATION ERROR':'SYSTEM RESTORED',s.cores?'#ff9d91':mint,22);
  const log=['LOCALIZATION FAILED','OBSTACLE DETECTED','UNKNOWN OBJECT: PICO','STARTING AUTOMATED TEST...'];
  label(c,x,237,log[Math.min(3,Math.floor(s.testTime))],alloy);
  label(c,x,274,['TEST 01  MOTOR','TEST 02  LiDAR','TEST 03  ROUTE PLANNER','TEST 04  LOCALIZATION','FINAL  /  CORE','OFFLINE'][b.phase],gold,19);
  for(const h of b.hazards){if(b.phase===0||b.phase===2)board(c,h.x,h.y+4,h.w,gold,s.testTime*9);
   else{box(c,h.x,h.y,h.w,h.h,b.phase===1?'#edbf70':'#bb675f88');}}
  if(b.open&&s.cores){disc(c,b.x,459,19,'#244a51');if(b.phase===4){c.save();c.translate(b.x,459);c.rotate(g.time*2);box(c,-13,-13,26,26,'#f69eac');box(c,-7,-7,14,14,'#361f3b');disc(c,0,0,4,mint);c.restore();}else disc(c,b.x,459,8,mint);label(c,b.x,421,'PULSE',mint);}
  if(b.phase===3&&!b.open){for(let k=0;k<3;k++)label(c,x-140+k*145,335,['⇥','⇤','⇥'][(Math.floor(s.testTime*2)+k)%3],gold,23);}
  if(!s.cores){const spread=Math.min(1,s.testTime);for(let k=0;k<8;k++){const a=k*Math.PI/4;box(c,x+Math.cos(a)*(20+spread*55),459+Math.sin(a)*(20+spread*46),6,6,'#ac7c88');}}
  if(b.warning&&!b.open)for(let i=21600;i<22220;i+=36)box(c,i,502,12,4,gold);
 }
 c.restore();
}
export function boardEnemy(c,e,frozen){
 const x=e.x,y=e.y,col=frozen?mint:e.state==='scan'||e.state==='warning'?gold:'#83d6d1';
 switch(e.kind){
 case 'board-wheel':
  disc(c,x+18,y+12,17,'#141d27');disc(c,x+18,y+12,13,'#a3b4bd');disc(c,x+18,y+12,8,'#3a5163');
  for(let k=0;k<9;k++){const a=k*Math.PI*2/9+e.x/16;line(c,x+18+15*Math.cos(a),y+12+15*Math.sin(a),x+18+17*Math.cos(a+.12),y+12+17*Math.sin(a+.12),'#63747b');}
  for(let i=0;i<4;i++){const a=i*Math.PI/2+e.x/15;line(c,x+18,y+12,x+18+11*Math.cos(a),y+12+11*Math.sin(a),col,2);}break;
 case 'board-hopper':
  box(c,x+15,y+5,6,22,'#536776');box(c,x+17,y+5,2,22,'#c8dada');frame(c,x,y+1,36);for(let i=0;i<4;i++)line(c,x+8,y+6+i*4,x+27,y+10+i*4,col,3);box(c,x+3,y+24,31,5,alloy);break;
 case 'board-bomber':
  box(c,x+6,y+2,26,24,'#7f674b');box(c,x+13,y-3,10,5,alloy);for(let n=0;n<3;n++){box(c,x+7+n*8,y+5,3,16,'#ad8d59');}box(c,x+5,y+20,28,4,'#383d47');label(c,x+19,y+20,'ϟ',gold);
  if(e.state==='burst'||e.state==='warning'){c.strokeStyle=gold;c.beginPath();c.arc(x+18,y+12,e.state==='burst'?132:26,0,Math.PI*2);c.stroke();}break;
 case 'board-drone':
  for(const k of [-1,1]){line(c,x+19,y+10,x+19+k*22,y+2,alloy);box(c,x+10+k*22,y,18,3,col);}
  disc(c,x+19,y+12,10,alloy);disc(c,x+19,y+14,5,'#805da2');disc(c,x+18,y+12,2,'#caddf9');break;
 default:
  board(c,x,y+10,e.w,col,e.clock*8);
  if(e.kind==='board-lidar'){if(e.state==='scan')label(c,x+19,y-15,'! ALARM',gold);disc(c,x+19,y+4,9,alloy);box(c,x+12,y+2,14,4,'#273848');disc(c,x+17,y+3,2,'#86c9d6');const a=e.angle||0;line(c,x+19,y+4,x+19+Math.cos(a)*145,y+4+Math.sin(a)*145,e.state==='scan'?gold:'#78bfae88');}
  if(e.kind==='board-mini'){box(c,x+9,y-2,21,9,'#596d74');for(let n=0;n<4;n++)box(c,x+11+n*4,y,2,5,'#253944');}
  if(e.kind==='board-depth'){box(c,x+1,y-4,36,12,'#314855');for(let i of [8,28])disc(c,x+i,y+2,4,e.state==='aim'?gold:mint);}
 }
}
export function boardCart(c,g){board(c,-g.cart.w/2,0,g.cart.w,'#95ffd0',g.cart.x/10);stack(c,-52,-7,2,mint);}

export function boardThumbnail(c){frame(c,0,66,240);board(c,60,47,117,mint,.4);stack(c,115,42,3,mint);}
