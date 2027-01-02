/* ---------- shop fronts and the filling station ---------- */
/* small parts live in their own 24 m meshes and are only drawn close by */
const detailChunks=new Map(),details=[];
function dtl(){const k=floor(F.x/24)+','+floor(F.z/24);let g=detailChunks.get(k);if(!g)detailChunks.set(k,g=new Geo());return g}
let SHOPART;
function shopArt(){const T=(c,s,x,y,col,max)=>{c.fillStyle=col;c.font=`bold ${s}px "Shippori Mincho","Hiragino Mincho ProN",serif`;c.fillText(x.t,x.x,y,max)};
 const fnt=(face,s)=>face?`${s}px "NK ${face}",sans-serif`:`bold ${s}px "Shippori Mincho",serif`;
 const art=(w,h,bg,draw,face)=>{const uv=sign([''],w,h,bg,bg,10),x=uv[0][0]*1024,y=uv[2][1]*AT.height;A.save();A.translate(x,y);A.textAlign='center';A.textBaseline='middle';
  draw(A,(t,px,py,size,col,max)=>{A.fillStyle=col;A.font=fnt(face,size);A.fillText(t,px,py,max)});A.restore();return uv};
 const menu=(title,rows)=>art(150,220,'#f3ead4',(c,t)=>{c.fillStyle='#6a3a20';c.fillRect(0,0,150,34);t(title,75,18,22,'#f8f0d8');rows.forEach(([n,p],i)=>{t(n,52,56+i*27,18,'#2a1c10',88);t(p,122,56+i*27,16,'#a02018',50)})},'brush');
 /* what shows through the glass, painted per trade */
 const room=kind=>art(320,196,'#574636',c=>{const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},txt=(t,x,y,s,col)=>{c.fillStyle=col;c.font=fnt({ramen:'brush',barber:'decol',tofu:'sumi',rice:'mincho'}[kind],s);c.fillText(t,x,y)};
  R(0,0,320,196,'#6a5642');R(0,0,320,34,'#a89474');R(40,8,90,7,'#fffbe0');R(190,8,90,7,'#fffbe0');R(0,168,320,28,'#8a8272');
  const shelf=(y,cols,w,h,neck)=>{for(let x=6;x<312;x+=w+2){const col=cols[floor(rnd()*cols.length)],hh=h*rr(.75,1);R(x,y-hh,w,hh,col);if(neck)R(x+w*.3,y-hh-9,w*.4,9,col);R(x,y-hh*.55,w,hh*.22,'#f4ecd8')}R(0,y,320,5,'#c8a878')};
  if(kind=='sake'){shelf(72,['#3a6a3a','#5a3a18','#28486a','#c8d8c0'],11,30,1);shelf(122,['#5a3a18','#3a6a3a','#8a2a1a'],13,32,1);shelf(165,['#e8e0c8','#b82a20','#d8a830'],28,30,0)}
  else if(kind=='ramen'){for(let i=0;i<7;i++){R(14+i*43,40,30,56,'#f6efda');['醤','味','塩','餃','炒','丼','酒'].forEach((t,k)=>k==i&&txt(t,29+i*43,68,22,'#a81c14'))}R(0,122,320,16,'#c89858');R(0,138,320,34,'#7a3a24');for(let i=0;i<5;i++){R(24+i*62,146,40,10,'#c8281c');R(40+i*62,156,8,30,'#b8bcc0')}for(const x of[70,200]){R(x,108,30,14,'#f4f2ea');R(x,108,30,4,'#c8281c')}}
  else if(kind=='barber'){for(const x of[56,198]){R(x-6,46,78,86,'#d8d8d0');R(x,52,66,74,'#9ac0cc');R(x+12,58,8,50,'#d8ecf0');R(x+10,122,48,36,'#7a1c1c');R(x+4,148,60,14,'#5a1212');R(x+28,162,12,24,'#c8ccd0')}R(140,60,28,40,'#f4f0e4');txt('料金',154,80,13,'#222')}
  else if(kind=='denki'){R(12,50,70,118,'#eef0ec');R(16,54,62,48,'#dfe4e0');R(16,108,62,56,'#dfe4e0');R(94,96,66,72,'#e8ecec');c.fillStyle='#5a6a74';c.beginPath();c.arc(127,132,24,0,7);c.fill();for(const[x,y]of[[176,56],[244,56],[176,112],[244,112]]){R(x,y,60,48,'#2a2c30');R(x+6,y+6,48,34,'#6aa8d8')}R(0,168,320,5,'#c8a878')}
  else if(kind=='tofu'){R(30,40,260,70,'#c8d4d0');for(let i=0;i<5;i++)txt(['絹','木綿','油揚','豆乳','がんも'][i],62+i*50,62,17,'#1c3a2a');R(24,118,272,46,'#d8dcde');R(30,122,260,14,'#8ac0d0');for(let i=0;i<7;i++)R(38+i*36,124,26,10,'#fbf8ec')}
  else if(kind=='rice'){for(let r=0;r<3;r++)for(let i=0;i<6-r%2;i++){const x=14+i*50+(r%2)*25,y=132-r*36;R(x,y,44,34,'#c8a468');R(x+4,y+4,36,3,'#a88448');txt('米',x+22,y+21,18,'#3a2410')}R(0,168,320,5,'#8a6a48')}
  else{shelf(68,['#d8382a','#e8b020','#2a68b8','#3a8a48','#f0e8d8','#e86a9a'],17,28,0);shelf(112,['#e8d030','#c82820','#f4f4f0','#2a88a8','#e87818'],13,30,0);shelf(164,['#d8382a','#e8b020','#2a68b8','#7a4aa8','#48a058'],24,34,0)}
  const g=c.createLinearGradient(0,0,320,196);g.addColorStop(0,'rgba(190,220,235,.34)');g.addColorStop(.4,'rgba(190,220,235,.06)');g.addColorStop(.55,'rgba(230,245,255,.2)');g.addColorStop(.7,'rgba(30,40,50,.12)');R(0,0,320,196,g)});
 SHOPART={
  rooms:Object.fromEntries(['sake','ramen','barber','denki','tofu','rice','goods'].map(k=>[k,room(k)])),
  diner:art(460,90,'#3e2a1a',(c,t)=>{c.strokeStyle='#d8b868';c.lineWidth=5;c.strokeRect(7,7,446,76);t('お食事処',74,47,26,'#e8d8a8',100);t('はるや',290,48,60,'#fbf2d4')},'brush'),
  noren:art(320,110,'#1f2f55',(c,t)=>{['お','食','事','処'].forEach((s,i)=>t(s,40+i*80,58,56,'#f4f0e4'))},'brush'),
  ramenNoren:art(320,110,'#a8231a',(c,t)=>{['ら','ー','め','ん'].forEach((s,i)=>t(s,40+i*80,58,58,'#fff6e0'))},'ramen'),
  lantern:art(44,120,'#c62a1c',(c,t)=>{[...'ラーメン'].forEach((s,i)=>t(s==='ー'?'｜':s,22,18+i*28,26,'#fff4e0'))},'brush'),
  menuD:menu('お品書き',[['ラーメン','450'],['かつ丼','650'],['カレー','500'],['焼きそば','450'],['かき氷','250'],['ラムネ','100']]),
  menuR:menu('一番',[['醤油','420'],['味噌','500'],['塩','450'],['餃子','300'],['炒飯','480'],['ビール','450']]),
  open:art(90,40,'#f8f4e4',(c,t)=>t('営業中',45,22,26,'#b81c14'),'round'),
  ice:art(100,110,'#f4f6f8',(c,t)=>{c.fillStyle='#2a6ab8';for(let i=0;i<5;i++){c.beginPath();c.arc(10+i*20,108,16,0,7);c.fill()}t('氷',50,50,64,'#c81c20')},'brush'),
  price:art(220,200,'#f6f6f2',(c,t)=>{c.fillStyle='#146a38';c.fillRect(0,0,220,40);t('夏影給油所',110,21,28,'#fff');[['レギュラー','98','#c81c20'],['ハイオク','109','#c89010'],['軽油','78','#1a7a3a'],['灯油','38','#1a4a9a']].forEach(([n,p,col],i)=>{c.fillStyle=col;c.fillRect(8,48+i*38,104,32);t(n,60,65+i*38,19,'#fff',98);c.fillStyle='#111';c.fillRect(118,48+i*38,94,32);t(p,165,66+i*38,30,'#ffb020')})},'round'),
  fascia:art(500,56,'#f4f4ee',(c,t)=>{c.fillStyle='#1f8a4a';c.fillRect(0,38,500,18);c.fillStyle='#e8a020';c.fillRect(0,32,500,6);t('ナツカゲ石油　夏影SS',250,18,28,'#146a38')},'round'),
  warn:art(160,60,'#c8201c',(c,t)=>{t('火気厳禁',80,22,30,'#fff');t('給油中エンジン停止',80,48,15,'#fff',150)},'round'),
  pump:art(70,90,'#f2f2ec',(c,t)=>{c.fillStyle='#101418';c.fillRect(6,8,58,44);t('00.0',35,22,18,'#7cf0a0');t('L',54,42,14,'#7cf0a0');t('レギュラー',35,70,13,'#222',66)},'round'),
  wash:art(200,44,'#1a58a8',(c,t)=>t('自動洗車機',100,24,30,'#fff'),'round'),
  sake:art(90,90,'#6a4424',(c,t)=>t('酒',45,48,64,'#f4e8c8'),'brush'),
  rice:art(70,90,'#c8a868',(c,t)=>{t('米',35,34,44,'#3a2410');t('30kg',35,72,18,'#3a2410')},'mincho'),
 }}
