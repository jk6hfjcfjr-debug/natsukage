/* ---------- rideable bicycles and cars: own meshes, driven in first person (+z is the nose) ---------- */
const spec=(name,hw,hl,top,acc,turn,eye,seatZ,hx,bonnet,extra={})=>({name,hw,hl,top,rev:-3,acc,turn,eye,seat:[-hx*.46,seatZ],pitch:-.1,hx,bonnet,probe:[[-1,1],[1,1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[0,-1]].map(([u,v])=>[u*(hw-.24),v*(hl-.22)]),...extra});
const PEDAL={name:'自転車',hw:.18,hl:.75,top:8,rev:-1.2,acc:2.8,turn:2,eye:1.48,seat:[0,-.12],pitch:-.24,probe:[[0,.65],[0,0],[0,-.55]],bike:true};
const VEH={bike:PEDAL,cycle:PEDAL,
 kei:spec('車',.74,1.72,13,4.2,1.35,1.4,0,.68,[.7,1.34]),mini:spec('車',.75,1.72,12,3.8,1.35,1.47,-.1,.68,[.6,1.24]),
 sedan:spec('車',.81,2.1,15,4.5,1.25,1.23,-.15,.72,[1,1.5]),wagon:spec('車',.83,2.15,14,4,1.2,1.26,-.1,.74,[1,1.3]),taxi:spec('タクシー',.83,2.22,14,4.2,1.25,1.23,-.15,.72,[1,1.5]),
 truck:spec('軽トラ',.74,1.72,11,3.4,1.4,1.55,1,.66,null),bus:spec('バス',1.17,4.12,10,2.2,.8,1.95,3.1,1.08,null)};
const vehicles=[];
const pitchX=a=>{const c=cos(a),s=sin(a);return new Float32Array([1,0,0,0,0,c,-s,0,0,s,c,0,0,0,0,1])};
const rollZ=(x,y,z,a)=>{const c=cos(a),s=sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,x,y,z,1])};
function ringTube(g,cx,cy,cz,r,th,col,n,side){for(let i=0;i<n;i++){const a=i/n*PI*2,b=(i+1)/n*PI*2,P=t=>side?[cx,cy+sin(t)*r,cz+cos(t)*r]:[cx+cos(t)*r,cy+sin(t)*r,cz];g.tube(P(a),P(b),th,th,col,15,5)}}
function bikeMeshes(col,basket){const B=new Geo(),F_=new Geo(),DK=0x1c1d1f,CH=0xc9cdd1,wheelAt=(g,z)=>{ringTube(g,0,.32,z,.3,.028,DK,18,1);ringTube(g,0,.32,z,.27,.008,CH,18,1);for(let i=0;i<8;i++){const a=i/8*PI*2;g.tube([0,.32,z],[0,.32+sin(a)*.27,z+cos(a)*.27],.004,.004,CH,15,3)}};
 wheelAt(B,-.56);
 for(const[a,b]of[[[-.56,.32],[-.06,.3]],[[-.06,.3],[.34,.74]],[[.34,.62],[-.2,.62]],[[-.24,.82],[-.06,.3]],[[-.56,.32],[-.2,.66]]])B.tube([0,a[1],a[0]],[0,b[1],b[0]],.024,.024,col,15,6);
 B.box(0,.82,-.27,.13,.06,.26,DK,15);B.box(0,.66,-.56,.18,.02,.32,CH,15);B.tube([-.14,.3,-.06],[.14,.3,-.06],.02,.02,DK,15,5);for(const s of[-1,1])B.box(s*.17,.28,-.06+s*.1,.09,.03,.07,DK,15);
 /* front assembly, built around the steering axis at z=.4 */
 wheelAt(F_,.18);F_.tube([0,.32,.18],[0,.74,-.04],.022,.022,col,15,6);F_.tube([0,.74,-.04],[0,1.04,-.1],.02,.02,CH,15,6);
 for(const s of[-1,1]){F_.tube([0,1.04,-.1],[s*.17,1.07,-.08],.015,.015,CH,15,6);F_.tube([s*.17,1.07,-.08],[s*.28,1.05,-.2],.015,.015,CH,15,6);F_.tube([s*.255,1.056,-.17],[s*.29,1.046,-.22],.024,.024,DK,15,7);F_.tube([s*.18,1.06,-.06],[s*.27,1.03,-.15],.008,.008,DK,15,4)}
 F_.blob(-.14,1.1,-.09,.028,.022,.028,0xd8dcde,15,0);
 /* wire basket */
 if(basket){for(const[y,w,d]of[[.78,.13,.1],[.98,.16,.13]]){for(const s of[-1,1]){F_.tube([s*w,y,.1-d],[s*w,y,.1+d],.008,.008,CH,15,4);F_.tube([-w,y,.1+s*d],[w,y,.1+s*d],.008,.008,CH,15,4)}}
 for(let i=0;i<=4;i++){const u=-1+i*.5;for(const s of[-1,1]){F_.tube([u*.13,.78,.1+s*.1],[u*.16,.98,.1+s*.13],.005,.005,CH,15,3);F_.tube([s*.13,.78,.1+u*.1],[s*.16,.98,.1+u*.13],.005,.005,CH,15,3)}}}
 return{body:B.mesh(),front:F_.mesh()}}
