/* ---------- 夏影小学校: sandy schoolyard inside a green mesh fence, three-storey block, gym and pool ---------- */
const FG=0x2f8257; /* the green of a school fence */
function meshFence(g,x0,z0,x1,z1,y=0,H=1.8,collide=true){const len=hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(len/2)),a=atan2(-(z1-z0),x1-x0),mx=(x0+x1)/2,mz=(z0+z1)/2;
 for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);g.tube([x,y-.2,z],[x,y+H+.08,z],.038,.038,FG,15,6);g.box(x,y+H+.06,z,.11,.05,.11,0x246b46,15)}
 for(const h of[.16,H*.52,H])g.tube([x0,y+h,z0],[x1,y+h,z1],.024,.024,FG,15,5);
 g.quad([x0,y+.16,z0],[x1,y+.16,z1],[x1,y+H,z1],[x0,y+H,z0],hex(0x3c9a68),35,[[0,0],[len,0],[len,H-.16],[0,H-.16]]);
 g.box(mx,y-.2,mz,len+.16,.32,.18,0xaaa89e,3,a);
 if(collide)wall(min(x0,x1)-.08,min(z0,z1)-.08,max(x0,x1)+.08,max(z0,z1)+.08,y,y+H)}
const flat=(g,x0,z0,x1,z1,y,col,m=3)=>g.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],hex(col),m);
const stripe=(g,ax,az,bx,bz,w=.09,y=.05)=>{const dx=bx-ax,dz=bz-az,l=hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;g.quad([ax+nx,y,az+nz],[bx+nx,y,bz+nz],[bx-nx,y,bz-nz],[ax-nx,y,az-nz],hex(0xeeece2),3)};
function schoolWindows(g,x,y,z,w){ /* a bay of sliding windows with a high transom */
 g.box(x,y,z,w,1.75,.06,0x8aa2ac,7);for(let k=0;k<=4;k++)g.box(x-w/2+k*w/4,y-.03,z+.02,.055,1.81,.08,0xc9ced0,15);
 for(const h of[0,1.28,1.75])g.box(x,y+h-.03,z+.02,w+.08,.065,.1,0xc9ced0,15);g.box(x,y-.14,z+.08,w+.18,.08,.22,0xb8b4a8,3)}
