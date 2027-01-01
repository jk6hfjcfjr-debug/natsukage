/* ---------- rideable bicycles and cars: own meshes, driven in first person (+z is the nose) ---------- */
const VEH={bike:{name:'自転車',top:8,rev:-1.2,acc:2.8,turn:2,eye:1.48,seat:[0,-.12],pitch:-.24,probe:[[0,.75],[0,0],[0,-.65]],r:.45},
 kei:{name:'車',top:13,rev:-3,acc:4.2,turn:1.35,eye:1.4,seat:[-.31,0],pitch:-.1,probe:[[-.5,1.45],[.5,1.45],[0,1.5],[-.52,0],[.52,0],[-.5,-1.45],[.5,-1.45],[0,-1.5]],r:1.35},
 mini:{name:'車',top:12,rev:-3,acc:3.8,turn:1.35,eye:1.47,seat:[-.31,-.1],pitch:-.1,probe:[[-.5,1.4],[.5,1.4],[0,1.45],[-.52,0],[.52,0],[-.5,-1.45],[.5,-1.45],[0,-1.5]],r:1.35}};
const vehicles=[];
const rollZ=(x,y,z,a)=>{const c=cos(a),s=sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,x,y,z,1])};
function ringTube(g,cx,cy,cz,r,th,col,n,side){for(let i=0;i<n;i++){const a=i/n*PI*2,b=(i+1)/n*PI*2,P=t=>side?[cx,cy+sin(t)*r,cz+cos(t)*r]:[cx+cos(t)*r,cy+sin(t)*r,cz];g.tube(P(a),P(b),th,th,col,15,5)}}
function bikeMeshes(col){const B=new Geo(),F_=new Geo(),DK=0x1c1d1f,CH=0xc9cdd1,wheelAt=(g,z)=>{ringTube(g,0,.32,z,.3,.028,DK,18,1);ringTube(g,0,.32,z,.27,.008,CH,18,1);for(let i=0;i<8;i++){const a=i/8*PI*2;g.tube([0,.32,z],[0,.32+sin(a)*.27,z+cos(a)*.27],.004,.004,CH,15,3)}};
 wheelAt(B,-.56);
 for(const[a,b]of[[[-.56,.32],[-.06,.3]],[[-.06,.3],[.34,.74]],[[.34,.62],[-.2,.62]],[[-.24,.82],[-.06,.3]],[[-.56,.32],[-.2,.66]]])B.tube([0,a[1],a[0]],[0,b[1],b[0]],.024,.024,col,15,6);
 B.box(0,.82,-.27,.13,.06,.26,DK,15);B.box(0,.66,-.56,.18,.02,.32,CH,15);B.tube([-.14,.3,-.06],[.14,.3,-.06],.02,.02,DK,15,5);for(const s of[-1,1])B.box(s*.17,.28,-.06+s*.1,.09,.03,.07,DK,15);
 /* front assembly, built around the steering axis at z=.4 */
 wheelAt(F_,.18);F_.tube([0,.32,.18],[0,.74,-.04],.022,.022,col,15,6);F_.tube([0,.74,-.04],[0,1.04,-.1],.02,.02,CH,15,6);
 for(const s of[-1,1]){F_.tube([0,1.04,-.1],[s*.17,1.07,-.08],.015,.015,CH,15,6);F_.tube([s*.17,1.07,-.08],[s*.28,1.05,-.2],.015,.015,CH,15,6);F_.tube([s*.255,1.056,-.17],[s*.29,1.046,-.22],.024,.024,DK,15,7);F_.tube([s*.18,1.06,-.06],[s*.27,1.03,-.15],.008,.008,DK,15,4)}
 F_.blob(-.14,1.1,-.09,.028,.022,.028,0xd8dcde,15,0);
 /* wire basket */
 for(const[y,w,d]of[[.78,.13,.1],[.98,.16,.13]]){for(const s of[-1,1]){F_.tube([s*w,y,.1-d],[s*w,y,.1+d],.008,.008,CH,15,4);F_.tube([-w,y,.1+s*d],[w,y,.1+s*d],.008,.008,CH,15,4)}}
 for(let i=0;i<=4;i++){const u=-1+i*.5;for(const s of[-1,1]){F_.tube([u*.13,.78,.1+s*.1],[u*.16,.98,.1+s*.13],.005,.005,CH,15,3);F_.tube([s*.13,.78,.1+u*.1],[s*.16,.98,.1+u*.13],.005,.005,CH,15,3)}}
 return{body:B.mesh(),front:F_.mesh()}}
