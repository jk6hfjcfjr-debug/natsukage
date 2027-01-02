/* ---------- walk-in shops: a hollow ground floor plus furnishings that are only drawn close by ---------- */
const interiors=[],roomQueue=[];
/* material +40 tells the shader the surface is indoors: it gets fill light from the ceiling lamps */
class Inner extends Geo{vert(p,n,c,u,w,m){super.vert(p,n,c,u,w,m+40)}}
const furnish=fn=>roomQueue.push({f:{...F},fn});
function buildInteriors(){const keep=seed;for(const q of roomQueue){F=q.f;const g=new Inner();q.fn(g);F=null;if(g.v.length){const m=g.mesh();interiors.push(m)}}roomQueue.length=0;seed=keep}
/* walls, open shop front and floor (part of the town mesh, with collision); inner faces and ceiling go with the furnishings */
function shell(g,{x1,zb,zf,y,H,door=1.35,out,inside=0xe9e2cf,floor=0x8d8a82,fm=0,trim=0xc9cdd0,baseM=11}){const t=.14,d=zf-zb,mid=(zf+zb)/2;
 g.box(0,y-.12,mid,2*x1,.12,d,floor,fm);floorBox(-x1,zb,x1,zf+.06,y);
 for(const s of[-1,1])solid(g,s*(x1-t/2),y,mid,t,H,d,out,15);solid(g,0,y,zb+t/2,2*x1,H,t,out,15);
 for(const s of[-1,1]){const a=s*door,b=s*x1,c=(a+b)/2,w=abs(b-a);
  g.box(c,y,zf-.05,w,.62,.1,baseM==11?0x7a6a5a:0x8a8e94,baseM);wall(min(a,b),zf-.14,max(a,b),zf+.04,y,y+H);
  const n=max(1,Math.round(w/1.1));for(let i=0;i<=n;i++)g.box(a+(b-a)*i/n,y+.62,zf-.04,.055,1.7,.06,trim,15);for(const h of[.62,1.75])g.box(c,y+h,zf-.04,w,.05,.065,trim,15)}
 g.box(0,y+2.3,zf-.05,2*x1,H-2.3,.1,out,15);for(const s of[-1,1])g.box(s*door,y,zf-.04,.09,2.3,.12,trim,15);g.box(0,y-.02,zf,2*door,.03,.12,0x6a6c68,15);
 furnish(I=>{I.box(0,y,mid,2*x1-2*t,.008,d-t,floor,fm);I.box(0,y+H-.04,mid,2*x1,.03,d,0xf0ecdc,0);
  I.box(0,y,zb+t+.012,2*x1-2*t,H-.04,.02,inside,0);for(const s of[-1,1])I.box(s*(x1-t-.012),y,mid,.02,H-.04,d-t,inside,0);I.box(0,y+2.3,zf-.11,2*x1-2*t,H-2.34,.02,inside,0);
  /* boarded lower walls, a rail and a picture rail; tile joints on bare floors */
  for(const[h,hh,c,m]of[[0,.85,0x8a6a4a,1],[.85,.07,0x5a4030,1],[2.35,.06,0x5a4030,1]]){I.box(0,y+h,zb+t+.027,2*x1-2*t,hh,.012,c,m);for(const s of[-1,1])I.box(s*(x1-t-.027),y+h,mid,.012,hh,d-t,c,m)}
  if(!fm){for(let u=-x1+.6;u<x1-.3;u+=.6)I.box(u,y+.009,mid,.012,.001,d-t,0x6a6862,0);for(let v=zb+.6;v<zf-.2;v+=.6)I.box(0,y+.009,v,2*x1-2*t,.001,.012,0x6a6862,0)}
  for(const u of[-x1*.45,x1*.45]){I.box(u,y+H-.09,mid,1.2,.05,.24,0xfffbe8,6);for(const s of[-.65,.65])I.box(u+s,y+H-.09,mid,.07,.06,.26,0xb8bcc0,15)}lamp(0,y+H-.35,mid,1.1)})}
/* ---- fittings ---- */
const pick=(a,i)=>a[floor(hash(i,7.3)*a.length)];
let INSIGN;
function inSigns(){if(INSIGN)return;const strip=t=>sign([t],40,170,'#f4ecd4','#2a1c10',26,true),post=(a,b,bg,fg)=>sign([a,b],130,170,bg,fg,30);
 INSIGN={strips:['ラーメン','味噌','チャーシュー','餃子','炒飯','かつ丼','親子丼','きつね','ざるそば','ビール','カレー','焼きそば'].map(strip),
  beer:post('生ビール','冷えてます','#1f4a8a','#fff'),fes:post('夏祭り','八月二十四日','#f6ecd6','#a3261c'),hair:post('この夏の','ヘアスタイル','#e8f0f4','#1a3a5a'),
  tv:post('大特価','カラーテレビ','#f8e040','#c81c20'),rice:post('新米','予約受付中','#f4ead0','#3a2410'),milk:post('牛乳','あります','#eef4f8','#1a4a9a'),clock:sign(['三時十分'],60,60,'#f8f8f0','#222',14)}}