/* outside of a car: the body, and small parts that are only drawn close by */
function carShell(type,col){const g=new Geo(),D=new Geo();
 if(type=='kei')keiWagon(g,D,col);else if(type=='mini')miniOff(g,D,col);else if(type=='taxi')taxiBody(g,D);
 else if(type=='bus'){F={x:0,y:0,z:0,a:PI/2,c:0,s:1};busModel(g,D,0,0);board(D,-4.12,2.52,0,1.5,.34,sign(['星見口　ゆき'],220,50,'#101418','#ffb428',30),-PI/2,false);F=null}
 else saloonBody(g,D,type,col);
 return{body:g.mesh(),fine:D.v.length?D.mesh():null}}
/* what the driver sees: dashboard, pillars, bonnet, mirrors, and a wheel that turns */
function carCab(type,col){const cab=new Geo(),wh=new Geo(),T=VEH[type],m=type=='mini'||type=='truck'||type=='bus',E=T.eye,DK=0x23262a,TR=0x3a3e44,h=T.hx,k=h/.68;
 cab.box(0,E-.62,.72,1.34*k,.24,.34,DK,15);cab.box(0,E-.385,.74,1.34*k,.03,.4,TR,15);cab.box(T.seat[0],E-.36,.6,.34,.07,.1,DK,15);cab.box(T.seat[0],E-.355,.548,.24,.045,.006,0x9fd0c0,6);
 cab.box(.14,E-.52,.545,.26,.13,.012,0x101418,7);for(const x of[.07,.21])cab.tube([x,E-.55,.54],[x,E-.55,.525],.02,.02,0xc9cdd1,15,8);for(const x of[-.6,.05,.6])cab.box(x,E-.45,.548,.1,.05,.008,0x50555c,15);
 for(const s of[-1,1]){cab.tube([s*h,E-.37,m?.72:.95],[s*(h-.04),E+.3,m?.55:.5],.032,.028,col,15,6);cab.box(s*h,E-.5,.15,.06,.14,1.7,DK,15);cab.box(s*h,E-.4,-.62,.07,.72,.09,DK,15);
  cab.box(s*(h+.13),E-.36,.72,.1,.15,.09,col,15);cab.box(s*(h+.13),E-.345,.67,.08,.12,.01,0x9ab4c0,7);cab.tube([s*h,E-.34,.74],[s*(h+.09),E-.3,.72],.015,.015,DK,15,5)}
 cab.box(0,E+.3,m?.55:.5,1.34*k,.05,.1,TR,15);cab.box(0,E+.34,-.15,1.34*k,.03,1.3,0xb8b6ae,15);cab.tube([0,E+.29,.5],[0,E+.22,.49],.01,.01,DK,15,4);cab.box(0,E+.15,.48,.2,.07,.03,DK,15);cab.box(0,E+.16,.462,.18,.052,.006,0x9ab4c0,7);
 /* bonnet seen over the dash (cab-over trucks and buses have none) */
 if(T.bonnet){const[len,mid]=T.bonnet,y=m?E-.4:E-.46;cab.box(0,y-.08,mid,h*1.86,.08,len,col,15);if(type=='mini')for(const s of[-1,1])cab.box(s*.5,y,1.2,.16,.025,.6,col,15)}
 for(const s of[-1,1])cab.tube([s*.25-.08,E-.36,.93],[s*.25+.22,E-.34,.9],.008,.008,0x111111,15,4);
 ringTube(wh,0,0,0,.17,.022,0x17191b,20,0);for(const a of[PI*1.5,PI*.05,PI*.95])wh.tube([0,0,0],[cos(a)*.165,sin(a)*.165,0],.018,.014,DK,15,5);wh.tube([0,0,-.035],[0,0,.02],.05,.06,TR,15,10);
 return{cab:cab.mesh(),wheel:wh.mesh()}}
