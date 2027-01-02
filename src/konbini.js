/* ---------- コンビニ「なつマート」(an invented chain): walk-in store with a car park facing the main road ---------- */
const KB_N=0x1f3a7a,KB_O=0xf08a1e,KB_W=0xf4f2ea;
function fitKonbini(I,{x1,zb,zf,y}){inSigns();
 const packs=[0xd8382a,0xe8b020,0x2a68b8,0x3a8a48,0xf0e8d8,0xe86a9a,0xe87818,0x7a4a9a];
 /* drinks along the back wall */
 for(let i=0;i<5;i++)drinkCase(I,-x1+1.05+i*1.36,y,zb+.46,1.32);
 /* two double-sided islands, low enough to look over */
 for(const z of[zf-3,zf-4.8]){for(const[dz,face]of[[.18,0],[-.18,PI]])shelves(I,-1.5,y,z+dz,5,face,[.2,.55,.9],.2,boxes(I,[...packs.slice(face?3:0),...packs.slice(0,face?3:0)],.16,.22,.18),0xd8d8d0,15);
  I.box(-1.5,y+1.32,z,5.1,.05,.76,KB_W,15);for(const u of[-4.05,1.05]){I.box(u,y,z,.06,1.34,.72,0xc9cdd0,15);board(I,u+(u<0?-.04:.04),y+1.05,z,.6,.24,TSG.kbsale,u<0?-PI/2:PI/2,false)}}
 /* chilled case: lunch boxes and rice balls */
 {const x=x1-.5,z=zb+2.2;I.box(x+.22,y,z,.12,1.85,3,0xeef2f4,15);for(const a of[-1.5,1.5])I.box(x,y,z+a,.6,1.85,.06,0xeef2f4,15);I.box(x,y,z,.62,.4,3,0x3a3e42,15);I.box(x-.05,y+1.85,z,.7,.16,3.06,KB_N,15);I.box(x-.2,y+1.8,z,.04,.03,2.9,0xe8f8ff,6);
  for(const[h,d]of[[.4,0],[.86,.08],[1.3,.14]]){I.box(x+d*.5,y+h,z,.52-d,.025,2.94,0xc9cdd0,15);for(let i=0;i<12;i++){const v=z-1.36+i*.247,u=x-.06+d*.6;
    if(h<1){I.box(u,y+h+.025,v,.26,.07,.2,0x2a2a2c,0);I.box(u,y+h+.095,v,.23,.02,.17,pick([0xf4f0e4,0xd8a030,0xb84a2a,0x5a8a3a],i+floor(h*9)),0)}
    else{I.tri([u,y+h+.03,v-.085],[u,y+h+.03,v+.085],[u,y+h+.17,v],hex(0xf6f4ec),0);I.box(u-.006,y+h+.03,v,.008,.05,.07,0x1a2a1a,0)}}}
  wall(x-.35,z-1.55,x+.35,z+1.55,y,y+1.9);board(I,x-.42,y+2.18,z,1.5,.3,TSG.kbbento,-PI/2,false);act(x-.5,y+1,z,'お弁当を見る',()=>panel('お弁当コーナー','おにぎり　百円\nから揚げ弁当　四百五十円\n冷やし中華　始めました'),2)}
 /* counter with two tills, oden pot, hot snacks and the tobacco shelf behind */
 {const x=x1-2.2,z=zf-2.1;I.box(x,y,z,.7,.9,3,0xe8e4da,15);I.box(x,y+.9,z,.78,.05,3.08,0xc9cdd0,15);wall(x-.35,z-1.5,x+.35,z+1.5,y,y+.95);I.box(x-.36,y+.5,z,.02,.16,3,KB_N,15);I.box(x-.362,y+.42,z,.02,.08,3,KB_O,15);
  register(I,x,y+.95,z+.7);register(I,x,y+.95,z-.25);
  I.box(x,y+.95,z-1.1,.5,.14,.62,0xb8bcc0,15);I.box(x,y+1.09,z-1.1,.44,.012,.56,0xb8862a,7);for(let k=0;k<9;k++)I.blob(x-.13+(k%3)*.13,y+1.11,z-1.28+floor(k/3)*.18,.05,.035,.05,pick([0xe8dcb8,0xc89858,0x8a6a48,0xf0e8d0],k),15,.2,6);
  I.box(x,y+.95,z+1.22,.48,.04,.44,0xc9cdd0,15);I.box(x,y+1.36,z+1.22,.48,.04,.44,0xc9cdd0,15);for(const a of[-.22,.22])for(const b of[-.2,.2])I.box(x+a,y+.95,z+1.22+b,.02,.44,.02,0xc9cdd0,15);for(let k=0;k<6;k++)I.blob(x-.1+(k%2)*.2,y+1.05,z+1.08+floor(k/2)*.14,.07,.05,.06,0xd89030,15,.2,6);
  shelves(I,x1-.32,y,z,2.4,-PI/2,[1,1.35,1.7],.11,boxes(I,[0xf4f2ea,0xc82820,0x1f3a7a,0x2a7a4a,0xd8b030],.06,.14,.09),0xb8bcc0,15);
  act(x-.6,y+1.1,z,'レジで声をかける',()=>panel('なつマート','「いらっしゃいませー」\n\n肉まん　八十円\nおでん　一個七十円'),2.2)}
 /* magazine rack under the front window */
 {const u=-x1+2.1,z=zf-.42;I.box(u,y,z+.1,3.4,.62,.1,0xc9cdd0,15);for(const[h,d]of[[.34,-.08],[.74,.03]]){I.box(u,y+h,z+d,3.4,.03,.26,0xc9cdd0,15);for(let i=0;i<13;i++)I.box(u-1.56+i*.26,y+h+.03,z+d+.04,.22,.3,.03,pick(packs,i*3+floor(h*9)),0)}
  wall(u-1.75,z-.22,u+1.75,z+.18,y,y+1.1);act(u,y+.9,z-.4,'雑誌を立ち読みする',()=>panel('雑誌コーナー','週刊漫画の最新号と、\n旅行雑誌「夏の高原へ」。\n\nゲーム雑誌は付録つき。'),2)}
 /* cash machine, copier and ice-cream chest */
 {const x=-x1+.45;I.box(x,y,zf-2,.6,1.45,.6,0xd8d8d2,15);I.box(x+.31,y+1,zf-2,.02,.3,.38,0x2a6a9a,6);I.box(x+.31,y+.78,zf-2,.14,.04,.4,0x55585c,15);board(I,x+.32,y+1.6,zf-2,.5,.2,TSG.kbatm,PI/2,false);
  I.box(x,y,zf-2.9,.7,.95,.75,0xe8e8e2,15);I.box(x,y+.95,zf-2.9,.66,.07,.7,0x55585c,15);wall(x-.4,zf-3.35,x+.4,zf-1.65,y,y+1.4);
  I.box(x+.15,y,zb+2.6,.85,.78,1.6,0xf2f6f8,15);I.box(x+.15,y+.78,zb+2.6,.75,.015,1.5,0x8ac8e0,7);board(I,x+.59,y+.45,zb+2.6,.9,.34,TSG.kbice,PI/2,false);wall(x-.3,zb+1.75,x+.6,zb+3.45,y,y+.85)}}
