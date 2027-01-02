/* ---------- terrain ---------- */
const RS=[-330,5,335].map(x=>[x,40+sin(x/170)*22]);
const railZ=x=>{if(x<=RS[0][0]+26)return RS[0][1];for(let i=0;i<2;i++){const a=RS[i],b=RS[i+1];if(x<b[0]+26){if(x<=a[0]+26)return a[1];return lerp(a[1],b[1],smooth(a[0]+26,b[0]-26,x))}}return RS[2][1]};
const rk=z=>8*smooth(-290,-180,z),riverX=z=>-170+sin(z/90)*24+sin(z/37)*5-rk(z),riverD=(x,z)=>abs(x-riverX(z))-rk(z);
const waterY=z=>z>-200?-.55:z>-300?-.55+(-200-z)*.03:20+(-300-z)*.02;
const SUM=[300,-335,132];
function segDist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return[hypot(x-a[0]-dx*t,z-a[1]-dz*t),t]}
/* mountain ridge lines: x0,z0,crest0, x1,z1,crest1, half width */
const RIDGES=[[300,-335,132,440,-430,168,200],[300,-335,132,190,-440,96,170],[-330,-190,82,-240,-440,142,170],[-480,-80,66,-400,210,118,180],[-270,350,84,90,450,56,190],[230,330,100,490,130,76,180],[-90,-340,62,100,-440,128,175],[-242,-210,52,-236,-340,84,85],[430,-120,70,520,-300,150,190],[60,330,30,-30,480,110,170]];
const POND={x:8,z:277,a:15,b:7.5,y:0};const TSTEP=3.5,TS2=2.2,tanada=()=>0;
/* where the hillside town is cut into stone-walled terraces */
const terraceMask=()=>0;
const southMask=()=>0;
/* the southern slope is quantised into level steps */
function natural0(x,z){const h=rawLand(x,z),m=southMask(x,z);if(!m)return h;const q=h/TS2,k=floor(q);return lerp(h,TS2*(k+smooth(.9,1,q-k)),m)}
/* 0 = ringed by hills, 1 = the open plain to the south and south-west */
const openAt=(x,z)=>{const R=hypot(x,z);return smooth(.3,.72,(z*.92-x*.3)/(R+1))*smooth(140,290,R)};
function rawLand(x,z){
 const ax=abs(x),op=openAt(x,z);
 /* a broad flat basin floor; low hills begin well behind the town */
 let h=10*smooth(-118,-235,z+9*sin(x/47))*(1-smooth(140,290,ax))+(fbm(x*.021,z*.021)-.5)*7*smooth(-112,-170,z)*(1-smooth(200,300,ax));
 h+=10*Math.pow(max(0,1-hypot(x+40,z+150)/52),.7)+6*smooth(250,330,z)*(1-op);
 /* terraced fields to the south */
 h+=tanada(x,z);
 h+=(fbm(x*.016+2,z*.016)-.3)*9*smooth(-188,-240,x);
 /* mountains: rounded domes and soft ridges */
 let m=0;const warp=1+(fbm(x*.011,z*.011)-.47)*.6;
 for(const r of RIDGES){const[d,k]=segDist(x,z,r,[r[3],r[4]]),q=1-d*warp/(r[6]*1.08);if(q>0){const v=lerp(r[2],r[5],k)*Math.pow(q*q*(3-2*q),.92)*(.9+.2*fbm(x*.008+9,z*.008));m=m>v?m+v*v/(m*4+1)*.3:v+m*m/(v*4+1)*.3}}
 h+=m*(1-op);h*=1-op*.85;
 /* level ground for the paddies beyond the south town */
 h*=1-smooth(118,146,z)*(1-smooth(212,244,z))*smooth(-150,-122,x)*(1-smooth(228,262,x));
 const R=hypot(x*.9,z),far=smooth(470,860,R)*(1-op);if(far>0)h+=far*(30+105*smooth(.32,.72,fbm(x*.0042+3,z*.0042))+45*fbm(x*.008,z*.008));
 /* only a low blue line of hills on the open horizon */
 h+=op*smooth(1000,1350,R)*(18+55*fbm(x*.004+7,z*.004));
 const rd=riverD(x,z);h+=16*smooth(-220,-320,z)*smooth(14,75,rd)*(1-smooth(90,220,rd));
 const md=hypot(x-SUM[0],z-SUM[1]);if(md<300){const sw=(-(x-SUM[0])*.64+(z-SUM[1])*.77)/(md+.01),k=lerp(.34,.58,smooth(.45,.85,sw));h=min(h,131.6-max(0,md-15)*k+smooth(150,295,md)*520);if(md<22)h=lerp(h,132,1-smooth(11,22,md))}
 return h}
function natural(x,z){const h=natural0(x,z),m=terraceMask(x,z);if(!m)return h;const f=h/TSTEP,n=floor(f);return lerp(h,TSTEP*(n+smooth(.91,1,f-n)),m)}
const railFlat=(h,x,z)=>{if(abs(x)<525){const rz=abs(z-railZ(x));h=lerp(h,0,1-smooth(9,30,rz));let s=0;for(const sx of[-330,5,335])s=max(s,(1-smooth(26,48,abs(x-sx)))*(1-smooth(16,32,abs(z-railZ(x)+4))));h=lerp(h,0,s)}return h};
const riverCut=(h,x,z)=>{if(z<265&&z>-345){const rd=riverD(x,z),R=34+max(0,-215-z)*.55;if(rd<R){const w=waterY(z),bank=rd<9?w-1.6+smooth(5,9,rd)*.9:lerp(w-.7,w+1.1,smooth(9,15,rd));h=lerp(h,lerp(bank,h,smooth(14,R,rd)),smooth(-345,-285,z))}}return h};

/* ---------- road network ---------- */
const roads=[],segHash=new Map(),pads=[],flights=[];
/* kind: a=asphalt, g=gravel, t=trail */
function roadAt(x,z){const list=segHash.get((floor(x/16)+64)*1000+floor(z/16)+64);let best=1e9,h=0,r=null;if(list)for(const s of list){const[d,t]=segDist(x,z,s.a,s.b),e=d-s.r.w/2;if(e<best){best=e;h=lerp(s.a[2],s.b[2],t);r=s.r}}return[best,h,r]}
let padCore=null;
function padAt(x,z,h){padCore=null;for(const p of pads){const dx=x-p.x,dz=z-p.z;if(abs(dx)>18||abs(dz)>18)continue;const lx=abs(dx*p.c-dz*p.s)-p.hw,lz=abs(dx*p.s+dz*p.c)-p.hd,d=hypot(max(lx,0),max(lz,0)),e=p.sharp?2:2.6;if(d<e)h=lerp(p.y,h,smooth(.3,e,d));if(d<.5&&p.sharp)padCore=p}return h}
function carved(x,z){let h=railFlat(natural(x,z),x,z);const[d,rh]=roadAt(x,z);if(d<9)h=lerp(rh,h,smooth(1.3,8.5,d));return h}
function height(x,z){let h=railFlat(natural(x,z),x,z);if(z>255&&z<300&&abs(x-POND.x)<30){if(!POND.y)POND.y=floor(rawLand(POND.x,POND.z)/TS2)*TS2+.6;const q=hypot((x-POND.x)/POND.a,(z-POND.z)/POND.b);if(q<1.02)h=POND.y-1;else if(q<1.6)h=lerp(POND.y+.35,h,smooth(1.18,1.6,q))}const[d,rh]=roadAt(x,z);if(pads.length)h=padAt(x,z,h);if(d<9&&!(padCore&&d>.5))h=lerp(rh,h,smooth(1.3,d<1.3?8.5:(terraceMask(x,z)>.5||(z>112&&abs(x)<184))?(z>112?2.4:4.2):7,d));h=riverCut(h,x,z);
 for(const q of flights){const dx=x-q.x,dz=z-q.z;if(abs(dx)>16||abs(dz)>16)continue;const u=dx*q.c-dz*q.s-q.u,v=dx*q.s+dz*q.c;if(abs(u)<1.25&&roadAt(x,z)[0]>.25&&v>q.top-.6&&v<q.v1){const y=lerp(q.y1,q.y0,clamp((v-q.top)/(q.v1-q.top),0,1))-q.sink;h=lerp(y,h,smooth(.95,1.25,abs(u)))}}
 if(x>386&&x<480){const rz=abs(z-railZ(x));h=max(h,17*smooth(387,390,x)*(1-smooth(14,44,rz))*(1-smooth(440,480,x)))}return h}
function addRoad(pts,w,kind='a',opt={}){
 /* Catmull-Rom through the control points for natural curves */
 const P=[],fix=[];for(let i=0;i<pts.length-1;i++){const p0=pts[max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[min(pts.length-1,i+2)],n=Math.ceil(hypot(p2[0]-p1[0],p2[1]-p1[1])/3);
  for(let k=0;k<n;k++){const t=k/n,cr=j=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t*t*t);P.push([cr(0),cr(1)]);const ya=p1[2],yb=p2[2];fix.push(k==0&&ya!=null?ya:ya!=null&&yb!=null&&opt.profile?lerp(ya,yb,t):null)}}
 const e=pts[pts.length-1];P.push([e[0],e[1]]);fix.push(e[2]??null);
 const n=P.length,hs=P.map((p,i)=>{if(fix[i]!=null)return fix[i];const[d,rh]=roadAt(p[0],p[1]);return d<.5?rh:carved(p[0],p[1])});
 const pin=P.map((p,i)=>fix[i]!=null||roadAt(p[0],p[1])[0]<.5||abs(p[1]-railZ(p[0]))<6);
 for(let it=0;it<40;it++)for(let i=1;i<n-1;i++)if(!pin[i])hs[i]=(hs[i-1]+hs[i]*2+hs[i+1])/4;
 const g=opt.grade||.24;for(let it=0;it<6;it++){for(let i=1;i<n;i++)if(!pin[i]){const m=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])*g;hs[i]=clamp(hs[i],hs[i-1]-m,hs[i-1]+m)}for(let i=n-2;i>=0;i--)if(!pin[i]){const m=hypot(P[i][0]-P[i+1][0],P[i][1]-P[i+1][1])*g;hs[i]=clamp(hs[i],hs[i+1]-m,hs[i+1]+m)}}
 const r={pts:P.map((p,i)=>[p[0],p[1],hs[i]]),w,kind,opt};roads.push(r);
 for(let i=0;i<n-1;i++){const a=r.pts[i],b=r.pts[i+1],s={a,b,r},pad=w/2+9;for(let X=floor((min(a[0],b[0])-pad)/16);X<=floor((max(a[0],b[0])+pad)/16);X++)for(let Z=floor((min(a[1],b[1])-pad)/16);Z<=floor((max(a[1],b[1])+pad)/16);Z++){const k=(X+64)*1000+Z+64;let l=segHash.get(k);if(!l)segHash.set(k,l=[]);l.push(s)}}
 return r}
const nearRoad=(x,z,pad)=>roadAt(x,z)[0]<pad;
const TRAIL=[[76,-128],[104,-158],[140,-166],[190,-176],[228,-163],[252,-201],[214,-222],[214,-247],[172,-266],[186,-300],[216,-316],[252,-292],[292,-300],[341,-259],[378,-298],[356,-336],[340,-345],[318,-344],[302,-333,132]];
let BR,SHRINE_Y;
function defineRoads(){
 const bx=z=>riverX(z),E=z=>bx(z)+15.6+rk(z),W=z=>bx(z)-15.6-rk(z),y1=.35,y2=waterY(-112)+1.6;BR=[[4,y1],[-112,y2],[152,y1]];
 /* valley main road, crossing the river */
 addRoad([[E(4),4,y1],[-100,6],[-70,5],[-44,5],[-8,6],[26,4],[58,3],[100,3],[150,2],[198,-4],[250,12],[300,14],[352,22]],6,'a',{line:true});
 addRoad([[-134,150],[E(152),152,y1]],2.4,'g');addRoad([[W(152),152,y1],[W(152)-12,156],[W(152)-30,176],[W(152)-26,208]],2.4,'g');
 addRoad([[W(4),4,y1],[-215,14],[-262,0],[-300,22],[-332,24]],3.6,'a');
 /* station front and crossing to the fields */
 addRoad([[26,4],[38,22],[40,40,0],[41,58,0],[34,78],[38,104],[24,128],[30,160],[16,196],[34,228],[20,262]],5,'a',{line:true,shops:true});
 townRoads(E);
 /* riverside road and gorge path */
 addRoad([[E(4),4,y1],[-147,-18],[-150,-44],[-142,-70],[-150,-112,y2],[-146,-150],[-152,-190],[-146,-215],[-150,-258]],2.4,'g');
 addRoad([[-100,-32],[-142,-70]],1.8,'g');
 addRoad([[E(4),4,y1],[-142,24],[-137,60],[-131,100],[-134,150],[-118,190]],2.4,'g');
 /* west bank: old forest shrine */
 addRoad([[-150,-112,y2],[E(-112),-112,y2]],1.8,'g');addRoad([[W(-112),-112,y2],[W(-112)-5,-112],[-233,-106],[-240,-126],[-230,-148],[-252,-164]],1.8,'t',{grade:.3});
 /* stone stairway up to the shrine */
 SHRINE_Y=carved(-40,-130)+.5;addRoad([[-40,-88,carved(-40,-88)],[-40,-126,SHRINE_Y]],3.6,'g',{profile:true,grade:1});
 farmRoads(E);
}
/* cached height grid */
const G=2,GN=481,GH=new Float32Array(GN*GN);
function bakeHeight(){for(let j=0;j<GN;j++)for(let i=0;i<GN;i++)GH[j*GN+i]=height(i*G-480,j*G-480)}
function ground(x,z){const fx=(x+480)/G,fz=(z+480)/G,i=floor(fx),j=floor(fz);if(i<0||j<0||i>=GN-1||j>=GN-1)return height(x,z);
 const u=fx-i,v=fz-j,a=GH[j*GN+i],b=GH[j*GN+i+1],c=GH[(j+1)*GN+i],d=GH[(j+1)*GN+i+1];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}

/* ---------- world containers ---------- */
const CH=48,chunks=new Map(),fineChunks=new Map(),fines=[];
const geoAt=(x,z)=>{const k=floor(x/CH)+','+floor(z/CH);let g=chunks.get(k);if(!g)chunks.set(k,g=new Geo(true));return g};
/* rails, slats, rafters: kept apart and drawn only when near (x,z are local inside raise) */
const fineAt=(x,z)=>{const[a,b]=toW(x,z),k=floor(a/32)+','+floor(b/32);let g=fineChunks.get(k);if(!g)fineChunks.set(k,g=new Geo());return g};
const walls=[],floors=[],circles=[],acts=[],doors=[],lamps=[],water=new Geo(),footprints=[];
const toW=(x,z)=>F?[F.x+x*F.c+z*F.s,F.z-x*F.s+z*F.c]:[x,z];
const loc=(f,x,z)=>f?[(x-f.x)*f.c-(z-f.z)*f.s,(x-f.x)*f.s+(z-f.z)*f.c]:[x,z];
const wall=(x0,z0,x1,z1,y0,y1)=>{const b=F?F.y:0,w={x0:min(x0,x1),x1:max(x0,x1),z0:min(z0,z1),z1:max(z0,z1),y0:y0+b,y1:y1+b,f:F};walls.push(w);return w};
const floorBox=(x0,z0,x1,z1,y)=>floors.push({x0,x1,z0,z1,y:y+(F?F.y:0),f:F});
const onFloor=(f,x,z,pad=0)=>{const[a,b]=loc(f.f,x,z);return a>=f.x0-pad&&a<=f.x1+pad&&b>=f.z0-pad&&b<=f.z1+pad};
const act=(x,y,z,label,fn,range=3.2)=>{const[wx,wz]=toW(x,z),a={x:wx,y:y+(F?F.y:0),z:wz,label,fn,range};acts.push(a);return a};
const lamp=(x,y,z,k)=>{const[wx,wz]=toW(x,z);lamps.push([wx,y+(F?F.y:0),wz,k])};
const circle=(x,z,r)=>{const[a,b]=toW(x,z);circles.push([a,b,r])};
const solid=(g,x,y,z,w,h,d,col,m)=>{g.box(x,y,z,w,h,d,col,m);wall(x-w/2,z-d/2,x+w/2,z+d/2,y,y+h)};
const sitAt=(x,y,z,a)=>{const[wx,wz]=toW(x,z),wy=y+(F?F.y:0),wa=a+(F?F.a:0);return()=>player.sit(wx,wy,wz,wa)};

/* ---------- sign atlas ---------- */
const AT=document.createElement('canvas');AT.width=1024;AT.height=6144;const A=AT.getContext('2d');let ax=0,ay=0,arow=0;
function sign(lines,w,h,bg,fg,size,vert){if(ax+w>1024){ax=0;ay+=arow+4;arow=0}const x=ax,y=ay;ax+=w+4;arow=max(arow,h);
 A.fillStyle=bg;A.fillRect(x,y,w,h);A.fillStyle=fg;A.textAlign='center';A.textBaseline='middle';const face=fontFor(lines.join(''));A.font=face?`${size}px "${face}","Hiragino Sans",sans-serif`:`bold ${size}px "Shippori Mincho","Hiragino Mincho ProN",serif`;
 if(vert)[...lines[0]].forEach((c,i,a)=>A.fillText(c,x+w/2,y+h/2+(i-(a.length-1)/2)*size*1.1));else lines.forEach((t,i)=>A.fillText(t,x+w/2,y+h/2+(i-(lines.length-1)/2)*size*1.25,w-8));
 for(let i=0;i<w*h/160;i++){A.fillStyle=`rgba(110,60,25,${rnd()*.3})`;A.fillRect(x+rnd()*w,y+rnd()*rnd()*h,2,rr(2,8))}
 const H=AT.height;return[[x/1024,(y+h)/H],[(x+w)/1024,(y+h)/H],[(x+w)/1024,y/H],[x/1024,y/H]]}