function mainBlock(g){const X=-8,Z=-17,W=56,D=9,F_=3.5,H=F_*3,zf=Z+D/2,zb=Z-D/2,wallC=0xe9e4d2,band=0xb86a4c,rail=0xd5dad8;
 solid(g,X,0,Z,W,H,D,wallC,10);occluder(X,0,Z,W,H,D);g.box(X,-.2,Z,W+.2,.75,D+.2,0x9a968a,3);
 g.box(X,H,Z,W+.5,.28,D+.5,0xbdb8a8,3);
 for(const[dz,w,d]of[[D/2,W+.5,.18],[-D/2,W+.5,.18]])g.box(X,H+.28,Z+dz,w,.42,d,wallC,10);for(const s of[-1,1])g.box(X+s*W/2,H+.28,Z,.18,.42,D+.5,wallC,10);
 meshFence(g,X-W/2+.5,zf-.4,X+W/2-.5,zf-.4,H+.28,1.4,false);
 for(const tx of[X-18,X+19]){for(const a of[-1,1])for(const b of[-.6,.6])g.tube([tx+a,H+.2,Z-1+b],[tx+a,H+1.2,Z-1+b],.07,.07,0x6a6e70,4,5);g.box(tx,H+1.2,Z-1,2.6,1.4,1.8,0xd9dcd6,15)}
 for(let f=0;f<3;f++){const y=f*F_;
  g.box(X,y+F_-.22,zf+.04,W+.1,.22,.12,band,4);g.box(X,y+F_-.2,zb-.04,W+.1,.18,.1,band,4);
  for(let i=0;i<16;i++){const u=X-W/2+1.75+i*3.5,mid=abs(u-X)<3.6;
   if(!mid)schoolWindows(g,u,y+1.05,zf+.02,2.95);
   if(!(f==0&&mid)){g.box(u,y+1.15,zb-.02,2.2,1.4,.05,0x8aa2ac,7);g.box(u,y+1.15,zb-.05,.06,1.4,.04,0xc9ced0,15);g.box(u,y+1.8,zb-.05,2.28,.06,.04,0xc9ced0,15)}}
  /* balcony ledge and handrail along each upper floor */
  if(f)for(const[a,b]of[[X-W/2,X-3.8],[X+3.8,X+W/2]]){const m=(a+b)/2,l=b-a;g.box(m,y+.42,zf+.5,l,.16,1.05,0xcfcabc,3);
   for(const h of[1.08,1.34])g.tube([a+.05,y+h,zf+.98],[b-.05,y+h,zf+.98],.032,.032,rail,15,5);for(let u=a+.1;u<b;u+=1.75)g.tube([u,y+.55,zf+.98],[u,y+1.34,zf+.98],.028,.028,rail,15,4)}}
 /* pillars between the bays, drain pipes */
 for(let i=0;i<=16;i++){const u=X-W/2+i*3.5;if(abs(u-X)<3.6)continue;g.box(u,0,zf+.1,.34,H,.24,0xdcd6c2,10);if(i%4==2)g.tube([u+.28,0,zf+.14],[u+.28,H,zf+.14],.06,.06,0x8c8a82,4,6)}
 /* central stair tower with the clock */
 solid(g,X,0,zf+.15,7,H+3.4,1.1,0xf1ecdb,10);g.box(X,H+3.4,zf+.15,7.4,.26,1.5,band,4);
 for(const u of[-3.5,3.5])g.box(X+u,0,zf+.74,.4,H+3.4,.12,band,4);
 for(let f=1;f<3;f++){g.box(X,f*F_+.55,zf+.72,3.4,2.4,.05,0x8aa2ac,7);for(const k of[-1.7,-.57,.57,1.7])g.box(X+k,f*F_+.52,zf+.74,.07,2.46,.06,0xc9ced0,15);for(const h of[.52,1.7,2.92])g.box(X,f*F_+h,zf+.74,3.5,.07,.07,0xc9ced0,15)}
 {const cy=H+1.9,z=zf+.72;g.tube([X,cy,z],[X,cy,z+.06],1.12,1.12,0x4a4e52,15,28);g.tube([X,cy,z+.05],[X,cy,z+.08],.98,.98,0xf6f4ea,15,28);
  for(let k=0;k<12;k++){const q=k/12*PI*2;g.box(X+sin(q)*.82,cy+cos(q)*.82-.04,z+.09,.07,.08,.01,0x222222)}
  g.tube([X,cy,z+.1],[X-.4,cy+.34,z+.1],.035,.035,0x151515,0,5);g.tube([X,cy,z+.11],[X+.28,cy+.72,z+.11],.025,.025,0x151515,0,5)}
 /* entrance: canopy on posts, glass doors, steps and shoe lockers behind the glass */
 const ez=zf+.72;g.box(X,2.95,ez+1.55,9,.28,3.2,0xcfcabc,3);g.box(X,3.0,ez+3.14,9,.34,.08,band,4);
 for(const u of[-4.1,4.1]){g.tube([X+u,0,ez+2.9],[X+u,2.95,ez+2.9],.15,.15,0xdcd6c2,10,10);circle(X+u,ez+2.9,.18)}
 for(const u of[-2.6,-.87,.87,2.6])closedDoor(g,X+u,.18,ez+.04,1.65,2.5);
 g.box(X,-.1,ez+.9,8,.2,1.8,0xa8a498,3);g.box(X,-.15,ez+2.1,8.8,.2,.7,0x98948a,3);
 for(const u of[-6.2,6.2]){g.box(X+u,0,zf+1.2,3,.34,.8,0x8a5a40,4);for(let k=0;k<9;k++)g.blob(X+u-1.2+k*.3,.46,zf+1.2,.2,.17,.26,0x3f6e28,33,.3,6)}
 board(g,X,3.5,ez+3.2,4.6,.62,TSG.schoolH,0,false);
 act(X,1.4,ez+1.2,'昇降口をのぞく',()=>panel('昇降口','ずらりと並んだ下駄箱に\n上履きがまばらに残っている。\n\n廊下の奥からピアノの音がする。'))}
