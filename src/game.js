/* ---------- audio (all synthesised) ---------- */
const audio={c:null,on:true,
 start(){if(this.c)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=new C();c.resume();this.out=c.createGain();this.out.connect(c.destination);
  const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.noise=b;
  const loop=(type,f,q)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.value=0;const p=c.createStereoPanner?c.createStereoPanner():c.createGain();s.connect(fl).connect(g).connect(p).connect(this.out);s.start(0,Math.random());return{g,p,fl}};
  this.wind=loop('lowpass',420,.5);this.leaf=loop('highpass',3200,.3);this.river=loop('bandpass',750,.6);this.fall=loop('lowpass',1500,.3);this.rain=loop('highpass',1400,.3);this.roll=loop('lowpass',170,.8);this.cic=loop('bandpass',4600,14);
  if(window.speechSynthesis)speechSynthesis.speak(new SpeechSynthesisUtterance(''))},
 set(n,v,pan=0){const s=this[n];if(!s)return;s.g.gain.setTargetAtTime(v,this.c.currentTime,.15);if(s.p.pan)s.p.pan.setTargetAtTime(clamp(pan,-1,1),this.c.currentTime,.1)},
 tone(f,dur,vol,type='sine',f2,delay=0,pan=0){const c=this.c;if(!c||vol<.002)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+dur);let n=o.connect(g);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(pan,-1,1);n=n.connect(p)}n.connect(this.out);o.start(t);o.stop(t+dur+.05)},
 burst(f,vol,dur,delay=0){const c=this.c;if(!c)return;const t=c.currentTime+delay,s=c.createBufferSource();s.buffer=this.noise;const fl=c.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=.9;const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl).connect(g).connect(this.out);s.start(t,Math.random());s.stop(t+dur)},
 step(s){const m={wood:[420,.22],grass:[2600,.07],stone:[1200,.12],water:[900,.25]}[s];this.burst(m[0]*(.85+Math.random()*.3),m[1],.11)},
 door(){this.burst(500,.25,.5);this.burst(200,.3,.12,.45)},vend(){this.burst(300,.5,.15,.3);this.burst(180,.5,.2,.55);this.tone(1800,.1,.08)},
 bell(){[1320,1980,2650].forEach((f,i)=>this.tone(f,2.5,.07/(i+1)));this.tone(1340,2,.04,'sine',null,.25)},
 chime(){[659,523,587,392].forEach((f,i)=>this.tone(f,.9,.08,'triangle',null,i*.32))},
 bird(pan){const k=Math.random();if(k<.35){this.tone(1500,.5,.035,'sine',1650,0,pan);this.tone(2600,.12,.05,'sine',3400,.65,pan);this.tone(3100,.18,.05,'sine',2000,.8,pan)}else for(let i=0;i<3+k*4;i++)this.tone(3000+k*1800,.07,.03,'sine',2400+Math.random()*2000,i*.11,pan)},
 higurashi(pan){for(let i=0;i<18;i++)this.tone(3900-i*45,.09,.028*(1-i/22),'triangle',3400-i*40,i*.105,pan)},
 frog(pan){for(let i=0;i<5;i++)this.tone(520,.05,.04,'square',340,i*.07,pan)},
 say(t){if(!this.c||!this.on||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.95;u.volume=.8;speechSynthesis.speak(u)}};

