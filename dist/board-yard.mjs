// Room extents are separated in world space. Only paired doors connect them.
export function buildBoardYard(L){
 const rooms=[
  ['rail',0,7000,'試走線','#72cdd8'],['shaft',7400,8600,'搬入シャフト','#77d5c4'],
  ['dock',9000,10400,'中央ドック','#89dfc7'],['service',10800,12000,'保守庫','#97c9ed'],
  ['drive',12400,14200,'駆動試験区','#f9ba72'],['rack',14600,15800,'部品棚','#f1ba75'],
  ['scan',16200,18000,'測位試験区','#72e3ca'],['sprint',18400,20800,'高速走行区','#f6bc65'],
  ['audit',21200,22600,'負荷試験室','#ef9187']
 ];
 Object.assign(L,{name:'動く板の試験棟',en:'UGOKUITA TEST YARD',location:'03 / UGOKUITA TEST YARD',theme:'board',
  mechanic:'三段レール・自律搬送・測位',tagline:'相棒の板で、深夜の試験棟を走れ。',
  tip:'Q/Eでレーン変更、ジャンプで切れ目を越える。終端の扉はACTION。',width:22600,minY:-420,
  rooms:rooms.map(([id,left,right,name,color])=>({id,left,right,name,color,minY:id==='shaft'?-420:-110})),doors:[],
  boardYard:{scanReference:false,railEnd:6800,loadTravel:0,loadReleased:false,liftTravel:0,liftStarted:false,testTime:0,cores:3},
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
 for(const [i,e] of L.enemies.entries()){e.kind=i%3===0?'board-scanner':'board-roller';e.room='rail';}
 L.students[0].room='rail';
 const rail=L.rails.find(r=>r.lane===1&&r.x1<=6800&&r.x2>=6800);
 const dockY=rail.y1+(rail.y2-rail.y1)*(6800-rail.x1)/(rail.x2-rail.x1)-42;
 door('rail',6800,dockY,'shaft',260,-238,'↓');door('shaft',260,-238,'rail',160,493,'↺');
 deck('shaft',60,-238,390);deck('shaft',530,-70,370);deck('shaft',200,100,370);deck('shaft',540,280,310);deck('shaft',0,510,1200,170);
 pair('shaft',860,510,'dock',700,220,'→','↑');checkpoint('shaft',825,510);
 deck('dock',0,510,1400,180);deck('dock',505,220,380);deck('dock',275,362,245);deck('dock',880,362,245);deck('dock',981,83,230);
 pair('dock',1080,83,'service',145,510,'＋');deck('service',0,510,1200,140);deck('service',525,392,230);deck('service',780,280,255);
 L.drinks.push({x:base('service')+880,y:250});checkpoint('service',360,510);checkpoint('dock',690,510);
 pair('dock',200,510,'drive',175,510,'M');pair('dock',700,510,'scan',150,510,'IO');pair('dock',1200,510,'sprint',140,510,'»');
 deck('drive',0,510,1800,160);deck('drive',805,-190,78,700,{bulkhead:true});deck('drive',1200,376,200);deck('drive',1440,250,240);
 node('motor','drive',1120,465,'駆動基板');guard('drive',250,510,'board-roller',45);guard('drive',1050,510,'board-scanner',60);
 pair('drive',1530,250,'rack',180,510,'◇');deck('rack',0,510,1200,160);deck('rack',360,385,180);deck('rack',570,265,190);deck('rack',800,143,235);
 part('rack',915,110);part('shaft',360,65);
 deck('scan',0,510,1800,150);deck('scan',275,105,1110);deck('scan',1430,504,220,20,{boardLift:true});node('sensor','scan',400,72,'センサIO');
 guard('scan',690,510,'board-scanner',120);guard('scan',1070,510,'board-roller',145);
 guard('scan',855,105,'board-scanner',100);
 pair('scan',540,105,'rack',1040,510,'◇','IO');
 deck('sprint',0,510,620,145);deck('sprint',715,480,530,110,{belt:145});deck('sprint',1350,455,525,130,{belt:180});deck('sprint',1990,495,410,155);
 deck('sprint',1030,355,165);deck('sprint',1270,235,170);part('sprint',1360,200);
 for(const [x,y,r] of [[420,510,95],[950,480,100],[1610,455,120],[2190,495,64]])guard('sprint',x,y,'board-roller',r);
 door('sprint',2300,495,'audit',165,510,'⚡',{requires:['motor','sensor']});door('audit',165,510,'sprint',2300,495,'↩');
 deck('audit',0,510,1400,180);checkpoint('audit',215,510);node('load-test','audit',830,466,'負荷試験完了');
 L.goal={x:base('audit')+1240,y:510};L.route.push(...L.doors.filter(d=>d.room!=='rail').map(d=>({x:d.x,y:d.y})),L.goal);
 L.vendorSites=['service','dock'].map(id=>({x:base(id)+400,y:510}));
 L.signs.push({x:base('scan')+1520,y:423,text:'板に乗って PULSE ↑'},{x:base('drive')+470,y:355,text:'PULSE → 積載試験'},{x:base('audit')+590,y:325,text:'走行中は跳べ。停車したらコアへ PULSE'});
}
export function boardMachinery(g,activated,dt,hit){
 const s=g.level.boardYard;if(!s)return;
 const room=g.rooms.active,p=g.player,near=(x,y,r)=>Math.hypot(p.x+14-x,p.y+20-y)<r;
 const relay=id=>g.level.relays.find(r=>r.id===id);
 if(room==='drive'){
  const r=relay('motor'),dispatch=r.x-650;if(activated&&near(dispatch,r.y,125))s.loadReleased=true;
  if(s.loadReleased&&s.loadTravel<370){s.loadTravel=Math.min(370,s.loadTravel+300*dt);if(s.loadTravel>=370){g.shake=.35;g.events.push({type:'relay',x:dispatch+340,y:450});}}
  if(s.loadTravel===370&&activated&&near(r.x,r.y,110))r.on=true;
 }
 if(room==='scan'){
  const a=g.level.platforms.find(p=>p.boardLift);
  if(activated&&p.standing===a.id)s.liftStarted=true;
  else if(activated&&near(a.x+a.w/2,a.baseY-24,120))s.liftStarted=false;
  s.liftTravel=Math.max(0,Math.min(399,s.liftTravel+(s.liftStarted?160:-220)*dt));
  const y=a.baseY-s.liftTravel;a.dy=y-a.y;a.y=y;
  const r=relay('sensor');
  if(s.liftTravel===399&&activated&&near(r.x+720,r.y,105)&&!s.scanReference){
   s.scanReference=true;g.events.push({type:'actionStep',x:r.x+720,y:r.y-35,text:'基準点取得 ← IO'});
  }
  if(s.scanReference&&activated&&near(r.x,r.y,110))r.on=true;
 }
 if(room==='audit'&&s.cores>0){
  s.testTime+=dt;const rig=testRig(g);
  if(!rig.open&&Math.abs(p.x+14-rig.x)<86&&p.y+p.h>457)hit(g,rig.x);
  if(rig.open&&activated&&near(rig.x,459,140)){
   s.cores--;g.shake=.24;s.testTime=0;
   g.events.push({type:'actionStep',text:s.cores?'駆動段を停止　残り '+s.cores:'全段停止',x:rig.x,y:435});
   if(!s.cores)relay('load-test').on=true;
  }
 }
}
export function testRig(g){
 const s=g.level.boardYard,t=s.testTime%6.8,start=21770,end=22210;
 const x=t<1.1?start:t<2?start+(end-start)*(t-1.1)/.9:t<2.8?end:t<3.8?end-(end-start)*(t-2.8):start;
 return {x,open:t>=3.8||s.cores===0,warning:t<1.1||t>=2&&t<2.8};
}