const table=(I,x,y,z,w,d,top=0x9a6a3a,h=.72)=>{I.box(x,y+h,z,w,.05,d,top,1);for(const a of[-1,1])for(const b of[-1,1])I.box(x+a*(w/2-.07),y,z+b*(d/2-.07),.055,h,.055,0x5a4028,1);wall(x-w/2,z-d/2,x+w/2,z+d/2,y,y+h)};
const stool=(I,x,y,z,col=0xb82a20,face=0)=>{I.tube([x,y,z],[x,y+.44,z],.035,.035,0xc9cdd0,15,6);I.tube([x,y,z],[x,y+.03,z],.17,.17,0x9aa0a4,15,10);I.tube([x,y+.44,z],[x,y+.52,z],.17,.17,col,15,10);I.blob(x,y+.52,z,.17,.025,.17,col,15,0,10);act(x,y+.8,z,'座る',sitAt(x,y,z,face),1.9)};
const chair=(I,x,y,z,face)=>{const s=cos(face)>0?1:-1;I.box(x,y+.42,z,.4,.05,.4,0x8a5a30,1);for(const a of[-.16,.16])for(const b of[-.16,.16])I.box(x+a,y,z+b,.04,.42,.04,0x5a4028,1);I.box(x,y+.47,z+s*.18,.4,.45,.04,0x8a5a30,1);act(x,y+.8,z,'座る',sitAt(x,y,z,face),1.7)};
function bottle(I,x,y,z,col,h=.28,r=.045){I.tube([x,y,z],[x,y+h*.65,z],r,r,col,15,6);I.tube([x,y+h*.65,z],[x,y+h,z],r*.8,r*.35,col,15,6);I.tube([x,y+h*.2,z],[x,y+h*.45,z],r*1.04,r*1.04,0xf0e8d0,0,6)}
/* a shelf unit against a wall: face is the direction it opens to (0:+z, PI/2:+x, -PI/2:-x); goods(x,y,z) puts one item */
function shelves(I,x,y,z,w,face,levels,step,goods,col=0x8a6a48,m=1){const s=sin(face),c=cos(face),P=(u,o)=>[x+u*c+o*s,z-u*s+o*c],B=(u,yy,o,sw,sh,sd,cl,mm)=>{const[a,b]=P(u,o);I.box(a,yy,b,abs(c)>.5?sw:sd,sh,abs(c)>.5?sd:sw,cl,mm)};
 B(0,y,-.16,w,levels[levels.length-1]+.4,.03,col,m);for(const u of[-w/2,w/2])B(u,y,0,.04,levels[levels.length-1]+.4,.36,col,m);
 for(const h of levels){B(0,y+h,0,w,.03,.36,col,m);for(let u=-w/2+step/2+.03,i=0;u<w/2-step/3;u+=step,i++){const[a,b]=P(u,0);goods(a,y+h+.03,b,i+floor(h*7))}}
 const[a,b]=P(-w/2,-.18),[e,f]=P(w/2,.18);wall(min(a,e),min(b,f),max(a,e),max(b,f),y,y+1.4)}