/* ---------- train ---------- */
const CARLEN=15,CARS=2,TF=1.12; /* floor height */
const train={x:5,v:0,dir:1,state:'stop',wait:40,at:1,next:2,open:1,m:null,door:null,seats:[],
 build(){const g=new Geo(),L=CARLEN-.5,W=1.45,steel=0xb9bfc3,green=0x8cc63e,white=0xeef0ec,DK=0x1a1c1e,rubber=0x25282a,S=26,P=15;
  g.box(0,TF-.14,0,L,.14,2.9,0x55585c,4);
  for(const s of[-1,1]){const z=s*W,o=s*(W+.048);
   const band=(x,w,y,h)=>g.box(x,y,o,w,h,.006,green,P);
   for(const[a,b]of[[-L/2,-4.9],[-3.5,3.5],[4.9,L/2]]){const w=b-a,x=(a+b)/2;
    g.box(x,TF-.14,z,w,1.01,.09,steel,S);g.box(x,TF+1.95,z,w,.55,.09,steel,S);band(x,w,TF+.42,.36);band(x,w,TF+2.14,.17);
    const n=Math.max(1,Math.round(w/1.75)),post=w>3?.3:.26;for(let k=0;k<=n;k++){const px=Math.max(a+post/2,Math.min(b-post/2,a+w*k/n));g.box(px,TF+.87,z,post,1.08,.09,steel,S)}
    for(let k=0;k<n;k++){const px=a+w*(k+.5)/n,ww=w/n-post;for(const h of[.87,1.92])g.box(px,TF+h,o,ww+.05,.05,.02,rubber,4);for(const e of[-1,1])g.box(px+e*ww/2,TF+.87,o,.045,1.08,.02,rubber,4);g.box(px,TF+1.56,o,ww,.04,.022,0x8a9094,S)}}
   for(const dx of[-4.2,4.2]){g.box(dx,TF+1.95,z,1.4,.55,.09,steel,S);band(dx,1.4,TF+2.14,.17);for(const e of[-.72,.72])g.box(dx+e,TF-.14,o,.05,2.15,.02,0x6c7276,4);g.box(dx,TF+1.99,o,1.5,.05,.035,0x8a9094,S);g.box(dx,TF-.16,s*(W+.06),1.46,.045,.1,0x9aa0a4,4)}
   g.tube([-L/2,TF+2.47,s*1.43],[L/2,TF+2.47,s*1.43],.055,.055,0xb0b6ba,S,8)}
  /* ends */
  for(const e of[-L/2,L/2]){g.box(e,TF-.14,0,.1,1.3,2.9,steel,S);for(const z of[-1.35,0,1.35])g.box(e,TF+1.1,z,.1,.9,z?.2:.12,steel,S);g.box(e,TF+2,0,.1,.5,2.9,steel,S)}
  /* roof: shallow curve, air conditioners, vents */
  const arc=[[-1.49,2.47],[-1.3,2.62],[-.85,2.72],[0,2.76],[.85,2.72],[1.3,2.62],[1.49,2.47]];
  for(let k=0;k<arc.length-1;k++){const[z0,y0]=arc[k],[z1,y1]=arc[k+1];g.quad([-L/2,TF+y0,z0],[-L/2,TF+y1,z1],[L/2,TF+y1,z1],[L/2,TF+y0,z0],hex(0xc4c8ca),26)}
  for(const e of[-L/2,L/2])for(let k=1;k<arc.length-1;k++)g.tri([e,TF+2.47,0],[e,TF+arc[k][1],arc[k][0]],[e,TF+arc[k+1][1],arc[k+1][0]],hex(0xc4c8ca),26);
  g.box(0,TF+2.43,0,L,.04,2.94,0x9aa0a4,4);
  const hump=(x,len,h,w)=>{const pr=[[-len/2,0],[-len/2+.3,h],[len/2-.3,h],[len/2,0]];for(let k=0;k<3;k++){const a=pr[k],b=pr[k+1];g.quad([x+a[0],TF+2.73+a[1],w],[x+b[0],TF+2.73+b[1],w],[x+b[0],TF+2.73+b[1],-w],[x+a[0],TF+2.73+a[1],-w],hex(0xd2d5d6),26)}for(const z of[-w,w]){g.tri([x+pr[0][0],TF+2.73,z],[x+pr[1][0],TF+2.73+h,z],[x+pr[2][0],TF+2.73+h,z],hex(0xbfc3c5),26);g.tri([x+pr[0][0],TF+2.73,z],[x+pr[2][0],TF+2.73+h,z],[x+pr[3][0],TF+2.73,z],hex(0xbfc3c5),26);for(let q=-len/2+.45;q<len/2-.4;q+=.14)g.box(x+q,TF+2.75,z*1.003,.05,h*.6,.008,0x5a6064,4)}};
  hump(0,3.6,.34,.95);hump(-4.6,1.6,.2,.6);hump(4.6,1.6,.2,.6);for(const x of[-6.2,-2.5,2.5,6.2])g.tube([x,TF+2.7,.5],[x,TF+2.86,.5],.1,.13,0x8a9094,4,10);
  /* underfloor equipment and bogies */
  for(const x of[-5,5]){for(const s of[-.98,.98]){g.box(x,.55,s,2.7,.2,.12,0x2c2e30,4);for(const dx of[-.85,.85]){g.tube([x+dx,.62,s*.8-.06],[x+dx,.62,s*.8+.06],.42,.42,0x303234,4,18);g.tube([x+dx,.62,s*.8-.09],[x+dx,.62,s*.8+.09],.34,.34,0x3c3a38,4,18);g.box(x+dx,.52,s*1.08,.3,.22,.1,0x3a3c3e,4)}
      for(const dx of[-.22,.22])for(let k=0;k<5;k++)g.tube([x+dx,.72+k*.055,s],[x+dx,.75+k*.055,s],.13,.13,0x55585a,4,10)}
    g.box(x,.62,0,.6,.25,1.8,0x222426,4)}
  for(const[x,w,h]of[[-2.2,1.3,.55],[-.6,1.6,.48],[1.3,.9,.6],[2.5,1.1,.42]])for(const s of[-.95,.95]){g.box(x,TF-.16-h,s,w,h,.5,0x585c60,4);for(let q=-w/2+.15;q<w/2-.1;q+=.22)g.box(x+q,TF-.1-h,s*1.27,.03,h-.14,.012,0x2a2c2e,4)}
  for(const s of[-1.1,1.1])g.tube([-3.2,.5,s],[3.2,.5,s],.035,.035,0x222222,4,6);
  this.m=g.mesh();
  /* dark glass, only drawn when seen from outside */
  const gl_=new Geo(),dg=new Geo();for(const s of[-1,1]){const z=s*(W+.03),q=(x0,x1,y0,y1)=>{const a=[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]];gl_.quad(...(s>0?a:[a[1],a[0],a[3],a[2]]),hex(0x2c3a40),28)};
   for(const[a,b]of[[-L/2,-4.9],[-3.5,3.5],[4.9,L/2]]){const w=b-a,n=Math.max(1,Math.round(w/1.75)),post=w>3?.3:.26;for(let k=0;k<n;k++){const px=a+w*(k+.5)/n,ww=w/n-post;q(px-ww/2,px+ww/2,TF+.91,TF+1.92)}}}
  for(const x of[-.34,.34]){const a=[[x-.19,TF+.92,.002],[x+.19,TF+.92,.002],[x+.19,TF+1.78,.002],[x-.19,TF+1.78,.002]];dg.quad(...a,hex(0x2c3a40),28)}
  this.glass=gl_.mesh();this.dglass=dg.mesh();
  /* ---- driving cab face, built at the +x end ---- */
  const c=new Geo(),e=L/2,ring=(hw,y0,y1,r)=>{const p=[];for(const[cz,cy,a]of[[hw-r,y0+r,-1.5708],[hw-r,y1-r,0],[-hw+r,y1-r,1.5708],[-hw+r,y0+r,3.1416]])for(let k=0;k<=4;k++){const t=a+k/4*1.5708;p.push([cz+Math.cos(t)*r,cy+Math.sin(t)*r])}return p};
  const skin=(A,xa,B,xb,col,m)=>{for(let i=0;i<A.length;i++){const k=(i+1)%A.length;c.quad([xa,A[i][1],A[i][0]],[xb,B[i][1],B[i][0]],[xb,B[k][1],B[k][0]],[xa,A[k][1],A[k][0]],hex(col),m)}};
  const face=(A,x,col,m)=>{let cz=0,cy=0;for(const p of A){cz+=p[0]/A.length;cy+=p[1]/A.length}for(let i=0;i<A.length;i++){const k=(i+1)%A.length;c.tri([x,cy,cz],[x,A[k][1],A[k][0]],[x,A[i][1],A[i][0]],hex(col),m)}};
  const r0=ring(1.5,TF-.15,TF+2.66,.34),r1=ring(1.47,TF-.13,TF+2.62,.34),r2=ring(1.4,TF-.08,TF+2.54,.3);
  skin(r0,e,r1,e+.26,white,P);skin(r1,e+.26,r2,e+.36,white,P);face(r2,e+.36,white,P);
  face(ring(1.3,TF+.86,TF+2.42,.2),e+.365,0x0b0e11,15);face(ring(1.24,TF+.98,TF+1.86,.12),e+.37,0x1a252c,15);
  c.box(e+.372,TF+.9,0,.008,.035,2.5,0x050607,4);c.box(e+.374,TF+.98,0,.006,1.25,.035,0x050607,4);
  c.box(e+.365,TF+.42,0,.014,.38,2.78,green,P);
  board(c,e+.385,TF+2.13,.82,.5,.18,SG.ledn,Math.PI/2,false);board(c,e+.385,TF+2.15,-.12,.98,.17,SG.ledd,Math.PI/2,false);board(c,e+.385,TF+1.96,-.12,.55,.125,SG.ledw,Math.PI/2,false);
  for(const s of[-1,1]){const z=s*.92;c.box(e+.37,TF+.03,z,.03,.24,.66,0x0c0e10,7);c.box(e+.39,TF+.07,z-s*.04,.012,.15,.22,0xffe2a0,6);c.box(e+.39,TF+.08,z+s*.2,.012,.12,.14,0x7a1812,15);
    c.tube([e+.4,TF+.93,s*.15],[e+.4,TF+1.16,s*.75],.012,.012,0x222426,4,5);c.tube([e+.3,TF+.5,s*1.5],[e+.3,TF+1.7,s*1.5],.018,.018,0x9aa0a4,26,6)}
  c.tube([e+.05,TF+2.6,.95],[e+.05,TF+2.86,.95],.06,.05,0x8a9094,4,8);
  /* coupler and snow plough skirt */
  c.box(e+.3,.66,0,.5,.2,.34,0x26282a,4);c.box(e+.58,.62,0,.14,.28,.42,0x34373a,4);for(const s of[-.6,.6])c.tube([e+.05,.72,s],[e+.34,.72,s],.07,.07,0x2a2c2e,4,8);
  c.box(e+.2,.32,0,.16,.22,2.55,white,P);for(const s of[-1.02,1.02]){c.box(e+.2,.54,s,.16,.3,.52,white,P);c.box(e+.02,.6,s*1.3,.12,.4,.06,0x1c1e20,4)}
  this.cab=c.mesh();
  /* pantograph and gangway bellows */
  const pg=new Geo(),pt=(x,y)=>[x,TF+y,0];for(const s of[-.45,.45]){pg.tube([-.6,TF+2.8,s],[.1,TF+3.3,s*.4],.028,.028,0x55585c,4,6);pg.tube([.1,TF+3.3,s*.4],[-.45,TF+3.85,s],.02,.02,0x55585c,4,6)}pg.box(-.1,TF+2.74,0,1.3,.1,1.1,0x3a3d40,4);pg.box(-.45,TF+3.84,0,.16,.05,1.7,0x2c2e30,4);
  this.panto=pg.mesh();const bl=new Geo();for(let k=0;k<5;k++)for(const s of[-.62,.62]){bl.box(k*.06-.12,TF,s,.045,2.1,.14+(k%2)*.05,0x34373a,4)}for(let k=0;k<5;k++)bl.box(k*.06-.12,TF+2.08,0,.045,.12+(k%2)*.04,1.4,0x34373a,4);bl.box(0,TF-.08,0,.52,.08,1.2,0x55585c,4);this.bellows=bl.mesh();
  /* ---- interior ---- */
  const n=new Geo(),wallC=0xd4cdb4,seat=0x7e3416,chrome=0xd4d8dc;
  n.quad([-L/2,TF+.004,-1.4],[-L/2,TF+.004,1.4],[L/2,TF+.004,1.4],[L/2,TF+.004,-1.4],hex(0x565c64),24,[[-L/2,-1.4],[-L/2,1.4],[L/2,1.4],[L/2,-1.4]]);
  for(const s of[-1,1]){const z=s*1.39;
   for(const[a,b]of[[-L/2,-4.92],[-3.48,3.48],[4.92,L/2]]){const w=b-a,m=(a+b)/2;n.box(m,TF,z,w,.87,.03,wallC,25);n.box(m,TF+1.95,z,w,.5,.03,wallC,25);
    const k=Math.max(1,Math.round(w/1.6));for(let i=0;i<=k;i++)n.box(a+w*i/k,TF+.87,z,.16,1.08,.04,wallC,25);for(let i=0;i<k;i++){const px=a+w*(i+.5)/k;for(const e of[-1,1])n.box(px+e*(w/k/2-.11),TF+.9,z,.035,1.02,.06,chrome,25);for(const h of[.9,1.55,1.9])n.box(px,TF+h,z,w/k-.2,.035,.06,chrome,25)}}
   for(const dx of[-4.2,4.2]){n.box(dx,TF+1.95,z,1.44,.5,.03,wallC,25);n.box(dx,TF+.006,s*1.22,1.3,.008,.3,0xd8a818,25)}
   /* moquette benches with stainless ends */
   for(const[a,b]of[[-7.05,-5.15],[-3.25,3.25],[5.15,7.05]]){const w=b-a,m=(a+b)/2;n.box(m,TF,s*1.23,w-.1,.3,.3,0x9aa0a4,25);
    const k=Math.round(w/.46);for(let i=0;i<k;i++){const px=a+w*(i+.5)/k;n.box(px,TF+.3,s*1.14,w/k-.008,.13,.48,seat,27);n.tube([a+w*i/k+.01,TF+.39,s*.93],[a+w*(i+1)/k-.01,TF+.39,s*.93],.045,.045,seat,27,8);n.box(px,TF+.47,s*1.33,w/k-.008,.44,.11,seat,27);n.tube([a+w*i/k+.01,TF+.9,s*1.32],[a+w*(i+1)/k-.01,TF+.9,s*1.32],.05,.05,0x8c3e1e,27,8)}
    for(const e of[a,b]){n.box(e,TF+.3,s*1.13,.05,.36,.52,0xc8c4b4,25);n.tube([e,TF+.66,s*.89],[e,TF+2.3,s*.89],.019,.019,chrome,25,8);n.tube([e,TF+.66,s*.89],[e,TF+.66,s*1.39],.019,.019,chrome,25,8);n.tube([e,TF+1.5,s*.89],[e,TF+1.5,s*1.39],.015,.015,chrome,25,6)}
    /* luggage rack */
    for(const[o,h]of[[1.02,1.99],[1.15,1.97],[1.27,1.97]])n.tube([a,TF+h,s*o],[b,TF+h,s*o],.012,.012,chrome,25,5);for(let px=a;px<=b+.01;px+=w/Math.ceil(w/1.1))n.tube([px,TF+1.99,s*1.02],[px,TF+1.96,s*1.39],.015,.015,chrome,25,5)}
   /* strap rail with rings */
   n.tube([-L/2,TF+2.14,s*.66],[L/2,TF+2.14,s*.66],.017,.017,chrome,25,6);
   for(let px=-6.7;px<6.8;px+=.42){if(Math.abs(Math.abs(px)-4.2)<.3)continue;n.box(px,TF+1.86,s*.66,.03,.28,.008,0xe8e4d6,25);const cy=TF+1.79;for(let q=0;q<10;q++){const t=q/10*6.283,u=(q+1)/10*6.283;n.tube([px+Math.cos(t)*.065,cy+Math.sin(t)*.065,s*.66],[px+Math.cos(u)*.065,cy+Math.sin(u)*.065,s*.66],.013,.013,0xf0ede0,25,5)}}
   for(let px=-6.5;px<=6.5;px+=1.9)n.tube([px,TF+2.14,s*.66],[px,TF+2.42,s*.66],.013,.013,chrome,25,5)}
  /* ceiling, lamps, hanging posters, end doors */
  n.quad([-L/2,TF+2.42,-1.4],[L/2,TF+2.42,-1.4],[L/2,TF+2.42,1.4],[-L/2,TF+2.42,1.4],hex(0xece9dc),25);
  for(const s of[-.55,.55])for(let x=-6.25;x<=6.3;x+=1.25){n.box(x,TF+2.385,s,1.1,.035,.13,0xffffff,8)}
  n.box(0,TF+2.36,0,L-1.5,.06,.42,0xd8d5c8,25);
  [[-5,SG.ad1],[-1.7,SG.ad2],[1.7,SG.ad3],[5,SG.ad1]].forEach(([px,uv])=>{board(n,px,TF+2.2,0,.66,.2,uv,Math.PI/2);n.box(px,TF+2.27,0,.02,.02,.94,chrome,25)});
  for(const e of[-1,1]){const x=e*(L/2-.07);for(const z of[-1.02,1.02])n.box(x,TF,z,.04,2.42,.78,wallC,25);n.box(x,TF+2.0,0,.04,.42,1.26,wallC,25);for(const z of[-.6,0,.6])n.box(x,TF+.9,z,.06,1.1,.07,chrome,25);n.box(x,TF,0,.05,.9,1.2,0xc9c6b8,25);n.box(x,TF+1.98,0,.06,.05,1.26,chrome,25)}
  this.inner=n.mesh();
  const d=new Geo();{const st=0xaeb4b8;d.box(0,TF,0,1.4,.92,.06,st,26);d.box(0,TF+1.78,0,1.4,.19,.06,st,26);for(const[x,w]of[[-.615,.17],[0,.3],[.615,.17]])d.box(x,TF+.92,0,w,.86,.06,st,26);
   for(const z of[-.035,.035]){d.box(0,TF+.42,z,1.4,.36,.006,0x8cc63e,15);d.box(0,TF,z,.022,1.97,.008,0x33373a,4);for(const x of[-.34,.34]){for(const h of[.92,1.76])d.box(x,TF+h,z,.41,.03,.012,0x25282a,4);for(const q of[-.19,.19])d.box(x+q,TF+.92,z,.03,.87,.012,0x25282a,4)}}
   d.box(0,TF+.02,-.04,1.38,.04,.006,0xd8a818,25);d.box(0,TF+.02,.04,1.38,.04,.006,0xd8a818,25)}
  this.door=d.mesh()},
 car(i){const x=this.x+(i-(CARS-1)/2)*CARLEN,a=atan2(railZ(x-5)-railZ(x+5),10);return{x,z:railZ(x),a}},
 world(i,lx,lz){const c=this.car(i),co=cos(c.a),s=sin(c.a);return[c.x+lx*co+lz*s,c.z-lx*s+lz*co]},
 schedule(i){const s=STATIONS[i];let t='';t+=this.state=='stop'&&this.at==i?'列車は停車中です。\n':'次の列車：およそ'+this.eta(i)+'秒後\n';return t+(i>0?'\n下り　'+STATIONS[i-1].name+' 方面':'')+(i<2?'\n上り　'+STATIONS[i+1].name+' 方面':'')+'\n\n単線を一編成が往復しています。'},
 eta(i){let at=this.at,dir=this.dir,t=this.state=='stop'?this.wait:abs(STATIONS[this.next].x-this.x)/16+4,pos=this.state=='stop'?at:this.next;if(this.state!='stop'){if(pos==i)return Math.round(t);t+=22}
  for(let k=0;k<6;k++){if(pos==2)dir=-1;else if(pos==0)dir=1;const n=pos+dir;t+=abs(STATIONS[n].x-STATIONS[pos].x)/16+4;pos=n;if(n==i)break;t+=22}return Math.round(t)},
 update(dt){if(this.state=='stop'){this.wait-=dt;this.open=min(1,this.open+dt);if(this.wait<0){if(this.at==2)this.dir=-1;else if(this.at==0)this.dir=1;this.next=this.at+this.dir;this.state='close';this.wait=2.5;audio.chime();snd.door(snd.near());if(player.inTrain||near(this.x,railZ(this.x),45))audio.say('扉が閉まります。次は、'+STATIONS[this.next].name+'です。')}}
  else if(this.state=='close'){this.wait-=dt;this.open=max(0,this.open-dt*.8);if(this.wait<0){this.state='run';this.warned=false;snd.air(snd.near())}}
  else{const dist=(STATIONS[this.next].x-this.x)*this.dir,target=min(19,sqrt(max(.4,dist)*1.7));this.v=this.v<target?min(target,this.v+dt*1.3):target;this.x+=this.dir*this.v*dt;
   if(!this.warned&&dist<130){this.warned=true;const s=STATIONS[this.next];if(player.inTrain)audio.say('まもなく、'+s.name+'、'+s.name+'です。'),toast('まもなく '+s.name);else if(near(s.x,railZ(s.x),60)){audio.chime();audio.say('まもなく、電車がまいります。黄色い線の内側でお待ちください。');toast('まもなく列車がまいります')}}
   if(dist<.15){this.v=0;this.x=STATIONS[this.next].x;this.at=this.next;this.state='stop';this.wait=28;if(snd.buf.air){snd.air(snd.near());snd.door(snd.near()*.9)}else audio.burst(3000,.12,1.2);if(player.inTrain)toast(STATIONS[this.at].name+'駅　扉をタップで降車')}}}};
