import {testRig} from './board-yard.mjs?v=4.18.0';
import {doorReady} from './rooms.mjs?v=4.14.0';
const alloy='#b8cbd1',slot='#344a55',mint='#72edbe',gold='#ffbd67';
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function disc(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function line(c,x,y,tx,ty,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();}
function label(c,x,y,text,color,size=14){c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign='center';c.fillText(text,x,y);}
function frame(c,x,y,w){box(c,x,y,w,12,alloy);box(c,x,y+3,w,2,'#edf7f3');box(c,x,y+6,w,3,slot);}
function board(c,x,y,w,light,phase){
 for(const xx of [x+12,x+w-12]){disc(c,xx,y+17,10,'#0c1822');disc(c,xx,y+17,5,'#718893');line(c,xx-4*Math.cos(phase),y+17-4*Math.sin(phase),xx+4*Math.cos(phase),y+17+4*Math.sin(phase),alloy);}
 frame(c,x,y,w);box(c,x+8,y-6,w-16,6,'#2d776d');box(c,x+12,y-5,6,3,light);box(c,x+w-24,y-5,7,3,light);
}
function stack(c,x,y,n,light){
 for(let i=0;i<n;i++){const h=y-i*11;box(c,x+3,h-6,4,8,'#d5b98a');box(c,x+37,h-6,4,8,'#d5b98a');box(c,x,h,44,5,['#31776b','#365879','#3c806c'][i%3]);box(c,x+9,h-4,14,5,'#152832');box(c,x+31,h-3,4,3,light);}
}
export function boardBackdrop(c,g,w,h){
 const room=g.level.rooms.find(r=>r.id===g.rooms.active),x=g.camera,y=g.cameraY,col=room.color;
 box(c,x,y,w,h,'#0e1e29');
 for(let i=Math.floor(x/240)*240;i<x+w;i+=240){
  const yy=y+65;box(c,i+10,yy,218,h-95,'#172f3b');box(c,i+17,yy+6,204,5,'#34505b');
  for(let k=0;k<6;k++)box(c,i+30+k*29,yy+25,17,4,'#2e4852');
  for(let k=0;k<3;k++){const base=yy+80+k*95;line(c,i+23,base,i+59,base,'#365060');line(c,i+59,base,i+83,base+24,'#365060');line(c,i+83,base+24,i+200,base+24,'#365060');disc(c,i+200,base+24,3,'#567078');}
  box(c,i+4,y,4,h,'#425b66');box(c,i+1,yy+3,12,7,'#687e84');
 }
 // Behind the playable decks, expose different hardware in each bay.
 for(let i=Math.floor(x/500)*500;i<x+w;i+=500){
  const left=i+85,top=y+175;
  if(['rail','sprint','drive','audit'].includes(room.id)){
   disc(c,left+84,top+130,71,'#263e48');disc(c,left+84,top+130,53,'#142a34');
   for(let n=0;n<10;n++){const angle=n*Math.PI/5;line(c,left+84+Math.cos(angle)*25,top+130+Math.sin(angle)*25,left+84+Math.cos(angle)*48,top+130+Math.sin(angle)*48,'#3c5156',7);}
   disc(c,left+84,top+130,22,'#40545c');disc(c,left+84,top+130,9,'#203842');
  }else if(room.id==='scan'||room.id==='shaft'){
   for(let j=0;j<6;j++)for(let k=0;k<18;k++){const height=Math.sin(k*.6+j*.25)*18;box(c,left+8*k+j*3,top+52+j*9+height,2,2,'#4a897e');}
  }else{
   for(let k=0;k<3;k++){const yy=top+48*k;box(c,left,yy,190,10,'#275750');box(c,left+18,yy-17,53,15,'#233c46');box(c,left+145,yy-22,19,21,'#49616b');box(c,left+6,yy+10,7,36,'#695e49');}
  }
 }
 for(let i=Math.floor(x/600)*600;i<x+w;i+=600){box(c,i+54,y+36,98,4,col);box(c,i+54,y+40,98,4,'#334d5b');}
}
export function boardDeck(c,g,p){
 const {x,y,w,h}=p;if(p.bulkhead&&g.level.boardYard.loadTravel>=370)return;
 if(p.boardLift){board(c,x,y,w,mint,g.time);return;}
 box(c,x,y,w,h,'#20323b');frame(c,x,y,w);
 const left=Math.max(x,x+Math.floor((g.camera-x)/64)*64),end=Math.min(x+w,g.camera+1700);
 for(let a=left;a<end;a+=64){box(c,a+4,y+14,Math.min(46,x+w-a-4),4,'#536b75');disc(c,a+8,y+5,2,'#223845');
  if(h>60){line(c,a+4,y+26,Math.min(a+57,x+w),y+68,'#3c525d',3);if(p.bulkhead)for(let j=35;j<h;j+=54)box(c,a+6,y+j,Math.min(35,w-10),8,gold);}}
 if(p.belt)for(let a=x+16;a<x+w-15;a+=35){line(c,a,y+17,a+7,y+21,gold);line(c,a+7,y+21,a,y+25,gold);}
}
export function boardObjects(c,g){
 const L=g.level,s=L.boardYard,room=g.rooms.active;c.save();
 for(const d of L.doors.filter(d=>d.room===room)){
  const ready=doorReady(g,d),col=ready?mint:gold;box(c,d.x-37,d.y-98,74,98,'#485e6a');box(c,d.x-30,d.y-89,60,89,'#101e29');frame(c,d.x-39,d.y-99,78);line(c,d.x-26,d.y-86,d.x-26,d.y-6,col,3);
  label(c,d.x,d.y-39,d.symbol,col,24);
  if(d.requires)d.requires.forEach((id,i)=>disc(c,d.x-9+i*18,d.y-77,5,L.relays.find(r=>r.id===id).on?mint:'#9d6455'));
  if(Math.hypot(g.player.x+14-d.x,g.player.y+40-d.y)<82)label(c,d.x,d.y-110,ready?'ACTION':'M + IO',col);
 }
 if(room==='drive'){
  const r=L.relays.find(r=>r.id==='motor'),dispatch=r.x-650;board(c,dispatch-50+s.loadTravel,483,130,gold,s.loadTravel/8);box(c,dispatch-27+s.loadTravel,444,77,38,'#80634c');line(c,dispatch-26+s.loadTravel,447,dispatch+47+s.loadTravel,479,'#bea078',4);
  label(c,dispatch,398,'▶ PULSE',gold);stack(c,r.x-24,485,3,r.on?mint:gold);label(c,r.x,426,'M · PULSE',gold);
 }
 if(room==='scan'){
  const a=L.platforms.find(p=>p.boardLift);line(c,a.x+105,a.baseY,a.x+105,a.baseY-399,'#53656e',7);label(c,a.x+110,a.y-28,'↑ PULSE',mint);
  const r=L.relays.find(r=>r.id==='sensor'),ref=r.x+720;
  box(c,ref-16,68,32,37,'#49606a');disc(c,ref,66,13,'#314759');disc(c,ref,66,6,s.scanReference?mint:gold);
  for(let j=0;j<12;j++){const a=Math.PI+((j+g.time*.6)%12)*Math.PI/12;disc(c,ref+Math.cos(a)*65,66+Math.sin(a)*65,2,s.scanReference?mint:'#94b7aa');}
  label(c,ref,18,s.scanReference?'✓  ← IO':'◎ PULSE',mint);
  stack(c,r.x-22,r.y+25,3,r.on?mint:gold);label(c,r.x,r.y-25,'IO · PULSE',mint);
 }
 if(room==='audit'){
  const b=testRig(g),col=s.cores===0?'#6e8b89':b.open?mint:b.warning?gold:'#ff8d79';
  if(b.warning&&s.cores)for(let i=21780;i<22200;i+=25)box(c,i,504,12,3,gold);
  board(c,b.x-83,486,166,col,s.testTime*8);stack(c,b.x-22,478,3,col);
  for(let i=0;i<3;i++)disc(c,b.x-22+i*22,431,6,i<s.cores?col:'#334953');
  label(c,b.x,404,s.cores?b.open?'PULSE ⚡':b.warning?'▶▶':'LOAD':'OFFLINE',col);
 }
 c.restore();
}
export function boardEnemy(c,e,frozen){
 const col=frozen?mint:e.state==='scan'||e.state==='windup'?gold:'#81c2e0';
 board(c,e.x,e.y+10,e.w,col,e.clock*8);
 if(e.kind==='board-scanner'){disc(c,e.x+19,e.y+6,8,'#739fa6');disc(c,e.x+19,e.y+5,4,col);
  if(e.state==='scan'&&!frozen){const dir=e.dir;line(c,e.x+19,e.y+6,e.x+19+dir*118,e.y+9,col);}}
 else{box(c,e.x+8,e.y+1,22,9,'#667d88');box(c,e.x+11,e.y+3,15,3,col);}
}
export function boardCart(c,g){board(c,-g.cart.w/2,0,g.cart.w,'#95ffd0',g.cart.x/10);stack(c,-52,-7,2,mint);}

export function boardThumbnail(c){frame(c,0,66,240);board(c,60,47,117,mint,.4);stack(c,115,42,3,mint);}