const boxes=(I,cols,w,h,d)=>(x,y,z,i)=>{const hh=h*(.75+(i*37%10)/40);I.box(x,y,z,w,hh,d,pick(cols,i*3+1),15);I.box(x,y+hh*.35,z,w+.004,hh*.25,d+.004,0xf4ecd8,0)};
const bottles=(I,cols,h,r)=>(x,y,z,i)=>bottle(I,x,y,z,pick(cols,i*5+2),h,r);
const jars=I=>(x,y,z,i)=>{I.tube([x,y,z],[x,y+.16,z],.07,.07,pick([0xd83a2a,0xe8c030,0x3a8a48,0xe86a9a,0xf0a030],i),15,8);I.tube([x,y+.16,z],[x,y+.2,z],.055,.055,0xc82820,15,8)};
function counter(I,x,y,z,w,d,col=0x8a5a30,h=.95){I.box(x,y,z,w,h-.06,d,col,1);I.box(x,y+h-.06,z,w+.08,.06,d+.08,0xc89a60,1);wall(x-w/2,z-d/2,x+w/2,z+d/2,y,y+h)}
function register(I,x,y,z){I.box(x,y,z,.36,.14,.34,0xd8d4c4,15);I.box(x,y+.14,z-.08,.3,.14,.1,0xd8d4c4,15);I.box(x,y+.17,z-.027,.2,.08,.005,0x1a3a2a,6);for(let i=0;i<4;i++)for(let k=0;k<3;k++)I.box(x-.11+i*.072,y+.14,z+.02+k*.055,.045,.02,.035,0x55585c,15)}
const poster=(I,uv,x,y,z,a=0,w=.55,h=.72)=>board(I,x,y,z,w,h,uv,a,false);
function fan(I,x,y,z){I.tube([x,y,z],[x,y+.04,z],.2,.2,0x8ac0c8,15,10);I.tube([x,y,z],[x,y+1,z],.02,.02,0xc9cdd0,15,5);I.box(x,y+.92,z,.14,.16,.18,0x8ac0c8,15);for(let i=0;i<14;i++){const a=i/14*PI*2,b=(i+1)/14*PI*2;I.tube([x+cos(a)*.22,y+1+sin(a)*.22,z+.12],[x+cos(b)*.22,y+1+sin(b)*.22,z+.12],.008,.008,0xc9cdd0,15,3);if(i%2==0)I.tube([x,y+1,z+.11],[x+cos(a)*.22,y+1+sin(a)*.22,z+.12],.004,.004,0xc9cdd0,15,3)}for(let i=0;i<3;i++){const a=i*2.1;I.blob(x+cos(a)*.09,y+1+sin(a)*.09,z+.09,.08,.06,.01,0x5aa0b8,15,.1,6)}}
function tv(I,x,y,z,s=1,face=0){const w=.56*s,h=.44*s;I.box(x,y,z,w,h,.4*s,0x2a2c30,15);const o=face?-1:1;I.box(x-.04*s,y+.05*s,z+o*.202*s,w-.16*s,h-.1*s,.008,0x6aa8d8,6);I.box(x-.04*s,y+.05*s,z+o*.207*s,w-.16*s,h*.3,.004,0x4a8a48,6);for(const k of[.12,.2,.28])I.box(x+w/2-.05*s,y+k*s,z+o*.203*s,.04*s,.04*s,.01,0xc9cdd0,15);
 for(const k of[-1,1])I.tube([x,y+h,z],[x+k*.16*s,y+h+.26*s,z],.006,.006,0xc9cdd0,15,3)}
function drinkCase(I,x,y,z,w){I.box(x,y,z-.26,w,1.9,.05,0xeef2f4,15);for(const a of[-w/2,w/2])I.box(x+a,y,z,.05,1.9,.56,0xeef2f4,15);I.box(x,y+1.72,z,w,.18,.58,0x2a6ab8,15);I.box(x,y,z,w,.24,.56,0x3a3e42,15);I.box(x,y+1.68,z+.22,w-.08,.03,.03,0xe8f8ff,6);
 for(const h of[.26,.74,1.22]){I.box(x,y+h,z,w-.06,.02,.5,0xc9cdd0,15);for(let u=-w/2+.13,i=0;u<w/2-.08;u+=.13,i++)for(const k of[-.08,.12])bottle(I,x+u,y+h+.02,z+k,pick([0x5a3a18,0x2a7a4a,0x8ac8e8,0xe86a20],i+floor(h*5)),.3,.04)}
 for(const a of[-w/2+.04,0,w/2-.04])I.box(x+a,y+.24,z+.28,.04,1.5,.03,0xc9cdd0,15);wall(x-w/2,z-.3,x+w/2,z+.3,y,y+1.9)}