const near=(x,z,r)=>hypot(player.x-x,player.z-z)<r;

/* ---------- player ---------- */
const player={x:-7,y:.82,z:railZ(-7)-4,yaw:-2.5,pitch:0,vx:0,vz:0,vy:0,bob:0,stepT:0,seat:null,inTrain:false,car:0,lx:0,lz:0,
 sit(x,y,z,a){this.seat={x,y,z,back:[this.x,this.y,this.z]};this.yaw=a+PI;this.pitch=0;toast('画面を左側でスワイプすると立ち上がります')},
 stand(){const s=this.seat;this.seat=null;if(s.train){this.lx=s.ax;this.lz=0}else[this.x,this.y,this.z]=s.back},
 ground(x,z,y){let h=ground(x,z);for(const f of floors)if(f.y<=y+.55&&f.y>h&&onFloor(f,x,z))h=f.y;return h},
 blocked(x,z,y){const r=.27;for(const w of walls)if(y+.4<w.y1&&y+1.5>w.y0){if(w.f&&(abs(x-w.f.x)>14||abs(z-w.f.z)>14))continue;const[a,b]=loc(w.f,x,z);if(a>w.x0-r&&a<w.x1+r&&b>w.z0-r&&b<w.z1+r){if(w.one&&b>=loc(w.f,this.x,this.z)[1]-.002)continue;return true}}
  if(!this.ride&&vehicleAt(x,z,r))return true;
  for(const c of circles)if(abs(x-c[0])<3&&hypot(x-c[0],z-c[1])<r+c[2])return true;
  if(y<2.4&&y>-1&&abs(x-train.x)<CARLEN*CARS/2+.3&&abs(z-railZ(x))<1.75&&train.v<30)return true;return false},
 move(nx,nz){const g=this.ground(nx,nz,this.y),up=g==ground(nx,nz)?max(.56,hypot(nx-this.x,nz-this.z)*4):.56;if(g-this.y>up||this.blocked(nx,nz,this.y))return false;
  if(nz<265&&riverD(nx,nz)<6.5&&g<waterY(nz)-.25)return false;if(abs(nx)>470||abs(nz)>470)return false;this.x=nx;this.z=nz;return true}};