const shells=new Map(),cabs=new Map(),traffic={taken:false};
function addVehicle(type,x,z,a,col){const keep=F;F=null;const key=type+':'+col;let m=shells.get(key);
 if(!m)shells.set(key,m=type=='truck'?{body:truck}:VEH[type].bike?bikeMeshes(col,type=='bike'):carShell(type,col));F=keep;
 const v={type,x,z,a,col,y:ground(x,z),v:0,steer:0,...m};vehicles.push(v);return v}
const cabOf=v=>{const key=v.type+':'+v.col;let c=cabs.get(key);if(!c){const keep=F;F=null;cabs.set(key,c=carCab(v.type,v.col));F=keep}return c};
function buildVehicles(){F=null;
 addVehicle('bike',-6.4,13.6,PI,0xb8342c);addVehicle('bike',-5.4,13.6,PI,0x2f6a8a);addVehicle('kei',12.7,12.6,PI,0x8fd0c2);addVehicle('mini',17.7,12.6,PI,0xc3d43a);addVehicle('bike',44.5,60,0,0x3f7a4a);
 /* the kei trucks: by the station and in people's yards (their models face +x) */
 for(const p of[PARK,...parked])addVehicle('truck',p[0],p[1],p[2]+PI/2,0xf1f3f0)}
/* is the spot (x,z) free for a walker / for another vehicle? */
const vehicleAt=(x,z,r,skip)=>{for(const v of vehicles){if(v===skip||v===player.ride)continue;const dx=x-v.x,dz=z-v.z;if(abs(dx)>6||abs(dz)>6)continue;const s=sin(v.a),c=cos(v.a),lz=dx*s+dz*c,lx=dx*c-dz*s,{hw,hl}=VEH[v.type];if(abs(lx)<hw+r&&abs(lz)<hl+r)return true}return false};
/* bit mask of the probe points of v, posed at (x,z,a), that are somewhere it cannot go */
function vehicleHits(v,x,z,a){const s=sin(a),c=cos(a),y=ground(x,z),T=VEH[v.type];let mask=0;T.probe.forEach(([lx,lz],i)=>{const px=x+lx*c+lz*s,pz=z-lx*s+lz*c,g=player.ground(px,pz,v.y);
  if(g-v.y>(T.bike?.5:.62)||v.y-g>.9||abs(px)>470||abs(pz)>470||pz<265&&riverD(px,pz)<6.5&&g<waterY(pz)-.25||player.blocked(px,pz,max(y,g-.3))||vehicleAt(px,pz,.15,v))mask|=1<<i});return mask}