function konbini(g){const x1=6.2,zb=-9.5,zf=-2,y=.16,H=3.3,mid=(zb+zf)/2;
 g.box(0,-.25,.05,23.6,.28,20.7,0x34363a,15);
 g.box(0,-1,mid,2*x1+.1,1.14,zf-zb+.1,0x9a968a,3);
 shell(g,{x1,zb,zf,y,H:H-y,out:0xe6e2d8,floor:0xd8d6cc,trim:0xc9cdd0,baseM:15});furnish(I=>fitKonbini(I,{x1:x1-.14,zb:zb+.14,zf,y}));
 /* flat roof, parapet, coolers */
 g.box(0,H,mid,2*x1+.3,.18,zf-zb+.3,0x8f8c84,3);for(const u of[-3.5,2.5])g.box(u,H+.18,mid-1.5,1.6,.7,1,0xd0d2cc,15);
 /* the sign band with its stripes, round three sides */
 g.box(0,H-.55,zf+.08,2*x1+.34,1.05,.14,KB_W,15);g.box(0,H-.5,zf+.17,2*x1+.36,.16,.04,KB_O,8);g.box(0,H-.34,zf+.17,2*x1+.36,.09,.04,KB_N,15);
 for(const s of[-1,1]){const x=s*(x1+.08);g.box(x,H-.55,mid,.14,1.05,zf-zb+.2,KB_W,15);g.box(x+s*.09,H-.5,mid,.04,.16,zf-zb+.22,KB_O,8);g.box(x+s*.09,H-.34,mid,.04,.09,zf-zb+.22,KB_N,15)}
 board(g,0,H-.03,zf+.2,5.1,1,TSG.kbmain,0,false);
 for(const s of[-1,1])board(g,s*(x1+.18),H-.03,zf-1.4,.94,.94,TSG.kbmark,s*PI/2,false);
 board(g,-1.9,1.25,zf+.01,.42,.42,TSG.kbmark,0,false);board(g,1.9,1.25,zf+.01,.42,.42,TSG.kbmark,0,false);
 board(g,-3.6,1.95,zf+.02,1.5,.34,TSG.kbhours,0,false);board(g,3.4,1.5,zf+.02,.9,1.1,TSG.kbsale2,0,false);
 g.box(0,.02,zf+.75,3,.15,1.3,0xb4b2a8,3);
 /* bins, a green public phone and an umbrella stand by the door */
 [0x3a6ab8,0x8a8e92,0x3a8a48].forEach((c,i)=>{const u=-5.5+i*.62;solid(g,u,0,zf+.45,.56,1.05,.5,c,15);g.box(u,.8,zf+.71,.3,.12,.02,0x222222,0)});
 solid(g,5.4,0,zf+.4,.6,1,.45,0xc9cdd0,15);g.box(5.4,1,zf+.4,.46,.34,.36,0x2a8a58,15);g.box(5.22,1.08,zf+.6,.07,.24,.07,0x1a5a38,15);act(5.4,1.2,zf+.9,'公衆電話',()=>panel('緑の公衆電話','テレホンカードが\n一枚、置き忘れられている。\n残り三度数。'),2);
 /* parking bays, wheel stops, a few cars */
 for(let u=-10;u<=10;u+=2.5)g.box(u,.035,4.2,.09,.01,4.4,0xe8e6de,3);
 for(let u=-8.75;u<=9;u+=2.5){g.box(u,.03,2.4,1.6,.13,.2,0xb8b4a8,3)}
 /* tall sign at the road */
 g.tube([10.6,0,9.4],[10.6,4.3,9.4],.16,.16,0xc9cdd0,15,10);circle(10.6,9.4,.22);g.box(10.6,4.3,9.4,2.7,2.9,.34,KB_W,15);
 for(const s of[-1,1]){const z=9.4+s*.19,a=s>0?0:PI;board(g,10.6,6.3,z,1.6,1.6,TSG.kbmark,a,false);board(g,10.6,5.12,z,2.6,.51,TSG.kbmain,a,false);board(g,10.6,4.62,z,2.3,.35,TSG.kbpole,a,false);g.box(10.6,7.2,z,2.7,.1,.03,KB_O,8);g.box(10.6,4.34,z,2.7,.08,.03,KB_N,15)}}