function gym(g){const X=32,Z=-10,W=17,D=26,H=6,R=2.6,wallC=0xe4ded0,zf=Z+D/2,zb=Z-D/2,N=12;
 solid(g,X,0,Z,W,H,D,wallC,10);occluder(X,0,Z,W,H,D);g.box(X,-.2,Z,W+.2,.8,D+.2,0x8c887c,3);
 const Y=t=>H+sin(t*PI)*R;
 for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,xa=X-W/2-.4+(W+.8)*a,xb=X-W/2-.4+(W+.8)*b,ya=Y(a),yb=Y(b);
  g.quad([xa,ya,zf+.5],[xb,yb,zf+.5],[xb,yb,zb-.5],[xa,ya,zb-.5],hex(0x5c7c8c),15);
  for(const z of[zf,zb])g.quad([xa,H,z],[xb,H,z],[xb,yb-.06,z],[xa,ya-.06,z],hex(wallC),10);
  g.tube([xa,ya+.04,zf+.5],[xb,yb+.04,zf+.5],.11,.11,0xd8dcda,15,5);g.tube([xa,ya+.02,zf+.5],[xa,ya+.02,zb-.5],.035,.035,0x47646f,15,4)}
 for(const s of[-1,1]){const x=X+s*(W/2+.03);g.box(x,3.7,Z,.06,1.5,D-3,0x8aa2ac,7);for(let z=zb+1.5;z<=zf-1.4;z+=2.3){g.box(x+s*.03,3.66,z,.06,1.6,.09,0xc9ced0,15);g.box(x+s*.1,0,z,.28,H,.4,0xd2cbbb,10)}g.box(x+s*.02,4.42,Z,.05,.07,D-3,0xc9ced0,15)}
 for(const u of[-4.6,4.6]){g.box(X+u,3.5,zf+.03,3.6,1.6,.05,0x8aa2ac,7);for(const k of[-1.8,-.6,.6,1.8])g.box(X+u+k,3.46,zf+.06,.07,1.68,.05,0xc9ced0,15)}
 for(const u of[-1.25,1.25]){g.box(X+u,0,zf+.03,2.4,3,.07,0x4a6a58,15);for(const k of[-.6,.6])g.box(X+u+k,1.5,zf+.08,.7,1.1,.02,0x8aa2ac,7);g.box(X+u*.16,1.25,zf+.09,.05,.5,.03,0xd8dcde,4)}
 g.box(X,3.2,zf+.9,6.2,.22,1.9,0xbdb8a8,3);board(g,X,4,zf+.08,2.8,.6,TSG.gym,0,false);
 /* covered walk to the classrooms */
 g.box(21.5,2.7,-17,3.4,.14,2.4,0x7a8a90,15);for(const z of[-18,-16])g.tube([21.6,0,z],[21.6,2.7,z],.06,.06,0xb8bcbe,15,6)}
