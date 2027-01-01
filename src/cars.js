/* ---------- cars: original designs, built from side profiles (+z is the nose) ---------- */
const CARC=[0xe8eae6,0xb9bec2,0x2f4a6a,0x8a2a2a,0xd8d0b0,0x3a5a48,0x222428,0x9fc0c8];
const KEIC=[0x8fd0c2,0x8fd0c2,0xe4ded0,0xd9a8a0,0x8fb4d0],MINIC=[0xc3d43a,0xc3d43a,0x5a6e4a,0xc8b48a,0xb8482c];
/* quad whose lit side faces `out` */
function face(g,p,out,col,m=15){const[a,b,c]=p,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],d=(u[1]*v[2]-u[2]*v[1])*out[0]+(u[2]*v[0]-u[0]*v[2])*out[1]+(u[0]*v[1]-u[1]*v[0])*out[2],q=d<0?[p[0],p[3],p[2],p[1]]:p;g.quad(...q,typeof col=='number'?hex(col):col,m)}
/* extrude a convex side profile [z,y] across the width; `ins` narrows the top (tumblehome) */
function prism(g,pr,w,col,m=15,ins=0){const ys=pr.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),hx=y=>w/2-ins*(y-y0)/(y1-y0||1),P=(s,[z,y])=>[s*hx(y),y,z],cz=pr.reduce((t,p)=>t+p[0],0)/pr.length,cy=pr.reduce((t,p)=>t+p[1],0)/pr.length,C=hex(col);
 for(let i=0;i<pr.length;i++){const a=pr[i],b=pr[(i+1)%pr.length];let ny=-(b[0]-a[0]),nz=b[1]-a[1];if(ny*((a[1]+b[1])/2-cy)+nz*((a[0]+b[0])/2-cz)<0){ny=-ny;nz=-nz}face(g,[P(-1,a),P(1,a),P(1,b),P(-1,b)],[0,ny,nz],C,m)}
 for(const s of[-1,1])for(let i=1;i<pr.length-1;i++)face(g,[P(s,pr[0]),P(s,pr[i]),P(s,pr[i+1]),P(s,pr[i+1])],[s,0,0],C,m)}
function wheel(g,D,s,x,z,r){const DK=0x17181a,SV=0xc9cdd1,o=x+.2;g.tube([s*x,r,z],[s*o,r,z],r,r,DK,0,16);g.tube([s*o,r,z],[s*(o+.012),r,z],r,r*.66,DK,0,16);g.tube([s*(o+.012),r,z],[s*(o+.02),r,z],r*.66,.002,SV,15,16);
 for(let i=0;i<6;i++){const a=i/6*PI*2;D.tube([s*(o+.022),r+sin(a)*r*.2,z+cos(a)*r*.2],[s*(o+.022),r+sin(a)*r*.56,z+cos(a)*r*.56],.025,.032,0x4a4e54,15,5)}D.tube([s*(o+.012),r,z],[s*(o+.045),r,z],r*.15,r*.08,SV,15,8)}