function board(g,x,y,z,w,h,uv,a=0,both=true){const c=cos(a),s=sin(a),P=(i,j,o)=>[x+i*w/2*c+o*s,y+j*h/2,z-i*w/2*s+o*c];
 g.quad(P(-1,-1,.03),P(1,-1,.03),P(1,1,.03),P(-1,1,.03),[1,1,1],13,uv);if(both)g.quad(P(1,-1,-.03),P(-1,-1,-.03),P(-1,1,-.03),P(1,1,-.03),[1,1,1],13,uv)}
function panel(title,text,btns,art){const p=$('panel');p.innerHTML='';p.classList.toggle('tt',!!art);const h=document.createElement('h3');h.textContent=title;const t=document.createElement('pre');t.textContent=text;p.append(h,...(art?[art]:[]),t);
 for(const[l,f]of[...(btns||[]),['閉じる',()=>{}]]){const b=document.createElement('button');b.textContent=l;b.style.marginRight='8px';b.onclick=()=>{p.hidden=true;f()};p.append(b)}p.hidden=false;$('menu').hidden=true}
let toastT;function toast(s){const t=$('toast');t.textContent=s;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,4000)}

/* ---------- doors ---------- */
function door(x,y,z,w,h){const g=new Geo(),keep=F;F=null;g.box(0,0,0,w,.5,.07,0x6b4a30,1);for(const s of[-w/2+.05,0,w/2-.05])g.box(s,.5,0,.09,h-.5,.07,0x6b4a30,1);for(const yy of[h-.08,h*.6,.5])g.box(0,yy,0,w,.07,.075,0x6b4a30,1);g.box(0,.55,0,w-.12,h-.65,.025,0x9fb4ae,7);g.box(w*.36,h*.45,0,.04,.14,.12,0x333333,4);F=keep;
 const[wx,wz]=toW(x,z),d={x:wx,y:y+(F?F.y:0),z:wz,a:F?F.a:0,w,open:0,to:0,m:g.mesh(),wl:wall(x-w/2,z-.1,x+w/2,z+.1,y,y+h)};d.top=d.wl.y1;doors.push(d);
 act(x,y+1.2,z,'戸を開ける',function(){d.to=d.to?0:1;this.label=d.to?'戸を閉める':'戸を開ける';audio.door()});return d}

function closedDoor(g,x,y,z,w,h){g.box(x,y,z,w,.5,.07,0x6b4a30,1);for(const s of[-w/2+.05,0,w/2-.05])g.box(x+s,y+.5,z,.09,h-.5,.07,0x6b4a30,1);for(const yy of[h-.08,h*.6,.5])g.box(x,y+yy,z,w,.07,.075,0x6b4a30,1);g.box(x,y+.55,z,w-.12,h-.65,.025,0x9fb4ae,7);g.box(x+w*.36,y+h*.45,z+.04,.04,.14,.06,0x333333,4);wall(x-w/2,z-.1,x+w/2,z+.1,y,y+h)}

/* ---------- buildings (local frame: front faces +z, origin at centre of the lot) ---------- */
const WALLC=[0xd9d0bc,0x7c5c40,0xc7bda6,0x5f4636,0xe4e1d6,0xa9a596,0x9fa8a6,0xcbb28c],ROOFC=[0x707a86,0x66625f,0x9a5040,0x527066,0x80848c,0x55688a];
function roof(g,w,d,y,style,rc,m=2){const ov=.75,x0=-w/2-ov,x1=w/2+ov,z=d/2+ov,ry=y+d*(style=='new'?.2:.3),ey=y-.12,hip=style=='hip'?min(w*.28,d*.45):0,rx0=x0+hip+(hip?ov:0),rx1=x1-hip-(hip?ov:0);
 for(const k of[-1,1]){const ez=k*z;g.quad([x0,ey,ez],[x1,ey,ez],[rx1,ry,0],[rx0,ry,0],rc,m);g.quad([x0,ey-.13,ez],[rx0,ry-.13,0],[rx1,ry-.13,0],[x1,ey-.13,ez],[.35,.27,.19],1);
  g.quad([x0,ey-.13,ez],[x1,ey-.13,ez],[x1,ey,ez],[x0,ey,ez],rc.map(v=>v*.65),m);
  g.tube([x0,ey-.12,ez+k*.06],[x1,ey-.12,ez+k*.06],.07,.07,0x8b8f8c,4,6);
  for(let px=x0+.3;px<x1;px+=.55)g.tube([px,y+.02,k*(d/2-.1)],[px,ey-.1,ez-k*.05],.045,.045,0x6a5038,1,4);
  if(m==2)for(let px=x0+.1;px<x1;px+=.5){const t=hip?clamp(min(px-x0,x1-px)/(rx0-x0),0,1):1;g.tube([px,ey+.02,ez],[px,lerp(ey,ry,t)+.03,ez*(1-t)],.055,.055,rc,2,4)}}
 for(const px of[-w/2+.1,w/2-.1]){g.tube([px,y-.15,d/2+ov+.06],[px,.3,d/2+.1],.045,.045,0x8b8f8c,4,5)}
 g.tube([rx0,ry+.09,0],[rx1,ry+.09,0],.17,.17,rc.map(v=>v*.8),m,8);
 if(hip){for(const[a,b,s]of[[x0,rx0,-1],[x1,rx1,1]]){g.tri([a,ey,z*s],[a,ey,-z*s],[b,ry,0],rc,m);g.tri([a,ey-.13,z*s],[b,ry-.13,0],[a,ey-.13,-z*s],[.3,.22,.15],1);for(const k of[-1,1])g.tube([a,ey+.05,k*z],[b,ry+.08,0],.11,.11,rc.map(v=>v*.8),m,6)}}
 return ry}
function house(w,d,type,opt={}){const g=opt.g,tin=type=='tin',old=type=='old'||tin&&rnd()<.6,ab=type=='ruin',two=type=='new'||type=='mortar',flat=type=='new',shop=type=='shop';
 const TIN=[0x8a4a3a,0x4a6a80,0x7a8084,0x9a5a40,0x5a7268],wc=hex(opt.wall||(ab?0x77705f:tin&&rnd()<.45?[0x8a9aa0,0x6f8894,0x8a7a66,0xa8aca4][floor(rnd()*4)]:WALLC[floor(rnd()*WALLC.length)])),wm=tin&&rnd()<.5?4:(old&&rnd()<.6)||ab?1:10,rc=hex(opt.roof||(tin?TIN[floor(rnd()*TIN.length)]:ROOFC[floor(rnd()*ROOFC.length)])),H=two?5.3:2.8,y=.42;
 const x0=-w/2,x1=w/2,fz=d/2,bz=-d/2,trim=flat?0xd8d8d2:0x4a3424;
 /* footing and stone retaining base */
 g.box(0,-3.4,0,w+.35,3.4+y-.02,d+.35,0x9c978c,3);for(let px=x0+.8;px<x1;px+=1.5)g.box(px,.1,fz+.18,.4,.2,.02,0x222222,4);
 g.box(0,y,0,w-.2,.02,d-.2,shop?0x8d8a82:ab?0x6a5c42:0xa8a070,shop?3:1);floorBox(x0,bz,x1,fz,y+.02);
 const wb=(px,pz,ww,dd,y0=y,hh=H)=>{g.box(px,y0,pz,ww,hh,dd,wc,wm);wall(px-ww/2,pz-dd/2,px+ww/2,pz+dd/2,y0,y0+hh)};
 const glass=(px,yy,pz,ww,hh,alongX,shutter)=>{const t=(a,b,c,D,e,m=1,col=trim)=>alongX?g.box(px+a,b,pz,c,D,e,col,m):g.box(px,b,pz+a,e,D,c,col,m);
  t(0,yy,ww,hh,.03,7,0x90a8ac);for(const s of[-ww/2,0,ww/2])t(s,yy-.04,.07,hh+.08,.19);for(const h of[0,hh*.66,hh])t(0,yy+h-.04,ww+.1,.07,.21);
  if(shutter){t(ww/2+.34,yy-.06,.62,hh+.14,.2,1,0x6e543c);t(0,yy+hh+.08,ww+.3,.1,.34,4,0x6f7672)}};
 const win=(px,pz,alongX,len,face)=>{const s=1.7,side=(len-s)/2;for(const k of[-1,1])alongX?wb(px+k*(s/2+side/2),pz,side,.14):wb(px,pz+k*(s/2+side/2),.14,side);
  const sill=alongX?[s,.14]:[.14,s];wb(px,pz,...sill,y,.9);g.box(px,y+2.1,pz,sill[0],H-2.1,sill[1],wc,wm);glass(px,y+.9,pz,s,1.2,alongX,old);wall(px-sill[0]/2,pz-sill[1]/2,px+sill[0]/2,pz+sill[1]/2,y,y+H);
  if(two){const q=alongX?[px,pz+face*.09]:[px+face*.09,pz];g.box(q[0],y+3.4,q[1],alongX?1.5:.05,1.1,alongX?.05:1.5,0x90a8ac,7);g.box(q[0],y+3.35,q[1],alongX?1.6:.1,.06,alongX?.1:1.6,0xd8d8d2,4)}};
 if(!ab)occluder(0,y,0,w,H,d);
 win(x0,0,false,d,-1);win(x1,0,false,d,1);win(0,bz,true,w,-1);
 /* front */
 const dw=1.5,dx=-w*.22,r0=dx+dw/2,rw=x1-r0;wb((x0+dx-dw/2)/2,fz,dx-dw/2-x0,.14);wb(r0+.25,fz,.5,.14);wb(x1-.25,fz,.5,.14);wb(r0+rw/2,fz,rw-1,.14,y,.55);g.box(r0+rw/2,y+2.2,fz,rw-1,H-2.2,.14,wc,wm);
 glass(r0+rw/2,y+.6,fz,rw-1,1.55,true,old);wall(r0,fz-.1,x1,fz+.1,y,y+H);g.box(dx,y+2.15,fz,dw,H-2.15,.14,wc,wm);
 if(!ab)closedDoor(g,dx,y,fz+.11,dw,2.15);else{closedDoor(g,dx,y,fz+.02,dw,2.15);g.box(dx+.5,y,fz+.5,1.3,.06,.9,0x5a4430,1,.6);g.tube([r0+.4,y+.5,fz+.1],[x1-.4,y+2.1,fz+.1],.06,.06,0x6a5438,1,4)}
 for(const px of[x0,x1])for(const pz of[bz,fz])g.box(px,0,pz,.18,y+H,.18,trim,1);g.box(0,y+H-.18,fz+.02,w+.1,.18,.16,trim,1);
 if(!ab){g.box(dx,y+2.3,fz+.55,dw+.7,.07,1,rc,2);for(const s of[-1,1])g.tube([dx+s*.95,y+1.9,fz+.08],[dx+s*.95,y+2.32,fz+.9],.035,.035,trim,4,4);g.box(dx+dw/2+.2,y+1.75,fz+.14,.18,.24,.14,0xffe0a0,8);lamp(dx+.8,y+1.8,fz+.6,.7)}
 /* steps */
 g.box(dx,-.3,fz+.45,1.7,.52,.55,0x9c978c,11);floorBox(dx-.85,fz-.05,dx+.85,fz+.72,.22);g.box(dx,-.3,fz+.95,1.3,.38,.45,0x8d897e,11);floorBox(dx-.65,fz+.72,dx+.65,fz+1.18,.08);
 /* roof(s) */
 const style=flat?'new':(opt.hip??(old&&w>9))?'hip':'gable',ry=roof(g,w,d,y+H,style,ab?[.3,.22,.17]:rc,flat||tin||ab?4:2);
 if(tin&&!ab)for(let px=x0-.6;px<x1+.7;px+=.34)for(const k of[-1,1])g.tube([px,y+H-.09,k*(d/2+.75)],[px,ry+.03,0],.022,.022,rc,4,3);
 if(style!='hip')for(const px of[x0,x1]){g.tri([px,y+H,bz],[px,y+H,fz],[px,ry-.14,0],wc,wm);g.box(px+(px<0?-.03:.03),y+H+.25,0,.06,.45,.6,0x3a3a36,4)}
 if(two){g.box(0,y+2.75,fz+.62,w-.4,.14,1.2,0xbfbcb4,3);for(let px=x0+.3;px<=x1-.3;px+=.22)g.tube([px,y+2.9,fz+1.18],[px,y+3.85,fz+1.18],.02,.02,0xc8ccc8,4,4);g.tube([x0+.2,y+3.88,fz+1.18],[x1-.2,y+3.88,fz+1.18],.05,.05,0xc8ccc8,4,6);
  for(const px of[-w*.22,w*.22]){g.box(px,y+3.3,fz+.09,1.5,1.3,.05,0x90a8ac,7);g.box(px,y+3.26,fz+.1,1.6,.07,.1,0xd8d8d2,4);g.box(px,y+3.3,fz+.12,.06,1.3,.04,0xd8d8d2,4)}}
 /* services: AC unit, pipes, meter, vent */
 if(!ab&&!old||rnd()<.4){g.box(x1+.4,.1,-d*.2,.38,.6,.85,0xd9dbd4,15);g.tube([x1+.6,.4,-d*.2-.1],[x1+.6,.4,-d*.2+.01],.22,.22,0x44484a,4,10);g.tube([x1+.3,.7,-d*.2+.35],[x1+.08,y+1.9,-d*.2+.35],.03,.03,0xc8c8c0,0,5);g.tube([x1+.08,y+1.9,-d*.2+.35],[x1+.08,y+2.4,-d*.2+.35],.03,.03,0xc8c8c0,0,5)}
 g.box(x0-.12,y+1.3,d*.28,.12,.35,.25,0xb8bab4,15);g.tube([x0-.1,0,d*.28],[x0-.1,y+1.3,d*.28],.025,.025,0x777777,4,4);
 g.tube([x0-.05,y+2.3,-d*.3],[x0-.3,y+2.3,-d*.3],.09,.09,0x9aa09c,4,8);
 /* porch */
 if(old&&!ab){g.box(r0+rw/2,y-.14,fz+.62,rw,.12,1.1,0x8a6238,1);floorBox(r0,fz,x1,fz+1.17,y-.02);for(let px=r0+.2;px<=x1;px+=1.6)g.box(px,-.3,fz+1.05,.12,y+.18,.12,0x6b4a30,1)}
 if(shop)act(dx,y+1.2,fz+.3,'店先の張り紙',()=>panel(opt.name||'みどり商店','本日はお休みです。\nご用の方は裏の勝手口へ。\n\n「暑いので、裏の井戸水でラムネを冷やしています」'));
 /* garden */
 if(!ab&&!shop){for(let k=0;k<5;k++){const px=r0+.3+k*.42,pz=fz+1.45;g.tube([px,0,pz],[px,.28,pz],.12,.17,0xa2553a,3,8);for(let q=0;q<6;q++)card(g,px+rr(-.1,.1),.4+rr(0,.2),pz+rr(-.1,.1),rr(.13,.2),hex(0x6f9c3c),20);if(k%2)for(let q=0;q<4;q++)g.blob(px+rr(-.15,.15),.6+rr(0,.1),pz+rr(-.15,.15),.045,.045,.045,[0xe8548a,0xf5d33c,0x8f6bd8,0xffffff][floor(rnd()*4)],0,0,5)}}
 if(opt.laundry){const lx=x1+.75;for(const s of[-1.6,1.6])g.tube([lx,-.6,s],[lx,1.9,s],.05,.05,0x9aa0a0,4);g.tube([lx,1.82,-1.6],[lx,1.82,1.6],.025,.025,0xc8b070,0);
  [0xffffff,0x6f9fd0,0xf2e8d8,0xd97d6a,0xffffff].forEach((c,i)=>{const q=-1.4+i*.57,len=rr(.5,1),C=hex(c);g.tri([lx,1.8,q],[lx,1.8,q+.48],[lx,1.8-len,q+.48],C,14,[[0,0],[1,0],[1,1]]);g.tri([lx,1.8,q],[lx,1.8-len,q+.48],[lx,1.8-len,q],C,14,[[0,0],[1,1],[0,1]])})}}