const plate=(g,x,y,z,r,col=0xf2efe6)=>g.tube([x,y,z],[x,y+.018,z],r*.85,r,col,15,12);
function bowl(g,x,y,z,soup,r=.13){g.tube([x,y,z],[x,y+.09,z],r*.55,r,0xf4f2ea,15,12);g.tube([x,y+.07,z],[x,y+.085,z],r*.9,r*.9,soup,15,12);g.tube([x,y+.082,z],[x,y+.092,z],r*.99,r*1.03,0xb82a20,15,12)}
function ramen(g,x,y,z){bowl(g,x,y,z,0xb87830);for(let i=0;i<9;i++){const a=i*.7;g.tube([x-.08,y+.088,z-.06+i*.015],[x+.07*cos(a)+.02,y+.092,z-.06+i*.015],.008,.008,0xf0dc90,15,4)}g.tube([x+.04,y+.09,z-.02],[x+.04,y+.102,z-.02],.042,.042,0x9a5a3a,15,8);g.blob(x-.045,y+.1,z+.02,.035,.02,.03,0xf8e8c0,15,0,6);g.box(x+.01,y+.088,z-.075,.06,.07,.008,0x20301c,15)}
function foods(g,x,y,z,which){if(which==0)ramen(g,x,y,z);else if(which==1){bowl(g,x,y,z,0xf0ead8);g.blob(x,y+.105,z,.09,.035,.08,0xd89830,15,.2,7);g.blob(x,y+.135,z,.03,.01,.03,0x3a8a30,15,.2,5)}
 else if(which==2){plate(g,x,y,z,.15);g.blob(x-.05,y+.04,z,.07,.04,.08,0xfaf8f0,15,.1,7);g.blob(x+.05,y+.025,z,.08,.022,.09,0x8a5a18,15,.2,7);for(let i=0;i<4;i++)g.blob(x+.03+i*.018,y+.05,z-.04+i*.028,.017,.015,.017,i%2?0xd86a20:0xc83020,15,0,4)}
 else if(which==3){plate(g,x,y,z,.15);g.blob(x,y+.045,z,.1,.045,.065,0xf0c020,15,.04,9);g.tube([x-.07,y+.088,z],[x+.07,y+.088,z],.012,.012,0xc02018,15,5)}
 else{g.tube([x,y,z],[x,y+.08,z],.025,.075,0xcfe4ee,15,10);g.blob(x,y+.12,z,.07,.065,.07,0xf4f8fc,15,.12,8);g.blob(x,y+.15,z,.05,.035,.05,0xe83040,15,.15,7)}}