/* wheel arch trim following the tyre */
function arch(g,s,x,z,r,col,th){const C=hex(col),P=(a,rr_,k)=>[s*(x+k),r+sin(a)*rr_,z+cos(a)*rr_];for(let i=0;i<6;i++){const a=i/6*PI,b=(i+1)/6*PI;face(g,[P(a,r+.04,.02),P(b,r+.04,.02),P(b,r+.04+th,.02),P(a,r+.04+th,.02)],[s,0,0],C);face(g,[P(a,r+.04+th,-.06),P(b,r+.04+th,-.06),P(b,r+.04+th,.02),P(a,r+.04+th,.02)],[0,1,0],C)}}
/* tall sliding-door kei wagon, white roof */
function keiWagon(g,D,C){const W=1.48,h=W/2,WH=0xf3f2ec,GL=0x435660,DK=0x222528,CH=0xd4d8dc,r=.29,wz=1.13;
 prism(g,[[-1.66,.3],[1.58,.3],[1.71,.48],[1.69,.82],[1.52,.98],[1.15,1.07],[-1.69,1.07]],W,C,15,.01);
 prism(g,[[-1.66,1.07],[1.12,1.07],[.78,1.66],[-1.62,1.66]],W-.1,GL,7,.05);
 prism(g,[[-1.68,1.66],[.84,1.66],[.72,1.76],[.4,1.82],[-1.5,1.82],[-1.66,1.76]],W-.06,WH,15,.07);
 for(const s of[-1,1]){const x=s*(h-.065);
  g.tube([s*(h-.05),1.06,1.13],[s*(h-.085),1.67,.78],.045,.04,C,15,6);
  for(const[z,w]of[[.34,.08],[-.55,.07],[-1.52,.24]])g.box(x,1.06,z,.04,.62,w,C,15);
  g.box(s*(h-.012),.62,-.35,.012,.018,1.9,0x5a7a76,15);D.box(s*(h+.004),.4,.34,.008,.66,.014,DK,15);D.box(s*(h+.004),.4,-.56,.008,.66,.014,DK,15);for(const z of[.16,-.38])D.box(s*(h+.012),.9,z,.02,.045,.17,CH,15);
  for(const z of[-wz,wz]){arch(g,s,h,z,r,0x2c3034,.05);wheel(g,D,s,h-.17,z,r)}
  g.box(s*(h+.06),1.06,1.06,.12,.04,.05,DK,15);g.box(s*(h+.14),1.04,1.05,.11,.17,.13,C,15);
  /* lamps */
  g.box(s*.5,.76,1.69,.36,.15,.05,CH,15);g.box(s*.52,.785,1.72,.26,.1,.02,0xfff6da,7);D.box(s*.37,.79,1.73,.05,.08,.02,0xe8a020,15);
  g.box(s*(h-.09),.72,-1.69,.11,.5,.04,0xb82020,15)}
 g.box(0,.77,1.69,.62,.15,.04,DK,15);for(let k=0;k<3;k++)D.box(0,.79+k*.045,1.72,.6,.014,.012,CH,15);
 g.box(0,.34,1.67,1.22,.2,.1,C,15);g.box(0,.36,1.72,.72,.13,.03,DK,15);g.box(0,.38,1.745,.33,.165,.01,0xe8d830,15);
 g.box(0,.34,-1.69,1.36,.2,.06,0x9aa0a4,15);g.box(0,.56,-1.72,.33,.165,.012,0xe8d830,15);D.box(0,1.0,-1.71,.5,.045,.02,CH,15);D.tube([-.05,1.12,-1.72],[.36,1.3,-1.7],.01,.01,DK,4,4)}
/* small upright off-roader: flat panels, round lamps, spare on the back */
function miniOff(g,D,C){const W=1.4,h=W/2,GL=0x3f525c,DK=0x1d1f21,CH=0xc9cdd1,r=.36,wz=1.08;
 prism(g,[[-1.55,.48],[1.54,.48],[1.56,1.04],[1.48,1.1],[-1.55,1.14]],W,C);
 g.box(0,.34,0,W-.24,.2,3,DK,15);g.box(0,1.1,.98,.98,.06,.94,C,15);
 prism(g,[[-1.5,1.12],[.52,1.12],[.4,1.66],[-1.5,1.66]],W-.08,GL,7,.03);
 prism(g,[[-1.55,1.66],[.47,1.66],[.4,1.79],[-1.52,1.8]],W-.04,C,15,.04);
 for(const s of[-1,1]){const x=s*(h-.055);
  g.tube([s*(h-.05),1.11,.52],[s*(h-.065),1.67,.4],.045,.045,C,15,4);
  for(const[z,w]of[[-.36,.09],[-1.42,.2]])g.box(x,1.11,z,.04,.56,w,C,15);
  D.box(s*(h+.004),.55,-.36,.008,.56,.014,DK,15);D.box(s*(h+.004),.55,.5,.008,.56,.014,DK,15);D.box(s*(h+.014),.94,-.2,.022,.045,.16,DK,15);D.box(s*(h-.01),1.8,-.55,.04,.03,1.85,DK,15);
  for(const z of[-wz,wz]){arch(g,s,h+.05,z,r,DK,.11);wheel(g,D,s,h-.14,z,r)}
  g.box(s*(h+.03),.44,0,.16,.07,1.16,DK,15);
  g.box(s*(h+.05),1.12,.48,.1,.04,.05,DK,15);g.box(s*(h+.12),1.12,.47,.08,.24,.14,DK,15);
  /* round lamps in dark bezels */
  g.tube([s*.47,.87,1.55],[s*.47,.87,1.59],.15,.14,DK,4,16);g.tube([s*.47,.87,1.59],[s*.47,.87,1.605],.105,.002,0xfff4d0,7,16);
  g.box(s*.55,.66,1.565,.16,.075,.02,0xe8a020,15);g.box(s*.5,.66,-1.57,.2,.12,.03,0xb82020,15)}
 g.box(0,.76,1.55,.6,.23,.04,DK,15);for(let k=0;k<3;k++)g.box(0,.79+k*.066,1.575,.54,.024,.015,CH,15);
 g.box(0,.44,1.6,1.46,.2,.16,DK,15);g.box(0,.47,1.69,.33,.165,.01,0xe8d830,15);g.box(0,.44,-1.62,1.4,.18,.14,DK,15);g.box(.4,.64,-1.6,.33,.165,.012,0xe8d830,15);
 g.tube([-.14,1.03,-1.55],[-.14,1.03,-1.76],.34,.34,DK,0,16);g.tube([-.14,1.03,-1.76],[-.14,1.03,-1.8],.34,.22,DK,0,16);g.tube([-.14,1.03,-1.8],[-.14,1.03,-1.81],.22,.002,0x8a9094,15,16)}