/* storehouse */
function kura(g,look){const W=look?[0xe6e2d6,0x6a5a4c,0xc8b088,0xf0ece4,0x8a8a86,0xd8c8a8][look.col]:0xe6e2d6,R=look?look.roof:0x50565e,B=look&&look.shape?0x6a4a34:0x4a4e54;g.box(0,-3,0,4.3,3.3,4.3,0x8d897e,11);solid(g,0,.3,0,4,3.6,4,W,10);occluder(0,.3,0,4,3.6,4);g.box(0,.3,0,4.12,1.1,4.12,B,3);g.box(0,.3,2.06,1.2,2,.08,0x3a2a1c,1);g.box(0,2.7,2.05,.7,.6,.1,0x2a2a2a,4);roof(g,4,4,3.9,'gable',hex(R));for(const px of[-2,2])g.tri([px,3.9,-2],[px,3.9,2],[px,4.95,0],hex(W),10)}
/* place a building: pad the lot, then run the builder in its own frame */
const lots=[];
function reserve(x,z,a,hw,hd,y){const p={x,z,a,c:cos(a),s:sin(a),hw,hd,y};pads.push(p);return p}
const boxHit=(a,b)=>{const dx=b.x-a.x,dz=b.z-a.z;for(const[c,s]of[[a.c,a.s],[a.s,-a.c],[b.c,b.s],[b.s,-b.c]]){const ax=c,az=-s,ext=p=>abs(p.c*ax-p.s*az)*p.hw+abs(p.s*ax+p.c*az)*p.hd;if(abs(dx*ax+dz*az)>ext(a)+ext(b))return false}return true};
function lotFree(x,z,a,hw,hd){const c=cos(a),s=sin(a);for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){const u=i/5*hw,v=j/5*hd,px=x+u*c+v*s,pz=z-u*s+v*c;if(roadAt(px,pz)[0]<.12||abs(pz-railZ(px))<6.5||riverD(px,pz)<(pz<-180?50:19)||canalDist(px,pz)<.2||hypot((px-POND.x)/(POND.a+4),(pz-POND.z)/(POND.b+4))<1)return false}
 const me={x,z,c,s,hw:hw+.15,hd:hd+.15};return!pads.some(p=>boxHit(me,p))}
function plan(){
 const at=(kind,x,z,a,w,d,opt={})=>{const y=0;reserve(x,z,a,w/2+.6,d/2+1.5,y);lots.push({kind,x,z,a,w,d,y,opt,hw:w/2+.6,hd:d/2+1.5})};
 at('shop',-18.5,21,PI/2,9,7,{name:'みどり商店',wall:0x7c5c40,roof:0x3f5550});
 at('diner',28,21,-PI/2,8,6.5,{name:'駅前食堂 はるや',wall:0xd9d0bc,roof:0x8a4434});
 at('ruin',258,-132,-2.2,8,6.5);
 planFarms();planStreets();
}
function raise(x,z,a,y,fn){const keep=F;F={x,y,z,a,c:cos(a),s:sin(a)};fn(geoAt(x,z));F=keep}
const parked=[],vegPlots=[],wallBits=[];
/* one run of retaining wall: a = lower end line, b = upper; blocks only when walking uphill */
function wallRun(x0,z0,x1,z1,nx,nz,bot0,bot1,top0,top1,mat=29,solidW=true){
 const mx=(x0+x1)/2,mz=(z0+z1)/2,g=geoAt(mx,mz),len=hypot(x1-x0,z1-z0),h=max(top0-bot0,top1-bot1),bat=min(.5,h*.18),col=mat==29?[.36,.35,.31]:[.34,.33,.3];
 const b0=[x0+nx*bat,bot0,z0+nz*bat],b1=[x1+nx*bat,bot1,z1+nz*bat],t1=[x1,top1,z1],t0=[x0,top0,z0],u=(x0+z0)*.7;
 g.quad(b0,b1,t1,t0,col,mat,[[u,bot0],[u+len,bot1],[u+len,top1],[u,top0]]);
 g.quad([x0,top0,z0],[x1,top1,z1],[x1-nx*.5,top1+.02,z1-nz*.5],[x0-nx*.5,top0+.02,z0-nz*.5],[.33,.33,.29],3);
 wallBits.push([mx+nx*(bat+.15),min(bot0,bot1)+.3,mz+nz*(bat+.15),mx-nx*.15,max(top0,top1),mz-nz*.15]);
 if(solidW){let a=atan2(-(z1-z0),x1-x0),flip=sin(a)*nx+cos(a)*nz<0;if(flip)a+=PI;const f={x:mx+nx*bat*.6,z:mz+nz*bat*.6,c:cos(a),s:sin(a)};
  walls.push({x0:-len/2-.1,x1:len/2+.1,z0:-.22,z1:.22,y0:min(bot0,bot1),y1:min(top0,top1),f,one:true})}}
/* contour-following terrace walls (marching squares over the unterraced slope) */
const STAIRX=[-112,-70,-22,24,66,112,160,205];
function buildTerraces(){terraceWalls(-140,230,-192,-20,(x,z)=>natural0(x,z)/TSTEP-.95,(x,z)=>terraceMask(x,z)>=.55)}
function terraceWalls(xa,xb,za,zb,level,keep){const S=2,done=new Set();for(let z=za;z<zb;z+=S)for(let x=xa;x<xb;x+=S){
  if(!keep(x+1,z+1))continue;
  const c=[[x,z],[x+S,z],[x+S,z+S],[x,z+S]],v=c.map(p=>level(...p)),lv=Math.floor(Math.max(...v));if(lv<=Math.min(...v))continue;
  const pts=[];for(let i=0;i<4;i++){const a=v[i]-lv,b=v[(i+1)%4]-lv;if((a<0)!=(b<0)){const t=a/(a-b);pts.push([lerp(c[i][0],c[(i+1)%4][0],t),lerp(c[i][1],c[(i+1)%4][1],t)])}}
  if(pts.length<2)continue;const[p,q]=pts,mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2;if(hypot(q[0]-p[0],q[1]-p[1])<.25)continue;
  let gx=level(mx+1,mz)-level(mx-1,mz),gz=level(mx,mz+1)-level(mx,mz-1);const gl_=hypot(gx,gz)||1,nx=-gx/gl_,nz=-gz/gl_;
  const sx=STAIRX.find(v=>abs(mx-v)<2.1);if(sx!=null){const key=sx+','+lv+','+za;if(!done.has(key)&&roadAt(mx,mz)[0]>2){done.add(key);const g=geoAt(mx,mz),a=atan2(nx,nz);for(let k=-7;k<=7;k++){const qx=mx+nx*k*.3,qz=mz+nz*k*.3;g.box(qx,ground(qx,qz)-.3,qz,1.7,.4,.3,k%2?0x9a968a:0x8c887c,3,a)}}continue}
  if(roadAt(mx+nx*.9,mz+nz*.9)[0]<.6||roadAt(mx,mz)[0]<.9||hypot(mx+40,mz+134)<16)continue;
  if(pads.some(o=>{const dx=mx-o.x,dz=mz-o.z;return abs(dx*o.c-dz*o.s)<o.hw+.3&&abs(dx*o.s+dz*o.c)<o.hd+.3}))continue;
  const side=p_=>({f:[p_[0]+nx*.95,p_[1]+nz*.95],bot:ground(p_[0]+nx*2.1,p_[1]+nz*2.1)-.25,top:ground(p_[0]-nx*1.5,p_[1]-nz*1.5)+.14});
  const A=side(p),B=side(q);if(max(A.top-A.bot,B.top-B.bot)<.9||max(A.top-A.bot,B.top-B.bot)>6)continue;
  wallRun(...A.f,...B.f,nx,nz,A.bot,B.bot,A.top,B.top,noise(mx*.05,mz*.05)>.62?3:29)}}
/* walls round a raised or sunken house lot, plus the steps up to it */
function lotEarthworks(L){const c=cos(L.a),s=sin(L.a),hw=L.w/2+(L.opt.laundry?2:.7),hd=L.d/2+1.5,W=(u,v)=>[L.x+u*c+v*s,L.z-u*s+v*c],dx=L.kind=='kura'?0:-L.w*.22,mat=rnd()<.7?29:3;
 const edge=(u0,v0,u1,v1,nu,nv,front)=>{const n=Math.ceil(hypot(u1-u0,v1-v0)/2);for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,ua=lerp(u0,u1,a),va=lerp(v0,v1,a),ub=lerp(u0,u1,b),vb=lerp(v0,v1,b);
    if(front&&L.lift&&min(ua,ub)<dx+1.05&&max(ua,ub)>dx-1.05)continue;
    const nx=nu*c+nv*s,nz=-nu*s+nv*c,p=W(ua+nu*.85,va+nv*.85),q=W(ub+nu*.85,vb+nv*.85),o=W((ua+ub)/2+nu*2.6,(va+vb)/2+nv*2.6),ho=ground(...o);
    if(roadAt((p[0]+q[0])/2,(p[1]+q[1])/2)[0]<.45)continue;
    if(L.y-ho>.7)wallRun(...p,...q,nx,nz,min(ho,ground(p[0]+nx*.6,p[1]+nz*.6))-.3,min(ho,ground(q[0]+nx*.6,q[1]+nz*.6))-.3,L.y+.12,L.y+.12,mat);
    else if(ho-L.y>.7){const P=W(ua+nu*.6,va+nv*.6),Q=W(ub+nu*.6,vb+nv*.6),top=min(ho,L.y+3.2)+.1;wallRun(...P,...Q,-nx,-nz,L.y-.3,L.y-.3,top,top,mat,false)}}};
 edge(-hw,hd,hw,hd,0,1,true);edge(-hw,-hd,hw,-hd,0,-1);edge(-hw,-hd,-hw,hd,-1,0);edge(hw,-hd,hw,hd,1,0);
 if(L.lift){const v0=hd-.2,v1=max(hd+1,L.off-L.half-.15),run=v1-hd-.3,low=min(L.road,...[0,.6,1.2,1.8].map(t=>ground(...W(dx,v1-t*min(1,run/2))))),foot=L.lift>0?low:L.road,n=Math.max(2,Math.ceil(abs(L.y-foot)/.27));
  raise(L.x,L.z,L.a,0,g=>{for(let i=0;i<n;i++){const y=foot+(L.y-foot)*(i+1)/(n+1),a=v1-(i+1)/n*run,b=v1-i/n*run;g.box(dx,y-2.6,(a+b)/2,1.6,2.6,b-a+.02,0xa29e93,3);floorBox(dx-.85,a-.04,dx+.85,b+.04,y)}
    g.box(dx,L.y-.6,(v0+v1-run)/2,1.6,.62,v1-run-v0,0x9c978c,3);floorBox(dx-.85,v0-.1,dx+.85,v1-run+.06,L.y+.02);
    for(const k of[-.82,.82]){g.tube([dx+k,foot+.95,v1],[dx+k,L.y+.95,v1-run],.035,.035,0x8a8f90,4,5);for(const t of[0,.5,1])g.tube([dx+k,lerp(foot,L.y,t)-.2,v1-run*t],[dx+k,lerp(foot,L.y,t)+.95,v1-run*t],.035,.035,0x8a8f90,4,5)}})}}
function buildHouses(){varyHouses();for(const L of lots){footprints.push({x:L.x,z:L.z,r:hypot(L.w,L.d)/2});raise(L.x,L.z,L.a,L.y,g=>L.kind=='kura'?kura(g,L.opt.look):L.kind=='heisei'?(model('heisei',L.w,L.d,y=>wall(-L.w/2,-L.d/2,L.w/2,L.d/2,y,y+6))||heisei(L)):L.kind=='shop'?shopHouse(L):L.kind=='diner'?diner(L):house(L.w,L.d,L.kind,{...L.opt,g}))}
 for(const L of lots){if(!L.hill)continue;lotEarthworks(L);
  raise(L.x,L.z,L.a,L.y,g=>{const k=rnd(),sx=L.w/2+.2;
   if(k<.3){/* shed */g.box(-L.w/2-.1,0,-L.d/2-.5,1.7,1.9,1.1,[0x7d8a92,0x8a7a62,0x6f7d70][floor(rnd()*3)],4);g.box(-L.w/2-.1,1.9,-L.d/2-.5,1.9,.08,1.35,0x8a5a48,4)}
   else if(k<.62){/* stacked things by the wall */for(let i=0;i<4;i++)g.box(sx+.15,i*.23,-L.d/4+rr(-.1,.1),.5,.2,1.2,0x8a6a48,1);g.tube([sx,.0,L.d/4],[sx,.8,L.d/4],.28,.28,0x3f6a9a,15,10)}})}
 /* parked kei cars beside some houses */
 let np=0;for(const L of lots){if(np>=7||L.lift||L.kind=='kura'||rnd()>.22)continue;const c=cos(L.a),s=sin(L.a),u=L.w/2+1.7,x=L.x+u*c,z=L.z-u*s;
  if(roadAt(x,z)[0]<1||abs(ground(x,z)-L.y)>.3||pads.some(p=>p.x!=L.x&&hypot(p.x-x,p.z-z)<hypot(p.hw,p.hd)+.5))continue;parked.push([x,z,L.a+PI/2]);circles.push([x+sin(L.a)*.8,z+cos(L.a)*.8,.8],[x-sin(L.a)*.8,z-cos(L.a)*.8,.8]);np++}}

/* ---------- street furniture ---------- */
function pole(x,z,note){if(roadAt(x,z)[0]<.5)return;const g=geoAt(x,z),y=ground(x,z);g.tube([x,y-.3,z],[x,y+8.5,z],.17,.11,0x8d877a,3);circles.push([x,z,.2]);g.box(x,y+7.8,z,1.7,.09,.09,0x4a4a48,4);g.box(x,y+7.2,z,1.2,.08,.08,0x4a4a48,4);
 for(const s of[-.75,-.35,.35,.75])g.tube([x+s,y+7.87,z],[x+s,y+8.05,z],.04,.03,0xe8e8e0);g.tube([x+.25,y+6.2,z],[x+.25,y+6.9,z],.22,.22,0x777d80,4);
 g.tube([x,y+6,z],[x+.9,y+6.2,z],.03,.03,0x555555,4);g.blob(x+1,y+6.1,z,.18,.1,.18,0xfff0c0,8,0);lamps.push([x+1,y+5.9,z,2.2]);
 if(note){board(g,x,y+1.7,z+.19,.3,.75,SG.note,0,false);act(x,y+1.7,z+.2,'電柱の貼り紙',()=>panel('町内のお知らせ','夏影神社 夏祭り\n八月二十四日 宵宮\n\n迷い猫「こむぎ」探しています。\n茶色で、鈴をつけています。'))}}
function wires(a,b){const g=geoAt(a[0],a[1]),ya=ground(...a),yb=ground(...b);for(const s of[-.75,.75,0]){let p;for(let i=0;i<=10;i++){const t=i/10,q=[lerp(a[0],b[0],t)+s,lerp(ya,yb,t)+(s?7.95:7.3)-sin(t*PI)*.5,lerp(a[1],b[1],t)];if(p)g.tube(p,q,.012,.012,0x1a1a1c,0,3);p=q}}}
function vending(x,z,a,y=0,col=0xc4202a){raise(x,z,a,y,g=>{const C=hex(col),dk=C.map(v=>v*.6),silver=0xc9ced2;g.box(.2,-.7,.05,2,.74,1.35,0x9a978d,3);
 for(const s of[-.42,.42])for(const k of[-.25,.25])g.box(s,-.1,k,.12,.18,.12,0x222222,4);
 g.box(0,.07,-.09,1.12,1.78,.58,C,15);for(const s of[-.535,.535])g.box(s,.07,.27,.05,1.78,.14,C,15);
 g.box(0,1.72,.27,1.04,.13,.14,C,15);board(g,0,1.785,.35,1,.1,SG.vhead,0,false);
 g.box(0,.86,.215,1.02,.86,.02,0xf4f8fa,6);
 const cols=[[0x1f6fbf,0xf4f4f4],[0x3a7d34,0xe8e2c0],[0x6a3a1c,0xd8b070],[0xe8a020,0xfff0d0],[0xd02c2c,0xffffff],[0x2a9ab0,0xffffff],[0x222a44,0xc8a850],[0xf0f0ea,0x2a6ac0],[0x8a2a6a,0xf0d0e8]];
 [1.43,1.16,.89].forEach((sy,row)=>{g.box(0,sy-.035,.27,1.02,.03,.13,silver,15);for(let i=0;i<8;i++){const px=-.438+i*.125,[bc,lc]=cols[(i*2+row*3)%cols.length],can=row==2;
   const h=can?.14:.2,r=can?.043:.041;g.tube([px,sy,.27],[px,sy+h*.75,.27],r,r,bc,6,10);g.tube([px,sy+h*.22,.27],[px,sy+h*.55,.27],r+.003,r+.003,lc,6,10);
   if(can){g.tube([px,sy+h*.75,.27],[px,sy+h*.8,.27],r,r*.82,silver,15,10)}else{g.tube([px,sy+h*.75,.27],[px,sy+h*.92,.27],r,.016,bc,6,10);g.tube([px,sy+h*.92,.27],[px,sy+h,.27],.019,.019,0xf0f0f0,6,8)}
   g.box(px,sy-.075,.338,.07,.028,.012,row==2&&i>4?0xd83a2a:0x2a62c8,6)}
  board(g,0,sy-.038,.337,1,.028,SG.vprice,0,false)});
 for(const s of[-.515,.515])g.box(s,.84,.31,.025,.9,.07,silver,15);g.box(0,1.715,.31,1.05,.025,.07,silver,15);g.box(0,.79,.3,1.05,.03,.09,silver,15);
 /* payment column, flap, stickers */
 g.box(0,.38,.215,1.02,.41,.02,C,15);g.box(.3,.45,.24,.3,.31,.03,silver,15);g.box(.22,.66,.262,.045,.07,.012,0x111111,4);g.box(.38,.68,.262,.11,.022,.012,0x111111,4);g.box(.38,.6,.262,.09,.045,.012,0x123018,8);g.tube([.22,.57,.25],[.22,.57,.28],.026,.026,0x777c80,4,10);g.box(.3,.47,.262,.2,.07,.02,0x333333,4);
 board(g,-.22,.62,.235,.46,.2,SG.vsticker,0,false);g.box(-.1,.13,.215,.82,.24,.02,0x3a3d40,4);g.box(-.1,.16,.232,.7,.18,.015,0x101214,0);g.box(-.1,.315,.25,.74,.022,.03,silver,15);g.box(.43,.13,.22,.17,.24,.03,C,15);
 g.box(0,1.85,0,1.16,.05,.8,dk,15);
 /* recycling bin */
 g.box(.78,0,.02,.36,.78,.4,0x2f6fb0,15);g.box(.78,.78,.02,.38,.05,.42,0xd8dcde,15);for(const s of[-.08,.08])g.tube([.78+s,.64,.2],[.78+s,.64,.235],.052,.052,0x14161a,0,10);
 wall(-.57,-.4,.57,.36,0,1.85);wall(.6,-.19,.96,.23,0,.83);lamp(0,1.2,.9,1);
 act(0,1.15,.4,'自動販売機',()=>panel('自動販売機','どれも百円台。よく冷えている。',['ラムネ','麦茶','缶コーヒー','みかん水'].map(n=>[n,()=>{audio.vend();toast(n+'を買った。冷たくて、ほっとする。')}])))})}