const vehicleFits=(v,x,z,a)=>!vehicleHits(v,x,z,a);
/* nose-up angle of the road under a bicycle (bridges and decks included) */
function slopeOf(v){const s=sin(v.a)*.6,c=cos(v.a)*.6,d=player.ground(v.x+s,v.z+c,v.y+.5)-player.ground(v.x-s,v.z-c,v.y+.5);return abs(d)>.8?0:clamp(Math.atan2(d,1.2),-.45,.45)}
/* one tap = one push on the pedals */
function pedal(){const v=player.ride;if(!v||!VEH[v.type].bike||time-v.last<.08)return;v.last=time;v.push=min(1.4,v.push+.65*clamp(1-v.v/14,.4,1))}
function mount(v){player.ride=v;player.seat=null;v.v=0;v.steer=0;v.push=0;v.last=-9;v.held=0;v.tilt=slopeOf(v);player.yaw=v.a+PI;player.pitch=VEH[v.type].pitch;$('off').hidden=false;move=[0,0];if(VEH[v.type].bike){player.pitch+=v.tilt;toast('右を連打で漕ぐ・左で曲がる／左を下でブレーキ')}else toast('左を上で進む・下で止まる／バック・左右で曲がる')}
function dismount(){const v=player.ride;if(!v)return;player.ride=null;$('off').hidden=true;v.v=0;v.steer=0;const s=sin(v.a),c=cos(v.a),side=VEH[v.type].bike?.65:1.15;
 for(const[lx,lz]of[[-side,0],[side,0],[-side,.9],[side,.9],[0,-VEH[v.type].hl-.6],[0,VEH[v.type].hl+.6],[0,0]]){const x=v.x+lx*c+lz*s,z=v.z-lx*s+lz*c;player.x=x;player.z=z;player.y=player.eye=player.ground(x,z,v.y+.3);if(!player.blocked(x,z,player.y))break}
 player.vx=player.vz=player.vy=0;player.pitch=0}
function callVehicle(type){if(player.inTrain){toast('電車の中では呼べません');return}dismount();player.seat=null;
 let v=vehicles.find(o=>o.type==type),best=1e9;for(const o of vehicles)if(o.type==type){const d=hypot(o.x-player.x,o.z-player.z);if(d<best){best=d;v=o}}
 const f=player.yaw+PI,old=[v.x,v.z,v.a,v.y];v.x=1e5;
 for(const dist of[2.8,3.8,5,6.5])for(const turn of[0,.6,-.6,1.4,-1.4,3.14]){const x=player.x+sin(f+turn)*dist,z=player.z+cos(f+turn)*dist;for(const a of[f+PI/2,f,f+PI]){v.y=player.y;if(vehicleFits(v,x,z,a)){v.x=x;v.z=z;v.a=a;v.y=player.ground(x,z,player.y);toast(VEH[type].name+'を呼びました');return}}}
 [v.x,v.z,v.a,v.y]=old;toast('近くに置ける場所がありません')}
function vehicleActs(){if(player.ride||player.inTrain)return[];const out=[];
 for(const v of vehicles){if(abs(v.x-player.x)>8||abs(v.z-player.z)>8)continue;const T=VEH[v.type];out.push({x:v.x,y:v.y+(T.bike?1:1.3),z:v.z,range:T.bike?2.8:T.hl+1.6,label:T.name+'に乗る',fn:()=>mount(v)})}
 /* the truck doing its rounds stops for you and can be taken over */
 if(!traffic.taken&&traffic.x!=null&&hypot(traffic.x-player.x,traffic.z-player.z)<6)out.push({x:traffic.x,y:traffic.y+1.3,z:traffic.z,range:4.5,label:'軽トラに乗る',fn:()=>{traffic.taken=true;mount(addVehicle('truck',traffic.x,traffic.z,traffic.a+PI/2,0xf1f3f0))}});
 return out}