function board_(car,lx){player.inTrain=true;player.car=car;player.lx=lx;player.lz=.3;const c=train.car(car);player.yaw=c.a+(lx<0?-PI/2:PI/2);toast('座席をタップして座れます')}
function alight(car,lx){const s=STATIONS[train.at],[wx]=train.world(car,lx,-2.6);player.inTrain=false;player.seat=null;player.x=clamp(wx,s.x-17,s.x+17);player.z=railZ(player.x)-2.9;player.y=.82;player.yaw=0;audio.say(s.name+'、'+s.name+'です。');toast(s.name+'駅')}
/* dynamic train interactions */
function trainActs(){const out=[];if(train.state!='stop'&&!player.inTrain)return out;
 for(let i=0;i<CARS;i++){if(train.state=='stop')for(const lx of[-4.2,4.2]){const[x,z]=train.world(i,lx,-1.5);out.push({x,y:TF+1.1,z,range:3.6,label:player.inTrain?STATIONS[train.at].name+'で降りる':'電車に乗る',fn:()=>player.inTrain?alight(i,lx):board_(i,lx)})}
  if(player.inTrain&&i==player.car&&!player.seat)for(const sx of[-6.1,-2.5,-.9,.9,2.5,6.1])for(const sd of[-1,1]){const lz=sd*1.02,[x,z]=train.world(i,sx,lz);out.push({x,y:TF+.55,z,range:2.4,label:'座る',fn:()=>{player.seat={train:true,ax:sx,lx:sx,lz};const c=train.car(i);
   player.yaw=c.a+(sd>0?0:PI);player.pitch=-.03;toast('窓の外を眺める。左側スワイプで立ちます')}})}}
 return out}

/* ---------- time & weather ---------- */
const DAY=900; /* seconds per 24h */
let hour=17.1,weather='晴れ',wsel='晴れ',autoW=true,wTimer=150;
const W={cloud:.15,fog:.00075,rain:0,wet:0,wind:1,bow:0};
const WT={'晴れ':[.15,.0006,0,0,1],'くもり':[.8,.0022,0,0,1.2],'雨':[1,.0045,1,1,1.8],'雨上がり':[.3,.0016,0,.85,.7],'霧':[.55,.017,0,.25,.3]};
const K=[[0,[.008,.014,.034],[.028,.04,.075],[.1,.13,.22]],[4.3,[.012,.02,.05],[.06,.065,.11],[.12,.14,.22]],[5.5,[.14,.23,.44],[.92,.52,.4],[1,.55,.34]],[7.5,[.15,.34,.66],[.66,.72,.76],[1.05,.9,.7]],[12,[.075,.25,.62],[.5,.66,.82],[1.15,1.08,.95]],[15.5,[.1,.29,.64],[.64,.69,.74],[1.2,1,.74]],[17.3,[.16,.26,.5],[1.05,.6,.28],[1.4,.77,.34]],[18.5,[.09,.11,.3],[.82,.27,.19],[.95,.34,.17]],[19.4,[.025,.04,.11],[.2,.11,.18],[.14,.14,.24]],[24,[.008,.014,.034],[.028,.04,.075],[.1,.13,.22]]];
function skyNow(){let i=0;while(K[i+1][0]<hour)i++;const a=K[i],b=K[i+1],t=(hour-a[0])/(b[0]-a[0]),mix=k=>a[k].map((v,j)=>lerp(v,b[k][j],t));
 let zen=mix(1),hor=mix(2),sc=mix(3);const night=1-smooth(4.6,6,hour)*(1-smooth(18.3,19.6,hour));
 const g=(zen[0]+zen[1]+zen[2])/3+(hor[0]+hor[1]+hor[2])/6,gray=[g*.72,g*.76,g*.82],c=clamp((W.cloud-.2)*1.15,0,.9);zen=zen.map((v,j)=>lerp(v,gray[j]*.8,c));hor=hor.map((v,j)=>lerp(v,gray[j]*1.1,c));sc=sc.map(v=>v*(1-c*.65));
 let sun;if(hour>5&&hour<19){const p=(hour-5)/14*PI;sun=[cos(p),sin(p)*.85+.04,.32+.25*sin(p)];if(hour>14.5){const q=smooth(14.5,18,hour);sun=[lerp(sun[0],-.78,q),sun[1],lerp(sun[2],.58,q)]}}else sun=[-.4,.5,-.6];
 const l=hypot(...sun);return{zen,hor,sc,night,sun:sun.map(v=>v/l)}}
function weatherUpdate(dt){if(autoW&&(wTimer-=dt)<0){const n={'晴れ':'くもり','くもり':'雨','雨':'雨上がり','雨上がり':'晴れ','霧':'晴れ'}[wsel];wsel=Math.random()<.35&&wsel=='くもり'?'晴れ':n;wTimer=wsel=='晴れ'?200:80;toast('空模様が変わる — '+wsel)}
 const t=WT[wsel],k=1-Math.exp(-dt*.25);W.cloud+=(t[0]-W.cloud)*k;W.fog+=(t[1]+(hour>4.5&&hour<7?.0025:0)-W.fog)*k;W.rain+=(t[2]-W.rain)*k;W.wet+=(t[3]-W.wet)*(t[3]>W.wet?k:k*.15);W.wind+=(t[4]-W.wind)*k;W.bow+=((wsel=='雨上がり'?1:0)-W.bow)*k}
function buildMenu(){const m=$('menu');m.innerHTML='';const row=(title,items)=>{m.append(title);const d=document.createElement('div');for(const[l,f]of items){const b=document.createElement('button');b.textContent=l;b.onclick=()=>{f();m.hidden=true};d.append(b)}m.append(d)};
 row('時刻',[['朝',6.2],['昼',12],['夕方',16.6],['夕暮れ',18.1],['夜',21]].map(([l,h])=>[l,()=>hour=h]));
 row('天気',Object.keys(WT).map(k=>[k,()=>{wsel=k;autoW=false;const t=WT[k];[W.cloud,W.fog,W.rain,W.wet,W.wind]=t;W.bow=k=='雨上がり'?1:0}]).concat([['おまかせ',()=>{autoW=true;wTimer=60}]]));
 row('のりもの',[['自転車を呼ぶ',()=>callVehicle('bike')],['車を呼ぶ',()=>callVehicle('kei')],['四駆を呼ぶ',()=>callVehicle('mini')]]);
 row('その他',[['音 入/切',()=>{audio.on=!audio.on;if(audio.c)audio.out.gain.value=audio.on?1:0}],['駅へもどる',()=>{dismount();player.inTrain=false;player.seat=null;player.x=-7;player.z=railZ(-7)-4;player.y=.82}],['山頂へ',()=>{dismount();player.inTrain=false;player.seat=null;player.x=SUM[0]-1;player.z=SUM[1]+10.5;player.y=SUM[2]+.25;player.yaw=-.65;player.pitch=-.2}],['高台へ',()=>{dismount();player.inTrain=false;player.seat=null;player.x=-90;player.z=-118;player.y=ground(-90,-118);player.yaw=PI;player.pitch=-.12}],['閉じる',()=>{}]])}

/* ---------- input ---------- */
const touches=new Map(),keys={};let move=[0,0],curActs=[],started=false,VP;
cv.addEventListener('pointerdown',e=>{if(!started)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const left=e.clientX<innerWidth/2&&e.pointerType!='mouse';touches.set(e.pointerId,{x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,t:performance.now(),left,far:0})});
cv.addEventListener('pointermove',e=>{const t=touches.get(e.pointerId);if(!t)return;t.far=max(t.far,hypot(e.clientX-t.x,e.clientY-t.y));
 if(t.left){if(t.far>12){const dx=(e.clientX-t.x)/55,dy=(e.clientY-t.y)/55,l=max(1,hypot(dx,dy));move=[dx/l,dy/l];const s=$('stick');s.hidden=false;s.style.left=t.x+'px';s.style.top=t.y+'px'}}
 else{player.yaw-=(e.clientX-t.px)*.0052;player.pitch=clamp(player.pitch-(e.clientY-t.py)*.0045,-1.3,1.3)}t.px=e.clientX;t.py=e.clientY});
const up=e=>{const t=touches.get(e.pointerId);if(!t)return;touches.delete(e.pointerId);if(t.left){move=[0,0];$('stick').hidden=true}if(!t.left&&player.ride&&VEH[player.ride.type].bike){if(t.far<30&&performance.now()-t.t<450&&e.type=='pointerup')pedal()}
 else if(t.far<12&&performance.now()-t.t<450&&e.type=='pointerup')tap(e.clientX,e.clientY)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='KeyE')tap(innerWidth/2,innerHeight/2);if((e.code=='Space'||e.code=='KeyW')&&!e.repeat)pedal()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;move=[0,0];touches.clear()});
