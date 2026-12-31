/* ---------- the town: a Heisei-era basin town (streets, lots, facilities, street furniture) ---------- */
function townRoads(E){
 const A=(p,w,k='a',o={})=>addRoad(p,w,k,o);
 /* living streets behind the main road */
 A([[-100,6],[-101,-14],[-98,-32],[-96,-72]],3);
 A([[-98,-32],[-70,-33],[-20,-34],[40,-34],[100,-34],[150,-36],[198,-38]],3.6);
 A([[-96,-72],[-70,-70],[-40,-72],[10,-72],[46,-72],[100,-71],[150,-76],[192,-74],[244,-72]],3.2);
 A([[-70,5],[-70,-33],[-70,-70]],3);
 A([[-20,5],[-20,-34],[-21,-72]],3.2);
 A([[40,4],[40,-34],[46,-72]],3.6);
 A([[100,3],[100,-34],[100,-71]],3.4);
 A([[150,2],[150,-36],[150,-76]],3);
 A([[198,-4],[198,-38],[192,-74]],2.8);
 A([[-40,-72],[-40,-88]],3.4);
 /* back alleys */
 A([[-45,-34],[-45,-52],[-47,-72]],1.7,'g');A([[12,5],[11,-16],[13,-34]],1.7,'g');A([[70,-34],[71,-54],[69,-72]],1.7,'g');A([[-20,-52],[12,-53],[40,-52]],1.6,'g');A([[-70,-16],[-45,-17],[-20,-16]],1.6,'g');
 /* up to the trail head, the lookouts and the eastern footpath */
 A([[46,-72],[47,-100],[60,-118],[76,-128]],2.4,'g');
 A(TRAIL,2.2,'t',{grade:.34});A([[214,-247],[236,-252],[252,-262]],1.6,'t',{grade:.3});
 A([[244,-72],[268,-96],[262,-124],[290,-142]],1.6,'t',{grade:.3});
 A([[-96,-72],[-100,-94],[-104,-108],[-90,-118]],1.5,'t',{grade:.3});
}
function farmRoads(E){
 const A=(p,w,k='g')=>addRoad(p,w,k);
 A([[-131,88],[-90,86],[-40,87],[0,86],[41,86],[100,85],[150,87],[196,85]],2.8);
 A([[-134,150],[-90,146],[-40,147],[10,145],[39,146],[90,147],[140,145],[196,148]],2.6);
 A([[-124,190],[-80,188],[-20,190],[40,188],[100,190],[170,188]],2.4);
 A([[-86,87],[-87,147],[-84,189],[-80,238]],2);
 A([[104,85],[103,146],[105,189],[100,236]],2.2);
 A([[196,85],[196,148],[170,188]],2);
}
/* ---------- facilities: pads first, buildings after the ground is baked ---------- */
const FAC={post:[-6,-6.6,0,6.5,5.8],motors:[62,19,PI,9,9],gas:[124,17,PI,9,8.5],grocery:[24,-5.8,0,5.6,4.8],
 school:[172,-104,0,27,21],hall:[-66,-88,0,7,6],park:[-44,19,PI,8,7]};
const farmhouses=[[-106,103,0],[62,103,0],[150,104,.1],[-34,133,PI],[76,163,0],[-108,170,.1],[150,163,PI],[20,206,0],[-52,61.5,PI]];
function reserveTown(){
 for(const k in FAC){const[x,z,a,hw,hd]=FAC[k],p=reserve(x,z,a,hw,hd,0);p.fac=k}
}
function planFarms(){
 for(const[x,z,a]of farmhouses){if(!lotFree(x,z,a,8,6.5))continue;const w=rr(9.5,11),d=rr(6.4,7.4),p=reserve(x,z,a,9,7,0);lots.push({kind:rnd()<.45?'heisei':rnd()<.6?'old':'tin',x,z,a,w,d,y:0,opt:{laundry:true},farm:true,hw:9,hd:7})}
}
function planStreets(){
 const pick=()=>{const k=rnd();return k<.14?'old':k<.64?'heisei':k<.76?'mortar':k<.94?'tin':'kura'};
 const names=[['かとう酒店',0x7c5c40,0x4d4a4a],['理容なつかげ',0xe4e1d6,0x41506a],['ふじ文具店',0x9fa8a6,0x8a4434],['よしだ豆腐店',0xc7bda6,0x4d4a4a],['丸山電器',0xd9d0bc,0x41506a],['こばやし米店',0x7c5c40,0x55584e]];let ni=0;
 for(let pass=0;pass<3;pass++)for(const r of roads){if(r.kind=='t'||r.opt.profile||r.w<1.6)continue;const P=r.pts;let acc=rr(1,8),side=rnd()<.5?1:-1;
  for(let i=1;i<P.length-1;i++){acc-=3;if(acc>0)continue;const[x,z]=P[i];if(x<-122||x>228||z<-100||z>40)continue;
   const core=x>-78&&x<108&&z>-76&&z<34,main=r.w>5;
   if(!core&&rnd()<(pass?.75:.4)){acc=rr(8,18);continue}
   if(r.kind=='g'&&rnd()<.55){acc=rr(8,16);continue}
   const dx=P[i+1][0]-P[i-1][0],dz=P[i+1][1]-P[i-1][1],l=hypot(dx,dz);
   for(const s of[side,-side]){const nx=-dz/l*s,nz=dx/l*s;let type=pick(),w=rr(6.4,core?8.6:9.6),d=rr(5.2,6.8),opt={};if(type=='heisei'){w=rr(7,core?8.2:9);d=rr(5.5,6.4)}
    if(main&&core&&ni<names.length&&rnd()<.7){const[name,wall,roof]=names[ni];type='shop';opt={name,wall,roof,sign:ni}}
    if(type=='kura'){if(core&&pass<1)type='tin';else w=d=4.4}
    const shop=type=='shop',lau=!shop&&type!='kura'&&rnd()<.28;
    const hw=w/2+(shop?.5:core?rr(.8,1.8):rr(1.4,4)),hd=d/2+(shop?1.6:core?rr(1.6,2.4):rr(2,3.6));
    const off=r.w/2+hd+(shop?.3:core?.35:rr(.5,2.5)),cx=x+nx*off,cz=z+nz*off,a=atan2(-nx,-nz)+rr(-.04,.04);
    if(abs(ground0(cx,cz)-P[i][2])>.7||!lotFree(cx,cz,a,hw,hd))continue;
    reserve(cx,cz,a,hw,hd,P[i][2]);opt.laundry=lau;lots.push({kind:type,x:cx,z:cz,a,w,d,y:P[i][2],opt,hw,hd,core});if(shop)ni++;acc=core?rr(5,9):rr(12,24);break}
   side=-side}}
}
const ground0=(x,z)=>natural(x,z);
/* ---------- vehicles (local +z is the nose) ---------- */
const CARC=[0xe8eae6,0xb9bec2,0x2f4a6a,0x8a2a2a,0xd8d0b0,0x3a5a48,0x222428,0x9fc0c8];
function car(x,z,a,type,col){const y=ground(x,z);if(MODELS.car){raise(x,z,a,y,()=>{model('car',1.7,type=='kei'?3.4:4.3,()=>wall(-.8,-1.8,.8,1.8,0,1.5))});return}raise(x,z,a,y,g=>{const C=col??CARC[floor(rnd()*CARC.length)],DK=0x1a1c1e,GL=0x3a4a54,
 [W,L]=type=='sedan'?[1.62,4.2]:type=='wagon'?[1.66,4.3]:[1.46,3.3];
 g.box(0,.32,0,W,.46,L,C,15);g.box(0,.24,0,W-.06,.12,L-.2,DK,4);
 const cz=type=='sedan'?-.15:type=='wagon'?-.55:-.3,cl=type=='sedan'?2.05:type=='wagon'?2.9:2.35,ch=type=='kei'?.82:.58;
 g.box(0,.78,cz,W-.14,ch*.78,cl,GL,7);g.box(0,.78+ch*.78,cz-.04,W-.12,ch*.22,cl-.32,C,15);
 for(const s of[-1,1])for(const k of[-.5,0,.5])g.box(s*(W/2-.07),.78,cz+k*(cl-.08),.07,ch*.8,.09,C,15);
 for(const s of[-1,1])for(const k of[-.33,.33]){const wx=s*(W/2-.1),wz=k*L;g.tube([wx,.3,wz],[wx+s*.14,.3,wz],.3,.3,DK,0,12);g.tube([wx+s*.14,.3,wz],[wx+s*.16,.3,wz],.17,.17,0xc4c8cc,15,10);g.tube([wx+s*.02,.3,wz],[wx+s*.12,.3,wz],.3,.001,DK,0,12)}
 for(const s of[-1,1]){g.box(s*W*.33,.58,L/2,.3,.14,.04,0xfff4d0,7);g.box(s*W*.36,.58,-L/2,.18,.22,.04,0xb82020,15);g.box(s*(W/2+.08),.9,cz+cl/2-.05,.14,.12,.08,DK,4)}
 g.box(0,.42,L/2+.01,W*.5,.14,.04,DK,4);g.box(0,.36,L/2+.04,.34,.17,.02,0xe8d830,15);g.box(0,.36,-L/2-.04,.34,.17,.02,0xe8d830,15);
 wall(-W/2,-L/2,W/2,L/2,0,1.5)})}