function clock(I,x,y,z){I.tube([x,y,z],[x,y,z+.04],.2,.2,0x5a3a20,1,18);I.tube([x,y,z+.04],[x,y,z+.046],.17,.17,0xf8f8f0,0,18);I.box(x,y-.005,z+.05,.015,.12,.004,0x111111,0);I.box(x+.04,y-.008,z+.052,.09,.014,.004,0x111111,0)}
/* ---- the trades ---- */
const FIT={
 sake(I,{x1,zb,zf,y}){shelves(I,0,y,zb+.34,2*x1-2.4,0,[.35,.85,1.35,1.85],.14,bottles(I,[0x3a6a3a,0x5a3a18,0x28486a,0xc8d8c0,0x6a4a20],.36,.052));
  drinkCase(I,-x1+.45+.6,y,zb+1.45,1.2);shelves(I,x1-.34,y,.1,2.6,-PI/2,[.4,.9,1.4],.16,bottles(I,[0x7a2a1a,0xe8d8a0,0x2a5a3a],.3,.05));
  counter(I,-x1+.9,y,zf-1.5,1.2,.6);register(I,-x1+.75,y+.95,zf-1.5);
  for(let k=0;k<3;k++){const h=y+k*.28;crate(I,.2,h,zb+1.7,k%2?0xe8b820:0xc83028);if(k<2)crate(I,.75,h,zb+1.7,0x3a6aa8)}wall(-.1,zb+1.5,1.05,zb+1.9,y,y+1);
  /* straw-wrapped celebration casks */
  for(const[u,h]of[[1.7,0],[2.25,0],[1.98,.5]]){I.tube([u,y+h,zb+1.1],[u,y+h+.5,zb+1.1],.26,.26,0xd8c080,14,14);I.tube([u,y+h+.14,zb+1.1],[u,y+h+.36,zb+1.1],.268,.268,0xf4f0e4,0,14);board(I,u,y+h+.25,zb+1.37,.22,.22,SHOPART.sake,0,false)}wall(1.4,zb+.8,2.55,zb+1.4,y,y+1);
  poster(I,INSIGN.beer,-x1+.16,y+1.6,zf-1.2,PI/2);poster(I,INSIGN.fes,x1-.16,y+1.8,zf-.7,-PI/2,.4,.52)},
 noodle(I,{x1,zb,zf,y},soba){const cz=zb+1.9,wood=soba?0x6a4a30:0xa83020;
  counter(I,-.4,y,cz,2*x1-1.7,.5,wood,1.0);I.box(-.4,y+1.32,cz-.2,2*x1-1.7,.05,.3,0xc89a60,1);
  for(let u=-x1+.9;u<x1-1.6;u+=.85){stool(I,u,y,cz+.62,soba?0x2a4a7a:0xb82a20);if(soba){bowl(I,u,y+1.0,cz+.03,0x8a5a28,.11)}else ramen(I,u,y+1.0,cz+.03);for(const k of[-.1,.1])I.tube([u+k*.15+.16,y+1.005,cz+.06],[u+k*.15+.14,y+1.005,cz+.22],.006,.006,0x6a3a18,1,4);bottle(I,u+.32,y+1.0,cz-.05,0x5a1a0a,.16,.032)}
  /* kitchen */
  I.box(-.4,y,zb+.5,2*x1-1.7,.86,.6,0xc0c4c8,15);for(const u of[-x1+1.3,-x1+2.2]){I.tube([u,y+.86,zb+.5],[u,y+1.24,zb+.5],.24,.24,0xaab0b4,15,14);I.tube([u,y+1.24,zb+.5],[u,y+1.26,zb+.5],.25,.25,0x70767a,15,14);for(let i=0;i<3;i++)I.blob(u+i*.07-.07,y+1.4+i*.16,zb+.5,.08+i*.03,.07,.08,0xeeeeea,0,.5,6)}
  I.box(-.4,y+2.05,zb+.5,2*x1-1.9,.3,.7,0x9aa0a4,15);shelves(I,x1-1.5,y,zb+.32,1.1,0,[1.15,1.55],.2,(a,b,c,i)=>bowl(I,a,b,c,0xf0ead8,.08));
  for(let i=0;i<8;i++)poster(I,INSIGN.strips[soba?4+i:i],-x1+.75+i*.4,y+1.8,zb+1.75-1.575,0,.2,.8);
  fan(I,x1-.45,y,zf-.6);tv(I,x1-.5,y+1.9,zb+.6,.9);I.box(x1-.5,y+1.86,zb+.5,.7,.04,.55,0x8a6a48,1);
  table(I,x1-1.1,y,zf-1.25,.75,.75);chair(I,x1-1.1,y,zf-.65,0);chair(I,x1-1.1,y,zf-1.85,PI);ramen(I,x1-1.1,y+.77,zf-1.25);
  poster(I,INSIGN.beer,-x1+.16,y+1.55,zf-1,PI/2)},
 barber(I,{x1,zb,zf,y}){const n=2;for(let i=0;i<n;i++){const u=-x1+1.25+i*1.6,z=zb+1.15;
   I.tube([u,y,z],[u,y+.08,z],.32,.32,0xc9cdd0,15,14);I.tube([u,y+.08,z],[u,y+.4,z],.07,.07,0xc9cdd0,15,8);I.box(u,y+.4,z,.56,.16,.55,0x8a1a1a,14);I.box(u,y+.56,z+.27,.52,.66,.13,0x8a1a1a,14);I.box(u,y+1.24,z+.28,.26,.2,.1,0x8a1a1a,14);for(const s of[-.32,.32]){I.box(u+s,y+.72,z,.09,.07,.48,0x3a2a2a,15);I.box(u+s,y+.52,z+.1,.04,.2,.04,0xc9cdd0,15)}I.box(u,y+.18,z-.42,.34,.04,.2,0xc9cdd0,15);
   act(u,y+1,z,'理髪の椅子に座る',sitAt(u,y+.06,z,0),2);
   I.box(u,y+1.02,zb+.17,.9,1.05,.02,0x8fb0bc,7);for(const s of[-.47,.47])I.box(u+s,y+.99,zb+.18,.05,1.11,.03,0x6a4428,1);for(const h of[.99,2.07])I.box(u,y+h,zb+.18,.99,.05,.03,0x6a4428,1);
   I.box(u,y+.8,zb+.34,1.2,.07,.38,0xf2f2ee,15);I.tube([u-.25,y+.87,zb+.34],[u-.25,y+.9,zb+.34],.15,.17,0xf8f8f8,15,12);for(let k=0;k<4;k++)bottle(I,u+.12+k*.11,y+.87,zb+.28,pick([0x3aa0c8,0xe8a0b0,0x60a048,0xd8b030],k),.2,.035);wall(u-.6,zb+.1,u+.6,zb+.55,y,y+.9)}
  /* waiting corner */
  shopBench(I,I,x1-.5,zf-1.6,.5,0x2f5c7a);I.box(x1-.5,y+.33,zf-1.6,.48,.12,1.5,0x2f5c7a,14);wall(x1-.75,zf-2.35,x1-.25,zf-.85,y,y+.5);act(x1-.5,y+.8,zf-1.6,'待合の長椅子に座る',sitAt(x1-.5,y,zf-1.6,PI/2),2);
  shelves(I,x1-.34,y,zb+1,1.1,-PI/2,[.35,.7,1.05],.07,(a,b,c,i)=>I.box(a,b,c,.22,.28,.05,pick([0xd8382a,0x2a68b8,0xe8b020,0x3a8a48,0xf0e8d8],i),0));
  clock(I,x1-1.4,y+2.15,zb+.16);poster(I,INSIGN.hair,-x1+.16,y+1.6,zf-1.3,PI/2);poster(I,INSIGN.fes,x1-.16,y+1.75,zf-1.6,-PI/2,.45,.6);fan(I,-x1+.4,y,zf-.55)},
 denki(I,{x1,zb,zf,y}){for(let i=0;i<4;i++){const u=-x1+.8+i*.75;I.box(u,y,zb+.5,.7,.5,.55,0x7a5a3a,1);tv(I,u,y+.5,zb+.5,1.05);tv(I,u,y+1.35,zb+.4,.8);I.box(u,y+1.3,zb+.32,.74,.04,.4,0x7a5a3a,1)}wall(-x1,zb,-x1+3.4,zb+.85,y,y+1.3);
  for(const[u,h,c]of[[x1-.55,1.7,0xeef2f4],[x1-1.25,1.45,0x8ac0c8]]){I.box(u,y,zb+.5,.62,h,.6,c,15);I.box(u,y+h*.66,zb+.81,.6,.015,.01,0x55585c,0);for(const k of[h*.4,h*.75])I.box(u+.2,y+k,zb+.82,.035,.24,.03,0x9aa0a4,15)}wall(x1-1.6,zb,x1-.2,zb+.85,y,y+1.7);
  for(let i=0;i<2;i++){const z=zb+1.6+i*.75;I.box(x1-.5,y,z,.6,.86,.62,0xf2f4f4,15);I.tube([x1-.5,y+.86,z],[x1-.5,y+.9,z],.24,.24,0x9aa0a4,15,14);I.box(x1-.72,y+.86,z,.08,.08,.5,0x5a6a74,15)}wall(x1-.85,zb+1.25,x1-.15,zb+2.75,y,y+.9);
  for(let i=0;i<3;i++)fan(I,-x1+.45,y,zb+1.5+i*.55);wall(-x1,zb+1.25,-x1+.75,zb+2.9,y,y+1.2);
  table(I,0,y,zf-1.6,1.3,.65,0xd8d4c4,.62);for(let i=0;i<3;i++){const u=-.42+i*.42;I.box(u,y+.67,zf-1.6,.34,.14,.2,pick([0xc8382c,0x2a2c30,0xc9cdd0],i),15);for(const s of[-.09,.09])I.tube([u+s,y+.74,zf-1.5],[u+s,y+.74,zf-1.49],.05,.05,0x111111,0,10);I.tube([u,y+.81,zf-1.6],[u+.1,y+1.08,zf-1.6],.005,.005,0xc9cdd0,15,3)}
  poster(I,INSIGN.tv,.9,y+1.85,zb+.16,0,.6,.75);poster(I,INSIGN.tv,-x1+.16,y+1.75,zf-.8,PI/2)},
 tofu(I,{x1,zb,zf,y}){for(const u of[-x1+1.15,-x1+2.85]){I.box(u,y,zb+.65,1.5,.72,.75,0xb8bcc0,15);I.box(u,y+.72,zb+.65,1.4,.015,.66,0x8ac8d8,7);for(let i=0;i<10;i++)I.box(u-.5+(i%5)*.25,y+.72,zb+.48+floor(i/5)*.32,.17,.07,.2,0xfbf8ec,0);for(const s of[-.74,.74])I.box(u+s,y+.72,zb+.65,.03,.12,.75,0xc9cdd0,15);
   I.tube([u,y+1.3,zb+.16],[u,y+1.25,zb+.5],.022,.022,0xc8b070,15,6);I.tube([u,y+1.25,zb+.5],[u,y+.75,zb+.52],.01,.008,0xbfe4f0,6,5);wall(u-.75,zb+.25,u+.75,zb+1.05,y,y+.8)}
  I.box(x1-.6,y,zb+.6,.8,.85,.7,0x8a8e92,15);I.box(x1-.6,y+.85,zb+.6,.66,.02,.56,0xc89020,7);for(let i=0;i<5;i++)I.box(x1-.82+i*.11,y+.87,zb+.5+(i%2)*.18,.09,.035,.14,0xd8a030,0);I.box(x1-.6,y+1.75,zb+.5,.95,.3,.6,0x9aa0a4,15);wall(x1-1,zb,x1-.2,zb+.95,y,y+1);
  counter(I,x1-1,y,zf-1.4,1.3,.6,0x9a7a54,.85);for(let i=0;i<3;i++){I.box(x1-1.45+i*.42,y+.85,zf-1.4,.34,.05,.4,0xc9cdd0,15);for(let k=0;k<6;k++)I.blob(x1-1.55+i*.42+(k%2)*.14,y+.94,zf-1.52+floor(k/2)*.11,.055,.035,.05,pick([0xd89830,0xc8862a,0xfaf6e8],i),15,.2,6)}
  shelves(I,-x1+.34,y,zf-1.7,1.5,PI/2,[.45,.95,1.4],.2,boxes(I,[0xf2efe6,0xe8e0c8],.17,.18,.24));poster(I,INSIGN.milk,x1-.16,y+1.6,zf-1.3,-PI/2);clock(I,0,y+2.15,zb+.16)},
 rice(I,{x1,zb,zf,y}){for(let k=0;k<4;k++)for(let i=0;i<6-k;i++){const u=-x1+.6+i*.55+k*.27,h=y+k*.28;I.box(u,h,zb+.6,.5,.27,.7,pick([0xc8a468,0xbc965c,0xd0ae74],i+k),14);if(k<1||i%2)board(I,u,h+.14,zb+.97,.2,.24,SHOPART.rice,0,false)}wall(-x1,zb,-x1+3.65,zb+1,y,y+1.2);
  /* rice polishing machine */
  I.box(x1-.65,y,zb+.6,.75,1.15,.65,0x3a7a6a,15);I.tube([x1-.65,y+1.15,zb+.6],[x1-.65,y+1.7,zb+.6],.14,.38,0x4a8a7a,15,12);I.tube([x1-.65,y+.75,zb+.92],[x1-.65,y+.55,zb+1.08],.07,.1,0xc9cdd0,15,8);I.box(x1-.65,y+.9,zb+.93,.3,.12,.01,0xf2e8c8,0);wall(x1-1.05,zb,x1-.25,zb+1.1,y,y+1.6);
  counter(I,x1-.95,y,zf-1.5,1.2,.6,0x8a6a48,.85);I.box(x1-1.2,y+.85,zf-1.5,.34,.1,.3,0x3a5a8a,15);I.tube([x1-1.2,y+.95,zf-1.5],[x1-1.2,y+1.07,zf-1.5],.04,.04,0xc9cdd0,15,8);I.tube([x1-1.2,y+1.07,zf-1.5],[x1-1.2,y+1.09,zf-1.5],.17,.17,0xc9cdd0,15,14);register(I,x1-.65,y+.85,zf-1.5);
  for(let i=0;i<3;i++){const z=zf-2.4+i*.55;I.tube([-x1+.55,y,z],[-x1+.55,y+.55,z],.25,.27,0x8a6238,1,14);I.blob(-x1+.55,y+.55,z,.23,.09,.23,pick([0xf6f2e4,0xe8d8a8,0xa86a3a],i),14,.15,8)}wall(-x1,zf-2.7,-x1+.85,zf-1,y,y+.7);
  poster(I,INSIGN.rice,.6,y+1.8,zb+.16,0,.6,.75);clock(I,-.5,y+2.15,zb+.16)},
 goods(I,{x1,zb,zf,y}){shelves(I,-x1*.32,y,zb+.34,x1*1.25,0,[.3,.75,1.2,1.65],.17,boxes(I,[0xd8382a,0xe8b020,0x2a68b8,0x3a8a48,0xf0e8d8,0xe86a9a],.14,.24,.18));drinkCase(I,x1-.85,y,zb+.46,1.25);
  shelves(I,-x1+.34,y,.05,2.4,PI/2,[.35,.8,1.25],.18,jars(I));
  shelves(I,.25,y,-.15,1.5,0,[.3,.72],.16,boxes(I,[0xe8d030,0xc82820,0xf4f4f0,0x2a88a8,0xe87818],.13,.2,.2),0xc8a878);
  /* ice chest */
  I.box(x1-.85,y,zf-1.5,1,.8,.65,0xf2f6f8,15);I.box(x1-.85,y+.8,zf-1.5,.9,.015,.56,0x8ac8e0,7);for(let i=0;i<8;i++)I.box(x1-1.16+(i%4)*.21,y+.72,zf-1.63+floor(i/4)*.24,.15,.07,.1,pick([0xe84a6a,0x4a8ad8,0xf0c030,0x60b060],i),0);board(I,x1-.85,y+.4,zf-1.16,.4,.42,SHOPART.ice,0,false);wall(x1-1.35,zf-1.85,x1-.35,zf-1.15,y,y+.85);
  counter(I,x1-.65,y,zf-2.7,.7,.55);register(I,x1-.65,y+.95,zf-2.7);poster(I,INSIGN.fes,x1-.16,y+1.75,zf-1,-PI/2);poster(I,INSIGN.milk,-x1+.16,y+1.85,zf-.8,PI/2,.4,.52);clock(I,x1-1.9,y+2.2,zb+.16)},
 books(I,{x1,zb,zf,y}){const spine=(a,b,c,i)=>I.box(a,b,c,abs(a)>x1-.6?.22:.055,.24+(i%4)*.02,abs(a)>x1-.6?.055:.22,pick([0xa83028,0x2a4a7a,0xd8c8a0,0x3a6a48,0xe8e4d8,0x7a4a8a],i*5),0);
  shelves(I,0,y,zb+.34,2*x1-1,0,[.15,.52,.89,1.26,1.63],.065,spine);for(const s of[-1,1])shelves(I,s*(x1-.34),y,-.2,2.4,-s*PI/2,[.15,.52,.89,1.26],.065,spine);
  table(I,-.2,y,-.1,1.5,.8,0x9a7a54,.6);for(let i=0;i<5;i++)for(let k=0;k<2;k++)I.box(-.75+i*.28,y+.65,-.28+k*.36,.22,.05+(i+k)%3*.02,.3,pick([0xe84a4a,0x4a8ad8,0xf0c030,0x60b060,0xf4f0e8],i+k*2),0);
  counter(I,x1-1.1,y,zf-1.2,.9,.55);register(I,x1-1.1,y+.95,zf-1.2);clock(I,0,y+2.25,zb+.16);fan(I,-x1+.45,y,zf-.6)},
 cycle(I,{x1,zb,zf,y}){shelves(I,0,y,zb+.34,2*x1-1.4,0,[.4,1.0],.3,(a,b,c,i)=>{for(let k=0;k<12;k++){const t=k/12*PI*2,u=(k+1)/12*PI*2;I.tube([a+cos(t)*.13,b+.14+sin(t)*.13,c],[a+cos(u)*.13,b+.14+sin(u)*.13,c],.025,.025,0x17181a,0,4)}});
  /* repair stand: a frameless wheel set, pegboard of spanners */
  I.box(-x1+.17,y+.9,-.2,.03,1,1.8,0xc8a878,1);for(let i=0;i<7;i++){const z=-1+i*.26;I.box(-x1+.21,y+1.2+(i%3)*.08,z,.025,.4,.04,0xaab0b4,15);I.box(-x1+.21,y+1.58+(i%3)*.08,z,.025,.07,.1,0xaab0b4,15)}
  counter(I,-x1+.6,y,-.2,.6,1.6,0x5a6a74,.82);for(let i=0;i<5;i++)I.box(-x1+.6+(i%2)*.15-.07,y+.82,-.8+i*.3,.14,.08,.16,pick([0xc8281c,0x2a58a8,0x8a8e92],i),15);
  I.tube([x1-.8,y,.1],[x1-.8,y+1,.1],.03,.03,0x3a3e42,4,6);I.tube([x1-.8,y,.1],[x1-.8,y+.03,.1],.26,.26,0x3a3e42,4,10);
  const[bx,bz]=[x1-.75,-.5];for(const[a,b]of[[bx,bz]]){const[wx,wz]=toW(a,b);addVehicle('bike',wx,wz,F.a,0x2a58a8).y=F.y+y}
  poster(I,INSIGN.fes,x1-.16,y+1.75,zf-1,-PI/2);clock(I,0,y+2.2,zb+.16)}};