function swimPool(g){const x0=21,x1=42,z0=8,z1=23,wx0=24,wx1=39,wz0=10.6,wz1=20.4,y=.6,deck=0x9aa6a4;
 for(const[a,b,c,d]of[[x0,z0,x1,wz0],[x0,wz1,x1,z1],[x0,wz0,wx0,wz1],[wx1,wz0,x1,wz1]])g.box((a+c)/2,-.2,(b+d)/2,c-a,y+.2,d-b,deck,15);
 wall(x0,z0,x1,z1,0,2.6);
 flat(g,wx0,wz0,wx1,wz1,.16,0x62b4d4,15);
 for(const[ax,az,bx,bz]of[[wx0,wz0,wx1,wz0],[wx1,wz1,wx0,wz1],[wx0,wz1,wx0,wz0],[wx1,wz0,wx1,wz1]])g.quad([ax,.16,az],[bx,.16,bz],[bx,y,bz],[ax,y,az],hex(0x8fd0e4),15);
 for(let k=1;k<6;k++){const z=lerp(wz0,wz1,k/6);g.quad([wx0+.5,.53,z+.1],[wx1-.5,.53,z+.1],[wx1-.5,.53,z-.1],[wx0+.5,.53,z-.1],hex(0x1e4a78),15);
  for(let x=wx0+.3;x<wx1;x+=.6)g.box(x,y-.14,z,.16,.08,.08,floor(x/1.8)%2?0xe8e4d8:0xc83a2a,15)}
 flat(g,wx0,wz0,wx1,wz1,y-.08,0x2f9cc4,36);
 for(let k=0;k<6;k++){const z=lerp(wz0,wz1,(k+.5)/6);g.box(wx0-.45,y,z,.55,.34,.55,0xf0ece0,15);g.box(wx0-.45,y+.34,z,.62,.06,.62,0x2a5a9a,15)}
 for(const z of[wz0+.4,wz1-.4])for(const k of[-.22,.22])g.tube([wx1+.15,.3,z+k],[wx1+.15,y+.75,z+k],.03,.03,0xd8dcde,4,6);
 meshFence(g,x0+.15,z0+.15,x1-.15,z0+.15,y,1.5,false);meshFence(g,x0+.15,z1-.15,x1-.15,z1-.15,y,1.5,false);meshFence(g,x0+.15,z0+.15,x0+.15,z1-.15,y,1.5,false);meshFence(g,x1-.15,z0+.15,x1-.15,z1-.15,y,1.5,false);
 act(x0-.4,1.2,15.5,'プールをのぞく',()=>panel('夏影小学校プール','水面がきらきら光っている。\n\n「本日の水温 26℃」'))}
