/* ---------- timetables: one drawing per sheet, shared by the board in the world and the close-up panel ----------
   a country line, so only a handful of services a day. "*" after a time puts a ◆ over it. */
const TT_UP=['6:38','7:31*','8:20','10:52','13:40','16:08*','17:35','19:15','21:20'],      /* from 杉沢, toward 星見 */
 TT_UPH=['7:05','9:20','12:45','15:30','17:35','20:05'],
 TT_DOWN=['6:12','7:05','7:48*','9:30','12:18','15:10','16:55*','18:22','20:40'],          /* from 星見, toward 杉沢 */
 TT_DOWNH=['6:45','8:50','11:55','14:40','17:10','19:30'];
const ttShift=(list,m)=>list.map(s=>{const[h,mi]=s.replace('*','').split(':').map(Number),t=h*60+mi+m;return(t/60|0)+':'+String(t%60).padStart(2,'0')+(s.endsWith('*')?'*':'')});
const ttMins=(list,h)=>list.filter(s=>parseInt(s)%24==h).map(s=>[s.split(':')[1].replace('*',''),s.endsWith('*')]);
const ttText=(c,t,x,y,size,col,align='center',weight='',max)=>{c.fillStyle=col;c.font=`${weight} ${size}px "Hiragino Sans","Noto Sans JP",sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y,max)};
const ttRect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};

/* train: 440 x 660 */
function drawTrainTT(c,station,to,toEn,week,hol){
 ttRect(c,0,0,440,660,'#fdfdfb');ttRect(c,8,8,424,92,'#1d8f5a');
 ttText(c,'なつかげ線運転時刻表',20,30,25,'#fff','left','bold',300);ttText(c,'Timetable of Natsukage Line',20,54,13,'#e4f4ea','left');
 ttText(c,station+'駅',20,81,19,'#fff','left','bold');ttText(c,to+' 方面',420,74,19,'#fff','right','bold');ttText(c,'for '+toEn,420,92,12,'#e4f4ea','right');
 const hours=[4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,0,1],top=138,rh=20.6;
 [['平日','Weekdays',week,8,'#bfe2f4','#e4f3fb'],['土曜・休日','Saturdays, Sundays and Holidays',hol,224,'#f8c9d4','#fce9ee']].forEach(([jp,en,list,x,dark,light])=>{
  ttRect(c,x,104,208,32,dark);ttText(c,jp,x+104,114,15,'#222','center','bold');ttText(c,en,x+104,128,9,'#333','center','',200);
  hours.forEach((h,i)=>{const y=top+i*rh;ttRect(c,x,y,208,rh,i%2?'#ffffff':light);ttRect(c,x,y,36,rh,i%2?light:dark);
   ttText(c,String(h),x+18,y+rh/2+1,16,'#111','center','bold');
   ttMins(list,h).forEach(([m,mark],k)=>{const mx=x+58+k*36;ttText(c,m,mx,y+rh/2+2,15,'#16181a','center','bold');if(mark)ttText(c,'◆',mx+13,y+6,8,'#c8342c')})})});
 ttRect(c,8,598,424,54,'#55585a');ttText(c,'凡例 Legend',18,612,12,'#fff','left','bold');
 ttText(c,'無印＝ワンマン普通列車　◆＝学校が休みの日は運休',18,630,12,'#fff','left','',404);ttText(c,'単線区間のため、行き違いはありません。',18,644,10,'#d8dadb','left')}

/* bus: 440 x 540 */
function drawBusTT(c,stop,to,week,hol){
 ttRect(c,0,0,440,540,'#fdfdfb');ttText(c,'夏影町営バス　'+stop,430,16,14,'#222','right','bold');
 const line=(x,y,w,h)=>{c.strokeStyle='#222';c.lineWidth=1.2;c.strokeRect(x,y,w,h)};
 line(10,30,420,50);for(const x of[10,386]){line(x,30,44,50);ttText(c,'行先',x+22,55,14,'#222','center','bold')}ttText(c,to,220,57,32,'#111','center','bold',320);
 for(const x of[10,386]){ttRect(c,x,80,44,28,'#2458a6');line(x,80,44,28);ttText(c,'時刻',x+22,95,14,'#fff','center','bold')}
 ttRect(c,54,80,166,28,'#17181a');ttText(c,'平日',137,95,16,'#fff','center','bold');ttRect(c,220,80,166,28,'#f4a6bc');ttText(c,'土曜・日祝',303,95,16,'#17181a','center','bold');
 for(let h=5;h<=23;h++){const y=108+(h-5)*19;ttRect(c,220,y,166,19,'#fdecf1');
  for(const x of[10,386]){ttRect(c,x,y,44,19,'#2458a6');ttText(c,String(h),x+22,y+10.5,14,'#fff','center','bold')}
  [[week,54],[hol,220]].forEach(([list,x])=>{ttMins(list,h).forEach(([m],k)=>ttText(c,m,x+12+k*30,y+10.5,14,'#111','left','bold'));line(x,y,166,19)});
  for(const x of[10,386])line(x,y,44,19)}
 const b=469;line(10,b,420,62);line(10,b,44,62);ttText(c,'備考',32,b+31,13,'#222','center','bold');
 ttText(c,'＊道路状況により遅れる場合があります。',60,b+16,11,'#222','left','',225);ttText(c,'＊お盆・年末年始は土曜・日祝ダイヤです。',60,b+33,11,'#222','left','',225);ttText(c,'＊手を挙げて乗車をお知らせください。',60,b+50,11,'#222','left','',225);
 ttText(c,'夏影町役場 総務課',422,b+16,12,'#222','right','bold');ttText(c,'町営バス係（内線21）',422,b+33,11,'#222','right');ttText(c,'平成9年4月1日改正',422,b+50,11,'#222','right')}

/* the four train sheets, by station (0 杉沢, 1 夏影, 2 星見) */
const TT_TRAIN=[[['星見','Hoshimi',TT_UP,TT_UPH,0]],
 [['星見','Hoshimi',TT_UP,TT_UPH,6],['杉沢','Sugisawa',TT_DOWN,TT_DOWNH,6]],
 [['杉沢','Sugisawa',TT_DOWN,TT_DOWNH,0]]];
const trainSheets=(i,name)=>TT_TRAIN[i].map(([to,en,w,h,m])=>({label:to+'方面',w:440,h:660,draw:c=>drawTrainTT(c,name,to,en,ttShift(w,m),ttShift(h,m))}));
const BUS_STATION={label:'星見口ゆき',w:440,h:540,draw:c=>drawBusTT(c,'夏影駅前','星見口',['7:12','10:40','13:40','17:05'],['8:30','13:10','17:05'])};
const BUS_TOWN={label:'夏影駅前ゆき',w:440,h:540,draw:c=>drawBusTT(c,'夏影','夏影駅前',['6:45','10:05','13:05','16:35'],['8:00','12:35','16:35'])};

/* paint a sheet into the sign atlas */
/* leaves the world's random sequence alone, so adding a sheet never reshuffles the town */
const ttSign=s=>{if(!s.uv){const k=seed;s.uv=signArt(s.w,s.h,'#fdfdfb',s.draw);seed=k}return s.uv};
/* keeps the sequence where it was when a plain sign these sheets replaced still used it */
const skipSign=(w,h)=>{for(let i=0;i<w*h/160;i++)for(let k=0;k<5;k++)rnd()};
/* full-size view over the game; other directions become buttons */
function showTT(title,sheets,note,k=0){const s=sheets[k],cv=document.createElement('canvas');cv.width=s.w*3;cv.height=s.h*3;const c=cv.getContext('2d');c.scale(3,3);s.draw(c);
 panel(title,note||'',sheets.map((o,j)=>j==k?null:[o.label,()=>showTT(title,sheets,note,j)]).filter(Boolean),cv)}