function project(x,y,z){const m=VP,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<.1)return null;return[((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*innerWidth,(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*innerHeight,w]}
function reachable(){const out=[];if(player.ride)return out;for(const a of acts.concat(trainActs(),vehicleActs())){const d=hypot(a.x-player.x,a.z-player.z,(a.y-player.y-1.2)*.7);if(d<a.range&&(!player.inTrain||a.label.includes('降りる')||a.label=='座る')){const p=project(a.x,a.y,a.z);if(p&&p[0]>0&&p[0]<innerWidth&&p[1]>0&&p[1]<innerHeight)out.push({a,p,d})}}return out}
function tap(x,y){if(!started||!VP)return;$('menu').hidden=true;let best,bd=90;for(const r of reachable()){const d=hypot(r.p[0]-x,r.p[1]-y)*(1+r.d*.08);if(d<bd){bd=d;best=r}}if(best)best.a.fn.call(best.a)}

/* ---------- traffic: kei truck ---------- */
let truck,truckX=20,truckD=1;
const PARK=[15.15,12.6,PI/2];
function buildTruck(){const g=new Geo(),W=0xf1f3f0,DK=0x17191b,glass=0x52646e,P=15,hw=.72;
 /* cab: extruded side profile with chamfered flanks */
 const prof=[[.42,.5],[1.66,.5],[1.73,.62],[1.73,1.08],[1.66,1.19],[1.42,1.78],[1.24,1.9],[.52,1.9],[.42,1.8]],cx=1.05,cy=1.15;
 const at=(p,z,k)=>[cx+(p[0]-cx)*k,cy+(p[1]-cy)*k,z];
 for(let i=0;i<prof.length;i++){const a=prof[i],b=prof[(i+1)%prof.length];g.quad(at(a,-hw+.06,1),at(b,-hw+.06,1),at(b,hw-.06,1),at(a,hw-.06,1),hex(W),P);
  for(const s of[-1,1]){const A=at(a,s*(hw-.06),1),B=at(b,s*(hw-.06),1),C=at(b,s*hw,.95),D=at(a,s*hw,.95);s>0?g.quad(A,B,C,D,hex(W),P):g.quad(B,A,D,C,hex(W),P)}}
 for(const s of[-1,1])for(let i=1;i<prof.length-1;i++){const t=[at(prof[0],s*hw,.95),at(prof[i],s*hw,.95),at(prof[i+1],s*hw,.95)];g.tri(s>0?t[0]:t[1],s>0?t[1]:t[0],t[2],hex(W),P)}
 /* windshield, side and rear windows */
 g.quad([1.675,1.215,.64],[1.675,1.215,-.64],[1.455,1.755,-.6],[1.455,1.755,.6],hex(glass),7);
 for(const s of[-1,1]){const z=s*(hw+.004),q=[[.72,1.2,z],[1.6,1.2,z],[1.38,1.76,z],[.72,1.76,z]];g.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),hex(glass),7);
  for(const[a,b]of[[[.7,1.18],[1.63,1.18]],[[1.63,1.18],[1.39,1.79]],[[1.39,1.79],[.7,1.79]],[[.7,1.79],[.7,1.18]]])g.tube([a[0],a[1],z],[b[0],b[1],z],.022,.022,DK,0,5);
  /* door seams, handle, mirror */
  for(const[a,b]of[[[.66,.62],[.66,1.82]],[[.66,.62],[1.34,.62]],[[1.34,.62],[1.55,1.15]]])g.tube([a[0],a[1],z],[b[0],b[1],z],.006,.006,0x70767a,4,4);
  g.box(.82,1.04,s*(hw+.012),.13,.045,.025,DK,4);g.tube([1.58,1.22,s*hw],[1.66,1.34,s*(hw+.14)],.018,.018,DK,4,5);g.box(1.66,1.26,s*(hw+.17),.09,.27,.13,DK,4);g.box(1.612,1.29,s*(hw+.17),.006,.21,.1,0x9ab0bc,7);
  g.box(1.3,.47,s*(hw-.02),.8,.12,.05,0x2a2d30,4)}
 g.quad([.415,1.25,-.55],[.415,1.25,.55],[.415,1.74,.55],[.415,1.74,-.55],hex(glass),7);
 for(const s of[-.1,.42])g.tube([1.665,1.23,s],[1.6,1.4,s-.42],.012,.012,DK,0,4);
 /* face: lamps, grille, bumper, plate */
 for(const s of[-1,1]){g.box(1.735,.86,s*.5,.03,.17,.28,0xc8d0d4,7);g.blob(1.755,.945,s*.47,.022,.055,.075,0xfff4cc,8,0);g.box(1.752,.875,s*.6,.012,.07,.07,0xe89a20,15);g.box(1.72,.52,s*.55,.06,.09,.16,DK,4)}
 g.box(1.738,.89,0,.02,.11,.6,0x2a2e32,4);for(let k=0;k<3;k++)g.box(1.752,.905+k*.033,0,.008,.01,.56,0xaab0b4,15);
 g.box(1.71,.48,0,.12,.3,1.46,W,P);for(let k=0;k<3;k++)g.box(1.775,.52+k*.055,0,.008,.028,.56,DK,4);g.box(1.778,.66,0,.012,.1,.33,0xf0c81e,15);g.box(1.786,.695,0,.004,.028,.24,0x222222,0);
 /* chassis and bed */
 for(const s of[-.42,.42])g.box(-.15,.4,s,2.9,.12,.1,DK,4);g.box(-.62,.5,0,.5,.14,.9,DK,4);
 g.box(-.66,.66,0,2.02,.06,1.46,0xdde0dc,P);g.box(.36,.66,0,.05,.42,1.46,W,P);
 for(const s of[-1,1]){const z=s*.72;g.box(-.66,.7,z,2.02,.29,.035,W,P);g.tube([-1.67,1.0,z],[.34,1.0,z],.024,.024,W,P,6);for(const h of[.78,.88])g.box(-.66,h,z+s*.02,1.94,.018,.006,0xb8bcb8,P);
  for(let x=-1.55;x<.3;x+=.36){g.box(x,.66,z+s*.025,.05,.06,.014,0x8a9094,4)}for(const x of[-1.66,-.66,.34])g.box(x,.66,z,.05,.34,.055,0xd8dcd8,P);
  g.tube([.36,1.08,z*.9],[.36,1.8,z*.9],.025,.025,W,P,6)}
 g.tube([.36,1.8,-.65],[.36,1.8,.65],.025,.025,W,P,6);for(let z=-.3;z<=.31;z+=.2)g.tube([.36,1.08,z],[.36,1.8,z],.012,.012,W,P,5);
 g.box(-1.69,.7,0,.035,.29,1.44,W,P);for(const s of[-1,1]){g.box(-1.71,.52,s*.55,.04,.12,.22,0xb82820,15);g.box(-1.6,.2,s*.7,.02,.42,.22,DK,0)}
 g.box(-1.715,.5,0,.012,.12,.3,0xf0c81e,15);
 /* wheels: tyre, steel rim, hub, arches */
 for(const x of[-1.02,1.16])for(const s of[-1,1]){const y=.3,o=s*.66;g.tube([x,y,o-.085],[x,y,o+.085],.29,.29,0x1a1b1d,0,20);for(const e of[-1,1])g.tube([x,y,o+e*.085],[x,y,o+e*.105],.29,.255,0x202124,0,20);
  const face=(r,z,col,m)=>{for(let k=0;k<20;k++){const a=k/20*6.283,b=(k+1)/20*6.283;const q=[[x,y,z],[x+Math.cos(a)*r,y+Math.sin(a)*r,z],[x+Math.cos(b)*r,y+Math.sin(b)*r,z]];g.tri(s>0?q[0]:q[1],s>0?q[1]:q[0],q[2],hex(col),m)}};
  face(.255,o+s*.105,0x202124,0);face(.175,o+s*.11,0xc4c8cc,15);face(.13,o+s*.115,0x9ca2a6,15);face(.065,o+s*.125,0xd8dcde,15);for(let k=0;k<8;k++){const a=k/8*6.283;g.tube([x+Math.cos(a)*.132,y+Math.sin(a)*.132,o+s*.112],[x+Math.cos(a)*.132,y+Math.sin(a)*.132,o+s*.119],.022,.022,0x3a3e42,4,6)}
  for(let k=0;k<10;k++){const a=k/10*Math.PI,b=(k+1)/10*Math.PI;g.tube([x+Math.cos(a)*.35,y+Math.sin(a)*.35,s*.72],[x+Math.cos(b)*.35,y+Math.sin(b)*.35,s*.72],.035,.035,0x2a2d30,4,6)}}
 truck=g.mesh()}