function bench(x,y,z,a){const g=geoAt(x,z),c=cos(a),s=sin(a);for(let i=0;i<3;i++)g.box(x+s*(i*.14-.14),y+.42,z+c*(i*.14-.14),1.7,.05,.12,0x8a6238,1,a);
 g.box(x-s*.26,y+.62,z-c*.26,1.7,.3,.05,0x8a6238,1,a);for(const k of[-.75,.75])g.box(x+c*k,y-.3,z-s*k,.07,.75,.45,0x444a44,4,a);
 wall(x-.5,z-.25,x+.5,z+.25,y,y+.45);act(x,y+.6,z,'ベンチに座る',()=>player.sit(x,y,z,a))}
function post(x,z){const g=geoAt(x,z),y=ground(x,z);g.tube([x,y-.3,z],[x,y+.8,z],.1,.1,0x333333,4);g.box(x,y+.8,z,.55,.65,.45,0xc0322b,15);g.blob(x,y+1.45,z,.29,.12,.24,0xc0322b,15,0);g.box(x,y+1.25,z+.23,.3,.04,.02,0x111111);wall(x-.3,z-.25,x+.3,z+.25,y,y+1.5);
 act(x,y+1.2,z,'郵便ポスト',()=>panel('郵便ポスト','集荷は一日二回\n午前十時 ・ 午後三時'))}
function torii(x,y,z,a,k=1){raise(x,z,a,y,g=>{for(const s of[-1.7*k,1.7*k]){g.tube([s,-1,0],[s,3.8*k,0],.21*k,.17*k,0xb23a28,1,10);circle(s,0,.25*k)}g.box(0,3.7*k,0,5*k,.28*k,.35*k,0xa83524,1);g.box(0,3.98*k,0,5.4*k,.14*k,.45*k,0x2a2422,1);g.box(0,3.05*k,0,4*k,.2*k,.22*k,0xb23a28,1)})}
function shrineHall(x,y,z,a,old){raise(x,z,a,y,g=>{g.box(0,-3,0,7,3.7,6,0x8b887f,11);floorBox(-3.5,-3,3.5,3,.7);solid(g,0,.7,-1,4.6,2.5,3,old?0x5c4a38:0x8a3a28,1);g.box(0,.9,.55,1.8,1.9,.1,0x3a2414,1);
  for(const s of[-2.6,-.9,.9,2.6])g.tube([s,.7,2.4],[s,3.2,2.4],.13,.13,old?0x6a5844:0x8a3a28,1);roof(g,6,5.4,3.3,'hip',hex(old?0x4a5244:0x35514a));
  g.box(0,.7,2.6,1.4,.6,.55,0x5a3a22,1);g.tube([0,3.1,2.5],[0,1.9,2.6],.05,.09,0xc8a860);for(let i=0;i<2;i++){g.box(0,-.2,3.25+i*.5,2.4,.65-i*.3,.5,0x9a968c,11);floorBox(-1.2,3+i*.5,1.2,3.5+i*.5,.45-i*.3)}
  act(0,1.3,2.9,'お参りする',()=>{audio.bell();toast(old?'苔むした社に、鈴の音が小さく響いた。':'鈴の音が、杉木立に吸い込まれていった。')})})}
function lantern(x,z){const g=geoAt(x,z),y=ground(x,z);g.tube([x,y-.3,z],[x,y+1.3,z],.22,.16,0x9a968c,11);g.box(x,y+1.3,z,.6,.55,.6,0xffdf9a,8);g.box(x,y+1.85,z,.95,.25,.95,0x9a968c,11);circles.push([x,z,.3]);lamps.push([x,y+1.6,z,1.4])}
function infoSign(x,z,a,uv,w,h,title,text){const g=geoAt(x,z),y=ground(x,z),c=cos(a),s=sin(a);for(const k of[-1,1])g.tube([x+c*k*w*.42,y-.4,z-s*k*w*.42],[x+c*k*w*.42,y+1.5,z-s*k*w*.42],.07,.07,0x5a3a22,1);board(g,x,y+1.5,z,w,h,uv,a);act(x,y+1.5,z,'看板を読む',()=>panel(title,text))}

/* ---------- roads: surface, ditches, guard rails, retaining walls ---------- */
function buildRoads(){
 /* where two roads overlap, the lesser one (earth under asphalt, narrow under wide) is tucked just below the other */
 const rank=(r,i)=>(r.kind=='a'?1000:0)+r.w*10-i*.001,ranks=new Map(roads.map((r,i)=>[r,[rank(r,i),.07+(i%7)*.004]]));
 const overCap=(x,z,r)=>{const list=segHash.get((floor(x/16)+64)*1000+floor(z/16)+64);let cap=null;if(list){const me=ranks.get(r)[0],jit=1+(noise(x*.06,z*.06)-.5)*.28;for(const s of list){if(s.r===r)continue;const[k,lift]=ranks.get(s.r);if(k<=me)continue;const[d,t]=segDist(x,z,s.a,s.b);if(d>s.r.w/2*jit)continue;const y=max(lerp(s.a[2],s.b[2],t),ground(x,z))+lift-.02;if(cap==null||y<cap)cap=y}}return cap};
 const z_town=a=>a[1]<-10&&a[0]>-150&&a[0]<235;
 roads.forEach((r,ri)=>{const P=r.pts,w=r.w,m=r.opt.profile||r.opt.stair?3:r.kind=='a'?9:16,C=hex(r.kind=='a'?(r.w>4?0x3c3e42:0x4e4f52):r.kind=='g'?0x8c7a5c:0x7a6448);let along=0;
  const nrm=i=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)||1;return[-dz/l,dx/l]};
  const wid=i=>w/2*(1+(noise(P[i][0]*.06,P[i][1]*.06)-.5)*.28);
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],na=nrm(i),nb=nrm(i+1),wa=wid(i),wb=wid(i+1),g=geoAt(a[0],a[1]),len=hypot(b[0]-a[0],b[1]-a[1]),lift=.07+(ri%7)*.004;
   const V=(p,n,o,up=lift)=>{const x=p[0]+n[0]*o,z=p[1]+n[1]*o,y=max(p[2],ground(x,z))+up,cap=overCap(x,z,r);return[x,cap==null?y:min(y,cap+(up-lift)),z]};
   {const mix3=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],meets=[0,.5,1].some(t=>{const p=mix3(t);return[-1,-.5,0,.5,1].some(u=>overCap(p[0]+na[0]*wa*u,p[1]+na[1]*wa*u,r)!=null)}),K=meets?6:1;
    for(let k=0;k<K;k++){const t0=k/K,t1=(k+1)/K,p=mix3(t0),q=mix3(t1),n0=[lerp(na[0],nb[0],t0),lerp(na[1],nb[1],t0)],n1=[lerp(na[0],nb[0],t1),lerp(na[1],nb[1],t1)],w0=lerp(wa,wb,t0),w1=lerp(wa,wb,t1),v0=along+len*t0,v1=along+len*t1;
     for(const[u0,u1]of[[-1,-.5],[-.5,0],[0,.5],[.5,1]])g.quad(V(p,n0,w0*u0),V(p,n0,w0*u1),V(q,n1,w1*u1),V(q,n1,w1*u0),C,m,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])}}
   if(r.opt.line)for(const s of[-1,1])g.quad(V(a,na,s*(wa-.35),lift+.012),V(a,na,s*(wa-.23),lift+.012),V(b,nb,s*(wb-.23),lift+.012),V(b,nb,s*(wb-.35),lift+.012),[.7,.69,.62],3);
   if(r.w>5.5){if(floor(along/5)!=floor((along+len)/5)||along%5<2.6)g.quad(V(a,na,-.07,lift+.014),V(a,na,.07,lift+.014),V(b,nb,.07,lift+.014),V(b,nb,-.07,lift+.014),[.74,.73,.66],3);
    /* pavement through the shopping street */
    if(a[0]>-84&&a[0]<108)for(const s of[-1,1]){g.quad(V(a,na,s*wa,lift+.05),V(a,na,s*(wa+1.25),lift+.05),V(b,nb,s*(wb+1.25),lift+.05),V(b,nb,s*wb,lift+.05),[.34,.33,.3],3);g.tube(V(a,na,s*(wa+.04),lift+.06),V(b,nb,s*(wb+.04),lift+.06),.08,.08,0x9a968c,3,4)}}
   along+=len;
   const inRail=abs(a[1]-railZ(a[0]))<6,inRiver=riverD(a[0],a[1])<16;if(inRail||inRiver)continue;
   if(r.kind=='a'&&!r.opt.stair&&!r.opt.profile)for(const s of[-1,1]){const pave=r.w>5.5&&a[0]>-84&&a[0]<108?1.28:.02,mx=(a[0]+b[0])/2+(na[0]+nb[0])/2*s*(wa+pave+.3),mz=(a[1]+b[1])/2+(na[1]+nb[1])/2*s*(wa+pave+.3),o=roadAt(mx,mz);
    if(o[2]!==r&&o[0]<.4||abs(mx-PLAZA.x)<PLAZA.hw&&abs(mz-PLAZA.z)<PLAZA.hd||riverD(mx,mz)<16)continue;
    const strip=(u0,u1,col,up,t0=0,t1=1)=>{const lo=s<0?u1:u0,hi=s<0?u0:u1,A=(t,u)=>{const p=V(a,na,s*(wa+pave+u),up),q=V(b,nb,s*(wb+pave+u),up);return[lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)]};g.quad(A(t0,lo),A(t0,hi),A(t1,hi),A(t1,lo),col,3)};
    strip(0,.13,[.46,.45,.42],lift+.035);strip(.13,.43,[.045,.05,.045],lift+.008);strip(.43,.58,[.5,.49,.45],lift+.05);
    if(i%3==0)strip(.1,.46,[.36,.36,.34],lift+.056,.15,.55);else if(i%7==1)for(let k=0;k<4;k++)strip(.15,.41,[.24,.25,.25],lift+.03,.2+k*.13,.25+k*.13)}
   for(const s of[-1,1]){const at=(p,n,o)=>[p[0]+n[0]*o*s,p[1]+n[1]*o*s],q=at(a,na,wa+3.2),e0=at(a,na,wa+.25),e1=at(b,nb,wb+.25);
    if(roadAt(q[0],q[1])[0]<.6||roadAt(e0[0],e0[1])[2]!==r&&roadAt(e0[0],e0[1])[0]<-.1)continue;
    const dh=ground(q[0],q[1])-a[2],ea=[e0[0],a[2],e0[1]],eb=[e1[0],b[2],e1[1]];
    if(dh<-1.1&&r.kind!='t'){g.tube([ea[0],ea[1]-.4,ea[2]],[ea[0],ea[1]+.8,ea[2]],.055,.055,0xd2d2cc,4,5);for(const hh of[.52,.74])g.tube([ea[0],ea[1]+hh,ea[2]],[eb[0],eb[1]+hh,eb[2]],.05,.05,0xdadad4,4,4)}
    else if(dh<-1.6&&i%2==0){g.tube([ea[0],ea[1]-.3,ea[2]],[ea[0],ea[1]+.75,ea[2]],.06,.06,0x6b4a30,17,5);g.tube([ea[0],ea[1]+.65,ea[2]],[eb[0],eb[1]+.65,eb[2]],.03,.03,0xb8a070,0,4)}
    if(dh>1.3&&r.kind!='t'){const hA=min(dh*.75,2.6),o0=at(a,na,wa+1),o1=at(b,nb,wb+1),h1=min(max(.3,(ground(...at(b,nb,wb+3.2))-b[2])*.75),2.6);
     const wm=noise(a[0]*.03,a[1]*.03)>.58?3:29;g.quad([o0[0],a[2]-.3,o0[1]],[o1[0],b[2]-.3,o1[1]],[o1[0],b[2]+h1,o1[1]],[o0[0],a[2]+hA,o0[1]],[.36,.35,.31],wm,[[along,a[2]-.3],[along+len,b[2]-.3],[along+len,b[2]+h1],[along,a[2]+hA]]);g.tube([o0[0],a[2]+hA,o0[1]],[o1[0],b[2]+h1,o1[1]],.13,.13,0x9a968a,3,4);wallBits.push([(o0[0]+o1[0])/2,a[2],(o0[1]+o1[1])/2,(o0[0]+o1[0])/2,a[2]+hA,(o0[1]+o1[1])/2])}
    if(dh<-1.1&&r.kind!='t'&&!r.opt.stair&&z_town(a)){const o0=at(a,na,wa+.55),o1=at(b,nb,wb+.55),l0=max(a[2]-3,ground(...at(a,na,wa+2.6)))-.3,l1=max(b[2]-3,ground(...at(b,nb,wb+2.6)))-.3;g.quad([o1[0],l1,o1[1]],[o0[0],l0,o0[1]],[o0[0],a[2]+.05,o0[1]],[o1[0],b[2]+.05,o1[1]],[.34,.33,.3],29,[[along+len,l1],[along,l0],[along,a[2]],[along+len,b[2]]])}
   }}
 });
}
/* stone steps laid on a path */
function steps(x0,z0,x1,z1,w){const n=Math.ceil(hypot(x1-x0,z1-z0)/.7),a=atan2(x1-x0,z1-z0);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n),g=geoAt(x,z),y=ground(x,z);g.box(x,y-.5,z,w,.62,.66,0xa29e93,3,a+rr(-.03,.03))}}

let SG,paddies=[],PADDY_Y=[];
const inPoly=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const polyDist=(x,z,p)=>{let d=1e9;for(let i=0;i<p.length;i++)d=min(d,segDist(x,z,p[i],p[(i+1)%p.length])[0]);return d};
function channel(pts,w,col=0xa9a598){const P=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/1.3);for(let k=0;k<n;k++)P.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}P.push(pts[pts.length-1]);
 let prev=null;for(const[x,z]of P){const rd=roadAt(x,z)[0],cur=[x,ground(x,z),z];
  if(prev&&rd>.5&&abs(z-railZ(x))>4){const g=geoAt(x,z),dx=x-prev[0],dz=z-prev[2],l=hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;
   for(const s of[-1,1]){const A=[prev[0]+nx*s,prev[1]+.26,prev[2]+nz*s],B=[x+nx*s,cur[1]+.26,z+nz*s],A2=[prev[0]+nx*s*1.35,prev[1]+.26,prev[2]+nz*s*1.35],B2=[x+nx*s*1.35,cur[1]+.26,z+nz*s*1.35];g.quad(A,B,B2,A2,hex(col),3);g.quad(A2,B2,[B2[0],cur[1]-.4,B2[2]],[A2[0],prev[1]-.4,A2[2]],hex(0x8c887c),3);g.quad(B,A,[A[0],prev[1],A[2]],[B[0],cur[1],B[2]],hex(0x7c786c),3)}
   water.quad([prev[0]-nx,prev[1]+.17,prev[2]-nz],[prev[0]+nx,prev[1]+.17,prev[2]+nz],[x+nx,cur[1]+.17,z+nz],[x-nx,cur[1]+.17,z-nz],[1,1,1],1,[[.5,0],[.5,1],[.5,1],[.5,0]])}
  else if(prev&&rd<=.5&&rd>-.2){const g=geoAt(x,z);g.box(x,cur[1]-.12,z,w+.5,.16,.7,0x8a867a,3,atan2(x-prev[0],z-prev[2]))}
  prev=cur}}
