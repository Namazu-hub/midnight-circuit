import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,respawn,platformSolid,updateGame} from '../dist/engine.mjs';
import {doorReady} from '../dist/rooms.mjs';
import {traverseBoard} from './board-route.mjs';

test('a detour through storage connects both wings and allows all three parts in one clear',()=>{
 const {g}=traverseBoard(true);
 assert.equal(g.finished,true);assert.equal(g.gears,3);assert.equal(g.deaths,0);
 assert.ok(g.level.checkpoints.some(c=>c.x===11160&&c.active));
});
test('a nearby pulse cannot bypass dispatch, scanning or the load-test interlock',()=>{
 const g=createGame(2),L=g.level;
 g.cart=null;
 for(const r of L.relays.filter(r=>r.boardNode)){
  g.rooms.active=r.room;Object.assign(g.player,{x:r.x-14,y:r.y-20});
  g.cooldown=0;updateGame(g,{pulse:true});assert.equal(r.on,false);
 }
 assert.equal(platformSolid(g,L.platforms.find(p=>p.bulkhead)),true);
 const gate=L.doors.find(d=>d.to==='audit');
 assert.equal(doorReady(g,gate),false);L.relays[0].on=true;assert.equal(doorReady(g,gate),false);
 L.relays[1].on=true;assert.equal(doorReady(g,gate),true);
});
test('paid recovery at the dock restores a walking robot and preserves repaired modules',()=>{
 const g=createGame(2);g.research.funds=500;g.respawn={x:9690,y:470};
 g.level.relays[0].on=true;g.level.boardYard.loadTravel=370;respawn(g,'fall');
 assert.equal(g.cart,null);assert.equal(g.rooms.active,'dock');assert.equal(g.research.funds,0);
 assert.equal(g.level.relays[0].on,true);assert.equal(platformSolid(g,g.level.platforms.find(p=>p.bulkhead)),false);
});

import {tickBoardFoe,boardContact} from '../dist/board-foes.mjs';
import {boardMachinery,testRig} from '../dist/board-yard.mjs';

test('the same LiDAR scan alarms an exposed robot and is blocked by a crate',()=>{
 const g=createGame(2),s=g.level.boardYard;
 const e=g.level.enemies.find(e=>e.room==='scan'&&e.kind==='board-lidar');
 g.rooms.active='scan';g.time=2;
 Object.assign(g.player,{x:e.x-205,y:e.y});e.clock=Math.PI/2.4;
 tickBoardFoe(g,e,.001,()=>{});assert.notEqual(e.state,'scan');
 g.player.x=e.x-90;e.clock=Math.PI/2.4;
 tickBoardFoe(g,e,.001,()=>{});assert.equal(e.state,'scan');assert.ok(s.alarm>g.time);
});
test('stomps preserve wheels and hoppers, pulse reversal trips the weight contact',()=>{
 const g=createGame(2),s=g.level.boardYard,e=g.level.enemies.find(e=>e.weight);
 const stomp=enemy=>{Object.assign(g.player,{x:enemy.x,y:enemy.y-39,oldBottom:enemy.y,vy:240});assert.ok(boardContact(g,enemy));};
 stomp(e);assert.ok(e.stop>0&&e.alive);
 Object.assign(e,{x:12683,dir:-1});g.time=s.pulseTime=4;tickBoardFoe(g,e,.01,()=>{});
 assert.ok(s.weight&&e.dir===1);
 stomp(g.level.enemies.find(e=>e.kind==='board-hopper'));assert.ok(g.player.vy<-900);
});
test('battery warning precedes the wall-breaking shockwave and timed salvage pays once',()=>{
 const g=createGame(2),s=g.level.boardYard,b=g.level.enemies.find(e=>e.kind==='board-bomber'),wall=g.level.platforms.find(a=>a.blastWall);
 Object.assign(g.player,{x:b.x-68,y:b.y});tickBoardFoe(g,b,.01,()=>{});assert.equal(b.state,'warning');assert.ok(platformSolid(g,wall));
 for(let n=0;n<122;n++)tickBoardFoe(g,b,1/120,()=>{});
 assert.equal(platformSolid(g,wall),false);
 g.rooms.active='drive';s.weight=true;Object.assign(g.player,{x:12856,y:445});
 g.research.funds=s.fees.dispatch.fee-1;
 boardMachinery(g,true,.01,()=>{});assert.equal(s.bonus,0);assert.equal(s.obstacle,false);assert.equal(g.research.funds,59);
 g.research.funds++;boardMachinery(g,true,.01,()=>{});assert.ok(s.bonus>0);assert.equal(g.research.funds,0);
 boardMachinery(g,true,.01,()=>{});assert.ok(s.fees.dispatch.feePaid);
 Object.assign(g.player,{x:13121,y:358});boardMachinery(g,false,.01,()=>{});boardMachinery(g,false,.01,()=>{});
 assert.equal(g.research.funds,75);
});
test('navigation error exposes different attack geometry in all four tests and a final vulnerable core',()=>{
 const g=createGame(2),s=g.level.boardYard;s.testTime=1.7;
 const patterns=[];
 for(let i=5;i>0;i--){s.cores=i;const rig=testRig(g);patterns.push(JSON.stringify(rig.hazards));assert.equal(rig.open,i===1);}
 assert.equal(new Set(patterns).size,5);
});
