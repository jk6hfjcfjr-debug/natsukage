/* ---------- signboard lettering: each business gets a face that suits its trade ----------
   one line per face: key | family | Google Fonts file | the sign texts drawn in it (lines of one sign are joined).
   after editing the texts run: python3 src/make_fonts.py <google/fonts checkout> */
const SIGNFONTS=[
 ['brush','NK brush','yujisyuku/YujiSyuku-Regular',['かとう酒店','そば処 やまと','食堂 はるや','夏影神社','古峰の社','清風明月','夏祭り','塩・たばこ','ラーメン','味噌','チャーシュー','餃子','炒飯','かつ丼','親子丼','きつね','ざるそば','ビール','カレー','焼きそば','お食事処はるや','お品書きラーメンかつ丼カレー焼きそばかき氷ラムネ一番醤油味噌塩餃子炒飯ビール','醤味塩餃炒丼酒氷酒｜']],
 ['sumi','NK sumi','yujiboku/YujiBoku-Regular',['よしだ豆腐店','蚊取り線香','絹木綿油揚豆乳がんも']],
 ['ramen','NK ramen','reggaeone/ReggaeOne-Regular',['らーめん一番','生ビール冷えてます','らーめん']],
 ['heavy','NK heavy','delagothicone/DelaGothicOne-Regular',['丸山電器','大特価カラーテレビ','なつかげモータース','夏影給油所','給油灯油','軽 38万円']],
 ['mincho','NK mincho','zenoldmincho/ZenOldMincho-Black',['こばやし米店','南町書店','夏影小学校','夏影町立 夏影小学校','新米予約受付中','米kg']],
 ['decol','NK decol','kaiseidecol/KaiseiDecol-Bold',['理容なつかげ','この夏のヘアスタイル','夏影町公民館','夏影駅前','料金']],
 ['maru','NK maru','zenmarugothic/ZenMaruGothic-Black',['みなみ商店','みどり商店','牛乳あります','うさぎ小屋']],
 ['sport','NK sport','rocknrollone/RocknRollOne-Regular',['中村自転車','自転車置場']],
 ['pop','NK pop','hachimarupop/HachiMaruPop-Regular',['お酒・食品　なつや','冷えたラムネ','冷えたラムネみどり商店']],
 ['round','NK round','mplusrounded1c/MPLUSRounded1c-ExtraBold',['〒 夏影郵便局','なつマート','NATSU MART','食品・お酒・たばこ','営業時間 7:00〜23:00','夏のアイスフェア','お買得','お弁当・おにぎり','ATM','アイスクリーム','タクシーのりば','夏影タクシー','夏影','夏影駅前　町営バスのりば','体育館','月極駐車場空あります','夏影バス停','バス','営業中レギュラーハイオク軽油灯油夏影給油所ナツカゲ石油　夏影SS火気厳禁給油中エンジン停止自動洗車機L.']]];
const fontFor=t=>{const f=SIGNFONTS.find(f=>f[3].includes(t));return f&&f[1]};
/* fetch the lettering before any sign is painted; a slow network falls back to the system face */
const loadSignFonts=()=>Promise.race([Promise.all(SIGNFONTS.map(([k,fam])=>new FontFace(fam,`url(fonts/${k}.woff)`).load().then(f=>document.fonts.add(f)).catch(()=>{}))),new Promise(r=>setTimeout(r,8000))]);
/* shop fascias: lettering colour and board colour per trade */
const SHOPSIGN=[['かとう酒店','#3a2416','#f2e2bc'],['理容なつかげ','#f4f4ee','#1c3a6a'],['らーめん一番','#b3241c','#fff2d0'],['よしだ豆腐店','#1f3558','#f4f0e4'],['丸山電器','#f6f4ee','#c81c20'],
 ['こばやし米店','#e8d8ac','#201608'],['みなみ商店','#2f6a48','#fdf4d8'],['中村自転車','#1f5fa8','#ffffff'],['そば処 やまと','#241c16','#e8c878'],['南町書店','#17403a','#f2eedc']];
/* a painted panel in the sign atlas: draw(ctx) in its own pixel coordinates */
function signArt(w,h,bg,draw){const uv=sign([''],w,h,bg,bg,10),x=uv[0][0]*1024,y=uv[2][1]*AT.height;A.save();A.translate(x,y);A.beginPath();A.rect(0,0,w,h);A.clip();A.textAlign='center';A.textBaseline='middle';draw(A);A.restore();return uv}
/* なつマート's own mark: a summer sun rising over two waves, in a navy rounded square */
function natsuMark(c,x,y,s){c.save();c.translate(x,y);c.scale(s/100,s/100);const box=()=>{c.beginPath();c.moveTo(18,0);c.arcTo(100,0,100,100,18);c.arcTo(100,100,0,100,18);c.arcTo(0,100,0,0,18);c.arcTo(0,0,100,0,18);c.closePath()};
 box();c.fillStyle='#1f3a7a';c.fill();c.clip();c.fillStyle='#f59a1e';c.strokeStyle='#f59a1e';c.lineWidth=6;c.lineCap='round';
 c.beginPath();c.arc(50,62,25,Math.PI,0);c.fill();for(let i=0;i<7;i++){const a=Math.PI*(1+(i+.5)/7);c.beginPath();c.moveTo(50+Math.cos(a)*32,62+Math.sin(a)*32);c.lineTo(50+Math.cos(a)*43,62+Math.sin(a)*43);c.stroke()}
 const wave=(yy,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-6,yy);for(let k=0;k<4;k++)c.quadraticCurveTo(8+k*29,yy+(k%2?9:-9),23+k*29,yy);c.stroke()};wave(68,'#f4f2ea',9);wave(84,'#7cc4e8',8);c.restore()}
function natsuMartSign(){return signArt(460,90,'#f4f2ea',c=>{natsuMark(c,16,8,74);c.fillStyle='#1f3a7a';c.font=`52px "NK round",sans-serif`;c.fillText('なつマート',274,36,340);c.fillStyle='#f08a1e';c.font=`19px "NK round",sans-serif`;c.letterSpacing='8px';c.fillText('NATSU MART',278,74,340)})}