const CANALX=[-112,-60,8,70,128],mainZ=x=>68+1.2*sin(x/23)+.4*sin(x/7),canalX=(X,z)=>X+.6*sin(z/19+X),drainZ=x=>209+.7*sin(x/21),topZ=x=>250+.8*sin(x/17),northZ=x=>-103+.8*sin(x/13);
const canalDist=(x,z)=>{let d=min(abs(z-mainZ(x)),abs(z-drainZ(x)),x>-112&&x<128?abs(z-topZ(x)):9,x>-140&&x<130?abs(z-northZ(x)):9);if(z>68&&z<250)for(const X of CANALX)d=min(d,abs(x-canalX(X,z)));return d-.7};
/* paddies, vegetable fields and fallow plots are one continuous surface: d is the distance to the nearest road, canal, house or neighbouring field */
const FD={x0:-150,z0:-122,s:.75,nx:516,nz:510,a:null,t:null},fdi=(x,z)=>{const i=Math.round((x-FD.x0)/FD.s),j=Math.round((z-FD.z0)/FD.s);return i<0||j<0||i>=FD.nx||j>=FD.nz?-1:j*FD.nx+i},fieldAt=(x,z)=>{const k=fdi(x,z);return k<0?-9:FD.a[k]},fieldType=(x,z)=>FD.t[fdi(x,z)];
const ridgeTufts=[],fieldCells=new Map();
function fieldSample(x,z,near){
 if(x<-147||x>232||z<-119||z>257)return null;
 /* the town centre stays built up */
 const tw=6*(noise(x*.05,z*.05)-.5);if(z>38&&z<152+tw||z<38&&x>-102&&x<150||z>208+tw)return null;if(x>-86+tw&&x<112+tw&&z>-84+tw&&z<38)return null;
 const south=z>48,rowH=south?15:11,colW=south?25:17,off=2.6*sin(x/41)+1.1*sin(x/17),v=(z-off)/rowH,r=floor(v),u=(x+1.4*sin(z/11+r*1.7)+r*9.3)/colW,c=floor(u),id=(r+40)*131+c+40;
 let E=min(x+147,232-x,z+119,257-z,riverD(x,z)-18,abs(z-railZ(x))-7.5,roadAt(x,z)[0]-.75,canalDist(x,z),(hypot((x-POND.x)/(POND.a+3),(z-POND.z)/(POND.b+3))-1)*8);
 for(const p of near.pads){const dx=x-p.x,dz=z-p.z;if(abs(dx)>34||abs(dz)>34)continue;const lx=abs(dx*p.c-dz*p.s)-p.hw,lz=abs(dx*p.s+dz*p.c)-p.hd;E=min(E,max(lx,lz)-1)}
 for(const f of near.foot){if(abs(f.x-x)>34)continue;E=min(E,hypot(f.x-x,f.z-z)-f.r-.3)}
 const B=min(min(v-r,r+1-v)*rowH,min(u-c,c+1-u)*colW),L=.1;
 if(E>-1&&abs(ground(x,z))>.3)E=min(E,-.25);
 const h=((id*7919)%101+101)%101/101,t=south?(h<.86?0:h<.92?1:2):(h<.72?0:h<.8?1:2);
 return{d:min(E,B),E,L,id,t}}
function flood(a,b,c,d,L){const P=p=>[p.x,L+.035,p.z],n=[[0,1,0],[0,1,0],[0,1,0]],u=[[0,0],[0,0],[0,0]];water.tri(P(a),P(b),P(d),[1,1,1],3,u,n);water.tri(P(b),P(c),P(d),[1,1,1],3,u,n)}
function buildPaddies(){
 const{x0,z0,s,nx,nz}=FD;FD.a=new Float32Array(nx*nz).fill(-9);FD.t=new Uint8Array(nx*nz);const Q=new Array(nx*nz);
 for(let j=0;j<nz;j++){const z=z0+j*s,near={pads:pads.filter(p=>abs(p.z-z)<34),foot:footprints.filter(f=>abs(f.z-z)<34)};
  for(let i=0;i<nx;i++){const q=fieldSample(x0+i*s,z,near);if(q){Q[j*nx+i]=q;FD.a[j*nx+i]=q.d;FD.t[j*nx+i]=q.t}}}
 const rise=d=>1-smooth(.5,1,d),tint=id=>.86+.28*(((id*7919)%97+97)%97)/97;
 const vert=(g,p)=>{const k=rise(p.d),t=tint(p.id),crest=smooth(.3,.9,k),K=p.t==1?[.2,.14,.085]:p.t==2?[.2,.23,.075]:[.045,.055,.03],c=[lerp(K[0]*t,.17,k),lerp(K[1]*t,.165,k),lerp(K[2],.055,k)];g.vert([p.x,p.L+.24*k,p.z],[0,1,0],c,max(crest*(.3+.35*noise(p.x*.4,p.z*.4)),p.t==1?.85*(1-k):0),p.t?0:k-1,5)}/* a negative second value marks paddy mud */;
 for(let j=0;j<nz-1;j++){let run=null;const z=z0+j*s,flush=()=>{if(!run)return;const g=geoAt(run.x,z),P=(x,zz)=>({x,z:zz,d:2,L:run.L,id:run.id,t:run.t});const q=[P(run.x,z),P(run.x,z+s),P(run.x1,z+s),P(run.x1,z)];for(const i of[0,1,3,1,2,3])vert(g,q[i]);run=null};
  for(let i=0;i<nx-1;i++){const x=x0+i*s,ids=[j*nx+i,(j+1)*nx+i,(j+1)*nx+i+1,j*nx+i+1],q=ids.map(k=>Q[k]);
   if(q.some(v=>!v)){flush();continue}
   const L=q[0].L,same=q.every(v=>v.L==L);
   if(same&&q.every(v=>v.d>1&&v.id==q[0].id)){if(run&&(run.L!=L||run.id!=q[0].id||run.x1-run.x>9))flush();if(!run)run={x,x1:x+s,L,id:q[0].id,t:q[0].t};else run.x1=x+s;fieldCells.set(q[0].id,[x,z]);continue}
   flush();if(!same)continue;
   const P=[[x,z],[x,z+s],[x+s,z+s],[x+s,z]].map((p,k)=>({x:p[0],z:p[1],d:q[k].d,L,id:q[0].id,t:q[0].t}));
   for(const tri of[[0,1,3],[1,2,3]]){const T=tri.map(k=>P[k]),poly=[],cut=[];
    for(let k=0;k<3;k++){const a=T[k],b=T[(k+1)%3];if(a.d>=0)poly.push(a);if((a.d>=0)!=(b.d>=0)){const t=a.d/(a.d-b.d),m={x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),d:0,L,id:a.id,t:a.t};poly.push(m);cut.push(m)}}
    if(poly.length<3)continue;const g=geoAt(x,z);for(let k=1;k<poly.length-1;k++)for(const v of[poly[0],poly[k],poly[k+1]])vert(g,v);
    if(cut.length==2){const[a,b]=cut,ya=min(ground(a.x,a.z),L)-.25,yb=min(ground(b.x,b.z),L)-.25,col=[.1,.155,.04];
     let ox=-(b.z-a.z),oz=b.x-a.x;const l=hypot(ox,oz)||1,c=T.find(v=>v.d>=0);ox/=l;oz/=l;if(c&&(c.x-a.x)*ox+(c.z-a.z)*oz>0){ox=-ox;oz=-oz}
     const A=[a.x,L+.27,a.z],B=[b.x,L+.27,b.z],A2=[a.x+ox*.75,ya,a.z+oz*.75],B2=[b.x+ox*.75,yb,b.z+oz*.75];
     for(const v of[A,B,B2,A,B2,A2])g.vert(v,[ox*.7,.72,oz*.7],col,0,0,5);
     if(rnd()<.05)ridgeTufts.push([a.x+ox*.2,(L+.27+ya)/2,a.z+oz*.2])}}
   const e=q.reduce((m,v)=>min(m,v.d),9),h=q.reduce((m,v)=>max(m,v.d),-9);if(e>0&&h<.6&&rnd()<.015)ridgeTufts.push([x+rr(0,s),L+.22,z+rr(0,s)])}
  flush()}
 paddies=[...fieldCells.values()].map(([x,z])=>({cx:x,cz:z}));
 /* irrigation by gravity: river intake -> levee canal -> fields; reservoir -> southern fields; drain back to the river */
 const lev=[];for(let z=-231;z<=56;z+=6)lev.push([riverX(z)+rk(z)+13.3,z]);lev.push([riverX(68)+rk(68)+15.5,mainZ(riverX(68)+rk(68)+15.5)]);
 for(let x=riverX(68)+rk(68)+19;x<184;x+=3)lev.push([x,mainZ(x)]);channel(lev,1.1);
 {const n=[];for(let x=riverX(-103)+rk(-103)+13.5;x<130;x+=3)n.push([x,northZ(x)]);channel(n,.8)}
 for(const X of CANALX){const b=[];for(let z=mainZ(X)+.6;z<drainZ(X);z+=3)b.push([canalX(X,z),z]);channel(b,.7);const t=[];for(let z=drainZ(X)+1;z<topZ(X);z+=2)t.push([canalX(X,z),z]);t.push([X,topZ(X)]);channel(t,.7)}
 {const t=[];for(let x=CANALX[0];x<128;x+=3)t.push([x,topZ(x)]);t.push([128,topZ(128)]);channel(t,1);channel([[POND.x,POND.z-POND.b+1],[POND.x,topZ(POND.x)]],1)}
 {const d=[];for(let x=184;x>riverX(209)+rk(209)+11;x-=3)d.push([x,drainZ(x)]);channel(d,1.6,0x8f8b7e)}
 /* reservoir feeding the terraces */
 {const{x,z,a,b,y}=POND,n=40;for(let i=0;i<n;i++){const p=i/n*PI*2,q=(i+1)/n*PI*2;water.tri([x,y,z],[x+cos(q)*a,y,z+sin(q)*b],[x+cos(p)*a,y,z+sin(p)*b],[1,1,1],1,[[.5,0],[.5,0],[.5,0]],[[0,1,0],[0,1,0],[0,1,0]])}}
 /* head works: a low weir that raises the river into the canal */
 {const z=-232,c=riverX(z),g=geoAt(c,z),E=c+9+rk(z),wy=waterY(z);
  for(let x=c-9-rk(z);x<E;x+=2){g.box(x+1,wy-2.2,z+1,2.05,2.34,.9,0x9a968a,3);water.quad([x,wy+.15,z+1],[x,wy-.25,z+2.6],[x+2,wy-.25,z+2.6],[x+2,wy+.15,z+1],[1,1,1],2,[[0,0],[0,.3],[.2,.3],[.2,0]])}
  const gx=riverX(z+1)+rk(z+1)+11.5,y=ground(gx,z+1);for(const k of[-.8,.8])g.box(gx,y-.6,z+1+k,.3,2.1,.3,0x8c887c,3);g.box(gx,y+1.4,z+1,.35,.25,2,0x8c887c,3);g.box(gx,y+.1,z+1,.08,.7,1.3,0x6a5038,1);g.tube([gx,y+1.6,z+1],[gx,y+1.95,z+1],.03,.03,0x333333,4);g.tube([gx-.03,y+1.95,z+1],[gx+.03,y+1.95,z+1],.34,.34,0x8a3a2c,4,12)}
 /* footbridges and sluice gates */
 for(const x of[-104,-84,-40,-20,40,100]){const z=mainZ(x);if(roadAt(x,z)[0]<1.5)continue;const g=geoAt(x,z),y=ground(x,z);g.box(x,y+.3,z,1.3,.1,2.2,0x9a968c,3);floorBox(x-.65,z-1.1,x+.65,z+1.1,y+.4)}
 for(const X of CANALX)for(const z of[mainZ(X)+1.8,topZ(X)-2]){const x=canalX(X,z),g=geoAt(x,z),y=ground(x,z);if(roadAt(x,z)[0]<1)continue;for(const k of[-.55,.55])g.box(x+k,y,z,.1,1,.1,0x5a5e60,4);g.box(x,y+.95,z,1.2,.08,.08,0x5a5e60,4);g.box(x,y+.2,z,.9,.45,.05,0x6a5038,1);g.tube([x,y+1,z],[x,y+1.25,z],.02,.02,0x333333,4);g.tube([x-.02,y+1.25,z],[x+.02,y+1.25,z],.17,.17,0x8a3a2c,4,10)}
 /* farm sheds */
 for(const[x0,z0,a]of[[-30,200,1.2],[150,215,-.6]]){let x=x0,z=z0;const free=(x,z)=>roadAt(x,z)[0]>2.4&&!footprints.some(f=>hypot(f.x-x,f.z-z)<f.r+4)&&abs(z-railZ(x))>10&&fieldAt(x,z)<-.2;
  for(let i=0;i<60&&!free(x,z);i++){x=x0+rr(-14,14);z=z0+rr(-14,14)}if(!free(x,z))continue;footprints.push({x,z,r:2.4});
  raise(x,z,a,ground(x,z),g=>{solid(g,0,0,0,2.8,2,2.2,0x6f6250,1);g.box(.3,0,1.12,1.2,1.6,.05,0x2c241c,1);g.quad([-1.7,2.55,-1.4],[-1.7,2.05,1.5],[1.7,2.05,1.5],[1.7,2.55,-1.4],[.3,.14,.1],4);g.box(0,2,-.1,2.8,.3,2,0x6f6250,1);for(let k=0;k<3;k++)g.tube([-1.55,0,-.6+k*.3],[-1.7,1.9,-.6+k*.3],.02,.02,0x9aa0a0,4)})}}
/* kitchen gardens tucked between the houses */
function buildPlots(){for(let t=0;t<900&&vegPlots.length<36;t++){const x=rr(-135,210),z=rr(-175,-10),a=rr(-.6,.6),c=cos(a),s=sin(a),hw=rr(1.6,3.4),hd=rr(1.4,2.8);
  const P=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd],[0,0]].map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]),hs=P.map(p=>ground(...p));
  if(Math.max(...hs)-Math.min(...hs)>.45||P.some(p=>roadAt(...p)[0]<.8||footprints.some(f=>hypot(f.x-p[0],f.z-p[1])<f.r+.6))||vegPlots.some(q=>hypot(q[0]-x,q[1]-z)<7)||P.some(p=>z>8&&fieldAt(...p)>-.3))continue;
  vegPlots.push([x,z]);const g=geoAt(x,z),kind=floor(rnd()*3);for(let v=-hd+.35;v<hd;v+=.7){const p=[x+v*s,z+v*c],y=ground(...p);g.box(p[0],y-.25,p[1],hw*2,.33,.4,0x5a4430,5,a);
    for(let u=-hw+.25;u<hw;u+=kind==2?.5:.36){const qx=p[0]+u*c,qz=p[1]-u*s;if(kind==2){g.tube([qx,y,qz],[qx,y+.9,qz],.012,.012,0xb8a070,0,3);g.blob(qx,y+.45,qz,.14,.3,.14,0x4f7a2c,30,.5,6)}else g.blob(qx,y+.14,qz,.15,kind?.09:.17,.15,kind?0x7ea040:0x4a7a38,30,.45,6)}}}}