function drive(dt,mx,mz){const P=player,v=P.ride,T=VEH[v.type],thr=clamp(-mz*1.5,-1,1);
 if(T.bike){const slope=slopeOf(v),was=v.tilt;v.tilt=lerp(was,slope,min(1,dt*8));P.pitch+=v.tilt-was;
  const give=min(v.push,v.push*dt*7+dt*.4);v.push-=give;v.v=min(v.v+give,max(v.v,24/3.6));/* pedalling tops out at 24 km/h; only a descent goes faster */
  /* gravity along the road: heavy uphill, free speed downhill */
  v.v-=sin(slope)*13*dt;
  const drag=(.35+.018*v.v*v.v)*dt;v.v-=Math.sign(v.v)*min(abs(v.v),drag);
  if(time-v.last<.6&&slope>0&&thr>=-.35)v.v=max(v.v,1);/* still crawls up the steepest road while you keep tapping */
  if(thr<-.35){if(v.v>0)v.v=max(0,v.v-dt*8);else if((v.held+=dt)>.6)v.v=-1;else v.v=0}
  else{v.held=0;if(abs(slope)<.07&&abs(v.v)<.25&&v.push<.05)v.v=0}
  v.v=clamp(v.v,-3,13)}
 else if(thr>.15)v.v=v.v<0?min(0,v.v+dt*9):min(T.top*thr,v.v+T.acc*dt);else if(thr<-.15)v.v=v.v>0?max(0,v.v-dt*9):max(T.rev,v.v-2.5*dt);else v.v-=Math.sign(v.v)*min(abs(v.v),dt*1.8);
 /* slopes slow the climb */
 const s=sin(v.a),c=cos(v.a),grade=clamp(ground(v.x+s,v.z+c)-ground(v.x-s,v.z-c),-1,1);if(!T.bike&&abs(v.v)>.3)v.v-=grade*dt*1.2;
 v.steer+=(clamp(mx*1.3,-1,1)-v.steer)*min(1,dt*7);
 const da=-v.steer*T.turn*clamp(v.v/(2.5+abs(v.v)*.22),-1,1)*dt,a=v.a+da,nx=v.x+sin(a)*v.v*dt,nz=v.z+cos(a)*v.v*dt;
 if(abs(v.v)>.01){if(!(vehicleHits(v,nx,nz,a)&~vehicleHits(v,v.x,v.z,v.a))){v.x=nx;v.z=nz;v.a=a;P.yaw+=da}else{if(abs(v.v)>3)audio.burst(140,.35,.18);v.v*=-.15;if(abs(v.v)<.4)v.v=0}}
 v.y=lerp(v.y,P.ground(v.x,v.z,v.y+.2),min(1,dt*10));
 const[sx,sz]=T.seat;P.x=v.x+sx*cos(v.a)+sz*sin(v.a);P.z=v.z-sx*sin(v.a)+sz*cos(v.a);P.y=v.y;P.eye=v.y;P.vx=P.vz=0;
 P.cam=[P.x,v.y+T.eye+(VEH[v.type].bike?abs(sin(time*6))*.012*min(1,abs(v.v)/3):sin(time*31)*.002*abs(v.v)/6),P.z]}
function drawVehicles(draw,mode,cx,cz,seen){for(const v of vehicles){const mine=v===player.ride,T=VEH[v.type],d=hypot(v.x-cx,v.z-cz);
  if(!mine&&(d>(mode!=0?45:T.bike?60:140)||!seen(v.x,v.y+1,v.z,T.hl+1)))continue;const M=trs(v.x,v.y,v.z,v.a);
  if(T.bike){if(v.tilt==null)v.tilt=slopeOf(v);const B=mul(M,pitchX(v.tilt));draw(v.body,B);draw(v.front,mul(B,trs(0,0,.4,-v.steer*.5)))}
  else if(mine&&mode==0){const c=cabOf(v),Z=T.seat[1];draw(c.cab,mul(M,trs(0,0,Z,0)));draw(c.wheel,mul(M,mul(trs(T.seat[0],T.eye-.4,Z+.46,0),rollZ(0,0,0,v.steer*2.2))))}
  else{draw(v.body,v.type=='truck'?mul(M,trs(0,0,0,-PI/2)):M);if(v.fine&&mode==0&&d<40)draw(v.fine,M)}}}