/* what the driver sees: dashboard, pillars, bonnet, mirrors, and a wheel that turns */
function carMeshes(type,col){const out=new Geo(),cab=new Geo(),wh=new Geo(),m=type=='mini',E=VEH[type].eye,DK=0x23262a,TR=0x3a3e44,h=.68;
 (m?miniOff:keiWagon)(out,out,col);
 cab.box(0,E-.62,.72,1.34,.24,.34,DK,15);cab.box(0,E-.385,.74,1.34,.03,.4,TR,15);cab.box(-.31,E-.36,.6,.34,.07,.1,DK,15);cab.box(-.31,E-.355,.548,.24,.045,.006,0x9fd0c0,6);
 cab.box(.14,E-.52,.545,.26,.13,.012,0x101418,7);for(const x of[.07,.21])cab.tube([x,E-.55,.54],[x,E-.55,.525],.02,.02,0xc9cdd1,15,8);for(const x of[-.6,.05,.6])cab.box(x,E-.45,.548,.1,.05,.008,0x50555c,15);
 for(const s of[-1,1]){cab.tube([s*h,E-.37,m?.72:.95],[s*(h-.04),E+.3,m?.55:.5],.032,.028,col,15,6);cab.box(s*h,E-.5,.15,.06,.14,1.7,DK,15);cab.box(s*h,E-.4,-.62,.07,.72,.09,DK,15);
  cab.box(s*(h+.13),E-.36,.72,.1,.15,.09,col,15);cab.box(s*(h+.13),E-.345,.67,.08,.12,.01,0x9ab4c0,7);cab.tube([s*h,E-.34,.74],[s*(h+.09),E-.3,.72],.015,.015,DK,15,5)}
 cab.box(0,E+.3,m?.55:.5,1.34,.05,.1,TR,15);cab.box(0,E+.34,-.15,1.34,.03,1.3,0xb8b6ae,15);cab.tube([0,E+.29,.5],[0,E+.22,.49],.01,.01,DK,15,4);cab.box(0,E+.15,.48,.2,.07,.03,DK,15);cab.box(0,E+.16,.462,.18,.052,.006,0x9ab4c0,7);
 /* bonnet seen over the dash */
 const y=m?E-.4:E-.5;cab.box(0,y-.08,m?1.2:1.28,m?1.24:1.34,.08,m?.6:.7,col,15);if(m)for(const s of[-1,1])cab.box(s*.5,y,1.2,.16,.025,.6,col,15);
 for(const s of[-1,1])cab.tube([s*.25-.08,E-.36,.93],[s*.25+.22,E-.34,.9],.008,.008,0x111111,15,4);
 ringTube(wh,0,0,0,.17,.022,0x17191b,20,0);for(const a of[PI*1.5,PI*.05,PI*.95])wh.tube([0,0,0],[cos(a)*.165,sin(a)*.165,0],.018,.014,DK,15,5);wh.tube([0,0,-.035],[0,0,.02],.05,.06,TR,15,10);
 return{body:out.mesh(),cab:cab.mesh(),wheel:wh.mesh()}}
function addVehicle(type,x,z,a,col){const v={type,x,z,a,y:ground(x,z),v:0,steer:0,...(type=='bike'?bikeMeshes(col):carMeshes(type,col))};vehicles.push(v);return v}
function buildVehicles(){F=null;
 addVehicle('bike',-6.4,13.6,PI,0xb8342c);addVehicle('bike',-5.4,13.6,PI,0x2f6a8a);addVehicle('kei',12.7,12.6,PI,0x8fd0c2);addVehicle('mini',17.7,12.6,PI,0xc3d43a);addVehicle('bike',44.5,60,0,0x3f7a4a)}
/* is the spot (x,z) free for a walker / for another vehicle? */
const vehicleAt=(x,z,r,skip)=>{for(const v of vehicles){if(v===skip||v===player.ride)continue;const s=sin(v.a),c=cos(v.a),dx=x-v.x,dz=z-v.z,lz=dx*s+dz*c,lx=dx*c-dz*s,hw=v.type=='bike'?.18:.74,hl=v.type=='bike'?.75:1.7;if(abs(lx)<hw+r&&abs(lz)<hl+r)return true}return false};
/* every probe point of vehicle v, posed at (x,z,a), must be reachable ground */
function vehicleFits(v,x,z,a){const s=sin(a),c=cos(a),y=ground(x,z);for(const[lx,lz]of VEH[v.type].probe){const px=x+lx*c+lz*s,pz=z-lx*s+lz*c,g=player.ground(px,pz,v.y);
  if(g-v.y>(v.type=='bike'?.5:.62)||v.y-g>.9||abs(px)>470||abs(pz)>470||pz<265&&riverD(px,pz)<6.5&&g<waterY(pz)-.25)return false;
  if(player.blocked(px,pz,max(y,g-.3))||vehicleAt(px,pz,.15,v))return false}return true}