function playground(g){const steel=0x3a7a9a;
 /* running track and pitch lines */
 const cx=-10,cz=8,L=14;for(const[r,w]of[[13,.11],[10,.09]]){let p;for(let i=0;i<=72;i++){const q=i/72*PI*2,s=cos(q)>=0?1:-1,P=[cx+cos(q)*r+s*L/2,cz+sin(q)*r];if(p)stripe(g,p[0],p[1],P[0],P[1],w);p=P}}
 stripe(g,cx,cz-7,cx,cz+7);for(let i=0;i<32;i++){const a=i/32*PI*2,b=(i+1)/32*PI*2;stripe(g,cx+cos(a)*3,cz+sin(a)*3,cx+cos(b)*3,cz+sin(b)*3)}
 /* goals with nets */
 for(const[x,s]of[[-26,-1],[6,1]]){const bx=x+s*1.4;for(const z of[cz-2.6,cz+2.6]){g.tube([x,0,z],[x,2.15,z],.06,.06,0xf0f0ea,15);g.tube([x,2.15,z],[bx,1.7,z],.03,.03,0xf0f0ea,15);g.tube([bx,0,z],[bx,1.7,z],.03,.03,0xf0f0ea,15);circle(x,z,.1);
   g.quad([x,0,z],[bx,0,z],[bx,1.7,z],[x,2.15,z],hex(0xf0f0ea),35,[[0,0],[1.4,0],[1.4,1.7],[0,2.1]])}
  g.tube([x,2.15,cz-2.6],[x,2.15,cz+2.6],.06,.06,0xf0f0ea,15);g.quad([bx,0,cz-2.6],[bx,0,cz+2.6],[bx,1.7,cz+2.6],[bx,1.7,cz-2.6],hex(0xf0f0ea),35,[[0,0],[5.2,0],[5.2,1.7],[0,1.7]])}
 /* morning-assembly stand and flag poles */
 g.box(-8,.55,-5.6,2.6,.12,1.5,0x8c9aa0,15);for(const a of[-1.15,1.15])for(const b of[-.6,.6])g.tube([-8+a,0,-5.6+b],[-8+a,.6,-5.6+b],.05,.05,0x5a6a72,4,6);
 for(const k of[0,1])g.box(-6.3+k*-.1,.18+k*.18,-5.6,.4,.07,1,0x8c9aa0,15);wall(-9.3,-6.35,-6.7,-4.85,0,.7);
 [[6,0xf4f4f0],[8,0x2f6a8a],[10,0x3f8a4a]].forEach(([x,c],i)=>{const h=i?6.6:7.6;g.box(x,0,-8,.5,.25,.5,0x9a968a,3);g.tube([x,0,-8],[x,h,-8],.07,.04,0xd8dcde,4);g.blob(x,h+.08,-8,.1,.1,.1,0xd8b040,15,0,8);g.quad([x,h-.1,-8],[x+1.6,h-.2,-8],[x+1.6,h-1.2,-8],[x,h-1.1,-8],hex(c),14);circle(x,-8,.12)});
 g.tube([6.8,h2(),-7.99],[6.8,h2(),-7.96],.3,.3,0xc8282a,15,16);
 /* horizontal bars of rising height */
 [1,1.25,1.5,1.75].forEach((h,i)=>{const x=-40+i*1.6;for(const k of[0,1.5]){g.tube([x+k,0,-7],[x+k,h,-7],.05,.05,steel,15);circle(x+k,-7,.08)}g.tube([x,h,-7],[x+1.5,h,-7],.028,.028,0x9aa0a4,4)});
 /* jungle gym */
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=-39+i*.8,z=1+j*.8,c=[0xc8382a,0xe8b020,0x2a6ab0,0x3a8a4a][(i+j)%4];g.tube([x,0,z],[x,2.4,z],.032,.032,c,15,6)}
 for(const y of[.8,1.6,2.4])for(let k=0;k<4;k++){g.tube([-39+k*.8,y,1],[-39+k*.8,y,3.4],.026,.026,steel,15,5);g.tube([-39,y,1+k*.8],[-36.6,y,1+k*.8],.026,.026,steel,15,5)}wall(-39.1,.9,-36.5,3.5,0,2.4);
 /* climbing poles */
 for(const x of[-40,-36])g.tube([x,0,12],[x,4,12],.09,.09,0xc8382a,15);g.tube([-40,4,12],[-36,4,12],.07,.07,0xc8382a,15);for(let k=1;k<5;k++){g.tube([-40+k*.8,0,12],[-40+k*.8,4,12],.035,.035,0xd8dcde,4,7);circle(-40+k*.8,12,.06)}circle(-40,12,.12);circle(-36,12,.12);
 /* half-buried tyres */
 for(let i=0;i<7;i++){const x=-40+i*1.15,c=[0xc8382a,0xe8b020,0x2a6ab0,0x3a8a4a][i%4];let p;for(let k=0;k<=10;k++){const q=k/10*PI,P=[x+cos(q)*.4,sin(q)*.46,18];if(p)g.tube(p,P,.11,.11,c,15,7);p=P}circle(x,18,.4)}
 /* drinking trough with taps */
 solid(g,14,0,-9,5,.75,.8,0xa8a498,3);flat(g,11.65,-9.25,16.35,-8.75,.76,0x6a6e68);for(let k=0;k<6;k++){const x=12+k*.8;g.tube([x,.75,-9],[x,1.1,-9],.025,.025,0xc8ccce,4,6);g.tube([x,1.1,-9],[x,1.05,-8.82],.022,.022,0xc8ccce,4,6)}
 /* louvred weather box */
 for(const a of[-.4,.4])for(const b of[-.3,.3])g.tube([18+a,0,-3+b],[18+a*.8,1.1,-3+b*.8],.04,.04,0xf0f0ea,15,5);g.box(18,1.1,-3,.9,.75,.7,0xf2f2ec,15);for(let k=0;k<6;k++)g.box(18,1.18+k*.11,-3,.94,.035,.74,0xd6d8d2,15);g.box(18,1.86,-3,1.1,.1,.9,0xe4e4de,15);wall(17.5,-3.4,18.5,-2.6,0,1.9);
 /* the boy reading while he carries firewood */
 {const x=-28,z=-7;solid(g,x,0,z,1,1,1,0x8a877e,3);g.box(x,1,z,1.15,.12,1.15,0x7a776e,3);const b=0x4e6a58;
  for(const k of[-.13,.13])g.tube([x+k,1.12,z+k*.8],[x+k*.7,1.65,z],.08,.09,b,15);g.tube([x,1.6,z],[x,2.18,z+.08],.19,.16,b,15,10);g.blob(x,2.4,z+.12,.15,.17,.15,b,15,.05,9);
  for(let k=0;k<7;k++)g.tube([x-.3+k*.1,1.85+(k%2)*.07,z-.2],[x-.27+k*.09,2.2+(k%3)*.05,z-.18],.05,.05,0x3e5446,15,5);g.box(x,1.92,z+.34,.3,.04,.22,0x6a8a74,15);for(const k of[-.18,.18])g.tube([x+k,2.08,z+.08],[x+k*.6,1.93,z+.32],.05,.045,b,15)}
 /* rabbit hutch */
 solid(g,-40.5,0,-19,3.6,.5,3,0x9a968a,3);g.box(-40.5,.5,-19,3.4,1.5,2.8,0x6a5a48,1);g.box(-40.5,.6,-17.56,3.2,1.3,.04,0x2a2620,0);
 g.quad([-42.2,.55,-17.52],[-38.8,.55,-17.52],[-38.8,1.95,-17.52],[-42.2,1.95,-17.52],hex(0xb8bcbe),35,[[0,0],[3.4,0],[3.4,1.4],[0,1.4]]);g.box(-40.5,2,-19,4,.14,3.4,0x7a4a3c,4);wall(-42.3,-20.5,-38.7,-17.5,0,2);board(g,-40.5,2.25,-17.4,1.3,.32,TSG.usagi,0,false)}