/* the truck is world state: it is placed by the simulation, never by drawing (which now skips what is hidden) */
function placeTruck(){const P0=roads[0].pts,k=clamp(floor(truckX),0,P0.length-2),t=truckX-k,a=P0[k],b=P0[k+1],an=atan2(-(b[1]-a[1])*truckD,(b[0]-a[0])*truckD),l=hypot(b[0]-a[0],b[1]-a[1]),off=1.2*truckD,x=lerp(a[0],b[0],t)-(b[1]-a[1])/l*off,z=lerp(a[1],b[1],t)+(b[0]-a[0])/l*off;if(!traffic.taken)Object.assign(traffic,{x,z,a:an,y:max(lerp(a[2],b[2],t),ground(x,z))+.07})}

/* ---------- renderer ---------- */
let skyMat,waterMat,shadowRT,refRT,skyObj,rainObj,sprayObj,flyObj,scale=1,quality=1,SH=2048,frameNo=0;
const world=new THREE.Scene();world.matrixWorldAutoUpdate=false;
const cam=new THREE.Camera();cam.matrixAutoUpdate=cam.matrixWorldAutoUpdate=false;
const sunLight=new THREE.DirectionalLight(),skyLight=new THREE.HemisphereLight();world.fog=new THREE.Fog(0,30,600);
const shadowOnly=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:3});
function initGL(){
 if(Math.min(screen.width,screen.height)<600)SH=1536;
 const depth=new THREE.DepthTexture(SH,SH,THREE.UnsignedIntType);depth.compareFunction=THREE.LessEqualCompare;depth.minFilter=depth.magFilter=THREE.LinearFilter;
 shadowRT=new THREE.WebGLRenderTarget(SH,SH,{depthTexture:depth});refRT=new THREE.WebGLRenderTarget(512,512);
 const atlas=new THREE.CanvasTexture(AT);atlas.flipY=false;
 const L=makeTextures(),all=new Uint8Array(TS*TS*4*L.length);L.forEach((d,i)=>all.set(d,i*TS*TS*4));
 const arr=new THREE.DataArrayTexture(all,TS,TS,L.length);arr.wrapS=arr.wrapT=THREE.RepeatWrapping;arr.magFilter=THREE.LinearFilter;arr.minFilter=THREE.LinearMipmapLinearFilter;arr.generateMipmaps=true;arr.anisotropy=4;arr.needsUpdate=true;
 const hm=new THREE.DataTexture(heightData,256,256,THREE.RedFormat,THREE.FloatType);hm.internalFormat='R16F';hm.magFilter=hm.minFilter=THREE.LinearFilter;hm.needsUpdate=true;
 for(const k of'uSun uSunCol uZen uHor uCam uT uFog uCloud uNight uWind uRain uWet uClip uDepthOnly uRainbow uLamp uLight uInv uRes uAt'.split(' '))U[k]={value:0};
 U.uLight.value=new THREE.Matrix4();U.uInv.value=new Float32Array(16);U.uRes.value=[1,1];U.uAt.value=[0,0,0];
 const bt=new THREE.DataTexture(BARE.a,BARE.n,BARE.n,THREE.RedFormat);bt.magFilter=bt.minFilter=THREE.LinearFilter;bt.needsUpdate=true;U.uBare={value:bt};
 U.uAtlas={value:atlas};U.uTex={value:arr};U.uHeight={value:hm};U.uShadow={value:null};U.uRef={value:null};
 const three=(n)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));return g};
 const still=o=>{o.frustumCulled=false;o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false;return o};
 skyMat=material(SKYVS,SKYFS,null,{depthWrite:false});skyObj=still(new THREE.Mesh(three(3),skyMat));
 waterMat=material(VS,WFS,null,{transparent:true});
 const d=new Float32Array(2600*6);for(let i=0;i<2600;i++){const a=[Math.random(),Math.random(),Math.random()];d.set([...a,...a],i*6)}
 const pa=new THREE.BufferAttribute(d,3),particles=(Type,kind,n)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',pa);g.setAttribute('a',pa);g.setDrawRange(0,n);
  return still(new Type(g,material(PVS,PFS,{uKind:{value:kind}},{transparent:true,depthWrite:false})))};
 rainObj=particles(THREE.LineSegments,0,0);sprayObj=particles(THREE.Points,1,1400);flyObj=particles(THREE.Points,2,90)}
function planes(m){const p=[];for(let i=0;i<3;i++)for(const s of[1,-1]){const a=m[3]+s*m[i],b=m[7]+s*m[4+i],c=m[11]+s*m[8+i],d=m[15]+s*m[12+i],l=hypot(a,b,c);p.push([a/l,b/l,c/l,d/l])}return p}
const I=ident(),pool=[];let list=[],used=0;
/* queue one mesh for the current pass; moving things borrow a pooled object per placement */
function draw(m,model){if(!model){list.push(m.mesh);return}const o=pool[used]||(pool[used]=object(m.geo));used++;o.geometry=m.geo;o.matrixWorld.fromArray(model);list.push(o)}
function scene(vp,mode){ /* mode 0 main, 1 shadow, 2 reflection */
 Viewer.begin(vp,planes(vp),player.cam,mode==0,cv.width/cv.height);
 const cx=player.cam[0],cz=player.cam[2],see=Viewer.see,ball=Viewer.sphere;
 for(const t of terrain){const d=hypot(t.x-cx,t.z-cz),m=t.hi&&d<(mode==0?175:mode==1?110:0)*max(.75,quality)?t.hi:t.lo;if(mode==1&&(!t.hi||d>140))continue;if(mode==2&&(!t.hi||d>260))continue;if(see(m))draw(m)}
 for(const m of statics){const d=hypot(m.c[0]-cx,m.c[2]-cz)-m.r;if(d<(mode==1?60:mode==2?120:700)&&see(m))draw(m)}
 if(mode==0)for(const m of interiors)if(hypot(m.c[0]-cx,m.c[2]-cz)<26&&see(m))draw(m);
 if(mode==0)for(const m of details)if(hypot(m.c[0]-cx,m.c[2]-cz)-m.r<55*max(.75,quality)&&see(m))draw(m);
 if(mode==0)for(const m of fines)if(hypot(m.c[0]-cx,m.c[2]-cz)-m.r<60*max(.75,quality)&&see(m))draw(m);
 for(const d of doors)if(hypot(d.x-cx,d.z-cz)<90&&ball(d.x,d.y+1.2,d.z,d.w*2+1.2))draw(d.m,mul(trs(d.x,d.y,d.z,d.a),trs(-d.open*d.w*.96,0,0,0)));
 for(let i=0;i<CARS;i++){const c=train.car(i),mm=trs(c.x,0,c.z,c.a);if(!ball(c.x,2,c.z,9))continue;draw(train.m,mm);if(mode==0&&Math.hypot(c.x-cx,c.z-cz)<45)draw(train.inner,mm);if(!player.inTrain)draw(train.glass,mm);
   draw(train.cab,i==CARS-1?mm:mul(mm,trs(0,0,0,Math.PI)));if(i==0){draw(train.panto,mm);draw(train.bellows,mul(mm,trs(CARLEN/2,0,0,0)))}for(const s of[-1,1])for(const lx of[-4.2,4.2]){const off=s<0?train.open*(lx<0?-1.35:1.35):0;const dm=mul(mm,trs(lx+off,0,s*(off?1.53:1.45),0));draw(train.door,dm);if(!player.inTrain)draw(train.dglass,mul(dm,trs(0,0,s*.03,0)))}}
 if(!traffic.taken&&ball(traffic.x,traffic.y+1,traffic.z,3))draw(truck,trs(traffic.x,traffic.y,traffic.z,traffic.a));
 drawVehicles(draw,mode,cx,cz,ball);
 if(mode!=2)for(const m of placed){const d=hypot(m.position.x-cx,m.position.z-cz);if(d<(mode==1?80:220))list.push(m)}
 const farR=170*max(.7,quality);
 for(const s of sets){if(s.sup&&hypot(s.sup.x-cx,s.sup.z-cz)-90>farR)continue;const d=hypot(s.x-cx,s.z-cz)-s.S*.7,t=s.type,tree=s.lo!=null;let set;
  if(tree){const near=(mode==0?62:45)*quality;if(mode==1&&d>75)continue;if(mode==2&&d>240)continue;set=d<near&&mode!=2?s.hi:s.lo;if(d>900)continue}
  else if(t=='ricefar'){if(mode!=0||d<=36*quality||d>210*quality)continue;set=s.hi}
  else{if(mode!=0&&!(mode==1&&t=='shrub'&&d<40))continue;const range=(t=='rice'?34:t=='grass'?38:t=='shrub'||t=='susuki'?120:t=='fern'?55:65)*quality;if(d>range)continue;set=s.hi}
  if(!see(set))continue;set.geo.instanceCount=t=='rice'&&d>19?set.count>>1:set.count;list.push(set.mesh)}
 if(mode==0)drawFar(cx,cz,farR)}
function drawFar(cx,cz,farR){for(const s of farSets){const d=hypot(s.x-cx,s.z-cz)-90;if(d<=farR||d>1000)continue;for(const set of s.sets)if(Viewer.see(set))list.push(set.mesh)}}
function setCommon(s){const v=(n,a)=>U[n].value=a;
 v('uSun',s.sun);v('uSunCol',s.sc);v('uZen',s.zen);v('uHor',s.hor);v('uCam',player.cam);v('uT',time);v('uFog',W.fog);v('uCloud',W.cloud);v('uNight',s.night);v('uWind',W.wind);v('uRain',W.rain);v('uWet',W.wet);v('uRainbow',W.bow*(1-s.night))}