/* ---------- yards ---------- */
function leafTree(g,x,z,s,col){g.tube([x,-.2,z],[x,1.3*s,z],.09*s,.06*s,0x6a5440,17,6);for(const[a,b,c,r]of[[0,1.9,0,.7],[.45,1.55,.2,.45],[-.4,1.65,-.2,.48],[.1,2.35,-.1,.42]]){g.blob(x+a*s,b*s,z+c*s,r*s,r*.72*s,r*s,col,30,.42,5)}}
function fenceRun(g,kind,x0,z0,x1,z1){const len=hypot(x1-x0,z1-z0);if(len<.3)return;const mx=(x0+x1)/2,mz=(z0+z1)/2,a=atan2(-(z1-z0),x1-x0),n=Math.ceil(len/.9);
 if(kind==0){g.box(mx,-.3,mz,len,1.34,.13,0xb4b1a6,3,a);g.box(mx,1.04,mz,len+.05,.06,.17,0x8e8b82,3,a);for(let i=0;i<=n;i++)g.box(lerp(x0,x1,i/n),-.2,lerp(z0,z1,i/n),.02,1.24,.145,0x8a877e,3,a)}
 else if(kind==1){g.box(mx,-.2,mz,len,1,.42,0x44662a,30,a);for(let i=0;i<=n;i+=2){const t=i/n;g.blob(lerp(x0,x1,t),.8,lerp(z0,z1,t),.34,.3,.34,0x567c30,30,.45,5)}}
 else{for(let i=0;i<=n*4;i++){const t=i/(n*4);g.box(lerp(x0,x1,t),0,lerp(z0,z1,t),.11,.95+(i%2)*.04,.03,0x6e553a,1,a)}g.box(mx,.7,mz,len,.08,.06,0x5a4430,1,a)}
 wall(min(x0,x1)-.08,min(z0,z1)-.08,max(x0,x1)+.08,max(z0,z1)+.08,0,1.1)}
function bicycle(g,x,z){for(const k of[-.52,.52]){for(let i=0;i<10;i++){const a=i/10*PI*2,b=(i+1)/10*PI*2;g.tube([x+k+cos(a)*.3,.3+sin(a)*.3,z],[x+k+cos(b)*.3,.3+sin(b)*.3,z],.025,.025,0x222222,0,4)}}
 for(const[a,b]of[[[-.52,.3],[-.1,.32]],[[-.1,.32],[.3,.72]],[[.3,.72],[-.25,.72]],[[-.25,.72],[-.1,.32]],[[-.52,.3],[-.25,.72]],[[.3,.72],[.52,.3]],[[.3,.72],[.28,.95]],[[-.25,.72],[-.27,.85]]])g.tube([x+a[0],a[1],z],[x+b[0],b[1],z],.022,.022,0x8a2f30,15,4);g.box(x-.28,.84,z,.24,.06,.1,0x222222,4);g.box(x+.28,.95,z,.06,.04,.42,0x333333,4)}