/* split one noren cloth into hanging strips */
function noren(d,x,y,z,w,h,uv,n=4){const u0=uv[0][0],u1=uv[1][0],v0=uv[0][1],v1=uv[2][1];for(let i=0;i<n;i++){const a=x-w/2+i*w/n,b=a+w/n-.025,s=u0+(u1-u0)*i/n,t=u0+(u1-u0)*(i+1)/n;
  d.quad([a,y,z+.015*(i%2)],[b,y,z+.015*(i%2)],[b,y+h,z],[a,y+h,z],[1,1,1],13,[[s,v0],[t,v0],[t,v1],[s,v1]])}
 d.tube([x-w/2-.1,y+h+.02,z],[x+w/2+.1,y+h+.02,z],.022,.022,0x4a3020,1,6)}
function chochin(d,x,y,z){for(const[a,b,r0,r1]of[[0,.08,.11,.18],[.08,.22,.18,.22],[.22,.38,.22,.22],[.38,.52,.22,.18],[.52,.6,.18,.11]])d.tube([x,y+a,z],[x,y+b,z],r0,r1,0xc62a1c,6,14);
 for(const yy of[-.06,.6])d.tube([x,y+yy,z],[x,y+yy+.07,z],.115,.115,0x151515,15,12);d.tube([x,y+.66,z],[x,y+.95,z],.008,.008,0x222222,4,4);board(d,x,y+.3,z+.2,.16,.46,SHOPART.lantern,0,false)}