let time=0,fovY=1.1;
function inv(m){return new THREE.Matrix4().fromArray(m).invert().elements}
/* point the camera with raw matrices and draw the queued objects */
function pass(target,proj,view){cam.projectionMatrix.fromArray(proj);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.matrixWorldInverse.fromArray(view);cam.matrixWorld.copy(cam.matrixWorldInverse).invert();
 world.children=list;renderer.setRenderTarget(target);renderer.render(world,cam)}
const begin=(...first)=>{list=first;used=0};
function render(){
 const s=skyNow(),dpr=min(devicePixelRatio||1,2)*scale*.85,w=max(1,cv.clientWidth*dpr|0),h=max(1,cv.clientHeight*dpr|0);if(cv.width!=w||cv.height!=h)renderer.setSize(w,h,false);
 const asp=w/h;fovY=asp<1?1.22:.98;const e=player.cam,dir=[-sin(player.yaw)*cos(player.pitch),sin(player.pitch),-cos(player.yaw)*cos(player.pitch)];
 const proj=persp(fovY,asp,.12,3500),view=lookDir(e,dir);VP=mul(proj,view);
 renderer.info.reset();setCommon(s);
 const L=lamps.map(l=>[l,(l[0]-e[0])**2+(l[2]-e[2])**2]).sort((a,b)=>a[1]-b[1]);const lv=[];const lit=max(s.night,(W.cloud-.7)*.8,sheltered()&&!player.inTrain?.55:0);for(let i=0;i<4;i++){const l=L[i][0];lv.push(l[0],l[1],l[2],l[3]*lit)}
 if(player.inTrain){const cc=train.car(player.car);lv.splice(12,4,cc.x,TF+2.2,cc.z,s.night*1.3)}U.uLamp.value=new Float32Array(lv);
 sunLight.position.set(...s.sun);sunLight.color.setRGB(...s.sc);sunLight.intensity=1.45*PI;sunLight.updateMatrixWorld();sunLight.target.updateMatrixWorld();
 skyLight.color.setRGB(...s.zen);skyLight.groundColor.setRGB(.17,.14,.09);skyLight.intensity=PI;skyLight.updateMatrixWorld();world.fog.color.setRGB(...s.hor);world.fog.far=clamp(1.6/max(W.fog,1e-4),120,900);
 /* shadow and river reflection take turns, so no frame carries both */
 const odd=frameNo++&1;
 if(!odd){
  const span=55,fc=[e[0]+dir[0]*28,player.y,e[2]+dir[2]*28],snap=span*2/SH*4,c=fc.map(v=>Math.round(v/snap)*snap),ld=s.sun,eye=[c[0]+ld[0]*200,c[1]+ld[1]*200,c[2]+ld[2]*200];
  const lp=ortho(span,1,420),lview=lookDir(eye,ld.map(v=>-v)),light=mul(lp,lview);U.uLight.value.fromArray(light);
  solidMat.side=THREE.DoubleSide;solidMat.polygonOffset=true;solidMat.polygonOffsetFactor=1.5;solidMat.polygonOffsetUnits=3;
  U.uShadow.value=null;U.uDepthOnly.value=1;U.uClip.value=0;worldMat.polygonOffset=true;worldMat.polygonOffsetFactor=1.5;worldMat.polygonOffsetUnits=3;
  begin();scene(light,1);for(const m of placed)m.traverse(o=>{if(o.isMesh)o.material=shadowOnly});
  renderer.setRenderTarget(shadowRT);renderer.clear();pass(shadowRT,lp,lview);
  for(const m of placed)m.traverse(o=>{if(o.isMesh)o.material=o.mat0});worldMat.polygonOffset=false;solidMat.polygonOffset=false;solidMat.side=THREE.FrontSide}
 U.uShadow.value=shadowRT.depthTexture;U.uDepthOnly.value=0;
 /* planar reflection for the lower river; away from the water a sky-only image is enough */
 if((odd||frameNo<3)&&e[1]<45&&e[1]>0){const mir=new Float32Array(I);mir[5]=-1;const rview=mul(view,mir),rvp=mul(proj,rview),wet=abs(e[0]-riverX(e[2]))<90;
  U.uRef.value=null;U.uClip.value=1;U.uCam.value=[e[0],-e[1],e[2]];U.uInv.value=inv(rvp);begin(skyObj);if(wet)scene(rvp,2);solidMat.side=THREE.DoubleSide;renderer.setRenderTarget(refRT);renderer.clear();pass(refRT,proj,rview);solidMat.side=THREE.FrontSide;U.uClip.value=0;U.uCam.value=e}
 /* main view: sky, world, then water and particles */
 U.uRef.value=refRT.texture;U.uRes.value=[w,h];U.uInv.value=inv(VP);
 begin(skyObj,sunLight,skyLight);scene(VP,0);list.push(water.m.mesh);
 if(W.rain>.03&&!sheltered()){rainObj.geometry.setDrawRange(0,2*(2500*W.rain*quality|0));list.push(rainObj)}
 U.uAt.value=[riverX(-299),waterY(-295)+.2,-298];list.push(sprayObj);
 if(s.night>.4&&W.rain<.1&&e[1]<30)list.push(flyObj);
 renderer.setRenderTarget(null);renderer.clear();pass(null,proj,view);
}
/* ---------- optional 3D models (models/manifest.json) ---------- */
const MODELS={},placed=[];
async function loadModels(){let cfg;try{const r=await fetch('models/manifest.json');if(!r.ok)return;cfg=await r.json()}catch(e){console.warn('models',e);return}
 const loader=new GLTFLoader();
 for(const[kind,items]of Object.entries(cfg))for(const it of items||[]){try{const g=(await loader.loadAsync('models/'+it.file)).scene;g.rotation.y=(it.rotate||0)*PI/180;
   const holder=new THREE.Group();holder.add(g);holder.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(holder),size=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3());g.position.set(-c.x,-box.min.y,-c.z);
   (MODELS[kind]||(MODELS[kind]=[])).push({holder,size,scale:it.scale})}catch(e){console.warn('model '+it.file,e)}}}
let modelNo=0;
/* stand a loaded model on the current lot (inside raise()); false when there is none */
function model(kind,w,d,collide){const set=MODELS[kind];if(!set)return false;const m=set[modelNo++%set.length],o=m.holder.clone(true);
 o.scale.setScalar(m.scale||min(w/m.size.x,d/m.size.z));o.position.set(F.x,F.y,F.z);o.rotation.y=F.a;o.updateMatrixWorld(true);o.traverse(q=>{if(q.isMesh)q.mat0=q.material});placed.push(o);collide(0);return true}
const sheltered=()=>player.inTrain||floors.some(f=>f.f&&f.x1-f.x0>6&&f.z1-f.z0>5&&abs(f.y-player.y)<.6&&onFloor(f,player.x,player.z));