function yard(L){const{hw,hd}=L,dx=L.kind=='kura'?0:-L.w*.22,side=rnd()<.5?-1:1,roomR=hw-L.w/2>=2.3,c=cos(L.a),s=sin(L.a),WP=(u,v)=>[L.x+u*c+v*s,L.z-u*s+v*c];
 const kind=rnd()<.55?0:rnd()<.5?1:2;
 raise(L.x,L.z,L.a,L.y,g=>{
  if(L.kind!='shop'){const open=L.farm||rnd()<.18;const m=.08;
   if(!open){const gate0=dx-1.2,gate1=dx+1.2,p0=roomR?hw-2.4:hw;
    fenceRun(g,kind,-hw+m,hd-m,gate0,hd-m);if(p0>gate1)fenceRun(g,kind,gate1,hd-m,p0,hd-m);
    fenceRun(g,kind,-hw+m,-hd+m,hw-m,-hd+m);fenceRun(g,kind,-hw+m,-hd+m,-hw+m,hd-m);fenceRun(g,kind,hw-m,-hd+m,hw-m,hd-m);
    if(kind==0)for(const u of[gate0,gate1]){g.box(u,-.2,hd-m,.3,1.55,.3,0xa8a498,3);g.box(u,1.35,hd-m,.36,.08,.36,0x8a877e,3)}}
   /* garden: trees, stones, washing, a shed, a vegetable bed */
   const gx=hw-L.w/2,gv=hd-L.d/2;
   if(gv>1.9&&rnd()<.75)leafTree(g,-hw+.9,hd-1,rr(.7,1.1),rnd()<.5?0x3f6a2a:0x587c2e);
   if(gx>1.5&&rnd()<.6)leafTree(g,-hw+.8,-hd+1.1,rr(.9,1.4),rnd()<.5?0x35602a:0x6a7c30);
   for(let k=0;k<4;k++)if(rnd()<.6)g.blob(rr(-hw+.6,hw-.6),.18,-hd+.6+rr(0,.3),rr(.25,.5),rr(.2,.45),rr(.25,.45),0x4a7030,30,.4,6);
   if(gx>2&&rnd()<.55){const u=-hw+1.1,v=-.3;solid(g,u,0,v,1.5,1.75,1.1,[0x8d9aa0,0x9a8a72,0x7f8d7c][floor(rnd()*3)],4);g.box(u,1.75,v,1.7,.09,1.3,0x7a4a3c,4);g.box(u,.05,v+.56,1,1.5,.02,0x5a6266,4)}
   if(gv>2.3&&rnd()<.5)bicycle(g,dx+2.4,hd-1.1);
   if(gx>3&&rnd()<.5)for(let v=-hd+1;v<-hd+3.6;v+=.6){g.box(-hw+1.9,-.05,v,2.6,.16,.36,0x5a4430,5);for(let u=.7;u<3.1;u+=.42)g.blob(-hw+u,.2,v,.14,.13,.14,0x5c8c34,30,.45,5)}}
 });
 if(L.farm){const P=WP(hw-2.4,-hd+2.6);raise(...P,L.a,0,g=>kura(g));
  raise(L.x,L.z,L.a,0,g=>{const u=-hw+2.2,v=-hd+2;for(const a of[-1.8,1.8])for(const b of[-1.2,1.2]){g.tube([u+a,0,v+b],[u+a,2.5,v+b],.09,.09,0x5a4632,1);circle(u+a,v+b,.12)}g.quad([u-2.2,2.45,v+1.7],[u+2.2,2.45,v+1.7],[u+2.2,2.95,v-1.6],[u-2.2,2.95,v-1.6],[.34,.2,.14],4);g.box(u,0,v-1.25,3.8,2.4,.1,0x7a6248,1);for(let k=0;k<4;k++)g.box(u-1.2+k*.8,0,v-.6,.6,.5+rnd()*.4,.7,0x8a7448,1)});
  const Q=WP(hw-2.2,hd-2.8);if(roadAt(...Q)[0]>1){parked.push([Q[0],Q[1],L.a+PI/2]);circles.push([Q[0],Q[1],1.1])}}
 else if(roomR&&L.kind!='shop'&&rnd()<.75){const P=WP(hw-1.2,hd-2.6);if(roadAt(...P)[0]>1.2){const k=rnd();if(k<.22){parked.push([P[0],P[1],L.a+PI/2]);circles.push([P[0],P[1],1.1])}else car(...P,L.a+(rnd()<.5?PI:0),k<.6?'kei':k<.82?'sedan':'wagon')}}
}
/* ---------- facility buildings ---------- */
function win(g,x,y,z,w,h,col=0xd8d8d2){g.box(x,y,z,w,h,.05,0x8aa2ac,7);for(const k of[-.5,0,.5])g.box(x+k*w,y-.03,z+.01,.06,h+.06,.07,col,4);for(const k of[0,1])g.box(x,y+k*h-.03,z+.01,w+.08,.06,.09,col,4)}
function asphalt(g,x0,z0,x1,z1,col=0x66655f){g.box((x0+x1)/2,-.25,(z0+z1)/2,x1-x0,.28,z1-z0,col,3)}
function block(g,w,h,d,col,roofCol,y=0){solid(g,0,y,0,w,h,d,col,10);g.box(0,y+h,0,w+.3,.22,d+.3,roofCol,3);g.box(0,-1,0,w+.2,1.15,d+.2,0x9a968a,3);floorBox(-w/2,-d/2,w/2,d/2,y+.1)}
function buildFacilities(){
 const at=(k,fn)=>{const[x,z,a]=FAC[k];footprints.push({x,z,r:hypot(FAC[k][3],FAC[k][4])*.85});raise(x,z,a,0,fn);return FAC[k]};
 at('post',g=>{asphalt(g,-6.4,3,6.4,5.7,0x8a877e);block(g,9,3.4,6,0xe2ddd0,0x8f8c84);g.box(0,2.5,3.04,9.02,.34,.04,0xd2552c,15);board(g,-1.2,2.98,3.1,4.6,.56,TSG.post,0,false);
  win(g,-2.6,.9,3.03,2.6,1.4);closedDoor(g,1.2,0,3.06,1.8,2.2);win(g,3.3,.9,3.03,1.3,1.4);g.box(1.2,2.28,3.6,2.6,.07,1.1,0xd2552c,15);
  act(-2.6,1.4,3.3,'郵便局の窓をのぞく',()=>panel('夏影郵便局','営業時間 九時〜十七時\n\n「暑中見舞いはがき 発売中」'))});
 {const[x,z]=FAC.post;post(x+5,z+4.6)}
 at('grocery',g=>{block(g,8.4,3.2,5.4,0xcfc3a8,0x4c6a58);g.box(0,2.45,2.75,8.42,.75,.06,0x2f5c46,15);board(g,0,2.83,2.82,6,.6,TSG.nats,0,false);
  for(const s of[-2.6,0,2.6])win(g,s,.35,2.73,2.3,1.85,0xb8bcb8);for(let i=0;i<10;i++){const u=-4+i*.8;g.quad([u,2.42,2.76],[u+.8,2.42,2.76],[u+.8,2.02,3.9],[u,2.02,3.9],hex(i%2?0xe8e4d8:0x2f7a58),14)}
  for(let i=0;i<5;i++){const u=-3.4+i*.8;solid(g,u,0,3.5,.7,.55,.5,0x8a6a40,1);for(let k=0;k<8;k++)g.blob(u-.22+(k%4)*.15,.63,3.4+floor(k/4)*.18,.09,.08,.09,[0xd83a2a,0xe8a020,0x4a8a30,0xe8d030,0x6a3a7a][i],0,.1,5)}
  act(0,1.2,3.2,'店先をのぞく',()=>panel('お酒・食品 なつや','朝採れトマト 一袋二百円\nラムネ冷えてます\n\n奥でラジオの野球中継が鳴っている。'))});
 at('motors',g=>{asphalt(g,-8.8,-2,8.8,13);g.box(0,.04,0,.1,.01,.1,0);for(let u=-7.5;u<=7.5;u+=2.6)g.box(u,.035,5.4,.08,.01,3.6,0xe8e6de,3);
  raise2(g,0,0);block(g,13,3.3,6,0xd8dade,0x8f9296);for(const u of[-4.6,-1.8,1,3.8])win(g,u,.35,3.04,2.5,2,0x8a9096);
  g.box(0,3.3,3.1,13.1,1.35,.14,0xf2f1ea,15);board(g,0,3.98,3.2,12.4,1.2,TSG.motor,0,false);g.box(0,2.75,3.7,13.2,.3,1.3,0x24488a,15);
  act(0,1.3,3.5,'整備工場をのぞく',()=>panel('なつかげモータース','車検・整備・中古車\n\n「軽トラ 車検付き 28万円」'))});
 function raise2(){}
 for(const[u,t,c]of[[-6,'kei',0x3a5a48],[-3.4,'sedan',0xe8eae6],[5.2,'wagon',0x8a2a2a]]){const[x,z,a]=FAC.motors,X=x+u*cos(a)+5.6*sin(a),Z=z-u*sin(a)+5.6*cos(a);car(X,Z,a,t,c);const g=geoAt(X,Z);g.tube([X-1.1,0,Z-2.2],[X-1.1,.9,Z-2.2],.03,.03,0x555555,4);board(g,X-1.1,1.05,Z-2.2,.8,.45,TSG.price,PI)}
 at('gas',g=>{asphalt(g,-8.8,-4,8.8,11.4,0x77766f);
  for(const u of[-4,4]){g.tube([u,0,3],[u,4.3,3],.22,.22,0xe8e8e4,15,10);circle(u,3,.25)}g.box(0,4.3,3,13,.62,7,0xf0f0ea,15);g.box(0,4.36,3,13.04,.26,7.04,0x1f8a4a,15);board(g,0,4.62,6.56,5,.55,TSG.gas,0,false);
  for(const u of[-4,4]){g.box(u,0,3,1.3,.16,2.4,0xb8b4a8,3);for(const k of[-.6,.6]){solid(g,u,.16,3+k,.55,1.35,.45,k<0?0xc83028:0xe8b820,15);g.box(u,1.05,3+k+.24,.36,.3,.02,0x1a2428,7);g.tube([u+.3,1.3,3+k],[u+.5,.3,3+k],.025,.025,0x111111,0,5)}}
  raiseOff(g);for(const u of[0]){solid(g,u,0,-2.4,7,2.9,3,0xe6e4da,10);g.box(u,2.9,-2.4,7.3,.2,3.3,0x1f8a4a,15);win(g,u-1.6,.4,-.87,2.8,1.9);closedDoor(g,u+1.8,0,-.84,1.6,2.2)}
  g.tube([7.8,0,7.6],[7.8,6.2,7.6],.14,.14,0x8a8e90,4);circle(7.8,7.6,.2);g.box(7.8,5.2,7.6,1.9,1.5,.24,0x1f8a4a,15);board(g,7.8,5.95,7.73,1.7,1.3,TSG.gsign,0,false);lamps.push([FAC.gas[0],4,FAC.gas[1]-3,2.5]);
  act(0,1.2,.5,'給油所の張り紙',()=>panel('夏影給油所','レギュラー 一リットル 98円\n灯油の配達いたします。'))});
 function raiseOff(){}
 at('school',g=>{asphalt(g,-26,-6,26,20,0xa89878);
  const B=(u,v,w,d,h,col)=>{solid(g,u,0,v,w,h,d,col,10);g.box(u,h,v,w+.4,.3,d+.4,0x9a968c,3)};B(-2,-13,40,8,9.6,0xe4e0d2);B(22,-12,8,11,6,0xd8d4c6);
  for(let f=0;f<3;f++){g.box(-2,3.05+f*3.1,-8.9,40.2,.16,.3,0xc8c4b6,3);for(let u=-20;u<=16;u+=3)if(!(f==0&&abs(u+2)<2.2))win(g,u,1+f*3.1,-8.96,2.2,1.6)}
  closedDoor(g,-3.1,0,-8.9,1.7,2.4);closedDoor(g,-1.2,0,-8.9,1.7,2.4);g.box(-2,2.6,-8.2,5.4,.16,1.8,0x9a968c,3);
  g.box(-2,9.9,-9.2,3,2,.5,0xe4e0d2,10);g.tube([-2,10.9,-8.93],[-2,10.9,-8.9],.75,.75,0xf4f4ec,15,20);g.box(-2,10.9,-8.87,.05,.55,.02,0x111111);g.box(-1.8,10.88,-8.87,.45,.05,.02,0x111111);
  /* horizontal bars, goal, flag pole */
  [1,1.3,1.6].forEach((h,i)=>{for(const k of[0,1.4])g.tube([-22+i*1.5+k,0,6],[-22+i*1.5+k,h,6],.04,.04,0x3a7a9a,15);g.tube([-22+i*1.5,h,6],[-20.6+i*1.5,h,6],.03,.03,0x9aa0a4,4)});
  for(const k of[-2.4,2.4])g.tube([22+k*0,0,4+k],[22,2.1,4+k],.06,.06,0xf0f0ea,15);g.tube([22,2.1,1.6],[22,2.1,6.4],.06,.06,0xf0f0ea,15);
  g.tube([14,0,-5],[14,8,-5],.07,.04,0xd8dcde,4);g.quad([14,7.9,-5],[15.6,7.9,-5],[15.6,6.9,-5],[14,6.9,-5],hex(0xf4f4f0),14);
  fenceRun(g,0,-26.8,20.4,-4,20.4);fenceRun(g,0,4,20.4,26.8,20.4);fenceRun(g,2,-26.8,-18,-26.8,20.4);fenceRun(g,2,26.8,-18,26.8,20.4);
  for(const u of[-4,4]){g.box(u,-.2,20.4,.6,2,.6,0x9a968a,3)}board(g,-4,1.3,20.73,.34,1,TSG.school,0,false);
  for(const u of[-18,-12,-6,8,14,20])leafTree(g,u,18.6,1.5,0x4a7a30);
  act(-4,1.2,21,'校門の掲示',()=>panel('夏影町立 夏影小学校','夏休み中の水泳教室は\n八月十日まで。\n\nラジオ体操は毎朝六時半、校庭にて。'))});
 at('hall',g=>{block(g,11,3.3,7,0xd6cdb6,0x6a5a4c);for(const u of[-3.6,-1.2,3.6])win(g,u,.7,3.54,2,1.5);closedDoor(g,1.2,0,3.56,1.8,2.2);board(g,1.2,2.65,3.6,2.6,.45,TSG.hall,0,false)});
 at('park',g=>{asphalt(g,-7.8,-6.8,7.8,6.8,0x8d8a80);for(let u=-7;u<=7;u+=2.8)g.box(u,.035,-3.8,.08,.01,4,0xe8e6de,3);board(g,6.6,1.5,6.7,1.4,.8,TSG.parking,0,false);g.tube([6.6,0,6.7],[6.6,1.2,6.7],.04,.04,0x555555,4)});
 {const[x,z,a]=FAC.park;for(const[u,t]of[[-5.6,'kei'],[-2.8,'wagon'],[2.8,'sedan']]){car(x+u*cos(a)-3.8*sin(a),z-u*sin(a)-3.8*cos(a),a,t)}}
}
/* ---------- street furniture ---------- */
let TSG;
function townSigns(){TSG={post:sign(['〒 夏影郵便局'],380,46,'#d2552c','#fff',30),nats:sign(['お酒・食品　なつや'],400,40,'#2f5c46','#f4f0dc',28),motor:sign(['なつかげモータース'],500,50,'#f2f1ea','#1f3f80',40),price:sign(['軽 38万円'],120,66,'#fff','#c01820',24),
 gas:sign(['夏影給油所'],300,34,'#f0f0ea','#146a38',26),gsign:sign(['給油','灯油'],130,100,'#1f8a4a','#fff',36),school:sign(['夏影小学校'],44,130,'#3a342a','#e8dcc0',22,true),hall:sign(['夏影町公民館'],260,44,'#e9dfc4','#2a221a',28),parking:sign(['月極駐車場','空あります'],180,100,'#f4f2ea','#1a3a7a',26),
 stop:sign(['止まれ'],110,44,'#c8201c','#fff',30),lim:sign(['30'],64,64,'#f4f4ee','#1a3a9a',38),bus:sign(['夏影','バス停'],90,90,'#f2e8c8','#8a2a1a',26),tel:sign(['電話 TELEPHONE'],220,30,'#e8e8e0','#1a6a3a',18),
 ad1:sign(['塩・たばこ'],70,180,'#2a5a8a','#f4f0e0',30,true),ad2:sign(['蚊取り線香'],60,180,'#d8b040','#8a1a10',28,true),
 shops:['かとう酒店','理容なつかげ','ふじ文具店','よしだ豆腐店','丸山電器','こばやし米店'].map(n=>sign([n],300,54,'#ece4d0','#2c241a',34))}}
