// BufferSource loops on the audio clock, independently of rendering frame rate.
export class BoardMusic{
 constructor(){
  this.buffers=new Map();this.retryAt=new Map();this.track=null;this.offset=0;this.voice=null;
 }
 load(ctx,name){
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
 reset(){this.pause();this.track=null;this.offset=0;}
 play(ctx,output,name){
  if(name!==this.track){this.reset();this.track=name;}
  if(this.voice||this.request||ctx.state!=='running'||ctx.currentTime<(this.retryAt.get(name)||0))return;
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
 }
}