/* Natsukage taxi: a three-box saloon of the period in its own green livery */
function taxi(x,z,a){raise(x,z,a,ground(x,z),g=>{const D=dtl(),W=1.62,h=W/2,GR=0x12903a,WH=0xf2f1ea,YE=0xffc814,DK=0x17191b,CH=0xd2d6da,GL=0x466068,r=.32;
 prism(g,[[-2.14,.36],[2.14,.36],[2.18,.62],[2.12,.86],[.88,.98],[-1.34,.99],[-2.1,.95],[-2.18,.66]],W,GR,15,.02);
 prism(g,[[-1.38,.98],[.9,.98],[.28,1.45],[-.92,1.45]],W-.12,GL,7,.07);
 prism(g,[[-.98,1.45],[.32,1.45],[.18,1.52],[-.82,1.52]],W-.24,GR,15,.04);
 for(const s of[-1,1]){const S=p=>[s*(h+.004),p[1],p[0]],side=(pts,col)=>face(g,pts.map(S),[s,0,0],col);
  /* window frames, white band, slanted yellow flashes along the sill */
  g.tube([s*(h-.06),.98,.9],[s*(h-.13),1.46,.28],.035,.03,GR,15,5);g.tube([s*(h-.06),.98,-1.36],[s*(h-.13),1.46,-.9],.07,.06,GR,15,5);g.box(s*(h-.095),.98,-.24,.035,.47,.09,DK,15);
  side([[-2.12,.72],[2.1,.72],[2.08,.85],[-2.08,.88]],WH);side([[-1.05,.38],[.75,.38],[.75,.48],[-1.05,.48]],YE);
  for(const k of[-.95,-.35,.25]){const q=[[k,.48],[k+.34,.48],[k+.12,.72],[k-.22,.72]].map(p=>[s*(h+.006),p[1],p[0]]);face(g,q,[s,0,0],YE)}
  g.box(s*(h+.012),.56,0,.02,.06,2.4,DK,15);for(const k of[.86,-.24,-1.18])D.box(s*(h+.009),.42,k,.008,.54,.014,DK,15);for(const k of[-.02,-1])D.box(s*(h+.016),.8,k,.025,.035,.17,CH,15);
  for(const k of[-1.38,1.36]){arch(g,s,h,k,r,DK,.04);wheel(g,D,s,h-.17,k,r)}
  /* mirrors out on the front wings */
  g.tube([s*(h-.14),.9,1.6],[s*(h-.03),1.08,1.6],.018,.018,DK,15,5);g.box(s*(h-.01),1.05,1.6,.15,.09,.1,CH,15);
  g.box(s*.6,.66,2.15,.34,.17,.07,0xeef2f0,7);D.box(s*.74,.68,2.19,.08,.12,.01,0xe8a020,15);g.box(s*.62,.66,-2.17,.3,.17,.05,0xb82020,15);
  g.box(s*.45,1.52,-.3,.14,.08,.14,0xf09018,6)}
 g.box(0,.63,2.17,.76,.24,.04,CH,15);for(let k=0;k<5;k++)D.box(0,.655+k*.044,2.195,.72,.016,.01,DK,15);
 for(const k of[-2.16,2.16])g.box(0,.34,k,W+.03,.24,.16,DK,15);g.box(0,.38,2.245,.33,.165,.01,0x2a7a50,15);g.box(0,.38,-2.245,.33,.165,.01,0x2a7a50,15);
 /* roof lamp */
 g.box(0,1.52,-.3,.44,.05,.2,GR,15);g.box(0,1.57,-.3,.38,.19,.15,0xf6f4e6,6);const t=sign(['夏影'],120,60,'#f6f4e6','#147a3c',42);for(const[k,rt]of[[-.222,0],[-.378,PI]])board(g,0,1.665,k,.34,.16,t,rt,false);
 const n=sign(['夏影タクシー'],300,50,'#f2f1ea','#b02820',38);for(const s of[-1,1])board(D,s*(h+.018),.795,1.35,.7,.11,n,s*PI/2,false);
 wall(-h,-2.2,h,2.2,0,1.5)})}
