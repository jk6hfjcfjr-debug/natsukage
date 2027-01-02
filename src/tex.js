/* ---------- procedural PBR-ish textures: rgb=albedo variation, a=height (leaves: cut-out) ---------- */
const TS=256;
function makeTextures(){const layers=[];const cv2=()=>{const c=document.createElement('canvas');c.width=c.height=TS;return[c,c.getContext('2d',{willReadFrequently:true})]};
 const ph=(i,j,s)=>{const v=sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-floor(v)};
 const pn=(x,y,p,s=0)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>ph((a%p+p)%p,(b%p+p)%p,s);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
 const pf=(u,v,p,s=0)=>pn(u*p,v*p,p,s)*.5+pn(u*p*2,v*p*2,p*2,s+1)*.3+pn(u*p*4,v*p*4,p*4,s+2)*.2;
 const cell=(u,v,p,s)=>{const x=u*p,y=v*p,i=floor(x),j=floor(y);let d=9,d2=9,id=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const I=((i+a)%p+p)%p,J=((j+b)%p+p)%p,q=hypot(i+a+ph(I,J,s)-x,j+b+ph(I,J,s+5)-y);if(q<d){d2=d;d=q;id=ph(I,J,s+9)}else if(q<d2)d2=q}return[d,d2-d,id]};
 const px=fn=>{const d=new Uint8Array(TS*TS*4);for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const c=fn(x/TS,y/TS),o=(y*TS+x)*4;d[o]=clamp(c[0]*128,0,255);d[o+1]=clamp(c[1]*128,0,255);d[o+2]=clamp(c[2]*128,0,255);d[o+3]=clamp(c[3]*255,0,255)}layers.push(d)};
 const gray=(a,h)=>[a,a,a,h];
 /* 0 asphalt: aggregate */
 px((u,v)=>{const[d,e,id]=cell(u,v,64,1),g=pn(u*256,v*256,256,3),a=.8+.25*g+(d<.42?(id-.45)*.7:0)+(pf(u,v,4)-.5)*.3;return gray(a,.4+(d<.42?.35*(1-d*2):0)+g*.15)});
 /* 1 dirt with pebbles */
 px((u,v)=>{const[d,e,id]=cell(u,v,18,11),peb=id>.55&&d<.45,b=.72+.55*pf(u,v,8,4)+(pn(u*128,v*128,128,6)-.5)*.35;return peb?[b*(.9+id*.5),b*(.9+id*.45),b*(.85+id*.4),.55+.45*(1-d/.45)]:[b,b*.97,b*.94,pf(u,v,16,8)*.5]});
 /* 2 grass carpet: many blades */
 {const[c,g]=cv2();g.fillStyle='rgb(105,108,100)';g.fillRect(0,0,TS,TS);let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;g.lineCap='round';
  for(let i=0;i<5200;i++){const x=r()*TS,y=r()*TS,a=-PI/2+(r()-.5)*2.4,l=4+r()*11,k=i/5200,L=55+k*120+r()*50;g.strokeStyle=`rgb(${L*(.9+r()*.35)|0},${L*1.08|0},${L*(.6+r()*.3)|0})`;g.lineWidth=.8+r()*1.3;
   for(const ox of[-TS,0,TS])for(const oy of[-TS,0,TS]){if(x+ox<-16||x+ox>TS+16||y+oy<-16||y+oy>TS+16)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+cos(a)*l,y+oy+sin(a)*l);g.stroke()}}
  const d=g.getImageData(0,0,TS,TS).data,o=new Uint8Array(d);for(let i=0;i<o.length;i+=4)o[i+3]=d[i+1];layers.push(o)}
 /* 3 wood: planks, grain, knots */
 px((u,v)=>{const pl=floor(u*6),o=ph(pl,1,2),w=pn(u*24,v*3,24,pl%3)*.0+pf(u,v,4,pl);const grain=sin((u*6+w*.9+pn(u*48,v*4,48,7)*.12)*30),gap=abs((u*6)%1-.5)>.47,[d]=cell(u+o,v,5,pl),knot=d<.16;
  let a=.82+o*.3+grain*.045+(pn(u*200,v*14,200,4)-.5)*.3+(pf(u,v,3,9)-.5)*.35;if(knot)a*=.6+d*2;if(gap)a*=.35;return[a*1.02,a,a*.97,gap?.05:.6+grain*.12]});
 /* 4 concrete: pits, stains, cracks */
 px((u,v)=>{const[d,e]=cell(u+pf(u,v,8)*.08,v+pf(u,v,8,5)*.08,5,21),crack=e<.035&&pf(u,v,4,30)>.5,pit=pn(u*128,v*128,128,9)>.8,stain=pn(u*24,v*3,24,12);
  const a=.92+(pf(u,v,6,2)-.5)*.4+(pn(u*256,v*256,256,1)-.5)*.18-stain*stain*.22-(crack?.45:0)-(pit?.2:0);return gray(a,crack?0:pit?.2:.5+pf(u,v,16,3)*.25)});
 /* 5 kawara roof tiles */
 px((u,v)=>{const col=u*8,row=v*6,i=floor(col),j=floor(row),fx=col-i,fy=row-j,wave=cos(fx*PI*2),lip=smooth(.0,.16,fy),id=ph(i,j,40);const a=(.72+.3*wave*.6+id*.35+(pf(u,v,12,41)-.5)*.35)*(.45+.55*lip)*(.85+.15*fy);return[a,a*1.01,a*1.04,clamp(.5+wave*.3+(1-fy)*.25,0,1)*lip]});
 /* 6 rock: strata and fractures */
 px((u,v)=>{const w=pf(u,v,4,50),st=pn(3,(v+w*.25)*18,18,51),[d,e,id]=cell(u+w*.15,v+pf(u,v,4,52)*.15,7,53);const r=1-abs(pf(u,v,8,54)*2-1);const a=.68+st*.35+id*.25+r*.18-(e<.05?.3:0)+(pn(u*200,v*200,200,55)-.5)*.25;return[a*1.02,a,a*.95,clamp(r*.45+id*.3+st*.2-(e<.05?.3:0),0,1)]});
 /* 7 plaster */
 px((u,v)=>{const s=pn(u*32,v*2,32,60),a=.96+(pn(u*128,v*128,128,61)-.5)*.14+(pf(u,v,3,62)-.5)*.22-s*s*s*.2;return gray(a,.4+pn(u*96,v*96,96,63)*.3)});
 /* 8 bark */
 px((u,v)=>{const w=pf(u,v,6,70),f=abs(sin((u*11+w*1.6)*PI)),a=.55+f*.6+(pn(u*64,v*16,64,71)-.5)*.4;return[a*1.03,a,a*.94,f*.8]});
 /* 9 broadleaf, 10 cedar needles, 11 bamboo leaves */
 const leaves=(draw,seed)=>{const[c,g]=cv2();let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;draw(g,r);const d=g.getImageData(0,0,TS,TS).data,o=new Uint8Array(d);
  for(let i=0;i<o.length;i+=4){if(o[i+3]<8){o[i]=o[i+1]=o[i+2]=120}else{o[i]=o[i]*.9;}}layers.push(o)};
 const leaf=(g,x,y,a,l,w,L)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=`rgb(${L*.96|0},${L*1.05|0},${L*.8|0})`;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.strokeStyle=`rgba(255,255,220,.25)`;g.lineWidth=.7;g.beginPath();g.moveTo(1,0);g.lineTo(l*.85,0);g.stroke();g.restore()};
 leaves((g,r)=>{for(let i=0;i<300;i++){const a=r()*6.28,q=Math.sqrt(r())*96,x=128+cos(a)*q,y=128+sin(a)*q;leaf(g,x,y,a+(r()-.5)*2,18+r()*16,7+r()*4,70+i*.4+r()*55)}},11);
 leaves((g,r)=>{g.lineCap='round';for(let i=0;i<46;i++){const a=r()*6.28,q=Math.sqrt(r())*80,x=128+cos(a)*q,y=128+sin(a)*q*.8,dir=a+(r()-.5),L=65+i*1.8+r()*40,len=28+r()*26;
   for(let k=0;k<22;k++){const t=k/22,bx=x+cos(dir)*len*t,by=y+sin(dir)*len*t+t*t*9;for(const s of[-1,1]){g.strokeStyle=`rgb(${L*.85|0},${L*1.05|0},${L*.82|0})`;g.lineWidth=2.6;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+cos(dir+s*.8)*13*(1-t*.5),by+sin(dir+s*.8)*13*(1-t*.5));g.stroke()}}}},23);
 leaves((g,r)=>{for(let i=0;i<150;i++){const x=40+r()*176,y=30+r()*170;leaf(g,x,y,PI/2+(r()-.5)*1.8,30+r()*30,4+r()*3,90+r()*110)}},37);
 /* 12 chain-link fence */
 {const[c,g]=cv2();g.strokeStyle='rgb(150,155,158)';g.lineWidth=7;for(let i=-8;i<=16;i++){const o=i*32;g.beginPath();g.moveTo(o,0);g.lineTo(o+TS,TS);g.moveTo(o,0);g.lineTo(o-TS,TS);g.stroke()}
  const d=g.getImageData(0,0,TS,TS).data,o=new Uint8Array(d);for(let i=0;i<o.length;i+=4)if(o[i+3]<8)o[i]=o[i+1]=o[i+2]=140;layers.push(o)}
 /* 13 tactile warning blocks: 5x5 domes */
 px((u,v)=>{const fx=(u*5)%1-.5,fy=(v*5)%1-.5,r=hypot(fx,fy),dome=clamp((.34-r)/.14,0,1),joint=u<.015||v<.015;const a=(joint?.55:.92+dome*.18-(r>.34&&r<.42?.14:0))+(pf(u,v,12,80)-.5)*.3;return gray(a,dome)});
 /* 14 ballast stones */
 px((u,v)=>{const[d,e,id]=cell(u,v,14,90),a=(.55+id*.85)*(e<.09?.45:1)+(pn(u*128,v*128,128,91)-.5)*.3;return[a*(1+(id-.5)*.14),a,a*(1-(id-.5)*.12),clamp(e*1.6,0,1)]});
  /* 15 ishigaki: irregular fitted stones with dark joints */
 px((u,v)=>{const wu=u+(pf(u,v,6,80)-.5)*.07,wv=v+(pf(u,v,6,81)-.5)*.07,[d,e,id]=cell(wu,wv,7,83),joint=e<.09,dome=clamp((e-.05)*2.4,0,1),g=pn(u*180,v*180,180,84)-.5;
  const a=joint?.34+g*.2:.74+id*.55+(pf(u,v,10,85)-.5)*.4+g*.22;return[a*(1.02+id*.04),a,a*.95,joint?.05:.35+dome*.55+g*.15]});
 /* 16 clipped hedge: many small overlapping leaves, seamless */
 {const[c,g]=cv2();g.fillStyle='rgb(44,56,30)';g.fillRect(0,0,TS,TS);let s=91;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<1500;i++){const x=r()*TS,y=r()*TS,a=r()*6.28,l=13+r()*9,w=6+r()*3,L=62+i/1500*105+r()*50;
   for(const ox of[-TS,0,TS])for(const oy of[-TS,0,TS]){if(x+ox<-24||x+ox>TS+24||y+oy<-24||y+oy>TS+24)continue;
    g.save();g.translate(x+ox,y+oy);g.rotate(a);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(l*.5+1.5,2,l*.52,w*.55,0,0,6.29);g.fill();
    g.fillStyle=`rgb(${L*.92|0},${L*1.08|0},${L*.68|0})`;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-w,l,0);g.quadraticCurveTo(l*.5,w,0,0);g.fill();
    g.strokeStyle='rgba(225,240,180,.35)';g.lineWidth=.8;g.beginPath();g.moveTo(1,0);g.lineTo(l*.8,0);g.stroke();g.restore()}}
  const d=g.getImageData(0,0,TS,TS).data,o=new Uint8Array(d);for(let i=0;i<o.length;i+=4)o[i+3]=d[i+1];layers.push(o)}
 return layers}
