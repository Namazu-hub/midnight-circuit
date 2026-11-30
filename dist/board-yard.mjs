import {payFacility} from './facility-fees.mjs?v=4.12.1';
import {grant} from './research.mjs?v=4.13.0';
// Room extents are separated in world space. Only paired doors connect them.
export function buildBoardYard(L){
 const rooms=[
  ['rail',0,7000,'試走線','#72cdd8'],['shaft',7400,8600,'搬入シャフト','#77d5c4'],
  ['dock',9000,10400,'中央ドック','#89dfc7'],['service',10800,12000,'保守庫','#97c9ed'],
  ['drive',12400,14200,'駆動試験区','#f9ba72'],['rack',14600,15800,'部品棚','#f1ba75'],
  ['scan',16200,18000,'測位試験区','#72e3ca'],['sprint',18400,20800,'高速走行区','#f6bc65'],
  ['tunnel',23000,25100,'地下搬送路','#84b5cf'],['audit',21200,22600,'負荷試験室','#ef9187']
 ];
 Object.assign(L,{name:'動く板の試験棟',en:'UGOKUITA TEST YARD',location:'03 / UGOKUITA TEST YARD',theme:'board',
  mechanic:'三段レール・自律搬送・測位',tagline:'相棒の板で、深夜の試験棟を走れ。',
  tip:'Q/Eでレーン変更、ジャンプで切れ目を越える。終端の扉はACTION。',width:25100,minY:-420,
  rooms:rooms.map(([id,left,right,name,color])=>({id,left,right,name,color,minY:id==='shaft'?-420:-110})),doors:[],
  boardYard:{fees:{
   dispatch:{purpose:'搬送試験',fee:60},marker:{purpose:'測位切替',fee:35},lift:{purpose:'昇降板起動',fee:45}
  },scanReference:false,railEnd:6800,loadTravel:0,loadReleased:false,liftTravel:0,liftStarted:false,testTime:0,cores:5,golem:3,golemTime:0,weight:false,obstacle:false,broken:false,bonus:0},
  relays:[],gears:[],platforms:[],signs:L.signs.filter(s=>s.x>1000),checkpoints:L.checkpoints.filter(c=>c.x<6500),
  rails:L.rails.filter(r=>r.x1<6900),enemies:L.enemies.filter(e=>e.x<6730),chips:L.chips.filter(c=>c.x<6650),
  drinks:L.drinks.filter(d=>d.x<6650),route:L.route.filter(p=>p.x<6650)});
 const base=id=>L.rooms.find(r=>r.id===id).left;
 function deck(id,x,y,w,h=24,extra={}){L.platforms.push({x:base(id)+x,y,w,h,type:'platform',room:id,...extra});}
 function door(a,x,y,b,tx,ty,symbol,extra={}){L.doors.push({id:a+'-'+b,room:a,x:base(a)+x,y,to:b,toX:base(b)+tx,toY:ty,symbol,door:true,...extra});}
 function pair(a,x,y,b,tx,ty,symbol,back='↩'){door(a,x,y,b,tx,ty,symbol);door(b,tx,ty,a,x,y,back);}
 function node(id,room,x,y,label){L.relays.push({id,room,x:base(room)+x,y,boardNode:true,worldRepair:true,on:false,label,effectText:label+' ✓'});}
 function guard(room,x,y,kind,range){L.enemies.push({room,x:base(room)+x,y:y-28,baseY:y-28,min:base(room)+x-range,max:base(room)+x+range,w:38,h:28,dir:1,speed:70,kind,alive:true,state:'patrol',clock:0,stateTime:0});}
 function part(room,x,y){L.gears.push({x:base(room)+x,y});}
 function checkpoint(room,x,y){L.checkpoints.push({x:base(room)+x,y});}
 for(const [i,e] of L.enemies.entries()){e.kind=i%3===0?'board-lidar':'board-wheel';e.room='rail';}
 L.students[0].room='rail';
 const rail=L.rails.find(r=>r.lane===1&&r.x1<=6800&&r.x2>=6800);
 const dockY=rail.y1+(rail.y2-rail.y1)*(6800-rail.x1)/(rail.x2-rail.x1)-42;
 door('rail',6800,dockY,'shaft',260,-238,'↓');door('shaft',260,-238,'rail',160,493,'↺');
 deck('shaft',60,-238,390);deck('shaft',530,-70,370);deck('shaft',200,100,370);deck('shaft',540,280,310);deck('shaft',0,510,1200,170);
 pair('shaft',860,510,'dock',700,220,'→','↑');checkpoint('shaft',825,510);
 deck('dock',0,510,1400,180);deck('dock',505,220,380);deck('dock',275,362,245);deck('dock',880,362,245);deck('dock',981,83,230);
 pair('dock',1080,83,'service',145,510,'＋');deck('service',0,510,1200,140);deck('service',525,392,230);deck('service',780,280,255);
 L.drinks.push({x:base('service')+880,y:250});checkpoint('service',360,510);checkpoint('dock',690,510);
 pair('dock',200,510,'drive',175,510,'M');pair('dock',700,510,'tunnel',110,510,'IO');pair('tunnel',1930,480,'scan',150,510,'↑');
 deck('tunnel',0,510,710,130);deck('tunnel',750,465,165,20,{type:'moving',axis:'x',range:75,period:3.2,shuttle:true});
 deck('tunnel',1030,425,185,20,{type:'moving',axis:'y',range:48,period:3.6,shuttle:true});
 deck('tunnel',1320,480,780,160);deck('tunnel',170,360,290);deck('tunnel',480,245,220);
 deck('tunnel',1540,340,410);deck('tunnel',1290,215,370);deck('tunnel',1020,110,290);
 L.chips.push({x:24130,y:78},{x:24175,y:78},{x:24220,y:78});
 L.boostCourse={start:23270,end:23630,floor:510,current:335,room:'tunnel',fee:0};
 L.spikes=[{x:23920,y:546,w:350,h:24}];checkpoint('tunnel',1370,480);
 guard('tunnel',1430,480,'board-mini',80);guard('tunnel',1730,480,'board-depth',125);
 deck('tunnel',1570,423,40,58,{cover:true});pair('dock',1200,510,'sprint',140,510,'»');
 deck('drive',0,510,1800,160);deck('drive',805,-190,78,700,{bulkhead:true});deck('drive',1200,376,200);deck('drive',1440,250,240);
 node('motor','drive',1120,465,'駆動基板');guard('drive',250,510,'board-wheel',115);L.enemies.at(-1).weight=true;guard('drive',1050,510,'board-lidar',60);
 pair('drive',1530,250,'rack',180,510,'◇');deck('rack',0,510,1200,160);deck('rack',360,385,180);deck('rack',570,265,190);deck('rack',800,143,235);
 checkpoint('rack',224,510);deck('rack',535,383,50,127,{blastWall:true});guard('rack',445,510,'board-bomber',30);
 guard('rack',740,510,'board-hopper',25);L.chips.push({x:15194,y:484},{x:15222,y:484});
 deck('rack',535,383,140,60);deck('rack',650,438,25,72);
 part('rack',915,110);part('shaft',360,65);
 deck('scan',0,510,1800,150);deck('scan',275,105,1110);deck('scan',1430,504,220,20,{boardLift:true});node('sensor','scan',400,72,'センサIO');
 deck('scan',550,438,45,72,{cover:true});guard('scan',690,510,'board-lidar',120);guard('scan',790,510,'board-mini',105);guard('scan',1070,510,'board-wheel',145);
 guard('scan',855,105,'board-drone',100);L.enemies.at(-1).baseY=L.enemies.at(-1).y=47;
 pair('scan',540,105,'rack',1040,510,'◇','IO');
 L.doors.find(d=>d.id==='tunnel-scan').checks=[{path:'level.boardYard.marker',label:'測位マーカーを上段で切替'}];
 L.doors.find(d=>d.id==='rack-scan').checks=[{path:'level.boardYard.transit',label:'地下搬送路を開通'}];
 deck('sprint',0,510,620,145);deck('sprint',715,480,530,110,{belt:145});deck('sprint',1350,455,325,130,{belt:180});deck('sprint',1750,455,165,18,{type:'moving',axis:'x',range:42,period:2.8,shuttle:true});deck('sprint',1990,495,410,155);
 guard('sprint',420,496,'board-wheel',95);L.enemies.at(-1).slope=.1;
 guard('sprint',1040,480,'board-hopper',30);guard('sprint',1480,455,'board-wheel',85);
 deck('sprint',585,485,100,18,{type:'moving',axis:'x',range:30,period:2.7,shuttle:true});
 deck('sprint',1230,458,100,18,{type:'moving',axis:'x',range:52,period:3,shuttle:true});
 for(let i=0;i<5;i++)deck('sprint',260+i*60,480+i*6,62,16);
 deck('sprint',1030,355,165);deck('sprint',1270,235,170);part('sprint',1360,200);
 for(const [x,y,r] of [[950,480,100],[1610,455,120],[2190,495,64]])guard('sprint',x,y,'board-wheel',r);
 guard('drive',590,510,'board-mini',170);L.enemies.at(-1).dockUnit=true;guard('drive',720,510,'board-lidar',0);
 deck('drive',655,447,38,63,{cover:true,coverSwitch:true});
 checkpoint('sprint',175,510);guard('sprint',2220,495,'board-hopper',0);
 deck('sprint',2260,215,134);door('sprint',2330,215,'audit',165,510,'⚡',{requires:['motor','sensor']});door('audit',165,510,'sprint',2330,215,'↩');
 deck('audit',0,510,1400,180,{routingBelt:true});checkpoint('audit',215,510);node('load-test','audit',830,466,'負荷試験完了');
 L.goal={x:base('audit')+1240,y:510};L.route.push(...L.doors.filter(d=>d.room!=='rail').map(d=>({x:d.x,y:d.y})),L.goal);
 L.vendorSites=['service','dock'].map(id=>({x:base(id)+400,y:510}));
 L.signs.push({x:base('scan')+1520,y:423,text:'板に乗って PULSE ↑'},{x:base('drive')+470,y:355,text:'車輪をパルスで反転 → 重量板。受信機で障害物を設置'},{x:base('audit')+590,y:325,text:'赤い試験装置を回避。緑の端末で PULSE'});
}
export function boardMachinery(g,activated,dt,hit){
 const s=g.level.boardYard;if(!s)return;
 const room=g.rooms.active,p=g.player,near=(x,y,r)=>Math.hypot(p.x+14-x,p.y+20-y)<r;
 if(activated)s.pulseTime=g.time;
 for(const a of g.level.spikes)if(p.x+p.w>a.x&&p.x<a.x+a.w&&p.y+p.h>a.y&&p.y<a.y+a.h)hit(g,p.x);
 const relay=id=>g.level.relays.find(r=>r.id===id);
 if(room==='tunnel'&&activated&&near(24380,186,115)&&payFacility(g,s.fees.marker)){s.marker=true;s.transit=true;}
 if(room==='drive'){
  const r=relay('motor'),dispatch=r.x-650;if(activated&&near(dispatch,r.y,125)&&s.weight){if(!payFacility(g,s.fees.dispatch))return;s.obstacle=!s.obstacle;}
  if(s.parked&&s.weight){s.loadReleased=true;}
  if(s.loadTravel===370)s.obstacle=false;
  if(s.weight&&!s.bonusPaid){
   if(activated&&near(dispatch,r.y,125))s.bonus=4;
   if(s.bonus>0){s.bonus=Math.max(0,s.bonus-dt);if(near(13135,505-(s.bonus*32),55)){s.bonusPaid=true;grant(g,75,'制御基板',p.x,p.y);}}
  }

  if(s.loadReleased&&s.loadTravel<370){s.loadTravel=Math.min(370,s.loadTravel+300*dt);if(s.loadTravel>=370){g.shake=.35;g.events.push({type:'relay',x:dispatch+340,y:450});}}
  if(s.loadTravel===370&&near(r.x,r.y,480)&&s.golem>0){
   s.golemTime+=dt;const phase=s.golemTime%4.8;
   if(phase>1&&phase<2.7&&Math.abs(p.x-r.x)<(36+s.golem*18)&&p.y>395)hit(g,r.x);
   if(s.golem>=2&&phase>2.7&&phase<3&&near(r.x,r.y,98)&&p.onGround)hit(g,r.x);
   if(s.golem===3&&phase<.8&&Math.abs(p.y-380)<25&&near(r.x,r.y,250))hit(g,r.x);
   if(phase>=3&&activated&&near(r.x,r.y,130)){s.golem--;s.golemTime=0;g.shake=.3;if(!s.golem)r.on=true;}
  }
 }
 if(room==='scan'){
  const a=g.level.platforms.find(p=>p.boardLift);
  if(activated&&p.standing===a.id){if(payFacility(g,s.fees.lift))s.liftStarted=true;}
  else if(activated&&near(a.x+a.w/2,a.baseY-24,120))s.liftStarted=false;
  s.liftTravel=Math.max(0,Math.min(399,s.liftTravel+(s.liftStarted?160:-220)*dt));
  const y=a.baseY-s.liftTravel;a.dy=y-a.y;a.y=y;
  const r=relay('sensor');
  if(!g.level.enemies.some(e=>e.kind==='board-drone'&&e.alive)&&s.liftTravel===399&&activated&&near(r.x+720,r.y,105)&&!s.scanReference){
   s.scanReference=true;g.events.push({type:'actionStep',x:r.x+720,y:r.y-35,text:'基準点取得 ← IO'});
  }
  if(s.scanReference&&activated&&near(r.x,r.y,110))r.on=true;
 }
 if(room==='audit'&&!s.cores)s.testTime=Math.min(1,s.testTime+dt);
 if(room==='audit'&&s.cores>0){
  s.testTime+=dt;const rig=testRig(g);
  const belt=g.level.platforms.find(a=>a.routingBelt);
  belt.belt=rig.phase===3&&!rig.open?(Math.floor(s.testTime*2)%2?165:-165):0;
  if(!rig.open){
   for(const h of rig.hazards)if(p.x+p.w>h.x&&p.x<h.x+h.w&&p.y+p.h>h.y&&p.y<h.y+h.h)hit(g,h.x);
  }
  if(rig.open&&activated&&near(rig.x,459,140)){
   s.cores--;g.shake=.24;s.testTime=0;
   g.events.push({type:'actionStep',text:s.cores===0?'コア停止 · 制御回復':s.cores===1?'侵入コア露出！':'試験プログラム修復',x:rig.x,y:435});
   if(!s.cores)relay('load-test').on=true;
  }
 }
}
export function testRig(g){
 const s=g.level.boardYard,t=s.testTime%6.8,start=21770,end=22210;
 const x=s.cores<=1?start:t<1.1?start:t<2?start+(end-start)*(t-1.1)/.9:t<2.8?end:t<3.8?end-(end-start)*(t-2.8):start;
 const moving=t>1.1&&t<3.8,phase=5-s.cores;
 const hazards= !moving?[]:phase===0?[{x:x-55,y:467,w:110,h:36}]:
  phase===1?[{x:start-220,y:416+Math.sin(t*3)*53,w:695,h:6}]:
  phase===2?[{x:x-50,y:475,w:100,h:28},{x:start+end-x-55,y:440,w:110,h:28}]:
  phase===3?[{x:start-180+Math.floor(t*2)%3*145,y:350,w:82,h:160}]:[];
 return {x,open:phase>=4||t>=3.8,warning:t<1.1||t>=2&&t<2.8,hazards,phase};
}
