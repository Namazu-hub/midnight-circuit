const distance=(p,e)=>Math.hypot(p.x+14-e.x-18,p.y+20-e.y-12);
function travel(e,speed,dt){
 e.x+=e.dir*speed*dt;
 if(e.x<=e.min){e.x=e.min;e.dir=1;}if(e.x>=e.max){e.x=e.max;e.dir=-1;}
}
export function tickBoardFoe(g,e,dt,hit){
 const p=g.player,s=g.level.boardYard,d=distance(p,e),dx=p.x-e.x;
 const covered=g.level.platforms.some(a=>a.cover&&(!a.coverSwitch||s.obstacle)&&a.x>Math.min(e.x,p.x)&&a.x<Math.max(e.x,p.x)&&p.y+20>a.y);
 const fresh=s.pulseTime===g.time;
 if(fresh&&d<205&&e.kind==='board-wheel'){e.dir=-e.dir;e.reverse=2;e.stop=0;}
 if(e.stop>0){e.stop-=dt;return;}
 if(g.pulse>0&&!(e.reverse>0))return;
 e.clock+=dt;const old=e.x;
 switch(e.kind){
 case 'board-wheel':
  if(e.reverse>0)e.reverse-=dt;else if(d<270||s.alarm>g.time)e.dir=dx<0?-1:1;
  travel(e,240,dt);
  if(e.slope)e.y=e.baseY+(e.x-e.baseX)*e.slope;
  if(e.weight&&Math.abs(e.x-12685)<24&&e.reverse>0)s.weight=true;
  break;
 case 'board-lidar':
  e.angle=e.clock*2.4;
  e.state=!covered&&d<275&&Math.abs(Math.atan2(Math.sin(e.angle-Math.atan2(p.y-e.y,dx)),Math.cos(e.angle-Math.atan2(p.y-e.y,dx))))<.38?'scan':'patrol';
  if(e.state==='scan')s.alarm=g.time+1.6;
  break;
 case 'board-hopper':
  e.y=e.baseY-Math.max(0,Math.sin(e.clock*2.7))*90;break;
 case 'board-bomber':
  if(d<148&&e.state==='patrol'){e.state='warning';e.timer=1;}
  if(e.state!=='patrol'){
   e.timer-=dt;
   if(e.timer<=0&&e.state==='warning'){e.state='burst';e.timer=.4;
    if(Math.hypot(e.x-15135,e.y-480)<175)s.broken=true;
   }else if(e.timer<=0){e.state='patrol';e.stop=1.7;}
   if(e.state==='burst'&&d<132)hit(g,e.x);
  }break;
 case 'board-mini':
  if(e.dockUnit&&s.parked&&s.loadTravel<370)return;
  if(e.dockUnit&&s.obstacle)e.dir=e.x<13055?1:-1;else if(s.alarm>g.time)e.dir=dx<0?-1:1;
  travel(e,s.alarm>g.time?215:75,dt);
  for(const a of g.level.platforms)if(a.cover&&(!a.coverSwitch||s.obstacle)&&a.room===e.room&&e.x<a.x+a.w&&e.x+e.w>a.x){e.x=old;if(e.dockUnit&&s.obstacle)s.parked=true;e.dir*=-1;}
  break;
 case 'board-depth':
  if(!covered&&d<195&&e.state==='patrol'){e.state='aim';e.dir=dx<0?-1:1;e.timer=.65;}
  if(e.state==='aim'){if((e.timer-=dt)<=0){e.state='dash';e.timer=.85;}}
  else if(e.state==='dash'){travel(e,310,dt);if((e.timer-=dt)<=0||covered){e.state='patrol';e.stop=1.1;}}
  else travel(e,40,dt);break;
 case 'board-drone':
  travel(e,72,dt);e.y=e.baseY+Math.sin(e.clock*2.4)*33;break;
 }
 if(e.kind==='board-mini'&&p.onGround&&Math.abs(p.y+p.h-e.y)<3&&p.x+p.w>e.x&&p.x<e.x+e.w)p.x+=e.x-old;
}
export function boardContact(g,e){
 const p=g.player,top=p.vy>=0&&p.oldBottom<=e.y+13;
 if(e.kind==='board-mini'&&top){
  if(p.vy>200)e.stop=.7;p.y=e.y-p.h;p.vy=0;p.onGround=true;p.jumps=0;p.coyote=.12;return true;
 }
 if(!top||p.vy<40)return e.kind==='board-wheel'&&e.stop>0;
 if(e.kind==='board-wheel'||e.kind==='board-hopper'||e.kind==='board-drone'){
  if(e.kind==='board-drone'){e.alive=false;g.events.push({type:'stomp',x:e.x,y:e.y});}
  e.stop=.85;p.y=e.y-p.h;p.vy=e.kind==='board-hopper'?-980:-590;p.jumps=1;p.onGround=false;p.standing=null;return true;
 }
 return false;
}