function fitShop(I,trade,name,dim){inSigns();
 if(name.includes('そば'))FIT.noodle(I,dim,true);else if(trade=='ramen')FIT.noodle(I,dim,false);else if(name.includes('書店'))FIT.books(I,dim);else if(name.includes('自転車'))FIT.cycle(I,dim);else FIT[trade](I,dim)}
/* 駅前食堂: tables, the serving hatch and the kitchen behind it */
function fitDiner(I,{x1,zb,zf,y,H}){inSigns();const hz=zb+1.5;
 counter(I,-1,y,hz,2*x1-3,.45,0x6a4428,1.05);for(const u of[-x1+.3,-1,x1-2.4])I.box(u,y+1.05,hz,.1,H-1.1,.12,0x4a3020,1);I.box(-1,y+1.95,hz,2*x1-3,.14,.14,0x4a3020,1);
 noren(I,-1,y+1.5,hz+.1,2.6,.45,SHOPART.noren);
 I.box(-1,y,zb+.5,2*x1-3,.86,.6,0xc0c4c8,15);for(const u of[-2.4,-1.5,-.4]){I.tube([u,y+.86,zb+.5],[u,y+1.15,zb+.5],.2,.2,0xaab0b4,15,12);I.blob(u,y+1.3,zb+.5,.1,.08,.1,0xeeeeea,0,.5,6)}
 for(let i=0;i<9;i++)poster(I,INSIGN.strips[i+3],-2.8+i*.46,y+2.35,hz+.12,0,.18,.65);
 for(const[u,z]of[[-x1+1.3,.3],[-x1+1.3,zf-1.3],[x1-1.4,.2]]){table(I,u,y,z,1.1,.75);for(const a of[-.28,.28]){chair(I,u+a,y,z+.62,0);chair(I,u+a,y,z-.62,PI)}
  plate(I,u-.28,y+.77,z,.13);foods(I,u+.25,y+.77,z,abs(floor(u*3+z))%4);bottle(I,u,y+.77,z-.18,0x5a1a0a,.16,.03);I.tube([u+.06,y+.77,z+.2],[u+.06,y+.87,z+.2],.03,.035,0x8ac8e8,15,8)}
 shelves(I,x1-.34,y,zb+1,1.2,-PI/2,[.9,1.35],.2,jars(I));drinkCase(I,x1-.75,y,zb+.5,1.1);
 tv(I,-x1+.5,y+1.95,zb+1.9,.9);I.box(-x1+.5,y+1.91,zb+1.9,.65,.04,.5,0x8a6a48,1);fan(I,x1-.45,y,zf-1.4);clock(I,x1-2,y+2.3,zb+.16);
 poster(I,INSIGN.beer,-x1+.16,y+1.6,zf-1.4,PI/2);poster(I,INSIGN.fes,x1-.16,y+1.75,zf-2,-PI/2)}
