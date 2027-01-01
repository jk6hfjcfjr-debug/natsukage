/* ---------- the station square: rotary, bus stop, taxi rank (centre x=5, z=21; +v is toward the platform) ---------- */
const PLAZA={x:5,z:21,hw:18,hd:11};
function busModel(g,D,u,v){const CR=0xf0ead4,GN=0x2f7a58,GL=0x5c7884,L=8.2,W=2.3;
 /* nose points toward -u */
 g.box(u,.45,v,L,.75,W,CR,15);g.box(u,.62,v,L+.02,.22,W+.02,GN,15);g.box(u,1.2,v,L-.1,1.05,W-.06,GL,7);g.box(u,2.25,v,L,.55,W,CR,15);g.box(u+.3,2.8,v,L*.5,.22,W*.7,0xd8dcd6,15);g.box(u,2.3,v,L+.02,.1,W+.02,GN,15);
 for(let a=-L/2+.08;a<=L/2;a+=1.15)for(const s of[-1,1])D.box(u+a,1.2,v+s*(W/2-.02),.09,1.05,.06,CR,15);
 for(const s of[-1,1])for(const a of[-L/2+1.5,L/2-1.8]){g.tube([u+a,.46,v+s*.9],[u+a,.46,v+s*(W/2+.02)],.46,.46,0x17181a,0,18);g.tube([u+a,.46,v+s*(W/2+.02)],[u+a,.46,v+s*(W/2+.035)],.46,.24,0x17181a,0,18);g.tube([u+a,.46,v+s*(W/2+.035)],[u+a,.46,v+s*(W/2+.05)],.25,.005,0xb8bcc0,15,14)}
 /* folding doors, mirrors, lamps, bumpers */
 for(const a of[-L/2+.55,.7]){D.box(u+a,.5,v+W/2+.012,.9,1.75,.02,0x33464f,7);for(const k of[-.45,0,.45])D.box(u+a+k,.5,v+W/2+.03,.05,1.75,.02,ALU,15)}
 for(const s of[-1,1]){D.tube([u-L/2,2.1,v+s*W*.46],[u-L/2-.28,1.9,v+s*(W*.5+.16)],.02,.02,0x222222,4,5);D.box(u-L/2-.3,1.6,v+s*(W*.5+.18),.07,.34,.18,0x222222,4);D.box(u-L/2-.02,.72,v+s*W*.32,.03,.14,.32,0xfff4d0,7);D.box(u+L/2+.02,.72,v+s*W*.36,.03,.24,.18,0xb82020,15)}
 for(const a of[-L/2-.04,L/2+.04])g.box(u+a,.38,v,.12,.22,W+.04,0x55585c,15);
 wall(u-L/2,v-W/2,u+L/2,v+W/2,0,2.8)}