const h2=()=>7.05;
function school(g){
 /* sandy ground */
 flat(g,-43.6,-26.6,43.6,26.6,.03,0x8a6c46,34);
 mainBlock(g);gym(g);swimPool(g);playground(g);
 /* the boundary: green mesh on a low kerb, with the gate left open */
 meshFence(g,-43.6,26.4,-24,26.4);meshFence(g,-16,26.4,43.6,26.4);meshFence(g,-43.6,-26.6,43.6,-26.6);meshFence(g,-43.6,-26.6,-43.6,26.4);meshFence(g,43.6,-26.6,43.6,26.4);
 for(const u of[-24,-16]){solid(g,u,-.2,26.4,.7,2.15,.7,0xbab6aa,3);g.box(u,1.95,26.4,.85,.14,.85,0x8c887e,3)}
 board(g,-24,1.3,26.78,.4,1.2,TSG.school,0,false);
 /* sliding gate pushed aside */
 for(let u=-15.5;u<=-9;u+=.22)g.tube([u,.18,26.75],[u,1.45,26.75],.018,.018,FG,15,4);for(const y of[.2,1.45])g.tube([-15.6,y,26.75],[-9,y,26.75],.04,.04,FG,15,6);
 for(const u of[-15.3,-9.3])g.tube([u,0,26.75],[u,.18,26.75],.08,.08,0x333333,0,8);
 /* cherry trees inside the fence */
 for(const[x,z]of[[-40,23],[-33,23],[-10,23.5],[-2,23.5],[6,23.5],[14,23.5],[-41,-13],[-41,6],[40,-25],[40,4]])leafTree(g,x,z,1.75,(x+z)%2?0x4a7a30:0x3f6e2a);
 for(const[x,z]of[[-40,23],[-33,23],[-10,23.5],[-2,23.5],[6,23.5],[14,23.5],[-41,-13],[-41,6],[40,-25],[40,4]])circle(x,z,.3);
 act(-23,1.3,27.2,'校門の掲示',()=>panel('夏影町立 夏影小学校','夏休み中の水泳教室は\n八月十日まで。\n\nラジオ体操は毎朝六時半、校庭にて。'))}