function buildWorld(){
 SG={ledn:sign(['102M'],110,40,'#050607','#ff8a20',30),ledd:sign(['なつかげ線'],230,40,'#050607','#ff5030',28),ledw:sign(['ワンマン'],150,34,'#050607','#60e070',24),vhead:sign(['つめた〜い　　あったか〜い'],320,32,'#ffffff','#b01c24',21),vprice:sign(['120　130　110　140　130　120　150　100'],420,18,'#f4f6f7','#222',13),vsticker:sign(['冷たいお飲みもの','夏影飲料'],180,80,'#f8f4e4','#1d4f8a',20),
  ad1:sign(['夏影神社　夏祭り','八月二十四日・二十五日'],300,90,'#f6ecd6','#a3261c',26),ad2:sign(['星見山へ行こう','山頂まで二十分の夏歩き'],300,90,'#d9ecd8','#1f5a34',26),ad3:sign(['冷えたラムネ','みどり商店'],300,90,'#d6e8f4','#1d4f8a',28),
  km:sign(['9','14‰'],50,80,'#f2f2ee','#111',30),kake:sign(['清風明月'],60,200,'#e9dfc4','#222',38,true),note:sign(['夏祭り'],60,150,'#f4efe2','#a3261c',34,true),
  vend:sign(['つめた〜い','🥤 🧃 🥫 🍶','120　130　140'],200,200,'#eef4f4','#1d4f8a',30),
  shop:sign(['みどり商店'],420,90,'#2e5b45','#f3ead2',54),eat:sign(['食堂 はるや'],360,90,'#7a2a1e','#f6ead0',48),ramune:sign(['冷えた','ラムネ'],120,150,'#c9362b','#fff',34),
  st0:sign(['すぎさわ','杉沢','← 　　　　 なつかげ'],300,150,'#f2efe4','#1d2a33',32),st1:sign(['なつかげ','夏影','← すぎさわ　ほしみ →'],300,150,'#f2efe4','#1d2a33',32),st2:sign(['ほしみ','星見','なつかげ 　　　　 →'],300,150,'#f2efe4','#1d2a33',32),
  time:(skipSign(180,170),null),town:sign(['ようこそ','夏影町へ'],240,130,'#d8c9a0','#3a2a18',44),
  trail:sign(['星見山 登山口','山頂まで 約二十分'],320,100,'#6b4a2c','#f4ead0',34),peak:sign(['星見山 山頂','標高 六三二米'],280,100,'#6b4a2c','#f4ead0',34),shr:sign(['夏影神社'],60,220,'#3b2a1c','#e8c878',40,true),
  old:sign(['古峰の社'],60,200,'#4a4236','#cfc6a8',38,true),view:sign(['鉄道見晴らし台'],300,70,'#6b4a2c','#f4ead0',34),rest:sign(['中腹の眺め'],260,70,'#6b4a2c','#f4ead0',34),
  xa:sign(['踏　切'],160,30,'#e8c22c','#111',24),xb:sign(['注　意'],160,30,'#e8c22c','#111',24)};
 defineRoads();
 /* flat lots for shrine and lookouts */
 reserveTown();reserve(-40,-134,0,8,9,SHRINE_Y);reserve(-242,-170,.6,6,6,roadAt(-236,-164)[1]+.3);reserve(-90,-122,0,5,4,roadAt(-90,-118)[1]);reserve(254,-266,0,5,4,roadAt(252,-262)[1]);reserve(292,-145,0,4,4,roadAt(290,-142)[1]);
 plan();
 bakeHeight();buildRoads();townSigns();shopArt();buildHouses();
 /* station-front details */
 stationPlaza();
 buildStreets();
 infoSign(34,61,0,SG.town,2.2,1.2,'ようこそ 夏影町へ','北と東は山、南は田園がひらける小さな町。\n\n北：商店街と住宅地、夏影神社\n北東：小学校と星見山\n西：川と橋、古い社\n南：踏切の向こうに南町と田んぼ');
 infoSign(80,-124,-.6,SG.trail,2.4,.75,'星見山 登山口','山頂まで約二十分。\n途中の分かれ道の先に、町を見渡せる休み場があります。');
 /* shrine: torii, stone stairs up a wooded hill */
 {const base=ground(-40,-86);torii(-40,ground(-40,-90),-90,0);steps(-40,-91,-40,-126,3.2);torii(-40,ground(-40,-116),-116,0,.9);const y=ground(-40,-134);shrineHall(-40,y,-136,0);for(const s of[-4.5,4.5])lantern(-40+s,-128);raise(-40,-128,0,y,g=>board(g,0,3.6,-5.3,.3,.65,SG.shr,0,false))}
 /* forgotten shrine across the river */
 {const y=ground(-242,-170);shrineHall(-242,y,-171,.9,true);{const P=roads.find(r=>r.kind=='t'&&r.pts[0][0]<-200).pts,k=P.length-6,a=P[k],b=P[k+1];torii(a[0],ground(a[0],a[1]),a[1],atan2(b[0]-a[0],b[1]-a[1]),.75)};lantern(-236,-161);infoSign(-231,-168,.9,SG.old,.4,1.3,'古峰の社','誰が手入れをしているのか、\n榊だけは新しい。')}
 /* lookouts */
 {const y=ground(-90,-122);bench(-91,y,-121,.25);infoSign(-86,-122,.25,SG.view,1.9,.5,'鉄道見晴らし台','南に線路と駅、その向こうに田んぼ。\n列車が来るまで、少し座っていこう。')}
 {const y=ground(254,-266);bench(253,y,-267,-.9);infoSign(258,-264,-.9,SG.rest,1.7,.5,'中腹の眺め','谷あいの屋根と、川の光が見える。')}
 {const y=ground(292,-145);bench(291,y,-145,-1.1);bench(294,y,-148,-.5)}
 /* river, waterfall, rocks */
 for(let z=-340;z<265;z+=5){const a=riverX(z),b=riverX(z+5);let ya=waterY(z),yb=waterY(z+5);if(z==-300){water.quad([a-8,2.3,-295.3],[a+8,2.3,-295.3],[a+8,20.1,-299.9],[a-8,20.1,-299.9],[1,1,1],2,[[0,0],[1,0],[1,1],[0,1]]);ya=yb=waterY(-295)}
  water.quad([a-10-rk(z),ya,z],[b-10-rk(z+5),yb,z+5],[b+10+rk(z+5),yb,z+5],[a+10+rk(z),ya,z],[1,1,1],1,[[0,0],[0,1],[1,1],[1,0]])}
 for(let i=0;i<300;i++){const z=i<40?rr(-294,-282):rr(-340,230),side=rnd()<.5?-1:1,d=(i<40?rr(5,12):rr(6,11))+rk(z),x=riverX(z)+side*d*(rnd()<.12?.3:1),sz=rr(.2,z<-250?1.2:.7),y=ground(x,z);if(abs(z-4)<3||abs(z+112)<3||abs(z-railZ(x))<8||roadAt(x,z)[0]<sz*1.2+.4||footprints.some(f=>hypot(f.x-x,f.z-z)<f.r+sz+.5))continue;geoAt(x,z).blob(x,y+sz*.15,z,sz*1.2,sz*.55,sz,[0x8a877c,0x6f6e66,0x97928a][i%3],11,.35,8);if(sz>.9)circles.push([x,z,sz*.8])}
 for(const s of[-1,1])geoAt(riverX(-298),-298).blob(riverX(-298)+s*10.5,10,-301,2.6,12,2.4,0x5f6656,11,.35,9);
 /* bridges: the valley road gets a concrete bridge, the others timber */
 for(const[z,y]of BR){const c=riverX(z),g=geoAt(c,z),wd=z==4?5.6:2.4,H=15.6+rk(z),big=z==4,rail=big?0x8a2f24:0x6b4429;
  if(big){g.box(c,y-.42,z,H*2+.4,.42,wd+.5,0xa8a59a,3);for(const s of[-1,1])g.box(c,y-.9,z+s*(wd/2-.4),H*2,.5,.35,0x8f8c82,3);g.box(c,y-.02,z,H*2,.025,wd-.5,0x5a5a58,3)}
  else for(let x=c-H;x<c+H-.1;x+=.6)g.box(x+.3,y-.15,z,.56,.15,wd,0x8a6a48,1);
  floorBox(c-H-1,z-wd/2,c+H+1,z+wd/2,y+.01);
  for(const s of[-wd/2,wd/2]){const n=Math.ceil(H*2/2.4);for(let i=0;i<=n;i++){const x=c-H+i*H*2/n;g.tube([x,y-.2,z+s],[x,y+1.05,z+s],.08,.08,rail,big?15:1)}for(const h of[.55,1])g.tube([c-H,y+h,z+s],[c+H,y+h,z+s],.07,.07,rail,big?15:1);wall(c-H,z+s-.05,c+H,z+s+.05,y-.3,y+1)}
  for(let x=c-H+8;x<c+H-5;x+=(H*2-16)/Math.max(1,Math.round((H*2-16)/11))){if(big){g.box(x,y-6,z,1.3,5.2,wd*.8,0x97948a,3);g.box(x,y-.95,z,1.9,.5,wd+.2,0xa29f94,3)}else for(const k of[-.8,.8])g.tube([x,y-5,z+k],[x,y-.1,z+k],.16,.16,0x5a4632,1)}}
 {const x=riverX(-160)+19,z=-163,y=ground(x,z);raise(x,z,-PI/2,y,g=>{g.box(0,-1,0,4,1.12,3,0x8a6238,1);floorBox(-2,-1.5,2,1.5,.12);for(const i of[-1.8,1.8])for(const k of[-1.3,1.3]){g.tube([i,0,k],[i,2.5,k],.09,.09,0x6b4429,1);circle(i,k,.1)}roof(g,4,3,2.5,'hip',hex(0x5a4636),1)});bench(x+.3,y+.12,z,-PI/2)}
 /* railway */
 for(let x=-520;x<388;x+=.65){const z=railZ(x),z2=railZ(x+.65),g=geoAt(x,z),a=atan2(z-z2,.65);g.box(x,.05,z,.24,.1,2.3,0x6b5446,1,a);
  for(const s of[-.72,.72]){g.tube([x,.21,z+s],[x+.65,.21,z2+s],.05,.05,0x6a4030,4,4);g.box(x+.325,.255,(z+z2)/2+s,.66,.028,.065,0xaeb2b6,15,a);g.box(x,.14,z+s,.14,.04,.2,0x3a3030,4,a)}
  for(const[o0,o1,y0,y1]of[[-2.1,-1.35,.01,.11],[-1.35,1.35,.11,.11],[1.35,2.1,.11,.01]])g.quad([x,y0,z+o0],[x,y1,z+o1],[x+.65,y1,z2+o1],[x+.65,y0,z2+o0],hex(0x8d8a86),19)}
 /* tunnel portal */
 {const x=386.6,z=railZ(x),g=geoAt(x,z),conc=0x8f8c83;for(const s of[-1,1])g.box(x,0,z+s*5.4,1.4,9,5.4,conc,3);g.box(x,5.2,z,1.4,3.8,5.6,conc,3);g.box(x-.1,9,z,1.8,.45,17,0x7a776e,3);
  for(let i=0;i<=10;i++){const t=i/10*PI;g.box(x-.75,3.1+sin(t)*2.1,z+cos(t)*2.75,.25,.55,.95,0xa7a398,11)}for(const s of[-1,1])g.box(x-.75,0,z+s*2.9,.25,3.3,.55,0xa7a398,11);
  g.box(x+.55,0,z,.1,5.3,5.5,0x050607,0);wall(x-.7,z-8,x+.7,z+8,0,9)}
 {const c=riverX(railZ(-170)),g=geoAt(c,railZ(c));for(let x=c-18-rk(0);x<c+18+rk(0);x+=3){const z=railZ(x);g.box(x+1.5,-.55,z,3.2,.55,3.6,0x8a4a38,4);for(const s of[-1.9,1.9]){g.tube([x,-.1,z+s],[x+1.5,1.1,railZ(x+1.5)+s],.09,.09,0x8a3a2c,4);g.tube([x+1.5,1.1,railZ(x+1.5)+s],[x+3,-.1,railZ(x+3)+s],.09,.09,0x8a3a2c,4)}}
  for(const x of[c-8,c+8])g.box(x,-4,railZ(x),1.6,3.5,3,0x8a877e,3)}
 {const x=40,z=railZ(x),g=geoAt(x,z);g.box(x,.1,z,6.2,.12,3.8,0x6a665e,3);for(const[sx,sz]of[[3.5,-3.6],[-3.5,3.6]])for(let i=0;i<10;i++)g.tube([x+sx,1+i*.42,z+sz],[x+sx,1.42+i*.42,z+sz],.05,.05,i%2?0x22201c:0xf0c818,15,6);for(const[sx,sz]of[[-3.5,-3.6],[3.5,3.6]]){g.tube([x+sx,0,z+sz],[x+sx,3.4,z+sz],.1,.1,0x222222,4);for(let i=0;i<6;i++)g.tube([x+sx,i*.5,z+sz],[x+sx,i*.5+.25,z+sz],.115,.115,0xe8c22c,15);
   board(g,x+sx,3.3,z+sz,1.1,.16,SG.xa,.6);board(g,x+sx,3.3,z+sz,1.1,.16,SG.xb,-.6);circles.push([x+sx,z+sz,.2])}}
 STATIONS.forEach((st,i)=>{const x=st.x,R=railZ(x),g=geoAt(x,R-4),Y=.82,E=R-1.85,B=R-6;
  /* one straight deck: asphalt, concrete coping, tactile blocks */
  for(let k=-18;k<18;k+=3){const X=x+k;g.box(X+1.5,-.3,(B+E-.5)/2,3,1.1,E-.5-B,0x8f8d86,3);
   g.quad([X,Y,B],[X,Y,E-.5],[X+3,Y,E-.5],[X+3,Y,B],hex(0x77767a),9,[[0,X],[0,X],[0,X+3],[0,X+3]]);
   g.box(X+1.5,-.3,E-.25,2.985,1.12,.5,0xbcb8ac,3);
   g.quad([X,Y+.012,E-1.3],[X,Y+.012,E-.9],[X+3,Y+.012,E-.9],[X+3,Y+.012,E-1.3],hex(0xe8b416),18,[[X/.4,0],[X/.4,1],[(X+3)/.4,1],[(X+3)/.4,0]]);
   g.box(X+1.5,Y,E-.05,3,.022,.1,0xe9e7df,3)}
  floorBox(x-18,B,x+18,E,Y);
  for(let s=1;s<=3;s++){g.box(x-12,-.2,B-s*.45+.22,3,1.02-s*.2,.46,0xa8a49a,3);floorBox(x-13.5,B-s*.45-.02,x-10.5,B-s*.45+.47,Y-s*.2)}
  /* chain-link fence on the back edge and both ends */
  const fence=(x0,z0,x1,z1)=>{const len=hypot(x1-x0,z1-z0),n=Math.ceil(len/2),P=t=>[lerp(x0,x1,t),lerp(z0,z1,t)];for(let k=0;k<=n;k++){const[a,b]=P(k/n);g.tube([a,Y,b],[a,Y+1.15,b],.033,.033,0x9aa0a4,4,6)}
   for(let k=0;k<n;k++){const[a,b]=P(k/n),[c,d]=P((k+1)/n),u=len/n/.4;g.tube([a,Y+1.14,b],[c,Y+1.14,d],.028,.028,0xaab0b4,4,6);g.quad([a,Y+.06,b],[c,Y+.06,d],[c,Y+1.1,d],[a,Y+1.1,b],hex(0x4a5258),23,[[0,0],[u,0],[u,2],[0,2]])}
   wall(min(x0,x1)-.05,min(z0,z1)-.05,max(x0,x1)+.05,max(z0,z1)+.05,0,Y+1.15)};
  fence(x-18,B+.05,x-13.5,B+.05);fence(x-10.5,B+.05,x+18,B+.05);fence(x-18,B,x-18,E);fence(x+18,B,x+18,E);
  wall(x-18,E+.06,x+18,E+.1,0,Y+1);
  /* waiting room: white walls, dark gable roof facing the line */
  {const cx=x-4,cz=B+1.05,hw=1.7,hd=.95;raise(cx,cz,0,Y,h=>{const wc=0x9a7c58,trim=0xd8d0bc;
    const wb=(px,pz,w,d,y0=0,hh=2.45)=>{h.box(px,y0,pz,w,hh,d,wc,10);wall(px-w/2,pz-d/2,px+w/2,pz+d/2,y0,y0+hh)};
    h.box(0,0,0,2*hw,.02,2*hd,0x8d8a82,3);wb(0,-hd,2*hw,.1);wb(hw,0,.1,2*hd);
    /* track side: window + sliding door */
    wb(-1.05,hd,1.3,.1,0,.95);wb(-1.05,hd,1.3,.1,2.0,.45);wb(-1.63,hd,.14,.1);wb(-.43,hd,.14,.1);wall(-hw,hd-.05,-.4,hd+.05,0,2.4);
    wb(1.45,hd,.5,.1);h.box(.42,2.12,hd,1.6,.33,.1,wc,10);
    /* west side window */
    wb(-hw,0,.1,2*hd,0,.95);wb(-hw,0,.1,2*hd,2.0,.45);for(const k of[-.9,.9])wb(-hw,k,.1,.12);wall(-hw-.05,-hd,-hw+.05,hd,0,2.4);
    for(const[px,pz,ax]of[[-1.03,hd,1],[-hw,0,0]]){const len=ax?1.1:1.66;for(const yy of[.95,1.62,1.98])h.box(px,yy,pz,ax?len:.14,.05,ax?.14:len,trim,15);for(const k of[-.5,0,.5])h.box(px+(ax?k*len:0),.95,pz+(ax?0:k*len),.05,1.06,.05,trim,15)}
    for(let k=-hw;k<=hw;k+=.34)h.box(k,.02,-hd-.055,.012,2.4,.006,0xb8b8b2,10);
    door(.42,0,hd+.06,1.05,2.1);
    h.box(0,2.45,0,2*hw+.04,.07,2*hd+.04,trim,15);
    for(const s of[-.8,.8])h.box(s,.4,-.62,1.2,.06,.4,0x8a6238,1);
    {const sh=trainSheets(i,st.name),see=k=>showTT(st.name+'駅 時刻表',sh,train.schedule(i).split('\n')[0],k);sh.forEach((s,k)=>{const bx=k?.45:-.6;board(h,bx,1.55,-.88,.64,.96,ttSign(s),0,false);act(bx,1.5,-.8,'時刻表を見る（'+s.label+'）',()=>see(k))})}
    lamp(0,2.1,0,1.2);h.box(0,2.38,0,.8,.05,.14,0xfff6da,8)});
   raise(cx,cz,PI/2,Y,h=>{const top=roof(h,2*hd+.1,2*hw,2.52,'gable',hex(0x3e4658),15);
    for(const s of[-1,1])for(let k=1;k<8;k++){const t=k/8,zz=s*lerp(hw+.75,0,t),yy=lerp(2.4,top,t)+.02;h.tube([-hd-.8,yy,zz],[hd+.8,yy,zz],.018,.018,0x59627a,15,4)}
    for(const e of[-hd-.05,hd+.05]){h.tri([e,2.45,-hw],[e,2.45,hw],[e,top-.15,0],hex(0x9a7c58),1)}
    for(const e of[-hd-.82,hd+.82])for(const s of[-1,1])h.tube([e,2.38,s*(hw+.75)],[e,top+.02,0],.06,.06,0xc4dde6,15,5)})}
  /* pole with lamp, relay box, cabinet */
  {const px=x-7,pz=B+.4;g.tube([px,Y,pz],[px,Y+6.2,pz],.12,.09,0x8f9496,15,10);circles.push([px,pz,.16]);g.box(px,Y+1.7,pz+.14,.34,.52,.16,0x3f7a50,15);g.box(px,Y+1.86,pz+.225,.345,.14,.012,0xe8c22c,15);
   g.tube([px,Y+3.6,pz],[px+.45,Y+3.75,pz+.2],.03,.03,0x666a6c,4);g.box(px+.55,Y+3.68,pz+.24,.36,.14,.22,0x3a3d40,4);g.box(px+.55,Y+3.655,pz+.24,.28,.025,.16,0xfff0c0,8);lamps.push([px+.55,Y+3.4,pz+.5,2]);
   for(const k of[5.6,6])g.tube([px,Y+k,pz],[px+30,Y+k-.4,pz],.012,.012,0x222222,0,3)}
  solid(g,x-7.9,Y,B+.42,.55,1.25,.4,0xd8d9d0,15);
  bench(x+3,Y,B+.5,0);bench(x+5.6,Y,B+.5,0);
  {const wood=0x6a5038,x0=x-1.4,x1=x+7.6,z0=B+.2,z1=B+2.7,yr=Y+2.75;for(const px of[x0+.2,x+1.4,x+4.4,x1-.2]){g.box(px,Y,z0+.12,.2,2.85,.2,wood,1);circles.push([px,z0+.12,.14]);g.box(px,yr-.1,(z0+z1)/2,.14,.18,z1-z0,wood,1);g.tube([px,Y+2.05,z0+.15],[px,yr-.08,z0+1],.055,.055,wood,1,4)}
   for(const zz of[z0+.12,z1-.2])g.box((x0+x1)/2,yr+.02,zz,x1-x0,.16,.16,wood,1);g.quad([x0-.2,yr+.42,z0-.25],[x0-.2,yr+.2,z1+.2],[x1+.2,yr+.2,z1+.2],[x1+.2,yr+.42,z0-.25],[.2,.21,.23],4);g.quad([x0-.2,yr+.17,z1+.2],[x0-.2,yr+.39,z0-.25],[x1+.2,yr+.39,z0-.25],[x1+.2,yr+.17,z1+.2],[.22,.16,.11],1);
   for(const px of[x+.2,x+3.2,x+6.2]){g.box(px,yr-.12,z0+1.3,.16,.09,1.1,0xfff6da,8);lamps.push([px,yr-.3,z0+1.3,1])}}
  for(const s of[-.95,.95])g.tube([x+9+s,Y,B+.35],[x+9+s,Y+1.3,B+.35],.04,.04,0xd8dcde,4);board(g,x+9,Y+1.45,B+.35,2.2,1.1,SG['st'+i],0);act(x+9,Y+1.4,B+.4,'駅名標',()=>panel(st.name+'駅',st.memo));
  g.tube([x+12.5,Y,B+.45],[x+12.5,Y+1.5,B+.45],.09,.09,0x222222,4);for(let k=0;k<4;k++)g.tube([x+12.5,Y+k*.28,B+.45],[x+12.5,Y+k*.28+.14,B+.45],.095,.095,0xe8c22c,15);board(g,x+12.5,Y+1.2,B+.56,.3,.48,SG.km,0,false);circles.push([x+12.5,B+.45,.12]);
  /* departure mirror */
  g.tube([x+16.8,Y,B+.5],[x+16.8,Y+2.6,B+.5],.05,.05,0xd07820,4);g.tube([x+16.72,Y+2.7,B+.5],[x+16.9,Y+2.7,B+.5],.42,.42,0xd07820,15,16);g.tube([x+16.69,Y+2.7,B+.5],[x+16.72,Y+2.7,B+.5],.34,.34,0x9ab4c4,7,16);circles.push([x+16.8,B+.5,.08]);
  /* diamond marker across the line */
  g.tube([x+10,0,R+2.5],[x+10,1.9,R+2.5],.035,.035,0xd8dcde,4);for(const s of[-1,1]){g.tri([x+10,1.9,R+2.5],[x+10,2.12,R+2.5+s*.22],[x+10,2.34,R+2.5],hex(0x16181a),0)}
  raise(x+15,R+7.5,0,0,h=>{h.tube([0,-.3,0],[0,3,-.6],.3,.17,0x7a6652,17,8);for(const[a,b,c]of[[-2,4.6,-2],[1.5,5.4,-1],[0,6.6,.4],[-.4,3.8,-2.8],[2,4,1]]){h.tube([0,2.8,-.55],[a,b,c],.11,.03,0x7a6652,17,5);for(let k=0;k<34;k++){card(h,a+rr(-1.3,1.3),b+rr(-.8,.9),c+rr(-1.3,1.3),rr(.4,.75),hex([0x7aa036,0x5c862e,0x8fb042][k%3]))}}});circles.push([x+15,R+7.5,.4])});
 buildPaddies();
 /* scarecrow, field huts */
 for(const[x,z]of[[20,95],[-80,108]]){const y=ground(x,z),g=geoAt(x,z);g.tube([x,y,z],[x,y+1.7,z],.04,.04,0x8a6238,1);g.tube([x-.8,y+1.35,z],[x+.8,y+1.35,z],.03,.03,0x8a6238,1);g.box(x,y+.8,z,.5,.65,.2,0x3b5d8a);g.blob(x,y+1.62,z,.17,.19,.17,0xe8d8b8,0,0);g.tube([x,y+1.75,z],[x,y+1.95,z],.33,.03,0xc9a85c)}
 
 /* summit */
 {const[x,z,y]=SUM,g=geoAt(x,z);g.box(x-1,y-.6,z+9,9,.85,6,0x8a6238,1);floorBox(x-5.5,z+6,x+3.5,z+12,y+.25);
  const rail=(a,b,c,d)=>{g.tube([a,y+1.25,b],[c,y+1.25,d],.07,.07,0x6b4429,1);const n=Math.round(hypot(c-a,d-b)/1.5);for(let i=0;i<=n;i++)g.tube([lerp(a,c,i/n),y-1,lerp(b,d,i/n)],[lerp(a,c,i/n),y+1.25,lerp(b,d,i/n)],.05,.05,0x6b4429,1);wall(a-.05,b-.05,c+.05,d+.05,y,y+1.3)};
  rail(x-5.5,z+12,x+3.5,z+12);rail(x-5.5,z+6,x-5.5,z+12);rail(x+3.5,z+6,x+3.5,z+12);bench(x-1,y+.25,z+8,-.62);
  for(const s of[-.6,.6])g.tube([x+6+s,y-.3,z+4],[x+6+s,y+1.4,z+4],.06,.06,0x5a3a22,1);board(g,x+6,y+1.5,z+4,1.8,.65,SG.peak,-.5);act(x+6,y+1.5,z+4,'山頂の標柱',()=>panel('星見山 山頂','夏影町がいちばん遠くまで見える場所。\n南西に田んぼと線路、西に渓谷の水。\n夕暮れの景色は格別です。'))}
 buildBare();buildNature();buildTerrain();
}
const STATIONS=[{x:-330,name:'杉沢',memo:'杉の香りがする、山すその小さな駅。'},{x:5,name:'夏影',memo:'夏影町の玄関口。無人駅。\n切符は車内で精算します。'},{x:335,name:'星見',memo:'星見山の南にある駅。夜は星がよく見える。'}];