function utilPole(x,z,lamp_){const g=geoAt(x,z),y=ground(x,z);g.tube([x,y-.3,z],[x,y+9,z],.17,.11,0x8d877a,3);circles.push([x,z,.2]);g.box(x,y+8.4,z,1.8,.1,.1,0x4a4a48,4);g.box(x,y+7.7,z,1.3,.09,.09,0x4a4a48,4);
 for(const s of[-.8,-.35,.35,.8])g.tube([x+s,y+8.45,z],[x+s,y+8.66,z],.045,.035,0xe8e8e0);
 if(rnd()<.35){g.tube([x+.3,y+6.4,z],[x+.3,y+7.25,z],.26,.26,0x8a9092,4,10)}for(let k=0;k<3;k++)g.tube([x,y+1+k*.3,z],[x,y+1.15+k*.3,z],.185,.185,k%2?0x222222:0xe8c22c,15,10);
 if(lamp_){g.tube([x,y+5.4,z],[x,y+5.7,z+1.1],.04,.04,0x666a6c,4);g.box(x,y+5.6,z+1.2,.24,.12,.5,0xc8ccc8,15);g.box(x,y+5.56,z+1.2,.18,.04,.4,0xfff4cc,8);lamps.push([x,y+5.3,z+1.3,2.2])}}