function shopBench(g,d,x,z,w,col=0xb02820){g.box(x,.36,z,w,.07,.4,col,14);for(const a of[-w/2+.08,w/2-.08])for(const b of[-.15,.15])d.box(x+a,0,z+b,.06,.36,.06,0x5a4028,1)}
function crate(d,x,y,z,col){d.box(x,y,z,.5,.28,.36,col,15);for(let i=0;i<4;i++)for(let k=0;k<3;k++){const u=x-.17+i*.115,v=z-.1+k*.1;d.tube([u,y+.28,v],[u,y+.36,v],.035,.013,0x5a3408,7,6);d.tube([u,y+.36,v],[u,y+.38,v],.015,.015,0xd8b040,15,5)}}
function eatery(title,text,dishes){return()=>panel(title,text,dishes.map(([n,m])=>[n+'を頼む',()=>{audio.door();toast(m)}]))}
/* 駅前食堂 はるや */
function diner(L){const{w,d}=L,g=geoAt(L.x,L.z),D=dtl(),x1=w/2,fz=d/2,y=.15,H1=3,H2=2.25,top=y+H1+H2,S=SHOPART;
 g.box(0,-.6,0,w+.1,.75,d+.1,0x9c988e,15);shell(g,{x1,zb:-fz,zf:fz,y,H:H1,door:1.4,out:0xe2d6bc,floor:0x7a5a3a,fm:1,trim:0x4a3020});furnish(I=>fitDiner(I,{x1:x1-.14,zb:-fz+.02,zf:fz,y,H:H1}));solid(g,0,y+H1,0,w,H2,d,0xd6c7a8,15);occluder(0,y+H1,0,w,H2,d);
 const ry=roof(g,w,d,top,'gable',hex(0x6a3a30),2);for(const a of[-x1,x1])g.tri([a,top,-fz],[a,top,fz],[a,ry-.14,0],hex(0xd6c7a8),15);antenna(D,-x1*.5,ry-.05,0);utilities(D,w,d,y);
 /* tiled lower wall and timber posts */
 for(const s of[-1,1])g.box(s*(x1+1.4)/2,y,fz+.02,x1-1.4,.64,.05,0x5a3a2a,11);for(const a of[-x1+.08,x1-.08])g.box(a,y,fz+.06,.15,H1,.1,0x4a3020,1);
 /* tiled lean-to over the front */
 const ex=fz+1.15;g.quad([-x1-.25,2.72,ex],[x1+.25,2.72,ex],[x1+.25,3.12,fz],[-x1-.25,3.12,fz],hex(0x6a3a30),2);g.quad([-x1-.25,2.64,ex],[-x1-.25,3.04,fz],[x1+.25,3.04,fz],[x1+.25,2.64,ex],[.34,.24,.16],1);g.box(0,2.62,ex,w+.5,.11,.06,0x4a3020,1);
 for(let a=-x1-.15;a<x1+.25;a+=.27){D.tube([a,2.75,ex+.02],[a,3.16,fz],.04,.04,0x7a463a,15,6);D.blob(a,2.74,ex+.03,.052,.052,.03,0x4a2a24,15,0,6)}
 /* sign and upper windows */
 board(g,0,3.72,fz+.1,4.5,.88,S.diner,0,false);g.box(0,3.25,fz+.04,4.66,.95,.08,0x2a1a10,1);for(const s of[-1,1]){sash(g,s*3.15,y+H1+.65,fz,1.15,1,0,false,true);D.tube([s*1.6,4.45,fz+.1],[s*1.6,4.4,fz+.45],.015,.015,0x222222,4,4);D.blob(s*1.6,4.38,fz+.47,.09,.05,.09,0x2a2a2a,15,0,8);lamp(s*1.6,4.2,fz+.7,.5);sash(g,s*x1,y+1.2,-d*.1,1.1,1,s,false)}
 /* sliding doors with frosted glass, noren, "open" tag */
 const dx=0;
 noren(D,dx,1.72,fz+.3,2.7,.72,S.noren);board(D,dx+1.75,1.25,fz+.14,.42,.19,S.open,0,false);lamp(dx,2.4,fz+.8,1.1);
 /* show case of wax food */
 const cx=x1-1.28;solid(g,cx,0,fz+.38,2.5,.72,.62,0x6a4428,1);g.box(cx,.72,fz+.14,2.46,1.28,.05,0xf6efd8,6);g.box(cx,2,fz+.38,2.56,.14,.66,0x6a4428,1);
 for(const a of[-1.23,-.41,.41,1.23])D.box(cx+a,.72,fz+.66,.035,1.28,.035,ALU,15);for(const h of[.74,1.36]){D.box(cx,h,fz+.42,2.44,.025,.5,0xd8d4c4,15);D.box(cx,h-.02,fz+.68,2.44,.05,.02,ALU,15)}
 for(let r=0;r<2;r++)for(let i=0;i<5;i++){const u=cx-.96+i*.48,yy=.765+r*.62,k=(i+r*2)%5;foods(D,u,yy,fz+.42,k);D.box(u,yy,fz+.62,.16,.07,.012,0xfaf6e8,15);D.box(u,yy+.025,fz+.628,.1,.018,.002,0x8a1a10,15)}
 /* menu stand, bench, ice flag, lanterns */
 g.box(-3.25,0,fz+.75,.06,1.3,.06,0x4a3020,1);g.box(-3.25,.4,fz+.76,.72,1.05,.05,0x4a3020,1);board(D,-3.25,.93,fz+.8,.65,.95,S.menuD,0,false);circle(-3.25,fz+.75,.25);
 shopBench(g,D,-2.15,fz+.4,1.15);D.tube([-x1-.05,0,fz+1.35],[-x1-.05,2.3,fz+1.35],.018,.018,0xd8dcde,15,5);board(D,-x1+.24,1.75,fz+1.35,.52,.58,S.ice);circle(-x1-.05,fz+1.35,.06);
 for(const a of[-1.7,1.5])chochin(D,a,1.75,fz+.95);
 /* kitchen duct, crates, pot plants */
 D.box(x1+.2,2,-d*.2,.4,.5,.6,0xa8aca8,15);D.tube([x1+.24,2.5,-d*.2],[x1+.24,top+.9,-d*.2],.13,.13,0x9aa0a4,15,10);D.box(x1+.24,top+.9,-d*.2,.38,.12,.38,0x777c80,15);
 for(let i=0;i<3;i++)crate(D,x1+.35,i*.3,1.7,i%2?0xe8b820:0xc83028);
 for(const a of[-1.6,3.9]){D.tube([a,0,fz+.95],[a,.26,fz+.95],.11,.15,0xa2553a,3,8);D.blob(a,.42,fz+.95,.19,.2,.19,0x4a7a30,0,.4,7)}
 act(dx,1.3,fz+.5,'食堂に声をかける',eatery('駅前食堂 はるや','「いらっしゃい。外の縁台で食べていきな」\n\nラーメン 四五〇円　かつ丼 六五〇円\nかき氷 二五〇円',[['ラーメン','縁台で熱いラーメンをすする。汗が出るのに、箸が止まらない。'],['かつ丼','甘辛いつゆがしみている。おばちゃんが漬物をおまけしてくれた。'],['かき氷','いちごのかき氷。こめかみがきんと痛む。']]))}
