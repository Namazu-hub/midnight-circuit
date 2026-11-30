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
