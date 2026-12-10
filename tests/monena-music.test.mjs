import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame, updateGame} from '../dist/engine.mjs';
import {collectDrink} from '../dist/equipment.mjs';
import {BOOST_TRACK, StageMusic, stageTrack} from '../dist/board-music.mjs';

test('only drinking starts boost music and the game timer restores the current score', () => {
  for (let index = 0; index < 8; index++) {
    const game = createGame(index);
    const normal = stageTrack(game);
    updateGame(game, {drink:true}, 1/120);
    collectDrink(game, {x:0,y:0});
    assert.equal(stageTrack(game), normal);
    assert.ok(!game.events.some(e => e.type === 'boost'));
    updateGame(game, {drink:true}, 1/120);
    assert.equal(game.events.filter(e => e.type === 'boost').length, 1);
    assert.equal(stageTrack(game), BOOST_TRACK);
    // A boss can wake up during a drink.
    if (game.printer) Object.assign(game.printer.boss, {active:true, awake:true});
    game.player.boost = .005;
    updateGame(game, {}, 1/120);
    assert.equal(stageTrack(game), game.printer ? 'dragon-overprint' : normal);
  }
});

test('a second can continues the same loop and the original track resumes at its saved position', async () => {
  const music = new StageMusic();
  const starts = [];
  const ctx = {
    currentTime:0, state:'running',
    createBufferSource:() => ({
      connect(){}, stop(){}, start(time, offset){starts.push([this.buffer.name, offset]);}
    }),
    createGain:() => ({context:ctx, connect(){}, gain:{
      setValueAtTime(){}, linearRampToValueAtTime(){}, cancelScheduledValues(){}
    }})
  };
  music.load = async (_ctx, name) => ({name, duration:name === BOOST_TRACK ? 9 : 30});
  const play = async name => {music.play(ctx, {}, name); await Promise.resolve();};
  await play('after-hours-hop');
  ctx.currentTime=3; await play(BOOST_TRACK);
  ctx.currentTime=7; await play(BOOST_TRACK);
  music.pause();
  ctx.currentTime=20; await play(BOOST_TRACK);
  ctx.currentTime=25; await play('after-hours-hop');
  assert.deepEqual(starts, [['after-hours-hop',0],[BOOST_TRACK,0],[BOOST_TRACK,4],['after-hours-hop',3]]);
});