function car(x,z,a,type,col){const y=ground(x,z);if(MODELS.car){raise(x,z,a,y,()=>{model('car',1.7,type=='kei'||type=='mini'?3.4:4.3,()=>wall(-.8,-1.8,.8,1.8,0,1.5))});return}
 if(type=='kei'&&col==null&&rnd()<.4)type='mini';
 raise(x,z,a,y,g=>{const D=dtl();if(type=='kei'||type=='mini'){const m=type=='mini',L=3.4,W=1.5;(m?miniOff:keiWagon)(g,D,col??(m?MINIC:KEIC)[floor(rnd()*5)]);wall(-W/2,-L/2,W/2,L/2,0,1.5);return}
  const C=col??CARC[floor(rnd()*CARC.length)],DK=0x1a1c1e,GL=0x3a4a54,[W,L]=type=='sedan'?[1.62,4.2]:[1.66,4.3];
 g.box(0,.32,0,W,.46,L,C,15);g.box(0,.24,0,W-.06,.12,L-.2,DK,4);
 const cz=type=='sedan'?-.15:-.55,cl=type=='sedan'?2.05:2.9,ch=.58;
 g.box(0,.78,cz,W-.14,ch*.78,cl,GL,7);g.box(0,.78+ch*.78,cz-.04,W-.12,ch*.22,cl-.32,C,15);
 for(const s of[-1,1])for(const k of[-.5,0,.5])g.box(s*(W/2-.07),.78,cz+k*(cl-.08),.07,ch*.8,.09,C,15);
 for(const s of[-1,1])for(const k of[-.33,.33]){const wx=s*(W/2-.1),wz=k*L;g.tube([wx,.3,wz],[wx+s*.14,.3,wz],.3,.3,DK,0,12);g.tube([wx+s*.14,.3,wz],[wx+s*.16,.3,wz],.17,.17,0xc4c8cc,15,10);g.tube([wx+s*.02,.3,wz],[wx+s*.12,.3,wz],.3,.001,DK,0,12)}
 for(const s of[-1,1]){g.box(s*W*.33,.58,L/2,.3,.14,.04,0xfff4d0,7);g.box(s*W*.36,.58,-L/2,.18,.22,.04,0xb82020,15);g.box(s*(W/2+.08),.9,cz+cl/2-.05,.14,.12,.08,DK,4)}
 g.box(0,.42,L/2+.01,W*.5,.14,.04,DK,4);g.box(0,.36,L/2+.04,.34,.17,.02,0xe8d830,15);g.box(0,.36,-L/2-.04,.34,.17,.02,0xe8d830,15);
 wall(-W/2,-L/2,W/2,L/2,0,1.5)})}