function powerLine(a,b){const g=geoAt(a[0],a[1]),ya=ground(...a),yb=ground(...b);for(const[s,h]of[[-.8,8.6],[.8,8.6],[-.35,7.85],[0,6.5]]){let p;for(let i=0;i<=8;i++){const t=i/8,q=[lerp(a[0],b[0],t)+s,lerp(ya,yb,t)+h-sin(t*PI)*.45,lerp(a[1],b[1],t)];if(p)g.tube(p,q,.014,.014,0x151517,0,3);p=q}}}
const freeSpot=(x,z,r=.5)=>roadAt(x,z)[0]>r&&riverD(x,z)>16&&abs(z-railZ(x))>4&&!pads.some(p=>{const dx=x-p.x,dz=z-p.z;return abs(dx*p.c-dz*p.s)<p.hw&&abs(dx*p.s+dz*p.c)<p.hd});
function lineRoad(r,gap,off,fn){const P=r.pts;let acc=4;for(let i=1;i<P.length-1;i++){const dx=P[i+1][0]-P[i-1][0],dz=P[i+1][1]-P[i-1][1],l=hypot(dx,dz)||1;acc-=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(acc>0)continue;acc=gap;const nx=-dz/l,nz=dx/l;fn(P[i][0]+nx*(r.w/2+off),P[i][1]+nz*(r.w/2+off),P[i],atan2(dx,dz))}}
function mirror(x,z,a){const g=geoAt(x,z),y=ground(x,z);g.tube([x,y-.2,z],[x,y+2.7,z],.05,.05,0xd8741c,15);const c=sin(a),s=cos(a);g.tube([x,y+2.75,z],[x+c*.09,y+2.75,z+s*.09],.45,.45,0xd8741c,15,18);g.tube([x+c*.092,y+2.75,z+s*.092],[x+c*.11,y+2.75,z+s*.11],.37,.37,0xa8c4d4,7,18);circles.push([x,z,.1])}
function roadSign(x,z,a,kind){const g=geoAt(x,z),y=ground(x,z);g.tube([x,y-.2,z],[x,y+2.2,z],.04,.04,0xc8ccce,4);circles.push([x,z,.08]);if(kind=='stop'){g.tri([x-.4*cos(a),y+2.55,z+.4*sin(a)],[x+.4*cos(a),y+2.55,z-.4*sin(a)],[x,y+1.9,z],hex(0xc8201c),15);board(g,x+sin(a)*.03,y+2.4,z+cos(a)*.03,.46,.19,TSG.stop,a,false)}else{g.tube([x,y+2.4,z],[x+sin(a)*.04,y+2.4,z+cos(a)*.04],.34,.34,0xc8201c,15,18);board(g,x+sin(a)*.05,y+2.4,z+cos(a)*.05,.44,.44,TSG.lim,a,false)}}
function buildStreets(){
 buildFacilities();
 for(const L of lots){if(L.kind!='ruin')yard(L)}
 /* poles and wires along streets and the main road */
 let np=0;for(const r of roads){if(r.kind!='a'||r.opt.profile)continue;let prev=null;lineRoad(r,r.w>5?27:30,.55,(x,z)=>{if(x<-130||x>240||z>40&&r.w<4||!freeSpot(x,z,.3)){prev=null;return}utilPole(x,z,++np%2==0);if(prev&&hypot(prev[0]-x,prev[1]-z)<44)powerLine(prev,[x,z]);prev=[x,z]})}
 for(const[x,z,a]of[[-97,-29,.8],[-67,2.5,2.4],[-17,-30.5,.7],[43,-30.5,-.7],[103,-.5,-2.3],[-67,-67,.8],[43,-68,-.8],[147,-.5,2.3],[97,-68,2.2],[-90,89,.8],[108,89,-.8]])if(freeSpot(x,z,.1))mirror(x,z,a);
 for(const x of[-70,-20,40,100,150,198]){roadSign(x-2.4,-1.6,PI,'stop')}for(const[x,z,a]of[[-84,9.5,-PI/2],[92,-1,PI/2],[36,92,0],[170,7,-PI/2]])if(roadAt(x,z)[0]>.1)roadSign(x,z,a,'lim');
 /* zebra crossings by the station road and the school */
 for(const x of[-14,44,100]){const r=roadAt(x,4);if(!r[2])continue;let zr=4,best=1e9;for(let q=-12;q<16;q+=.25){const rd=roadAt(x,q);if(rd[0]<best){best=rd[0];zr=q}}const g=geoAt(x,zr),y=roadAt(x,zr)[1];for(let k=-2.6;k<2.7;k+=.9)g.box(x,y+.03,zr+k,2.6,.012,.45,0xe8e6de,3)}
 /* guard rails on the river side of the valley road */
 for(const r of roads){if(r.pts[0][0]<-120||r.pts[0][0]>-100)continue}
 {let prev=null;for(let z=-108;z<150;z+=2.4){const x=riverX(z)+rk(z)+15.2;if(abs(z-4)<6||abs(z-152)<5||abs(z-railZ(x))<5||roadAt(x,z)[0]<.05){prev=null;continue}const g=geoAt(x,z),y=ground(x,z);g.tube([x,y-.2,z],[x,y+.82,z],.06,.06,0xd6d8d4,15);if(prev){for(const h of[.5,.72])g.tube([prev[0],prev[1]+h,prev[2]],[x,y+h,z],.05,.05,0xd6d8d4,15,4);wall(min(prev[0],x)-.06,prev[2],max(prev[0],x)+.06,z,y-.3,y+.85)}prev=[x,y,z]}}
 /* bus stops, a telephone box, vending machines, faded signs */
 for(const[x,z]of[[14,8.6],[-76,9.8],[186,-1]]){if(!freeSpot(x,z,.1))continue;const g=geoAt(x,z),y=ground(x,z);g.tube([x,y,z],[x,y+2.2,z],.04,.04,0x555a5c,4);g.box(x,y,z,.55,.12,.55,0x8a877e,3);board(g,x,y+2.35,z,.7,.7,TSG.bus,0);circles.push([x,z,.3]);bench(x+1.5,y,z+.3,PI);act(x,y+1.5,z,'バス停を見る',()=>panel('夏影バス停','町営バス　夏影駅前ゆき\n7:12　10:40　13:40　17:05'))}
 {const x=-16.6,z=24,y=ground(x,z),g=geoAt(x,z);g.box(x,y,z,1.2,.12,1.2,0x8a877e,3);for(const s of[-.55,.55])for(const k of[-.55,.55])g.tube([x+s,y,z+k],[x+s,y+2.35,z+k],.035,.035,0xb8bcbe,15);
  g.box(x,y+2.35,z,1.24,.22,1.24,0x2f7a50,15);board(g,x,y+2.46,z+.64,1.1,.18,TSG.tel,0,false);for(const s of[-.56,.56])g.box(x+s,y+.3,z,.02,2,1.06,0xa8c8cc,7);g.box(x,y+.3,z-.56,1.06,2,.02,0xa8c8cc,7);g.box(x,y+1,z-.35,.4,.55,.28,0x4a9a4a,15);g.box(x-.12,y+1.15,z-.19,.09,.34,.08,0x2a5a2a,15);wall(x-.6,z-.6,x+.6,z-.1,y,y+2.4);
  act(x,y+1.3,z+.5,'公衆電話',()=>panel('公衆電話','テレホンカードが使える緑の電話機。\n受話器は、まだ少しあたたかい。'))}
 for(const[x,z,a,col]of[[46,12.5,0,0x1d5aa8],[-52,-.6,0,0xc4202a],[104,-40,PI/2,0xe8e4da]])if(freeSpot(x,z,.2))vending(x,z,a,ground(x,z),col);
 for(const[x,z,a,uv]of[[-24.6,-8,0,'ad1'],[28.8,-5,0,'ad2']]){const g=geoAt(x,z);board(g,x,1.5,z,.4,1.1,TSG[uv],a)}
}
/* ---------- early-Heisei two-storey homes and shop-houses ---------- */
const ALU=0xc9cdd0,DKALU=0x5a4a3e;
/* aluminium sash window on a wall facing local +z (rot 0) or +-x */
function sash(g,x,y,z,w,h,side=0,shutter=false,hood=true){const bx=(u,yy,o,sw,sh,sd,col,m)=>side?g.box(x+o*side,yy,z-u*side,sd,sh,sw,col,m):g.box(x+u,yy,z+o,sw,sh,sd,col,m);
 bx(0,y,.02,w,h,.04,0x6f8794,7);for(const k of[-.5,0,.5])bx(k*w,y-.02,.05,.055,h+.04,.05,ALU,15);for(const k of[0,1])bx(0,y+k*h-.03,.05,w+.08,.06,.06,ALU,15);bx(0,y-.09,.1,w+.18,.05,.16,ALU,15);
 if(shutter){bx(w/2+.27,y-.08,.1,.46,h+.18,.16,0xb8b4aa,15);for(let i=0;i<6;i++)bx(w/2+.27,y+i*h/6,.185,.4,.02,.01,0x8a877e,15);bx(0,y+h+.05,.08,w+.1,.14,.13,0xb8b4aa,15)}
 if(hood)bx(0,y+h+.2,.24,w+(shutter?.95:.3),.05,.46,0x4c5056,15)}