/* ---------- vegetation ---------- */
const sets=[],farSets=[];
/* a textured foliage card; layer mat 20 broadleaf, 21 needles, 22 bamboo */
function card(g,x,y,z,s,col,m=20,tilt){const a=rnd()*6.28,t=tilt??rr(-.9,.9),u=[cos(a)*s,0,sin(a)*s],v=[-sin(a)*sin(t)*s,cos(t)*s,cos(a)*sin(t)*s],P=(i,j)=>[x+u[0]*i+v[0]*j,y+u[1]*i+v[1]*j,z+u[2]*i+v[2]*j];
 const l=hypot(x,z)+s,nn=[x/l*.8,.62,z/l*.8],q=[P(-1,-1),P(1,-1),P(1,1),P(-1,1)],uv=[[0,0],[1,0],[1,1],[0,1]];for(const k of[[0,1,2],[0,2,3]])g.tri(q[k[0]],q[k[1]],q[k[2]],col,m,k.map(i=>uv[i]),[nn,nn,nn])}
function protos(){const P={},mk=fn=>{const g=new Geo();fn(g);return g.mesh()};const pick=a=>hex(a[floor(rnd()*a.length)]);
 /* sugi: tall straight trunk, narrow drooping tiers */
 const sugi=hi=>mk(g=>{g.tube([0,-.4,0],[0,12,0],.3,.05,0x8a6248,17,hi?8:4);const n=hi?13:5;for(let i=0;i<n;i++){const t=i/n,y=3.4+t*9,r=2.3*(1-t*.82)+rr(-.2,.2),K=hi?7:3;for(let k=0;k<K;k++){const a=k/K*6.28+i*2.1,q=r*rr(.45,.75);if(hi&&k%3==0)g.tube([0,y+.3,0],[cos(a)*r*.8,y-.2,sin(a)*r*.8],.05,.01,0x6a4a38,17,3);card(g,cos(a)*q,y+rr(-.3,.3),sin(a)*q,(hi?r*.6+.35:r+.5),pick([0x2c5434,0x376238,0x254a32]),21,rr(-1.1,-.5))}}card(g,0,12.1,0,.6,hex(0x4a7a40),21,0)});
 /* hinoki: denser, rounded crown with flat sprays */
 const hinoki=hi=>mk(g=>{g.tube([0,-.4,0],[0,9,0],.28,.06,0x9a6a50,17,hi?7:4);const K=hi?120:18;for(let i=0;i<K;i++){const t=rnd(),y=2.2+t*7.6,r=2.2*sin(min(1,(1-t)*1.25)*PI/2)+.25,a=rnd()*6.28,q=sqrt(rnd())*r;card(g,cos(a)*q,y,sin(a)*q,hi?rr(.5,.85):rr(1.3,1.9),pick([0x42682e,0x385e2a,0x4e7632]),21,rr(-.4,.4))}});
 const broad=(hi,pal,sp)=>mk(g=>{const lean=rr(-.4,.4);g.tube([0,-.4,0],[lean,2.6,0],.34,.2,0x8a7560,17,hi?8:5);const br=[];const nb=sp?7:5;for(let i=0;i<nb;i++){const a=i/nb*6.28+rr(-.5,.5),r=rr(.8,sp?2.8:2),b=[lean+cos(a)*r,rr(3.8,sp?5.6:6.8),sin(a)*r];br.push(b);if(hi){const m=[(lean+b[0])/2+rr(-.3,.3),(2.6+b[1])/2+.3,b[2]/2];g.tube([lean,2.4,0],m,.15,.09,0x7a6652,17,6);g.tube(m,b,.09,.03,0x7a6652,17,5)}}br.push([lean,6.6,0]);
  for(const b of br)for(let k=0;k<(hi?20:4);k++){const u=rnd()*6.28,v=Math.acos(rr(-1,1)),r=Math.cbrt(rnd())*(hi?1.45:.8),yy=cos(v)*r*.7;card(g,b[0]+cos(u)*sin(v)*r,b[1]+yy,b[2]+sin(u)*sin(v)*r,hi?rr(.55,.9):rr(1.3,1.8),hex(pal[yy>.25?0:yy>-.3?1:2]))}});
 P.sugi=[sugi(true),sugi(false)];P.hinoki=[hinoki(true),hinoki(false)];
 const dome=(c,sp)=>mk(g=>{g.tube([0,-.4,0],[0,3,0],.25,.2,0x6a5848,17,4);g.blob(0,4.6,0,sp,2.7,sp,c,30,.34,7);for(let i=0;i<7;i++){const a=i*2.4;card(g,cos(a)*sp*.8,4.4+rr(-1.2,2),sin(a)*sp*.8,rr(.9,1.3),hex(c),20)}});
 P.broad=[broad(true,[0x759638,0x567a2c,0x395c26],false),dome(0x56762e,2.9)];
 P.oak=[broad(true,[0x5a8038,0x43662e,0x2e4c25],true),dome(0x3f602c,3.4)];
 const bamboo=hi=>mk(g=>{for(let i=0;i<(hi?7:5);i++){const x=rr(-1.1,1.1),z=rr(-1.1,1.1),h=rr(6,9),lx=x+rr(-.9,.9),lz=z+rr(-.9,.9),at=t=>[lerp(x,lx,t*t),h*t,lerp(z,lz,t*t)];
   for(let k=0;k<4;k++){g.tube(at(k/4),at((k+1)/4),.065-k*.008,.058-k*.008,0x8aa050,15,hi?6:3);if(hi)g.tube(at((k+1)/4-.008),at((k+1)/4+.008),.075-k*.008,.075-k*.008,0xc8c890,15,6)}
   for(let k=0;k<(hi?14:4);k++){const p=at(rr(.5,1));card(g,p[0]+rr(-.6,.6),p[1]+rr(-.3,.3),p[2]+rr(-.6,.6),hi?rr(.45,.7):rr(.9,1.2),pick([0x9ab848,0x7ea040,0xb0c458]),22,rr(-.6,.6))}}});
 P.bamboo=[bamboo(true),bamboo(false)];
 P.shrub=[mk(g=>{for(let i=0;i<22;i++){const a=rnd()*6.28,q=sqrt(rnd())*.7;card(g,cos(a)*q,rr(.1,.8),sin(a)*q,rr(.28,.5),pick([0x5c8432,0x476c2a,0x75963c]))}})];
 P.grass=[mk(g=>{for(let i=0;i<22;i++){const a=rnd()*6.28,r=rnd()*.5,x=cos(a)*r,z=sin(a)*r,h=rr(.14,.46),lx=rr(-.2,.2),lz=rr(-.2,.2),c=pick([0x688a30,0x7f9c3a,0x577a2a]),n=[[0,1,0],[0,1,0],[0,1,0]];
   g.tri([x-.018,-.03,z],[x+.018,-.03,z],[x+lx*.4,h*.65,z+lz*.4],c,12,[[0,0],[1,0],[.5,.65]],n);g.tri([x+lx*.4-.01,h*.65,z+lz*.4],[x+lx*.4+.01,h*.65,z+lz*.4],[x+lx,h,z+lz],c,12,[[0,.65],[1,.65],[.5,1]],n)}})];
 P.susuki=[mk(g=>{for(let i=0;i<40;i++){const a=rnd()*6.28,r=rnd()*.25,x=cos(a)*r,z=sin(a)*r,h=rr(.7,1.5),lx=x+cos(a)*rr(.1,.7),lz=z+sin(a)*rr(.1,.7);g.tri([x-.016,0,z],[x+.016,0,z],[lx,h,lz],pick([0x8a9a44,0xa4a456,0x708838]),12,[[0,0],[1,0],[.5,1]],[[0,1,0],[0,1,0],[0,1,0]]);if(i%6==0)g.tri([lx,h,lz],[lx+.03,h+.11,lz],[lx-.02,h+.17,lz+.02],hex(0xb8a878),14,[[0,1],[1,1],[1,1]])}})];
 P.fern=[mk(g=>{for(let i=0;i<9;i++){const a=i*.7,c=hex(0x4f7c30);card(g,cos(a)*.22,.18,sin(a)*.22,.28,c,22,1.1)}})];
 /* a rice hill: a narrow foot and an upright fan of blades */
 P.rice=[mk(g=>{const n=[[0,1,0],[0,1,0],[0,1,0]];for(let i=0;i<15;i++){const a=i*2.4,r=rr(0,.045),x=cos(a)*r,z=sin(a)*r,h=rr(.44,.68),o=rr(.04,.19),tx=x+cos(a)*o,tz=z+sin(a)*o,mx=lerp(x,tx,.35),mz=lerp(z,tz,.35),c=pick([0x3c8a1a,0x4c9e20,0x327616,0x5cac28]),px=-sin(a)*.013,pz=cos(a)*.013;
   g.tri([x-px,0,z-pz],[x+px,0,z+pz],[mx+px*.8,h*.72,mz+pz*.8],c,12,[[0,.1],[1,.1],[.8,.75]],n);g.tri([x-px,0,z-pz],[mx+px*.8,h*.72,mz+pz*.8],[mx-px*.8,h*.72,mz-pz*.8],c,12,[[0,.1],[.8,.75],[.2,.75]],n);g.tri([mx-px*.8,h*.72,mz-pz*.8],[mx+px*.8,h*.72,mz+pz*.8],[tx,h,tz],c,12,[[0,.75],[1,.75],[.5,1]],n)}})];
 /* distant rice: two ridged rows with water between them */
 P.ricefar=[mk(g=>{const n=[[0,1,0],[0,1,0],[0,1,0]];for(const z of[-.31,.31])for(const s of[-1,1])for(let k=0;k<3;k++){const x0=-.66+k*.44,x1=x0+.44,c=hex([0x3c8a1a,0x479620,0x357c18][k]),a=[x0,.04,z+s*.17],b=[x1,.04,z+s*.17],t0=[x0,.36+(k%2)*.05,z],t1=[x1,.36+((k+1)%2)*.05,z];g.tri(a,b,t1,c,12,[[0,.3],[1,.3],[1,.85]],n);g.tri(a,t1,t0,c,12,[[0,.3],[1,.85],[0,.85]],n)}})];
 P.veg=[mk(g=>{for(let i=0;i<9;i++){const a=i*.7,c=hex(i%3?0x4f8a2c:0x6aa638);card(g,cos(a)*.11,.12+(i%3)*.05,sin(a)*.11,.15,c,20,.9)}})];
 const flower=(c,h)=>mk(g=>{for(let i=0;i<6;i++){const x=rr(-.3,.3),z=rr(-.3,.3),y=rr(h*.6,h);g.tri([x-.01,0,z],[x+.01,0,z],[x,y,z],hex(0x4f7a2c),12,[[0,0],[1,0],[.5,1]]);for(let k=0;k<5;k++){const a=k*1.257,b=a+1;g.tri([x,y,z],[x+cos(a)*.06,y+.02,z+sin(a)*.06],[x+cos(b)*.06,y+.02,z+sin(b)*.06],hex(c),14,[[0,1],[1,1],[1,1]])}}});
 P.fw=[flower(0xf4f0e0,.55)];P.fr=[flower(0xd9382a,.48)];P.fy=[flower(0xf2c22a,.5)];P.fp=[flower(0x9a7ad8,.45)];
 return P}
const TREES={sugi:1,hinoki:1,broad:1,oak:1,bamboo:1};
/* forest density also drives ground litter, dappled light and contact shade */
const forestAt=(x,z)=>{if(hypot((x-8)/24,(z-277)/15)<1||riverD(x,z)<13||abs(z-railZ(x))<11&&abs(x)<525&&x<393)return 0;const h=ground(x,z);let f=fbm(x*.014+4,z*.014)+smooth(8,40,h)*.34-openAt(x,z)*.5;
 if(x>-175&&x<235&&z>-120&&z<262)f-=.5;else if(x>-140&&x<225&&z<10&&z>-182)f-=.2;if((x>238||x<-150||z<-128||z>268)&&abs(x)<420&&z>-200&&z<340)f+=.13;if(z<-195||h>42)f+=.3;if(x<riverX(z)-22&&(h>4||z<-60))f+=.22;if(hypot(x+40,z+132)<42)f+=.45;return smooth(.54,.64,f)};