/* ---------- update ---------- */
let birdT=2,cicT=6,bellT=0,stepAcc=0;
function update(dt){
 time+=dt;hour=(hour+dt*24/DAY)%24;weatherUpdate(dt);train.update(dt);
 for(const d of doors){d.open=clamp(d.open+(d.to?dt:-dt)*2,0,1);d.wl.y1=d.open>.6?d.wl.y0:d.top}
 {const P0=roads[0].pts,a=P0[floor(truckX)],b=P0[floor(truckX)+1];if(!near(a[0],a[1],4))truckX+=truckD*dt*6/hypot(b[0]-a[0],b[1]-a[1]);if(truckX>P0.length-2||truckX<1){truckD=-truckD;truckX=clamp(truckX,1,P0.length-2)}}
 placeTruck();
 
 const P=player;let mx=move[0]+(keys.KeyD||0)-(keys.KeyA||0),mz=move[1]+(keys.KeyS||0)-(keys.KeyW||0);
 if(keys.ArrowLeft)P.yaw+=dt*1.6;if(keys.ArrowRight)P.yaw-=dt*1.6;
 if(P.seat&&hypot(mx,mz)>.6)P.stand();
 const sp=(keys.ShiftLeft?9:4.6),k=1-Math.exp(-dt*9),s=sin(P.yaw),c=cos(P.yaw);
 P.vx+=((mx*c+mz*s)*sp-P.vx)*k;P.vz+=((-mx*s+mz*c)*sp-P.vz)*k;if(P.seat)P.vx=P.vz=0;
 const speed=hypot(P.vx,P.vz);
 if(P.inTrain){const car=train.car(P.car),ca=cos(car.a),sa=sin(car.a);let lx,lz,ey;
  if(P.seat){lx=P.seat.lx;lz=P.seat.lz;ey=TF+1.16}else{P.lx+=(P.vx*ca-P.vz*sa)*dt*.6;P.lz+=(P.vx*sa+P.vz*ca)*dt*.6;P.lx=clamp(P.lx,-6.7,6.7);P.lz=clamp(P.lz,-.55,.55);
    if(P.lx>6.6&&P.car<CARS-1&&P.vx*ca>0){P.car++;P.lx=-6.5}else if(P.lx<-6.6&&P.car>0&&P.vx*ca<0){P.car--;P.lx=6.5}lx=P.lx;lz=P.lz;ey=TF+1.62}
  const[x,z]=train.world(P.car,lx,lz);P.x=x;P.z=z;P.y=TF;const sh=train.v*.0006;P.cam=[x,ey+sin(time*13)*sh+sin(time*7.7)*sh,z];P.yaw+=car.a-(P.lastA??car.a);P.lastA=car.a}
 else{P.lastA=null;
  if(P.ride)drive(dt,mx,mz);
  else if(P.seat){P.x=P.seat.x;P.z=P.seat.z;P.y=P.seat.y;P.cam=[P.x,P.y+1.12,P.z]}
  else{const ahead=speed>.05?clamp((P.ground(P.x+P.vx/speed*.6,P.z+P.vz/speed*.6,P.y)-P.y)/.6,-3,3):0,slope=ahead>0?max(.3,1/(1+ahead*ahead*.9+ahead*.25)):min(1.08,1-ahead*.05),nx=P.x+P.vx*slope*dt,nz=P.z+P.vz*slope*dt;if(!P.move(nx,nz)&&!P.move(nx,P.z)&&!P.move(P.x,nz))P.vx=P.vz=0;
   const g=P.ground(P.x,P.z,P.y);if(P.y>g+.6){P.vy-=14*dt;P.y=max(g,P.y+P.vy*dt)}else{P.y=g;P.vy=0}
   P.eye=clamp(lerp(P.eye??P.y,P.y,min(1,dt*14)),P.y-.45,P.y+.45);
   const old=P.bob;P.bob+=speed*slope*dt*1.9;if(speed>.6&&floor(P.bob/PI)!=floor(old/PI)){const R=roadAt(P.x,P.z),paved=R[0]<0&&R[2].kind=='a'||abs(P.x-PLAZA.x)<PLAZA.hw&&abs(P.z-PLAZA.z)<PLAZA.hd||abs(P.z-railZ(P.x))<5&&P.y>.5;
     const surf=riverD(P.x,P.z)<9&&P.y<waterY(P.z)+.2?'water':paved?'stone':P.y>ground(P.x,P.z)+.05?'wood':'grass';if(!(surf=='stone'&&snd.step('asphalt')||surf=='grass'&&snd.step('grass')))audio.step(surf)}
   P.cam=[P.x,P.eye+1.58+abs(sin(P.bob))*.045*min(1,speed/3),P.z]}}
 /* soundscape */
 if(audio.c){const night=hour<4.8||hour>19.2,alt=P.y,inside=sheltered()?.45:1,pan=(x,z)=>{const dx=x-P.x,dz=z-P.z,d=hypot(dx,dz)||1;return(dx*cos(P.yaw)-dz*sin(P.yaw))/d};
  const recorded=snd.set('wind',(.22+alt*.002+sin(time*.3)*.07)*min(1.6,W.wind)*inside*(P.inTrain?.2:1));
  audio.set('wind',(.04+alt*.0009+sin(time*.3)*.015)*W.wind*inside*(recorded?.3:1));audio.set('leaf',recorded?0:(.004+.006*max(0,sin(time*.47)+sin(time*.21)))*W.wind*inside);
  const nightRec=snd.set('night',night&&W.rain<.3?.8*inside*(P.inTrain?.25:1):0);
  const rx=riverX(P.z),rd=max(0,riverD(P.x,P.z));audio.set('river',.16/(1+(rd/14)**2),pan(rx,P.z));const fx=riverX(-299),fd=hypot(P.x-fx,P.z+299);audio.set('fall',.45/(1+(fd/22)**2),pan(fx,-299));
  audio.set('rain',W.rain*(sheltered()?.07:.14));const trainRec=snd.train();audio.set('roll',trainRec?0:P.inTrain?train.v*.02:train.v*.03/(1+(hypot(P.x-train.x,P.z-railZ(train.x))/30)**2),P.inTrain?0:pan(train.x,railZ(train.x)));
  if(!trainRec&&P.inTrain&&train.v>2&&floor(time*train.v/12)!=floor((time-dt)*train.v/12)){audio.burst(240,.3,.09);audio.burst(210,.22,.09,.14)}
  const day=hour>8&&hour<16.5&&W.rain<.1;audio.set('cic',day?(.02+.014*sin(time*.8)+.004*sin(time*43))*inside:0,.3);
  if((birdT-=dt)<0){birdT=2+Math.random()*7;const pn=Math.random()*2-1;if(W.rain<.3){if(night){if(!nightRec){audio.frog(pn);birdT*=.3}}else audio.bird(pn)}}
  if((cicT-=dt)<0){cicT=7+Math.random()*9;if(hour>16&&hour<19.3&&W.rain<.1)audio.higurashi(Math.random()*2-1)}
  const cross=abs(train.x-40)<110&&train.state=='run'&&(40-train.x)*train.dir>-18;
  if(cross&&(bellT-=dt)<0){bellT=.42;const d=hypot(P.x-40,P.z-railZ(40));this.ding=!this.ding;audio.tone(this.ding?750:700,.4,.14/(1+(d/28)**2),'square',null,0,pan(40,railZ(40)))}
 }
}

/* ---------- loop ---------- */
let last=0,acc=0,frames=0,uiT=0,fpsN=0,fpsT=0;
function loop(t){requestAnimationFrame(loop);const real=(t-last)/1000||.016,dt=min(.05,real);last=t;
 if(!started){time+=dt;const a=time*.025;player.cam=[-20+sin(a)*6,21,96];player.yaw=.14+sin(a*1.3)*.22;player.pitch=-.07;render();return}
 update(dt);render();
 fpsN++;fpsT+=real;if(fpsT>=.5){$('fps').textContent=Math.round(fpsN/fpsT)+' fps';fpsN=fpsT=0}
 acc+=real;if(++frames==40){const ms=acc/frames;if(ms>.026&&scale>.55)scale-=.1;else if(ms>.03&&quality>.55)quality-=.15;else if(ms<.0175){if(quality<1)quality+=.1;else if(scale<1)scale+=.05}acc=frames=0}
 if((uiT+=dt)>.12){uiT=0;const h=floor(hour),m=floor((hour-h)*60);$('clock').textContent=`${h}:${String(m).padStart(2,'0')}　${wsel}`;
  const r=reachable(),tg=$('tag');let best,bd=1e9;for(const q of r){const d=hypot(q.p[0]-innerWidth/2,q.p[1]-innerHeight/2);if(d<bd){bd=d;best=q}}
  if(best){tg.hidden=false;tg.style.left=clamp(best.p[0],60,innerWidth-60)+'px';tg.style.top=best.p[1]+'px';tg.textContent=best.a.label}else tg.hidden=true}}
async function boot(){try{await loadModels();buildWorld();train.build();buildTruck();buildVehicles();buildOccluders();placeTruck();initGL();water.m=water.mesh();water.m.mesh.material=waterMat;buildMenu();player.cam=[0,10,100];
  const go=$('go');go.disabled=false;go.textContent='町を歩く';go.onclick=()=>{started=true;$('title').hidden=true;$('hud').hidden=false;audio.start();snd.load();toast('左で歩く ・ 右で見まわす ・ タップで触れる');player.cam=[player.x,player.y+1.6,player.z]};
  $('off').onclick=dismount;
  $('mb').onclick=()=>{$('menu').hidden=!$('menu').hidden;$('panel').hidden=true};
  window.__g={Viewer,occluders,hillCells,drawList:()=>list,fines,farSets,acts,bareAt,vehicles,mount,dismount,callVehicle,pedal,snd,audio,interiors,sets,doors_:doors,terrain,statics,vegPlots,parked,wallBits,atlasUsed:()=>ay+arow,details,PARK,BR,paddies,roads,lots,walls,roadAt,ground,player,train,TRAIL,STATIONS,railZ,riverX,doors,train_acts:()=>trainActs(),set:(o)=>{if(o.hour!=null)hour=o.hour;if(o.w){wsel=o.w;autoW=false;[W.cloud,W.fog,W.rain,W.wet,W.wind]=WT[o.w]}},go:()=>go.onclick(),stat:()=>({statics:statics.length,lots:lots.length,roads:roads.length,sets:sets.length,paddies:paddies.length,err:renderer.getContext().getError(),calls:renderer.info.render.calls,tris:renderer.info.render.triangles,models:placed.length}),acts,update};
  requestAnimationFrame(loop)}catch(e){console.error(e);$('go').textContent='読み込みに失敗しました: '+e.message}}
(document.fonts?Promise.all([loadSignFonts(),Promise.race([document.fonts.load('bold 40px "Shippori Mincho"'),new Promise(r=>setTimeout(r,1500))])]):Promise.resolve()).catch(()=>{}).then(()=>setTimeout(boot,30));