function antenna(g,x,y,z){g.tube([x,y,z],[x,y+1.7,z],.025,.02,0x9aa0a4,4,5);g.tube([x-.55,y+1.6,z],[x+.55,y+1.6,z],.014,.014,0xc8ccd0,15,4);for(let i=0;i<8;i++){const u=-.5+i*.14;g.tube([x+u,y+1.6,z-.24+i*.012],[x+u,y+1.6,z+.24-i*.012],.008,.008,0xc8ccd0,15,3)}g.tube([x,y+.5,z],[x+.7,y-.5,z+.4],.006,.006,0x555555,4,3)}
function dish(g,x,y,z){g.tube([x,y,z],[x,y+.45,z],.018,.018,0x9aa0a4,4,4);g.tube([x,y+.5,z],[x+.04,y+.52,z+.07],.27,.27,0xe4e4de,15,14);g.tube([x+.04,y+.52,z+.07],[x+.14,y+.56,z+.3],.008,.008,0x777777,4,3)}
function utilities(g,w,d,y){const x1=w/2;
 g.box(x1+.32,.05,-d*.18,.36,.62,.84,0xdcded8,15);g.tube([x1+.5,.36,-d*.18],[x1+.52,.36,-d*.18],.22,.22,0x44484a,4,12);g.tube([x1+.1,.55,-d*.18+.45],[x1+.1,y+4,-d*.18+.45],.028,.028,0xd8d8d0,15,4);g.box(x1+.2,y+3.5,-d*.18+.45,.22,.3,.75,0xe8e8e2,15);
 for(const k of[.3,.68]){g.tube([-x1-.28,0,-d*.22+k],[-x1-.28,1.15,-d*.22+k],.17,.17,0x9aa0a0,15,10);g.blob(-x1-.28,1.17,-d*.22+k,.16,.09,.16,0x8a9090,15,0,6)}
 g.box(-x1-.07,y+1.3,d*.22,.1,.36,.26,0xb8bab4,15);g.box(-x1-.2,y+.6,-d*.36,.34,.95,.55,0xd0d2cc,15)}