/* お酒・食品 なつや */
function fitGrocer(I,{x1,zb,zf,y}){inSigns();
 shelves(I,-1.4,y,zb+.34,4.6,0,[.35,.85,1.35,1.85],.14,bottles(I,[0x3a6a3a,0x5a3a18,0x28486a,0x8ac8e8],.34,.05));drinkCase(I,2,y,zb+.46,1.3);drinkCase(I,3.35,y,zb+.46,1.3);
 for(const[u,c]of[[-1.9,[0xd8382a,0xe8b020,0x2a68b8,0xf0e8d8]],[.3,[0xe8d030,0xc82820,0x3a8a48,0xe86a9a]]])shelves(I,u,y,-.25,1.7,0,[.3,.72,1.12],.17,boxes(I,c,.14,.22,.2),0xc8a878);
 /* vegetable stand */
 for(let r=0;r<2;r++)for(let i=0;i<5;i++){const u=-x1+.65,z=-1+i*.52,h=y+.35+r*.32,o=r*-.22;I.box(u+o,h,z,.42,.16,.46,0x9a7a48,1);for(let k=0;k<6;k++)I.blob(u+o-.1+(k%2)*.2,h+.2,z-.14+floor(k/2)*.14,.08,.07,.07,pick([0xd83a2a,0x4a8a30,0xe8a020,0x6a3a7a,0xe8d8a0],i+r*2),15,.15,6)}I.box(-x1+.6,y,.05,.55,.35,2.6,0x8a6a48,1);wall(-x1,-1.35,-x1+.95,1.4,y,y+.8);
 counter(I,x1-1.1,y,.6,.65,1.4);register(I,x1-1.1,y+.95,.4);for(let i=0;i<3;i++){const z=.75+i*.2;jars(I)(x1-1.1,y+.95,z,i)}
 I.box(x1-.7,y,zf-1.2,.9,.8,.6,0xf2f6f8,15);I.box(x1-.7,y+.8,zf-1.2,.8,.015,.5,0x8ac8e0,7);board(I,x1-.7,y+.4,zf-.89,.4,.42,SHOPART.ice,0,false);wall(x1-1.15,zf-1.5,x1-.25,zf-.9,y,y+.85);
 poster(I,INSIGN.beer,-x1+.16,y+1.7,zf-1,PI/2);poster(I,INSIGN.fes,x1-.16,y+1.7,zf-2,-PI/2);clock(I,.6,y+2.5,zb+.16)}