function mount(v){player.ride=v;player.seat=null;v.v=0;v.steer=0;player.yaw=v.a+PI;player.pitch=VEH[v.type].pitch;$('off').hidden=false;move=[0,0];toast('左を上で進む・下で止まる／バック・左右で曲がる')}
function dismount(){const v=player.ride;if(!v)return;player.ride=null;$('off').hidden=true;v.v=0;v.steer=0;const s=sin(v.a),c=cos(v.a),side=v.type=='bike'?.65:1.15;
 for(const[lx,lz]of[[-side,0],[side,0],[-side,.9],[side,.9],[0,-2.3],[0,2.3],[0,0]]){const x=v.x+lx*c+lz*s,z=v.z-lx*s+lz*c;player.x=x;player.z=z;player.y=player.eye=player.ground(x,z,v.y+.3);if(!player.blocked(x,z,player.y))break}
 player.vx=player.vz=player.vy=0;player.pitch=0}
function callVehicle(type){if(player.inTrain){toast('電車の中では呼べません');return}dismount();player.seat=null;
 let v=vehicles.find(o=>o.type==type),best=1e9;for(const o of vehicles)if(o.type==type){const d=hypot(o.x-player.x,o.z-player.z);if(d<best){best=d;v=o}}
 const f=player.yaw+PI,old=[v.x,v.z,v.a,v.y];v.x=1e5;
 for(const dist of[2.8,3.8,5,6.5])for(const turn of[0,.6,-.6,1.4,-1.4,3.14]){const x=player.x+sin(f+turn)*dist,z=player.z+cos(f+turn)*dist;for(const a of[f+PI/2,f,f+PI]){v.y=player.y;if(vehicleFits(v,x,z,a)){v.x=x;v.z=z;v.a=a;v.y=player.ground(x,z,player.y);toast(VEH[type].name+'を呼びました');return}}}
 [v.x,v.z,v.a,v.y]=old;toast('近くに置ける場所がありません')}
function vehicleActs(){return player.ride||player.inTrain?[]:vehicles.map(v=>({x:v.x,y:v.y+(v.type=='bike'?1:1.3),z:v.z,range:v.type=='bike'?2.8:3.4,label:VEH[v.type].name+'に乗る',fn:()=>mount(v)}))}
function drive(dt,mx,mz){const P=player,v=P.ride,T=VEH[v.type],thr=clamp(-mz*1.5,-1,1);
 if(thr>.15)v.v=v.v<0?min(0,v.v+dt*9):min(T.top*thr,v.v+T.acc*dt);else if(thr<-.15)v.v=v.v>0?max(0,v.v-dt*9):max(T.rev,v.v-2.5*dt);else v.v-=Math.sign(v.v)*min(abs(v.v),dt*(v.type=='bike'?.8:1.8));
 /* slopes slow the climb */
 const s=sin(v.a),c=cos(v.a),grade=clamp(ground(v.x+s,v.z+c)-ground(v.x-s,v.z-c),-1,1);if(abs(v.v)>.3)v.v-=grade*dt*(v.type=='bike'?1.8:1.2);
 v.steer+=(clamp(mx*1.3,-1,1)-v.steer)*min(1,dt*7);
 const da=-v.steer*T.turn*clamp(v.v/(2.5+abs(v.v)*.22),-1,1)*dt,a=v.a+da,nx=v.x+sin(a)*v.v*dt,nz=v.z+cos(a)*v.v*dt;
 if(abs(v.v)>.01){if(vehicleFits(v,nx,nz,a)){v.x=nx;v.z=nz;v.a=a;P.yaw+=da}else{if(abs(v.v)>3)audio.burst(140,.35,.18);v.v*=-.15;if(abs(v.v)<.4)v.v=0}}
 v.y=lerp(v.y,P.ground(v.x,v.z,v.y+.2),min(1,dt*10));
 const[sx,sz]=T.seat;P.x=v.x+sx*cos(v.a)+sz*sin(v.a);P.z=v.z-sx*sin(v.a)+sz*cos(v.a);P.y=v.y;P.eye=v.y;P.vx=P.vz=0;
 P.cam=[P.x,v.y+T.eye+(v.type=='bike'?abs(sin(time*6))*.012*min(1,abs(v.v)/3):sin(time*31)*.002*abs(v.v)/6),P.z]}
function drawVehicles(draw,mode,cx,cz){for(const v of vehicles){const mine=v===player.ride;if(!mine&&hypot(v.x-cx,v.z-cz)>(mode==0?130:60))continue;const M=trs(v.x,v.y,v.z,v.a);
  if(v.type=='bike'){draw(v.body,M);draw(v.front,mul(M,trs(0,0,.4,-v.steer*.5)))}
  else if(mine&&mode==0){draw(v.cab,M);draw(v.wheel,mul(M,mul(trs(-.31,VEH[v.type].eye-.4,.46,0),rollZ(0,0,0,v.steer*2.2))))}
  else draw(v.body,M)}}