function heisei(L){const{w,d}=L,g=geoAt(L.x,L.z),x1=w/2,fz=d/2,y=.45,H1=2.7,H2=2.6,top=y+H1+H2,v=floor(rnd()*6);
 const up=[0xe9e2cf,0xd9dcd8,0xe6d3bd,0xcfd8dc,0xf0eee6,0xd8c9a8][v],low=[0x9a7058,0x8d9094,0xb89a80,0x7c8890,0xc8bca8,0x8a6a50][v],rc=hex([0x3b4048,0x4a5568,0x6a3b32,0x3f4f4a,0x55585e,0x7a4638][floor(rnd()*6)]),tile=v%2==0;
 g.box(0,-.6,0,w+.1,1.05,d+.1,0x9c988e,3);for(let u=-x1+1;u<x1;u+=1.8)g.box(u,.1,fz+.06,.36,.18,.02,0x222222,4);
 solid(g,0,y,0,w,H1,d,low,15);solid(g,0,y+H1,0,w,H2,d,up,15);
 /* siding courses and corner trim */
 for(let k=1;k<(tile?11:6);k++){const yy=y+k*H1/(tile?11:6);g.box(0,yy,0,w+.012,.012,d+.012,tile?0xd0c4b4:0x6a645c,15)}
 for(let k=1;k<6;k++)g.box(0,y+H1+k*.43,0,w+.01,.01,d+.01,0xb4b0a4,15);
 for(const a of[-x1,x1])for(const b of[-fz,fz])g.box(a,y,b,.09,H1+H2,.09,0xd4d2ca,15);g.box(0,y+H1-.06,0,w+.1,.16,d+.1,0x8a8880,15);
 /* entrance: porch roof, aluminium door, name plate */
 const dx=-w*.22;g.box(dx,y,fz+.03,1.24,2.22,.06,ALU,15);g.box(dx-.1,y+.04,fz+.07,.86,2.1,.05,DKALU,15);g.box(dx-.1,y+.7,fz+.1,.14,1.2,.02,0x8fa6ae,7);g.box(dx+.22,y+1,fz+.12,.04,.42,.06,0xd8d4c0,15);g.box(dx+.47,y+.04,fz+.07,.24,2.1,.04,0x8fa6ae,7);
 g.box(dx,y+2.4,fz+.62,2,.12,1.3,0xb8b4aa,3);g.box(dx,y+2.52,fz+.62,2.1,.07,1.4,rc,2);g.tube([dx-.9,y-.4,fz+1.18],[dx-.9,y+2.4,fz+1.18],.055,.055,0xc0c2bc,15,6);circle(dx-.9,fz+1.18,.08);
 g.box(dx,-.2,fz+.6,1.9,.46,1.15,0x8f8b82,11);floorBox(dx-.95,fz,dx+.95,fz+1.18,.26);g.box(dx+.85,y+1.9,fz+.08,.16,.22,.12,0xffe4a8,8);lamp(dx+.9,y+1.9,fz+.5,.7);
 /* ground-floor wide sliding window, kitchen and side windows */
 const rx=(dx+.9+x1)/2,rw=min(2.6,x1-dx-1.7);sash(g,rx-.2,y+.12,fz,rw,1.85,0,true);
 if(dx-.75-(-x1)>1.3)sash(g,(-x1+dx-.65)/2,y+1.1,fz,.9,.8,0,false);
 for(const s of[-1,1]){sash(g,s*x1,y+1,d*.14,1.2,1,s,false);sash(g,s*x1,y+H1+.85,-d*.08,1.25,1.05,s,rnd()<.5)}
 sash(g,-x1,y+1.5,-d*.3,.55,.6,-1,false,false);
 /* second floor: balcony with futons, windows behind it */
 const b0=-x1+w*.34,bw=x1-b0+.1,bc=b0+bw/2,by=y+H1+.05,metal=rnd()<.55;
 g.box(bc,by-.08,fz+.56,bw,.14,1.1,0xbcb9b0,3);for(const u of[b0+.1,x1-.1])g.tube([u,by-.55,fz+.02],[u,by-.06,fz+.95],.04,.04,0x8a8c88,15,4);
 if(metal){for(let u=b0+.08;u<=x1+.06;u+=.16)g.box(u,by+.06,fz+1.08,.035,.95,.035,ALU,15);for(const a of[b0+.02,x1+.06])for(let k=fz+.15;k<fz+1.05;k+=.16)g.box(a,by+.06,k,.035,.95,.035,ALU,15)}
 else{g.box(bc,by+.06,fz+1.08,bw,.9,.08,up,15);for(const a of[b0+.02,x1+.06])g.box(a,by+.06,fz+.56,.08,.9,1.1,up,15)}
 g.box(bc,by+1.02,fz+1.08,bw+.06,.07,.12,ALU,15);
 if(rnd()<.55){const n=1+floor(rnd()*2);for(let i=0;i<n;i++){const u=b0+.6+i*1.05;if(u>x1-.5)break;const c=[0xf2ede0,0x8fb4d8,0xe8a8a0,0xd8d090][floor(rnd()*4)];g.box(u,by+.52,fz+1.16,.86,.56,.07,c,14);g.box(u,by+1.07,fz+1.06,.86,.07,.26,c,14)}}
 for(const u of[b0+.25,x1-.25])g.box(u,by+1,fz+.62,.04,.75,.04,ALU,15);g.tube([b0+.25,by+1.75,fz+.62],[x1-.25,by+1.75,fz+.62],.02,.02,0x5aa0c8,15,4);
 if(L.opt.laundry)for(let i=0;i<5;i++){const u=b0+.6+i*.42;if(u>x1-.4)break;g.box(u,by+1.12+rr(0,.18),fz+.62,.34,.6-rr(0,.15),.02,[0xffffff,0x6f9fd0,0xf2e8d8,0xd97d6a,0xffffff][i],14)}
 sash(g,bc-.2,y+H1+.12,fz,min(2.4,bw-.9),1.75,0,true,false);
 if(b0+x1>1.5){const u=(-x1+b0)/2;g.box(u,y+H1+.9,fz+.16,1.1,.07,.34,ALU,15);sash(g,u,y+H1+.97,fz+.3,.95,.9,0,false);for(const s of[-.52,.52])g.box(u+s,y+H1+.97,fz+.16,.04,.9,.3,ALU,15);g.box(u,y+H1+1.9,fz+.18,1.15,.07,.4,0x4c5056,15)}
 if(rnd()<.45)dish(g,x1-.15,by+1.05,fz+1.05);
 /* roof */
 const hip=rnd()<.5&&w>7,ry=roof(g,w,d,top,hip?'hip':'gable',rc,2);
 if(!hip)for(const a of[-x1,x1]){g.tri([a,top,-fz],[a,top,fz],[a,ry-.14,0],hex(up),15);g.box(a+(a<0?-.03:.03),top+.3,0,.06,.4,.55,DKALU,15)}
 antenna(g,hip?0:x1*.55,ry-.05,0);utilities(g,w,d,y)}