const tradeOf=n=>n.includes('らーめん')?'ramen':n.includes('酒店')?'sake':n.includes('理容')?'barber':n.includes('豆腐')?'tofu':n.includes('電器')?'denki':n.includes('米')?'rice':'goods';
/* a pane cut out of a painting: slice i of n */
function pane(g,x,y,z,w,h,uv,i,n){const u0=uv[0][0],u1=uv[1][0],a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n,v0=uv[0][1],v1=uv[2][1];
 g.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],[1,1,1],13,[[a,v0],[b,v0],[b,v1],[a,v1]])}
/* dressing for the ground floor of each shop-house, by trade */
function shopDress(L,g,fz,y,band){const D=dtl(),x1=L.w/2,n=L.opt.name||'',S=SHOPART,say=(label,title,text)=>act(0,1.3,fz+.4,label,()=>panel(title,text));
 if(n.includes('らーめん')){noren(D,-.2,y+1.55,fz+.3,3.4,.85,S.ramenNoren);chochin(D,-2.3,1.35,fz+.6);chochin(D,1.9,1.35,fz+.6);g.box(0,y+2.34,fz+.14,L.w-.6,.14,.1,0x9a1c14,15);g.box(x1-1.4,.0,fz+.55,.6,1.15,.05,0x4a3020,1);board(D,x1-1.4,.68,fz+.59,.55,.8,S.menuR,0,false);
  D.box(-x1+.9,y+1.75,fz+.14,.6,.45,.18,0x8a8e90,15);for(let i=0;i<5;i++)D.box(-x1+.9,y+1.8+i*.075,fz+.24,.5,.02,.01,0x3a3e42,4);shopBench(g,D,-x1+1.2,fz+.6,1.2,0x7a4a2a);lamp(0,2.3,fz+.9,1);
  act(0,1.3,fz+.4,'らーめん屋をのぞく',eatery(n,'「へい、らっしゃい！」\n\n醤油 四二〇円　味噌 五〇〇円\n餃子 三〇〇円',[['醤油ラーメン','澄んだ醤油味。なるとと海苔がのっている。'],['餃子','焼き目がぱりっと音を立てる。']]))}
 else if(n.includes('酒')){for(let i=0;i<3;i++)for(let k=0;k<3-i%2;k++)crate(D,x1-.45-i*.54,k*.3,fz+.45,[0xe8b820,0xc83028,0x3a6aa8][i]);
  D.blob(-x1+.75,y+2.2,fz+.42,.28,.28,.28,0x6a7a30,14,.12,12);D.tube([-x1+.75,y+2.45,fz+.4],[-x1+.75,y+2.6,fz+.2],.008,.008,0x222222,4,4);board(D,-x1+.75,y+1.25,fz+.16,.55,.55,S.sake,0,false);say('酒屋をのぞく',n,'瓶ビール 一本三百円\nラムネ冷えてます\n\n配達用の自転車が出払っている。')}
 else if(n.includes('理容')){const px=-x1+.3,pz=fz+.32;g.tube([px,y+.7,pz],[px,y+.85,pz],.15,.15,ALU,15,14);for(let i=0;i<14;i++)D.tube([px,y+.85+i*.07,pz],[px,y+.92+i*.07,pz],.11,.11,[0xd8201c,0xf6f6f4,0x1c48b8,0xf6f6f4][i%4],6,14);g.tube([px,y+1.83,pz],[px,y+1.98,pz],.15,.06,ALU,15,14);
  shopBench(g,D,x1-1,fz+.55,1.2,0x2f5c7a);say('理髪店をのぞく',n,'大人 二千八百円\n顔そり付き\n\nラジオから高校野球が聞こえる。')}
 else if(n.includes('豆腐')){solid(g,x1-1,0,fz+.55,1.4,.62,.55,0xb8bcc0,15);D.box(x1-1,.62,fz+.55,1.3,.03,.46,0x8ac0d0,7);for(let i=0;i<8;i++)D.box(x1-1.5+(i%4)*.33,.64,fz+.43+floor(i/4)*.22,.18,.08,.14,0xf8f4e4,15);
  D.tube([x1-1.6,1.2,fz+.3],[x1-1.6,.75,fz+.5],.015,.015,0xc8b070,0,4);say('豆腐屋をのぞく',n,'絹ごし 一丁百二十円\n油揚げ 三枚百円\n\n水の音が涼しい。')}
 else if(n.includes('電器')){g.box(x1-1.25,0,fz+.5,1.9,.55,.55,0x7a5a3a,1);for(let i=0;i<3;i++){const u=x1-1.85+i*.6;D.box(u,.55,fz+.5,.5,.42,.4,0x2a2c30,15);D.box(u,.61,fz+.71,.4,.3,.012,0x5a8ac8,6);D.tube([u,.97,fz+.45],[u-.14,1.22,fz+.45],.006,.006,0xc8ccd0,15,3);D.tube([u,.97,fz+.45],[u+.14,1.22,fz+.45],.006,.006,0xc8ccd0,15,3)}
  D.tube([-x1+.5,0,fz+.5],[-x1+.5,1.1,fz+.5],.02,.02,0xb8bcc0,15,5);D.tube([-x1+.5,1.1,fz+.5],[-x1+.5,1.1,fz+.58],.2,.2,0x8ac0d8,15,14);say('電器屋のテレビを見る',n,'店頭のテレビが三台、同じ番組を映している。\n\n「エアコン工事 承ります」')}
 else if(n.includes('米')){for(let k=0;k<3;k++)for(let i=0;i<3-k;i++){const u=x1-.5-i*.5-k*.25;D.box(u,k*.3,fz+.55,.46,.29,.36,0xc8a868,14);board(D,u,k*.3+.15,fz+.74,.2,.25,S.rice,0,false)}wall(x1-1.8,fz+.3,x1-.2,fz+.8,0,.9);
  shopBench(g,D,-x1+1,fz+.55,1.1,0x7a6a4a);say('米屋をのぞく',n,'新米予約受付中\n精米いたします\n\n米ぬかの甘い匂いがする。')}
 else{for(let i=0;i<3;i++){const u=x1-.6-i*.62;g.box(u,0,fz+.6,.55,.34,.4,[0xc8382c,0xe8b820,0x3a6aa8][i],15);for(let q=0;q<8;q++)D.blob(u-.18+(q%4)*.12,.4,fz+.52+floor(q/4)*.15,.07,.06,.07,[0xd83a2a,0x4a8a30,0xe8a020][i],0,.1,5)}
  g.box(-x1+.75,0,fz+.55,.95,.82,.55,0xf2f6f8,15);D.box(-x1+.75,.82,fz+.55,.85,.03,.45,0x8ac0d8,7);board(D,-x1+.75,.45,fz+.84,.4,.44,S.ice,0,false);
  say('店先の張り紙',n||'みどり商店','アイス 五十円から\nラムネ冷えてます\n\n「暑いので、裏の井戸水でラムネを冷やしています」')}}
