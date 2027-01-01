// A 90 BPM score. Each eight-second chapter has three four-beat bars.
// Create only the voices inside the look-ahead window, including on a seek.
const beat=2/3, hz=n=>440*2**((n-69)/12);
const chords=[
 [38,57,60,64,65],[34,53,57,60,62],
 [38,53,57,60,65],[41,53,57,60,67],
 [41,55,57,60,64],[36,55,60,62,64],
 [36,55,57,62,64],[34,53,57,60,62],
 [38,53,57,60,64],[34,53,57,60,65],
 [41,57,60,64,67],[36,55,59,62,64],[31,53,55,58,62],
 [34,53,57,60,62],[38,52,53,57,60],[36,55,59,62,64],
 [34,53,57,60,62],[41,55,57,60,64],[36,55,60,62,64],
 [38,53,57,60,64],[34,53,57,60,65],[41,53,57,60,67]
];
const db=[.68,.63,.75,.78,1,.8,.73,.58,.65,.54,.69];
export const length=chords.length*4;
export function score(ctx,dest){
 const notes=[];
 function note(t,n,a,d,attack=.01,pan=0,kind='sine',bend=0){
   notes.push({t,n,a,d,attack,pan,kind,bend});
 }
 for(let i=0;i<chords.length;i++){
   const start=i*4,c=chords[i],section=i>>1,level=db[section];
   // Slow stereo swells over a deep pedal, with doubled partials.
   note(start,c[0],.097*level,5.1,.35);
   note(start,c[0]+12,.043*level,4.6,.24,.05,'triangle');
   for(let k=1;k<5;k++){
     const pan=k%2?-.48:.48;
     note(start+.035*k,c[k],.033*level,5.6,.78,pan);
     note(start+.09*k,c[k]-.075,.015*level,5.5,.95,-pan,'triangle');
   }
   for(let j=0;j<12;j++){
     const time=start+j*beat/2;
     if(time>length-3)break;
     if(j%3===0||section===4||section===2||section===5){
       const k=[2,1,3,4,2,3,1,3,4,2,3,1][j];
       const n=c[k]+(j===3||j===8?12:0),pan=Math.sin(time*.86)*.52;
       const g=level*(j%3?.026:.055);
       note(time,n,g,1.78,.012,pan);
       note(time,n+12,g*.27,.82,.008,pan);
       note(time+.5,n,g*.3,1.09,.012,-pan);
     }
     if(time>=16&&time<55&&j%(section===4?2:4)===0){
       note(time,46,.093*level,.35,.008,0,'sine',-17);
       note(time,c[0],.044*level,.51,.03);
     }
     if(section===4&&j%2)note(time,95,.012,.12,.007,-.22,'noise');
   }
 }
 const air=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),samples=air.getChannelData(0);
 let seed=429;
 for(let i=0;i<samples.length;i++){seed=seed*16807%2147483647;samples[i]=seed/1073741824-1}
 for(const t of [8,12,16,24,32,36,40,48,56,64,72,80]){
   note(t-1,67,.053,2.28,1,-.13,'noise',12);
   note(t,32,.082,2.4,.05,0,'sine',-8);
 }
 for(const t of [59.95,70.7,77.95]){note(t,81,.032,1.15);note(t+.16,88,.026,1.48)}
 // A call and response pans across the cabin during the sound-field shot.
 for(let i=0;i<8;i++) note(8.24+i*.46,[69,72,76,81,79,76,72,69][i],.055,1.33,.03,.86*Math.cos(i*1.36));
 notes.sort((a,b)=>a.t-b.t);
 function play(n,at,skip){
   const {pan,kind,attack,d,bend}=n;
   const end=at+d-skip;
   if(end<=at+.012)return;
   const gain=ctx.createGain(),side=ctx.createStereoPanner();
   side.pan.value=pan;gain.connect(side).connect(dest);
   const level=t=>n.a*Math.min(1,t/attack)*Math.exp(-4.6*Math.max(0,t-attack)/(d-attack));
   gain.gain.setValueAtTime(level(skip),at);
   if(skip<attack)gain.gain.linearRampToValueAtTime(n.a,at+attack-skip);
   gain.gain.exponentialRampToValueAtTime(n.a*.01,end);
   const noise=kind==='noise',src=noise?ctx.createBufferSource():ctx.createOscillator();
   let freq;
   if(noise){
     src.buffer=air;src.loop=true;
     const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.76;
     src.connect(filter).connect(gain);freq=filter.frequency;
   }else{src.type=kind;src.connect(gain);freq=src.frequency}
   freq.setValueAtTime(hz(n.n+bend*Math.min(1,skip/.22)),at);
   if(bend&&skip<.22)freq.exponentialRampToValueAtTime(hz(n.n+bend),at+.22-skip);
   src.start(at);src.stop(end);
 }
 let next=0;
 return (time,when,horizon=.48)=>{
   while(next<notes.length&&notes[next].t<=time+horizon){
     const n=notes[next++];if(n.t+n.d<time)continue;
     play(n,when+Math.max(0,n.t-time),Math.max(0,time-n.t));
   }
 };
}
export function soundtrack(ctx,buffer,time,muted=false,offline=false,startAt){
 const bus=ctx.createGain(),music=ctx.createGain(),voice=ctx.createBufferSource();
 const clock=offline?0:(startAt??ctx.currentTime+.034);
 const master=ctx.createGain();
 master.gain.value=muted?0:1;master.connect(ctx.destination);bus.connect(master);
 bus.gain.setValueAtTime(0,clock);
 bus.gain.linearRampToValueAtTime(.87,clock+Math.min(.085,(length-time)*.1));
 bus.gain.setValueAtTime(.87,clock+Math.max(.1,length-time-1.7));
 bus.gain.linearRampToValueAtTime(0,clock+Math.max(.11,length-time));
 if(buffer){voice.buffer=buffer;voice.connect(bus);voice.start(clock,time)}
 music.gain.value=.74;music.connect(bus);
 const schedule=score(ctx,music);
 schedule(time,clock,offline?length:.48);
 const offset=()=>time+Math.max(0,ctx.currentTime-clock);
 const timer=offline?0:setInterval(()=>schedule(offset(),ctx.currentTime),160);
 return {time:offset,level:v=>master.gain.setTargetAtTime(Math.min(1,Math.max(0,v)),ctx.currentTime,.12),mute:v=>master.gain.setTargetAtTime(v?0:1,ctx.currentTime,.013),
   stop(){clearInterval(timer);if(buffer)voice.stop();master.disconnect()}};
}