function shopHouse(L){const{w,d,opt}=L,g=geoAt(L.x,L.z),x1=w/2,fz=d/2,y=.2,H1=2.9,H2=2.45,top=y+H1+H2;
 const wc=hex(opt.wall||0xd9d0bc),rc=hex(opt.roof||0x4d4a4a),k=opt.sign??(opt.name&&opt.name[0]=='駅'?1:0),band=[0x2f5c46,0x8a3426,0x2a4a7a,0x8a6420][k%4];
 g.box(0,-.6,0,w+.1,.82,d+.1,0x9c988e,3);solid(g,0,y,0,w,H1,d,0xb8b0a0,15);solid(g,0,y+H1,0,w,H2,d,opt.wall||0xd9d0bc,15);
 /* glazed shop front: four aluminium sliding doors over a tiled apron */
 const n=4,pw=(w-.9)/n;g.box(0,y,fz+.02,w-.7,.34,.06,0x7a6a5a,11);for(let i=0;i<n;i++){const u=-(w-.9)/2+(i+.5)*pw;g.box(u,y+.34,fz+.03,pw-.03,1.95,.04,i%2?0x87a4ae:0x93aeb4,7);for(const s of[-.5,.5])g.box(u+s*(pw-.04),y+.34,fz+.07,.055,1.95,.05,ALU,15);for(const h of[0,.75,1.95])g.box(u,y+.34+h-.02,fz+.07,pw,.05,.05,ALU,15);
  if(i%2==0){g.box(u,y+1.35,fz+.09,.42,.55,.01,[0xf2e8c8,0xf4f4ee,0xf0d060][i%3],10);g.box(u,y+1.7,fz+.1,.34,.1,.01,band,15)}}
 for(const a of[-x1+.17,x1-.17])g.box(a,y,fz+.05,.34,H1,.12,wc,wm_(k));
 /* sign board, striped awning, hanging side sign */
 g.box(0,y+2.42,fz+.1,w-.05,.66,.14,0xece4d0,10);const uv=opt.sign!=null?TSG.shops[opt.sign]:k==1?SG.eat:SG.shop;board(g,0,y+2.75,fz+.19,min(w-.5,4.8),.58,uv,0,false);
 const na=Math.round(w/.55);for(let i=0;i<na;i++){const u=-x1+i*w/na,u2=u+w/na,c=hex(i%2?0xe8e2d0:band);g.quad([u,y+2.42,fz+.16],[u2,y+2.42,fz+.16],[u2,y+2.02,fz+1.2],[u,y+2.02,fz+1.2],c,14);g.quad([u,y+2.02,fz+1.2],[u2,y+2.02,fz+1.2],[u2,y+1.86,fz+1.2],[u,y+1.86,fz+1.2],c,14)}
 g.box(x1+.04,y+2.9,fz+.38,.09,1.9,.56,band,15);g.box(x1+.04,y+3,fz+.38,.11,1.7,.46,0xf4f0e0,8);for(let i=0;i<3;i++)g.box(x1+.04,y+3.2+i*.52,fz+.38,.125,.34,.3,band,15);
 /* living floor above the shop */
 for(const s of[-1,1]){sash(g,s*w*.24,y+H1+.75,fz,min(1.8,w*.3),1.2,0,s>0,true);sash(g,s*x1,y+H1+.85,-d*.1,1.1,1,s,false)}
 g.box(0,y+H1+.62,fz+.3,w-.5,.07,.5,0x8a877e,3);for(let u=-x1+.3;u<x1-.25;u+=.2)g.box(u,y+H1+.69,fz+.52,.03,.55,.03,ALU,15);g.box(0,y+H1+1.24,fz+.52,w-.5,.05,.07,ALU,15);
 const ry=roof(g,w,d,top,'gable',rc,2);for(const a of[-x1,x1])g.tri([a,top,-fz],[a,top,fz],[a,ry-.14,0],wc,15);antenna(g,-x1*.5,ry-.05,0);utilities(g,w,d,y);
 /* wares and a banner by the door */
 for(let i=0;i<3;i++){const u=x1-.6-i*.62;g.box(u,0,fz+.6,.55,.34,.4,[0xc8382c,0xe8b820,0x3a6aa8][i],15);for(let q=0;q<4;q++)g.blob(u-.18+q*.12,.4,fz+.6,.07,.06,.07,[0xd83a2a,0x4a8a30,0xe8a020][i],0,.1,4)}
 g.tube([-x1+.1,0,fz+1.3],[-x1+.1,2.5,fz+1.3],.022,.022,0xd8dcde,15,4);g.box(-x1+.36,.8,fz+1.3,.46,1.65,.02,band,14);circle(-x1+.1,fz+1.3,.08);
 act(0,1.3,fz+.3,'店先の張り紙',()=>panel(opt.name||'みどり商店','本日はお休みです。\nご用の方は裏の勝手口へ。\n\n「暑いので、裏の井戸水でラムネを冷やしています」'))}
const wm_=k=>k%2?3:15;