/* a late-1990s filling station */
function gasStation(g){const D=dtl(),S=SHOPART,GR=0x1f8a4a,WH=0xf2f2ec;
 g.box(0,-.25,3.7,17.6,.28,15.4,0x8c8b84,15);
 /* canopy: columns, deck, lit soffit, sign band on all sides */
 for(const u of[-4,4]){g.tube([u,0,3],[u,4.5,3],.2,.2,WH,15,14);D.tube([u,0,3],[u,1,3],.23,.23,GR,15,14);circle(u,3,.25)}
 g.box(0,4.5,3,13,.2,7,WH,15);g.box(0,4.7,3,13.2,.72,7.2,WH,15);g.box(0,4.76,3,13.24,.18,7.24,GR,15);g.box(0,4.94,3,13.25,.07,7.25,0xe8a020,15);
 board(g,0,5.14,6.63,6.4,.7,S.fascia,0,false);for(const u of[-6.62,6.62])board(g,u,5.14,3,5.6,.62,S.fascia,u<0?-PI/2:PI/2,false);
 for(const u of[-4,0,4])for(const v of[1.3,4.7]){g.box(u,4.46,v,1.3,.05,.5,0xfff6da,8);lamp(u,4.2,v,.55)}
 /* pump islands */
 for(const u of[-4,4]){g.box(u,0,3,1.15,.17,3.4,0xc4c0b4,3);D.box(u,.17,3,1.17,.02,3.42,0xe8c020,15);
  for(const k of[-.85,.85]){const z=3+k,body=k<0?0xc8281c:0xe8a818;solid(g,u,.17,z,.62,1.5,.46,WH,15);g.box(u,.17,z,.66,.5,.5,body,15);g.box(u,1.67,z,.7,.24,.54,body,15);D.box(u,1.91,z,.62,.05,.46,WH,15);
   for(const s of[-1,1]){board(D,u,1.25,z+s*.235,.42,.54,S.pump,s>0?0:PI,false);D.box(u+s*.34,1,z,.08,.34,.16,0x1a1c1e,4);D.tube([u+s*.36,1.2,z],[u+s*.5,1.36,z],.035,.03,0x8a8e92,15,6);
     let p=[u+s*.37,1.05,z];for(let i=1;i<=8;i++){const t=i/8,q=[u+s*(.37+sin(t*PI)*.28),1.05-sin(t*PI)*.75+t*.65,z+sin(t*PI)*.12];D.tube(p,q,.022,.022,0x111214,0,6);p=q}}}
  for(const k of[-1.9,1.9]){for(let i=0;i<5;i++)D.tube([u,i*.17,3+k],[u,(i+1)*.17,3+k],.07,.07,i%2?0x151515:0xe8c020,15,10);D.blob(u,.86,3+k,.08,.05,.08,0xe8c020,15,0,8);circle(u,3+k,.1)}
  D.box(u,.17,3,.34,.5,.34,0xc8281c,15);D.box(u,.67,3,.2,.08,.2,0x222222,4);board(D,u,2.35,3.24,.9,.34,S.warn,0,false);D.box(u,2.15,3.2,.94,.4,.03,0xd8dcde,15)}
 /* office and sales room */
 solid(g,0,0,-2.4,7.2,3,3,0xe8e6dc,15);g.box(0,3,-2.4,7.5,.28,3.3,GR,15);g.box(0,2.5,-.86,7.22,.16,.06,0xe8a020,15);
 g.box(-1.3,.35,-.88,3.8,2,.04,0x7c98a4,7);for(let a=-3.2;a<=.65;a+=.95)D.box(a,.3,-.83,.07,2.1,.06,ALU,15);for(const h of[.3,1.05,2.37])D.box(-1.3,h,-.83,3.9,.06,.07,ALU,15);
 g.box(1.9,0,-.88,1.7,2.3,.04,0x8aa6b0,7);for(const a of[1.05,1.9,2.75])D.box(a,0,-.83,.07,2.34,.07,ALU,15);D.box(1.9,2.3,-.83,1.78,.07,.07,ALU,15);
 for(let i=0;i<5;i++)D.box(-2.8+i*.36,0,-.62,.24,.34,.16,i%2?0xc8281c:0x2a58a8,15);
 for(let s=0;s<2;s++)for(let i=0;i<4-s;i++){const x=4.25+s*.1,y=.16+i*.25,z=-2.9+s*.9;D.tube([x,y-.11,z],[x,y+.11,z],.36,.36,0x17181a,0,16);D.tube([x,y+.105,z],[x,y+.13,z],.18,.18,0x9aa0a4,15,12)}circle(4.3,-2.5,.6);
 for(const[x,c]of[[5.3,0x2a58a8],[6,0xc8281c]]){D.tube([x,0,-3.2],[x,.9,-3.2],.29,.29,c,15,14);for(const h of[.25,.65,.88])D.tube([x,h,-3.2],[x,h+.04,-3.2],.31,.31,0x8a8e92,15,14);circle(x,-3.2,.32)}
 g.box(7.4,.5,-2.8,1.1,1.1,1.5,WH,15);g.tube([7.4,1.6,-2.8],[7.4,1.75,-2.8],.14,.14,GR,15,10);for(const a of[-.4,.4])D.box(7.4+a,0,-2.8,.1,.5,1.3,0x55585c,4);board(D,6.83,1.15,-2.8,.8,.3,S.warn,-PI/2,false);wall(6.85,-3.55,7.95,-2.05,0,1.7);
 /* car wash gantry */
 for(const u of[-8.2,-5.6]){g.box(u,0,-2,.34,2.7,.7,0x1a58a8,15);D.tube([u+(u<-7?.36:-.36),.15,-2],[u+(u<-7?.36:-.36),2.35,-2],.24,.24,0x2a6ab8,14,12);for(let i=0;i<16;i++){const yy=.2+i*.14,a=i*1.9;D.blob(u+(u<-7?.36:-.36)+cos(a)*.17,yy,-2+sin(a)*.17,.12,.07,.12,0x3a80c8,14,.5,6)}wall(u-.2,-2.4,u+.2,-1.6,0,2.7)}
 g.box(-6.9,2.7,-2,3,.5,.75,0x1a58a8,15);board(g,-6.9,2.95,-1.6,2.6,.42,S.wash,0,false);D.tube([-8,2.4,-2],[-5.8,2.4,-2],.2,.2,0x2a6ab8,14,12);for(const a of[-.5,.5])D.box(-6.9+a,0,-.2,.14,.04,4,0x8a8e92,4);
 /* road-side price tower, lane paint, drain grate, flags */
 g.box(7.9,0,8.6,.5,2.4,.24,0x8a8e92,15);g.box(7.9,2.4,8.6,2.2,2.05,.3,GR,15);board(g,7.9,3.42,8.76,2,1.82,S.price,0,false);board(g,7.9,3.42,8.44,2,1.82,S.price,PI,false);circle(7.9,8.6,.3);lamp(7.9,2.4,9.2,.8);
 for(const u of[-6,-2,2,6])D.box(u,.035,8.4,.1,.008,3.4,0xf0eee4,3);D.box(0,.035,10.9,17,.008,.25,0x44484a,4);for(let u=-8.4;u<8.5;u+=.18)D.box(u,.04,10.9,.05,.008,.22,0x14161a,4);
 for(const u of[-8.4,-7.2,-6]){D.tube([u,0,10.4],[u,2.4,10.4],.018,.018,0xd8dcde,15,4);D.box(u+.24,.7,10.4,.42,1.65,.015,u==-7.2?0xe8a020:GR,14);circle(u,10.4,.06)}
 act(0,1.2,-.4,'給油所の事務所をのぞく',()=>panel('ナツカゲ石油 夏影SS','レギュラー 一リットル 98円\n灯油の配達いたします\n\n「洗車 一回五百円」\n事務所の扇風機が首を振っている。'))}
