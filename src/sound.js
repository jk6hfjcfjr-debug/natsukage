/* ---------- recorded sounds (../sounds). Until a file has loaded, or if it fails, the synthesised sound plays instead ---------- */
const STEPS={asphalt:[0,.65,1.27,1.96,2.57,3.26,3.93,4.7,5.38,6.1,6.78,7.48,8.15,8.84,9.48,10.19,10.9,11.58,12.3,13,13.7,14.39,15.09,15.58],
 grass:[0,.59,1.19,1.8,2.39,2.99,3.59,4.19,4.79,5.39,6,6.59,7.18,7.78,8.38,8.99,9.58,10.18,10.79,11.39,11.99,12.59,13.18,13.79,14.39,15,15.59,16.19,16.8]};
const snd={buf:{},loops:{},
 load(){const c=audio.c;if(!c)return;for(const n of['step_asphalt','step_grass','night','wind','door','air','run_in','run_out','stop'])
  fetch('sounds/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(a=>new Promise((ok,no)=>c.decodeAudioData(a,ok,no))).then(b=>{
   if(n=='night'||n=='wind'||n.startsWith('run'))this.loop(n,this.seamless(b,2));else this.buf[n]=b}).catch(e=>console.warn('sound',n,e))},
 /* fold the tail into the head so a loop has no audible seam */
 seamless(b,sec){const c=audio.c,n=floor(sec*b.sampleRate),len=b.length-n,out=c.createBuffer(b.numberOfChannels,len,b.sampleRate);
  for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch),o=out.getChannelData(ch);o.set(d.subarray(0,len));for(let i=0;i<n;i++){const t=i/n*PI/2;o[i]=d[i]*sin(t)+d[len+i]*cos(t)}}return out},
 loop(n,b){const c=audio.c,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g).connect(audio.out);s.start(0,Math.random()*b.duration);this.loops[n]={s,g}},
 set(n,v){const l=this.loops[n];if(l)l.g.gain.setTargetAtTime(v,audio.c.currentTime,.4);return!!l},
 /* one shot; returns its gain node so the volume can follow the listener */
 play(n,vol,delay=0,offset=0,dur,rate=1){const b=this.buf[n],c=audio.c;if(!b||!c)return null;const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+delay;s.buffer=b;s.playbackRate.value=rate;g.gain.setValueAtTime(vol,t);
  if(dur){g.gain.setValueAtTime(vol,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur)}s.connect(g).connect(audio.out);s.start(t,offset,dur);g.src=s;return g},
 step(kind){const m=STEPS[kind];return!!this.play('step_'+kind,kind=='grass'?.5:.6,0,m[floor(Math.random()*m.length)],.42,.94+Math.random()*.12)},
 /* how loud the train is from where the player stands */
 near(){return player.inTrain?1:1/(1+(hypot(player.x-train.x,player.z-railZ(train.x))/28)**2)},
 door(vol){if(!this.play('door',.9*vol))audio.door()},
 air(vol,delay){this.play('air',.7*vol,delay)},
 braking:null,
 train(){if(!audio.c)return;const near=this.near(),v=train.v,run=train.state=='run';
  /* the recording of a train pulling up is timed to end as this one stops */
  if(run&&!this.braking&&abs(STATIONS[train.next].x-train.x)<108&&v>6)this.braking=this.play('stop',.001);
  if(this.braking){if(!run){this.braking.src.stop(audio.c.currentTime+2.5);this.braking.gain.setTargetAtTime(0,audio.c.currentTime,.6);this.braking=null}else this.braking.gain.setTargetAtTime(.9*near,audio.c.currentTime,.4)}
  const k=min(1,v/12)*(this.braking?.25:1)*near;
  const a=this.set('run_in',player.inTrain?k*.75:0),b=this.set('run_out',player.inTrain?0:k);return a&&b}};
