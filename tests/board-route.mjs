import {createGame,updateGame} from '../dist/engine.mjs';
import {testRig} from '../dist/board-yard.mjs';
// Drive the same movement, pulse and ACTION inputs as the browser.
export function traverseBoard(explore=false){
 const g=createGame(2),p=g.player,L=g.level,s=L.boardYard;
 let maxY=0,wp=0;
 function step(input){updateGame(g,input,1/120);maxY=Math.min(maxY,p.y);g.events=[];}
 function until(done,input,seconds=18){
  for(let i=0;i<seconds*120;i++){if(done()){wp++;return;}if(g.gameOver)break;step(input());}
  throw Error('board route stalled at '+wp+' '+g.rooms.active+' '+Math.round(p.x)+','+Math.round(p.y));
 }
 const steer=x=>({left:p.x+14>x+4,right:p.x+14<x-4});
 function go(x,y,jumps=false){
  until(()=>Math.abs(p.x+14-x)<16&&Math.abs(p.y+40-y)<14&&p.onGround,()=>{
   const a=L.platforms[p.standing],dir=Math.sign(x-p.x-14);
   const edge=a&&(dir>0?a.x+a.w-p.x-14:p.x+14-a.x);
   const jump=jumps&&(p.onGround&&(y<p.y-10||edge<55&&Math.abs(x-p.x-14)>65)||!p.onGround&&p.jumps===1&&p.vy>-70);
   return {...steer(x),jump,pulse:jumps&&g.cooldown<=0&&L.enemies.some(e=>e.alive&&Math.abs(e.x-p.x)<180)};
  });
 }
 function use(to){until(()=>g.rooms.active===to&&!g.rooms.transition,()=>({interact:!g.rooms.transition}));}
 const pulse=()=>({pulse:g.cooldown<=0});
 until(()=>g.cart.x>=6799,()=>{
  const c=g.cart,r=L.rails.find(r=>r.lane===1&&c.x>=r.x1&&c.x<=r.x2);
  const gap=r&&!L.rails.some(n=>n.lane===1&&n.x1===r.x2);
  return {right:true,jump:!!(c.onRail&&gap&&r.x2-c.x<65),...pulse()};
 },60);
 use('shaft');
 if(explore){go(7890,100);go(7760,100);}
 go(8460,510);go(8260,510);use('dock');
 if(explore){go(9850,220);go(10080,83,true);use('service');go(11380,392,true);go(11680,280,true);go(10945,510);use('dock');}
 go(9200,510);use('drive');
 until(()=>s.weight,()=>({...steer(12590),...pulse()}));go(12870,510);until(()=>s.loadTravel===370,()=>({pulse:!s.obstacle&&g.cooldown===0}));go(13413,510);until(()=>L.relays[0].on,()=>({...steer(13413),jump:p.onGround&&s.golemTime%4.8<3,pulse:g.cooldown===0&&s.golemTime%4.8>=3}),60);
 if(explore){go(13680,376,true);go(13930,250,true);use('rack');go(14995,385,true);go(15195,265,true);go(15515,143,true);go(14780,510,true);use('drive');}
 go(12575,510);use('dock');go(9700,510);use('tunnel');
 go(23206,510);until(()=>p.x>23640,()=>({right:true,drink:!p.boost&&g.equipment.drinks>0}));
 until(()=>p.x>24360,()=>{const a=L.platforms[p.standing];return {right:true,jump:p.onGround&&a&&a.x+a.w-p.x<66||!p.onGround&&p.jumps===1&&p.vy>-70};});
 go(24760,340,true);go(24380,215,true);until(()=>s.marker,pulse);go(24970,480);go(24930,480);use('scan');
 go(16773,438,true);go(17740,504,true);until(()=>s.liftTravel===399,pulse);until(()=>!L.enemies.some(e=>e.kind==='board-drone'&&e.alive),()=>({...steer(L.enemies.find(e=>e.kind==='board-drone').x+18),jump:p.onGround}));go(17320,105);until(()=>s.scanReference,pulse);go(16600,105);until(()=>L.relays[1].on,pulse);
 go(16740,105);use('rack');go(15215,383,true);go(14780,510,true);use('drive');go(12575,510);use('dock');go(10200,510);use('sprint');
 go(19360,480,true);if(explore){go(19490,355,true);go(19760,235,true);}go(20000,455,true);
 until(()=>p.x>20420,()=>{const a=L.platforms[p.standing];return {right:true,jump:p.onGround&&a&&a.x+a.w-p.x<46||!p.onGround&&p.jumps===1&&p.vy>0};});go(20530,495,true);until(()=>p.vy<-800,()=>({...steer(20635),jump:p.onGround}));go(20730,215,true);use('audit');
 go(21735,510);until(()=>s.cores===0,()=>({jump:p.onGround&&!testRig(g).open,...(testRig(g).open?pulse():{}),...steer(21730)}),85);
 until(()=>g.finished,()=>({right:true}));return {g,maxY,wp};
}