function buildNature(){
 const P=protos(),cells=new Map(),put=(type,p)=>{const S=TREES[type]?64:32,k=type+':'+floor(p[0]/S)+','+floor(p[2]/S);let c=cells.get(k);if(!c)cells.set(k,c={type,list:[],x:(floor(p[0]/S)+.5)*S,z:(floor(p[2]/S)+.5)*S,S,y:0});c.list.push(p);c.y+=p[1]};
 const inPaddy=(x,z,m=.8)=>fieldAt(x,z)>-min(m,.6)||hypot((x-POND.x)/(POND.a+m),(z-POND.z)/(POND.b+m))<1;
 const inLot=(x,z,m)=>footprints.some(f=>abs(f.x-x)<f.r+m&&hypot(f.x-x,f.z-z)<f.r+m);
 const open=(x,z)=>hypot(x-SUM[0],z-SUM[1])<130&&(-(x-SUM[0])*.64+(z-SUM[1])*.77)/(hypot(x-SUM[0],z-SUM[1])+.01)>.62
  ||[[-90,-122,.25,34],[254,-266,-.9,45]].some(v=>{const d=hypot(x-v[0],z-v[1]);return d<v[3]&&d>0&&((x-v[0])*sin(v[2])+(z-v[1])*cos(v[2]))/d>.8});
 const tree=(t,x,z,s,tint)=>{put(t,[x,ground(x,z)-.15,z,rnd()*6.28,s,tint]);if(abs(x)<470&&abs(z)<470)circles.push([x,z,(t=='bamboo'?.9:.33)*s])};
 for(let z=-700;z<700;z+=6.4)for(let x=-700;x<700;x+=6.4){const px=x+rr(-2.8,2.8),pz=z+rr(-2.8,2.8),far=abs(px)>470||abs(pz)>470;if(far&&rnd()<.45)continue;
  const d=forestAt(px,pz);if(d<=0||rnd()>d+.12)continue;
  if(roadAt(px,pz)[0]<2.2||hypot(px-SUM[0],pz-SUM[1])<26||inPaddy(px,pz,3)||inLot(px,pz,3.5)||abs(px+40)<7&&pz>-150&&pz<-84||open(px,pz))continue;
  const patch=fbm(px*.011,pz*.011+8),type=noise(px*.035+31,pz*.035)>.72&&ground(px,pz)<55?'bamboo':patch>.515?'sugi':patch>.485?'hinoki':noise(px*.05,pz*.05+4)>.5?'broad':'oak';
  tree(type,px,pz,rr(.65,1.35)*(far?1.7:1),rr(.72,1.18));
  if(!far&&rnd()<.3){const qx=px+rr(-3,3),qz=pz+rr(-3,3);if(roadAt(qx,qz)[0]>.8&&!inLot(qx,qz,1))put(rnd()<.6?'shrub':'fern',[qx,ground(qx,qz)-.05,qz,rnd()*6,rr(.6,1.5),rr(.75,1.15)])}}
 /* single trees: gardens, field margins, river banks */
 for(let i=0;i<520;i++){const x=rr(-195,235),z=rr(-175,270);if(roadAt(x,z)[0]<2.5||inPaddy(x,z,2.5)||inLot(x,z,3)||abs(z-railZ(x))<11||riverD(x,z)<11||abs(x+40)<7&&z<-84||open(x,z))continue;const k=rnd();if(k<.4)tree(k<.25?'broad':'oak',x,z,rr(.55,1),rr(.85,1.15));else put('shrub',[x,ground(x,z)-.05,z,rnd()*6,rr(.6,1.3),rr(.8,1.15)])}
 /* garden trees, hedges and thickets that fill the gaps between hillside houses */
 for(let i=0;i<2600;i++){const x=rr(-160,232),z=rr(-190,-6);if(roadAt(x,z)[0]<1.3||inLot(x,z,.9)||inPaddy(x,z,1.2)||abs(x+40)<8&&z<-84||open(x,z)||vegPlots.some(v=>hypot(v[0]-x,v[1]-z)<4.5))continue;const k=rnd(),q=noise(x*.05,z*.05+9);
  if(k<.1&&q>.45&&!inLot(x,z,3.2)&&roadAt(x,z)[0]>3)tree(q>.72?'bamboo':rnd()<.5?'broad':'oak',x,z,rr(.45,.85),rr(.75,1.1));else if(q>.4&&bareAt(x,z)<.3)put('shrub',[x,ground(x,z)-.1,z,rnd()*6,rr(.7,1.8),rr(.65,1.1)])}
 /* ground cover, density varies from place to place */
 const cover=(x,z)=>{const h=ground(x,z);if(inPaddy(x,z,.45)||abs(z-railZ(x))<2.2||riverD(x,z)<9.5||inLot(x,z,.1))return;const rd=roadAt(x,z)[0];if(rd<.15)return;const edge=rd<1.6,b=bareAt(x,z);
  /* weeded ground: only the odd tuft survives at the fringes */
  if(b>.04&&(b>.35||rnd()<.8))return;
  if(!edge&&noise(x*.09,z*.09)<.5||edge&&rnd()<.45)return;const k=rnd();
  if(k<.012&&noise(x*.03+9,z*.03)>.55)put('susuki',[x,h-.05,z,rnd()*6,rr(.6,1.2),rr(.85,1.15)]);
  else put('grass',[x,h-.02,z,rnd()*6.28,rr(.55,1.35)*(edge?1.1:1),rr(.75,1.2)]);
  const f=noise(x*.06+20,z*.06);if(f>.7&&rnd()<(edge?.3:.1))put(f>.82?'fr':noise(x*.02,z*.02+5)>.55?'fy':f>.76?'fp':'fw',[x,h,z,rnd()*6,rr(.7,1.2),1])};
 for(let z=-285;z<272;z+=1.35)for(let x=-200;x<230;x+=1.35){const px=x+rr(-.65,.65),pz=z+rr(-.65,.65);if(pz<-170&&rnd()<.6)continue;cover(px,pz)}
 for(const r of roads)if(r.kind=='t'||r.pts[0][0]<-180)for(const[x,z]of r.pts)for(let i=0;i<14;i++){const qx=x+rr(-7,7),qz=z+rr(-7,7);if(qx>-200&&qx<230&&qz>-285&&qz<272)continue;cover(qx,qz)}
 for(let i=0;i<9000;i++){const x=rr(SUM[0]-55,SUM[0]+30),z=rr(SUM[1]-25,SUM[1]+55);cover(x,z)}
 /* rice planted in clear rows standing in water */
 for(let z=FD.z0;z<258;z+=.72)for(let x=FD.x0;x<233;x+=.36){const px=x+rr(-.035,.035),pz=z+rr(-.02,.02);if(fieldAt(px,pz)<1.25||fieldType(px,pz))continue;put('rice',[px,.1,pz,rnd()*6,rr(.9,1.12),.92+.14*noise(px*.09,pz*.09)+rr(-.04,.04)])}
 for(let z=FD.z0+.31;z<258;z+=1.24)for(let x=FD.x0;x<233;x+=1.32){if([-.5,0,.5].some(u=>fieldAt(x+u,z-.3)<1.2||fieldAt(x+u,z+.3)<1.2||fieldType(x+u,z)))continue;put('ricefar',[x,.1,z,0,1,.92+.14*noise(x*.09,z*.09)])}
 /* vegetable rows and weeds on resting plots */
 for(let z=FD.z0;z<258;z+=1.1)for(let x=FD.x0;x<233;x+=.55){const d=fieldAt(x,z),t=fieldType(x,z);if(d<.9)continue;if(t==1)put('veg',[x+rr(-.05,.05),.08,z,rnd()*6,rr(.7,1.15),rr(.8,1.15)]);else if(t==2&&rnd()<.55)put(rnd()<.04?'susuki':'grass',[x+rr(-.3,.3),.08,z+rr(-.5,.5),rnd()*6,rr(.6,1.2),rr(.9,1.25)])}
 for(const[x,y,z]of ridgeTufts)put('grass',[x,y-.04,z,rnd()*6,rr(.45,.8),rr(.9,1.2)]);
 /* weeds rooted in and above the stone walls */
 for(const[bx,by,bz,tx,ty,tz]of wallBits){if(rnd()<.55)put('grass',[bx+rr(-.6,.6),by-.15,bz+rr(-.6,.6),rnd()*6,rr(.9,1.6),rr(.8,1.1)]);if(rnd()<.4)put('grass',[tx+rr(-.6,.6),ty,tz+rr(-.6,.6),rnd()*6,rr(.8,1.4),rr(.85,1.15)]);if(rnd()<.14)put('fern',[bx,lerp(by,ty,rr(.3,.7)),bz,rnd()*6,rr(.5,.9),rr(.7,1)]);if(rnd()<.06)put('shrub',[tx,ty-.2,tz,rnd()*6,rr(.6,1.1),rr(.8,1.1)])}
 for(const st of STATIONS)for(let i=0;i<420;i++){const x=st.x+rr(-24,30),R=railZ(st.x),z=R+2.3+rnd()*rnd()*7,y=ground(x,z),k=rnd();if(bareAt(x,z)>.3)continue;put(k<.16?'fy':k<.2?'susuki':'grass',[x,y-.02,z,rnd()*6,rr(.8,1.5),rr(.85,1.2)])}
 const supers=new Map(),crown=(c,h,r,y)=>{const g=new Geo();g.blob(0,y,0,r,h,r,c,30,.28,4);return g.mesh()},farP=[crown(0x2f5030,5.4,2.4,5.4),crown(0x4a6a2e,3.4,3.2,4.4)];
 for(const c of cells.values()){const t=c.type,p=P[t];let sup=null;
  if(t=='rice')for(let i=c.list.length-1;i>0;i--){const j=floor(rnd()*(i+1)),q=c.list[i];c.list[i]=c.list[j];c.list[j]=q}
  if(TREES[t]){const X=floor(c.x/128),Z=floor(c.z/128),k=X+','+Z;sup=supers.get(k);if(!sup)supers.set(k,sup={x:(X+.5)*128,z:(Z+.5)*128,lists:[[],[]],y:0,n:0});c.list.forEach((q,i)=>{if(i%2==0){sup.lists[t=='sugi'||t=='hinoki'?0:1].push([q[0],q[1],q[2],q[3],q[4]*1.4,q[5]]);sup.y+=q[1];sup.n++}})}
  sets.push({type:t,x:c.x,z:c.z,S:c.S,y:c.y/c.list.length,sup,hi:instanced(p[0],c.list),lo:TREES[t]?instanced(p[1],c.list):null})}
 for(const s of supers.values()){s.sets=s.lists.map((l,i)=>l.length?instanced(farP[i],l):null).filter(Boolean);s.y/=s.n||1;s.lists=null;farSets.push(s)}
}

/* ---------- terrain mesh (two levels of detail) ---------- */
const statics=[],terrain=[];let heightData;
function buildTerrain(){
 const col=(x,z,h)=>{const n=fbm(x*.03,z*.03),n2=noise(x*.12,z*.12);let c=[.11+n*.1,.19+n*.08,.055+n*.035],dirt=0,forest=forestAt(x,z);
  if(h>44||hypot(x,z)>430)c=[.055+n*.06,.12+n*.08,.045+n*.03];
  if(hypot(x,z)>480&&forest>.3)c=[.06+n*.05,.12+n*.08,.05+n*.02];
  const rd=roadAt(x,z)[0];if(rd<1.1)dirt=max(dirt,(1-smooth(0,1.1,rd))*(.22+n2*.3));
  if(z<265&&riverD(x,z)<11.5){dirt=1;c=[.33,.31,.25]}if(hypot(x-SUM[0],z-SUM[1])<16)dirt=.55+n2*.4;
  if(abs(z-railZ(x))<2.8&&abs(x)<525)dirt=1;
  /* patchwork of far fields out on the plain */
  const op=openAt(x,z);if(op>.2&&(z>262||x<-215||x>250)&&forest<.3&&riverD(x,z)>14){const k=hash(floor((x+z*.25)/46),floor((z-x*.12)/34)),t=[[.13,.25,.05],[.19,.3,.07],[.28,.25,.1],[.09,.17,.05],[.15,.27,.08]][floor(k*5)%5],w=smooth(.2,.6,op);c=c.map((v,i)=>lerp(v,t[i]+n*.03,w))}
  for(const f of footprints)if(abs(f.x-x)<f.r+2&&hypot(f.x-x,f.z-z)<f.r+1.5){dirt=max(dirt,.16+n2*.24);c=c.map(v=>v*.9)}
  if(forest>0){const q=noise(x*.022+7,z*.022),t=noise(x*.06,z*.06+3);c=c.map((v,i)=>v*(1-.22*forest)*(1+forest*((q-.5)*.7*[1.3,1,.5][i]+(t-.5)*.45)))}
  return[c,dirt,forest]};
 const make=(x0,z0,size,step,hf,skirt,hole)=>{const g=new Geo(),N=(x,z)=>{const e=step*.9,nx=hf(x-e,z)-hf(x+e,z),nz=hf(x,z-e)-hf(x,z+e),l=hypot(nx,2*e,nz);return[nx/l,2*e/l,nz/l]};
  const cache=new Map(),V=(x,z)=>{const k=x*10000+z;let v=cache.get(k);if(!v){const y=hf(x,z),n=N(x,z),c=col(x,z,y);cache.set(k,v={p:[x,y,z],n,c})}return v};
  const put=v=>g.vert(v.p,v.n,v.c[0],v.c[1],v.c[2],5);
  for(let z=z0;z<z0+size;z+=step)for(let x=x0;x<x0+size;x+=step){if(hole&&x>=-480&&x<480&&z>=-480&&z<480)continue;const q=[V(x,z),V(x,z+step),V(x+step,z+step),V(x+step,z)];for(const i of[0,1,3,1,2,3])put(q[i])}
  if(skirt)for(const[ax,az,dx,dz]of[[x0,z0,1,0],[x0,z0+size,1,0],[x0,z0,0,1],[x0+size,z0,0,1]])for(let t=0;t<size;t+=step){const a=V(ax+dx*t,az+dz*t),b=V(ax+dx*(t+step),az+dz*(t+step)),low=v=>({p:[v.p[0],v.p[1]-skirt,v.p[2]],n:v.n,c:v.c});for(const v of[a,b,low(b),a,low(b),low(a),a,low(b),b,a,low(a),low(b)])put(v)}
  if(!g.v.length)return null;const m=g.mesh();m.mesh.material=solid_();return m};
 for(let z=-480;z<480;z+=96)for(let x=-480;x<480;x+=96)terrain.push({x:x+48,z:z+48,hi:make(x,z,96,2,ground,1.2),lo:make(x,z,96,8,ground,4)});
 for(let z=-1440;z<1440;z+=480)for(let x=-1440;x<1440;x+=480){const m=make(x,z,480,24,height,8,true);if(m)terrain.push({x:x+240,z:z+240,lo:m})}
 /* height map for mountain shadows: 6m cells over 1536m */
 heightData=new Float32Array(256*256);for(let j=0;j<256;j++)for(let i=0;i<256;i++)heightData[j*256+i]=ground(i*6-765,j*6-765);
 {const cells=new Map();for(let c=0;c<80;c++){const cx=rr(-850,520),cz=rr(140,1000);if(openAt(cx,cz)<.6||cz<330&&cx>-230&&cx<260)continue;
   for(let i=0,n=4+floor(rnd()*9);i<n;i++){const x=cx+rr(-30,30),z=cz+rr(-22,22);if(riverD(x,z)<18||abs(z-railZ(x))<12)continue;const y=height(x,z)-.3,k=floor(x/256)+','+floor(z/256);let g=cells.get(k);if(!g)cells.set(k,g=new Geo());
    if(i%3==2){g.blob(x,y+2.6,z,rr(2,3.6),rr(2.4,3.6),rr(2,3.6),[0x365a2a,0x4a6a30][i%2],30,.3,4);continue}
    const w=rr(6,10),d=rr(5,7),h=rr(3,5.4),wc=[0xe4e1d6,0xc7bda6,0x9fa8a6,0xd9d0bc][floor(rnd()*4)],rc=hex([0x3b4048,0x4a5568,0x6a3b32,0x66625f][floor(rnd()*4)]);g.box(x,y,z,w,h,d,wc,15);
    for(const s of[-1,1])g.quad([x-w/2-.4,y+h,z+s*(d/2+.4)],[x+w/2+.4,y+h,z+s*(d/2+.4)],[x+w/2+.4,y+h+1.5,z],[x-w/2-.4,y+h+1.5,z],rc,2);for(const s of[-1,1])g.tri([x+s*w/2,y+h,z-d/2],[x+s*w/2,y+h,z+d/2],[x+s*w/2,y+h+1.4,z],hex(wc),15)}}
  for(const g of cells.values())statics.push(g.solidMesh())}
 buildInteriors();
 for(const g of chunks.values())if(g.v.length)statics.push(g.solidMesh());chunks.clear();
 for(const g of fineChunks.values())if(g.v.length)fines.push(g.solidMesh());fineChunks.clear();
 for(const g of detailChunks.values())if(g.v.length)details.push(g.solidMesh());detailChunks.clear();
}
