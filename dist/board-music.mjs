export const BOOST_TRACK = 'rainbow-redline';

const stageTracks = new Map([
  [0, 'after-hours-hop'],
  [1, 'tendon-waltz'],
  [5, 'seven-trace-clock'],
]);

export function stageTrack(game) {
  if (game.fever) return null;
  if (game.player.boost > 0) return BOOST_TRACK;
  if (game.pcb?.boss.active && !game.pcb.boss.done) return null;
  if (game.printer) {
    const boss = game.printer.boss;
    return boss.active && boss.awake && !boss.done ? 'dragon-overprint' : 'filament-lullaby';
  }
  if (game.level.boardYard) {
    return game.rooms.active === 'audit' && game.level.boardYard.cores > 0
      ? 'navigation-error' : 'midnight-encoder';
  }
  return stageTracks.get(game.index) ?? null;
}

// BufferSource loops on the audio clock, independently of rendering frame rate.
export class StageMusic{
 constructor(){
  this.buffers=new Map();this.retryAt=new Map();this.track=null;this.offset=0;this.voice=null;
 }
 load(ctx,name){
  if(ctx.currentTime<(this.retryAt.get(name)||0))return Promise.resolve(null);
  if(!this.buffers.has(name)){
   const url=new URL('./music/'+name+'.mp3',import.meta.url);
   this.buffers.set(name,fetch(url).then(response=>{
    if(!response.ok)throw Error('Music HTTP '+response.status);
    return response.arrayBuffer();
   }).then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>{
    this.buffers.delete(name);this.retryAt.set(name,ctx.currentTime+10);return null;
   }));
  }
  return this.buffers.get(name);
 }
 pause(){
  this.request=null;
  if(!this.voice)return;
  const {source,gain,start}=this.voice,now=gain.context.currentTime;
  this.offset=(this.offset+now-start)%source.buffer.duration;
  gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now);
  gain.gain.linearRampToValueAtTime(0,now+.06);source.stop(now+.065);this.voice=null;
 }
 reset(){this.pause();this.track=null;this.offset=0;this.interrupted=null;}
 play(ctx,output,name){
  if(name!==this.track){
   this.pause();
   const previous=this.track;
   if(name===BOOST_TRACK && previous){
    this.interrupted={name:previous,offset:this.offset};
   }
   this.offset=this.interrupted?.name===name ? this.interrupted.offset : 0;
   if(name!==BOOST_TRACK)this.interrupted=null;
   this.track=name;
  }
  if(ctx.currentTime<(this.retryAt.get(name)||0))return false;
  if(this.voice||this.request||ctx.state!=='running')return true;
  const request={};this.request=request;
  this.load(ctx,name).then(buffer=>{
   if(request!==this.request)return;
   this.request=null;if(!buffer)return;
   const now=ctx.currentTime,source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(output);
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.57,now+.12);
   source.onended=()=>{source.disconnect();gain.disconnect();};
   this.voice={source,gain,start:now};source.start(now,this.offset);
  });
  return true;
 }
}