function stationPlaza(){const{x,z,hw,hd}=PLAZA;
 for(let a=-14;a<=14;a+=7)for(const b of[-5,5])footprints.push({x:x+a,z:z+b,r:6.5});
 raise(x,z,0,0,g=>{const D=dtl(),TILE=0x8f8270,KERB=0xc8c6bc;
  g.box(0,-.4,0,hw*2,.42,hd*2,0x62625e,9);
  /* pavements: along the platform and down both shop fronts */
  const walk=(u0,v0,u1,v1)=>{g.box((u0+u1)/2,0,(v0+v1)/2,u1-u0,.09,v1-v0,TILE,15);floorBox(u0,v0,u1,v1,.09);for(let a=u0+.6;a<u1;a+=.6)D.box(a,.091,(v0+v1)/2,.015,.002,v1-v0,0x8a7c68,15);for(let b=v0+.6;b<v1;b+=.6)D.box((u0+u1)/2,.091,b,u1-u0,.002,.015,0x8a7c68,15)};
  walk(-18,7.4,18,11);walk(-18,-11,-14.6,7.4);walk(14.8,-11,18,7.4);
  for(let a=-16.5;a<-12;a+=.35)D.box(a,.095,8.2,.3,.012,.4,0xe8b416,15);for(let b=8.2;b<11;b+=.35)D.box(-12,.095,b,.4,.012,.3,0xe8b416,15);
  for(const a of[-14.6,14.8])g.box(a,0,-1.8,.18,.13,18.4,KERB,3);g.box(.1,0,7.4,29.4,.13,.18,KERB,3);
  /* central island: tree, clock, stone */
  const cu=1,cv=-2.2,R=3.3;g.tube([cu,0,cv],[cu,.24,cv],R,R,KERB,3,30);g.tube([cu,.2,cv],[cu,.3,cv],R-.25,R-.25,0x5a7a34,30,30);circle(cu,cv,R+.05);
  g.tube([cu-1,0,cv-.2],[cu-.9,2.7,cv-.2],.24,.15,0x7a6652,17,9);for(const[a,b,c]of[[-1.9,4,-.4],[.1,4.3,.5],[-.8,4.9,-.9],[-1,4.2,.9]])g.tube([cu-.9,2.4,cv-.2],[cu+a,b,cv+c],.1,.03,0x7a6652,17,5);
  for(let i=0;i<150;i++){const a=rnd()*6.28,h=rr(-1,1),q=Math.sqrt(1-h*h)*Math.pow(rnd(),.35);card(g,cu-.9+cos(a)*q*1.9,4.2+h*1.35,cv-.2+sin(a)*q*1.9,rr(.34,.55),hex([0x759638,0x567a2c,0x45662a][i%3]))}
  for(let i=0;i<40;i++){const a=i/40*PI*2;D.blob(cu+cos(a)*(R-.55),.4,cv+sin(a)*(R-.55),.16,.13,.16,0x4a7a30,30,.4,5);if(i%2)D.blob(cu+cos(a)*(R-.55),.52,cv+sin(a)*(R-.55),.07,.06,.07,[0xe8548a,0xf5d33c,0xffffff,0xd83a2a][i%4],15,0,5)}
  g.tube([cu+1.4,.3,cv+.5],[cu+1.4,3.4,cv+.5],.07,.06,0x3f5a4a,15,8);g.tube([cu+1.4,3.75,cv+.36],[cu+1.4,3.75,cv+.64],.46,.46,0x3f5a4a,15,18);for(const s of[-1,1]){const zz=cv+.5+s*.15;g.tube([cu+1.4,3.75,zz],[cu+1.4,3.75,zz+s*.01],.38,.38,0xf6f4e8,6,18);D.box(cu+1.4,3.75,zz+s*.016,.035,.27,.006,0x111111);D.box(cu+1.5,3.74,zz+s*.016,.22,.03,.006,0x111111)}
  g.box(cu+.4,.28,cv+1.6,1.7,.2,.6,0x77746c,15);g.box(cu+.4,.46,cv+1.6,1.5,.72,.4,0x8c8a84,15);{const st=sign(['夏影駅前'],240,70,'#3a3a36','#efeee4',38);for(const[dz,r]of[[.21,0],[-.21,PI]])board(g,cu+.4,.82,cv+1.6+dz,1.3,.4,st,r,false)}
  /* lane arrows and the crossing of the main road */
  for(const[a,b,dx,dz]of[[-9,1,0,-1],[10.5,-5,0,1],[-4,-8.6,1,0]]){D.box(a,.022,b,dx?1.6:.18,.004,dx?.18:1.6,0xeeece0,15);for(let k=0;k<6;k++){const t=.78+k*.11,wd=.8*(1-k/6);D.box(a+dx*t,.022,b+dz*t,dx?.11:wd,.004,dx?wd:.11,0xeeece0,15)}}
  /* bus stop: shelter, timetable, waiting bus */
  {const u0=-6.4,u1=-1.4;for(const a of[u0,u1])for(const b of[8.5,10]){g.tube([a,.09,b],[a,2.5,b],.05,.05,0x4a6a5a,15,8);circle(a,b,.08)}
   g.box((u0+u1)/2,2.5,9.25,u1-u0+.5,.1,2.1,0x3f6a58,15);g.box((u0+u1)/2,2.38,8.24,u1-u0+.5,.14,.05,0xf2efe0,15);g.box((u0+u1)/2,.6,10.05,u1-u0,1.4,.04,0x9ab8c0,7);
   shopBench(g,D,(u0+u1)/2,9.6,3.6,0x2f6a58);board(g,(u0+u1)/2,2.17,8.26,2.6,.36,sign(['夏影駅前　町営バスのりば'],460,60,'#f2efe0','#1f4a38',32),PI,false);
   g.tube([.2,.09,8],[.2,2.3,8],.04,.04,0x555a5c,4);g.tube([.2,2.45,7.95],[.2,2.45,8.05],.34,.34,0xd8601c,15,18);board(D,.2,2.45,7.9,.44,.44,sign(['バス'],90,90,'#f2e8c8','#8a2a1a',34),PI,false);
   board(g,.2,1.45,7.94,.5,.8,sign(['時刻表','7:12','10:40','13:40','17:05'],130,200,'#fbfaf0','#1a2a22',24),PI,false);circle(.2,8,.15);
   busModel(g,D,-3.6,5.7);board(D,-7.72,2.52,5.7,1.5,.34,sign(['星見口　ゆき'],220,50,'#101418','#ffb428',30),-PI/2,false);
   act(-1,1.4,7.8,'バス停の時刻表',()=>panel('夏影駅前バス停','町営バス　星見口ゆき\n7:12　10:40　13:40　17:05\n\n停まっているバスは発車を待っている。'))}
  /* taxi rank */
  {g.tube([5.6,.09,8],[5.6,2.2,8],.035,.035,0xd8dcde,4);board(g,5.6,2.25,8,1.15,.5,sign(['タクシーのりば'],260,90,'#1f4a9a','#ffffff',32),PI);circle(5.6,8,.1);
   shopBench(g,D,9,9.6,2,0x7a5a3a);act(7.4,1.3,7.8,'タクシーに声をかける',()=>panel('夏影タクシー','運転手さんは窓を開けて新聞を読んでいる。\n\n「この町は歩いたほうが、いいもんが見えるよ」'))}
  /* parking bays */
  for(let a=6.4;a<=14;a+=2.5)D.box(a,.023,-8.4,.09,.004,4.4,0xeeece0,15);D.box(10.2,.023,-6.2,7.6,.004,.09,0xeeece0,15);
  /* bicycle park with a low roof */
  for(const b of[-9.6,-3.2])for(const a of[-13.9,-12.2]){g.tube([a,0,b],[a,2,b],.04,.04,0x8a9094,4);circle(a,b,.07)}g.box(-13.05,2,-6.4,2.2,.07,7,0x9aa4a8,4);
  for(let i=0;i<8;i++)bicycle(D,-13.1,-9+i*.75);wall(-13.9,-9.4,-12.3,-3.4,0,1);board(g,-13.05,1.8,-2.86,1.3,.3,sign(['自転車置場'],200,50,'#f2f0e4','#2a2a2a',30),0);
  /* lamps, post box, town map, drinks */
  for(const[a,b]of[[-14.2,6.9],[14.4,6.9],[-14.2,-10.4],[14.4,-10.4],[7.6,-2]]){g.tube([a,0,b],[a,4.2,b],.085,.06,0x3f5a4a,15,8);g.tube([a,4.2,b],[a,4.32,b],.34,.24,0x3f5a4a,15,12);g.blob(a,4.08,b,.2,.17,.2,0xfff2c8,8,0,10);lamp(a,4,b,1.3);circle(a,b,.14)}
  for(const a of[3,4.3]){D.box(a+12.9,.09,9.9,.5,.9,.4,a<4?0x3a7a4a:0x2a5a9a,15);D.box(a+12.9,.99,9.9,.54,.06,.44,0x222222,4)}
 });
 vending(x+10.6,z+10.2,PI,0,0xc4202a);vending(x+12.3,z+10.2,PI,0,0x1d5aa8);post(x+2.4,z+10);
 infoSign(x-9.4,z+10.4,PI,SG.town,1.8,1,'駅前の町内案内図','北：商店街と住宅地、夏影神社\n北東：小学校と星見山\n西：川と橋、古い社\n南：線路の向こうに田んぼ');
 for(const[a,c]of[[8.4,0x2a2c30],[12.8,0xd8c040]]){car(x+a,z+5.6,-PI/2,'sedan',c);raise(x+a,z+5.6,-PI/2,0,g=>{g.box(0,1.36,-.2,.5,.2,.22,0xf6f0d0,6);board(g,0,1.46,-.08,.44,.15,sign(['タクシー'],150,46,'#f6f0d0','#1a3a8a',28),0,false)})}
 car(x+7.7,z-8.4,0,'kei',0xe8eae6);car(x+12.7,z-8.4,PI,'wagon',0x2f4a6a);
}
