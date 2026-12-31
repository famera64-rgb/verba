const sharp=require('sharp'),fs=require('fs')
process.chdir(__dirname)
const ink='#191B1A',white='#FFFFFF',cn='Microsoft YaHei',sans='Arial',serif='Georgia'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(s,x,y,z,c=ink,f=cn,b=400,l=0,a='start',i=false)=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-weight="${b}" font-size="${z}" letter-spacing="${l}" text-anchor="${a}" font-style="${i?'italic':'normal'}">${s}</text>`
const group=(x,y,k,v)=>`<g transform="translate(${x} ${y}) scale(${k})">${v}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(w,h,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${v}</svg>`
const K='#071310',G='#42F69C',F='#F0F3EA',M='#A5BEB2',D='#006548',L='#375048',A='#BCFFD8'
const get=n=>fs.readFileSync(n+'.svg','utf8').split('</title>')[1].split('</svg>')[0]
const W=get('Verba'),V=get('V'), glyphs=W.match(/<path [^>]+\/>/g)
const put=(v,x,y,h,c=F)=>group(x,y,h/100,v.replaceAll(ink,c))
const T=(x,y,s,z=21,c=F,b=400)=>txt(s,x,y,z,c,cn,b)
const E=(x,y,s,z=16,c=G)=>txt(s,x,y,z,c,'Consolas',700,1.4)
const H=(x,y,s,z=85,c=F)=>txt(s,x,y,z,c,sans,700,-z*.058)
const I=(x,y,s,z,c)=>txt(s,x,y,z,c,serif,400,-z*.045,'start',true)
const stroke=(d,c=L,w=1,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`
const ln=(x,y,X,Y,c=L,w=1)=>stroke('M'+x+' '+y+'L'+X+' '+Y,c,w)
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const rows=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const ps=[]
const page=(bg,s)=>ps.push(svg(1320,820,rect(0,0,1320,820,bg)+s))
const head=(n,s,light=false)=>put(W,53,29,32,light?K:F)+E(228,52,s,16,light?D:G)+E(1146,52,'07 C   /   0'+n,16,light?K:F)+ln(56,84,1264,84,light?'#ADBCB2':L)
const ribbon=(c=G,num=38)=>rows(num,i=>{
 const v=i/(num-1)
 return stroke('M3 12 C15 12 25 15 33 21 L58 89 H45 Z M47.470588 40 C59 25 74 15 93 12 L60.705882 76 Z',c,.14,.3+.7*v).replace('<path','<path transform="translate('+(v*9)+' '+(v*24.48)+')"')
})
const render=(file,title,pg)=>fs.writeFileSync(file+'.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Verba | '+title+'</title><style>@page{size:1320px 820px;margin:0}body{margin:0}svg{display:block;break-after:page}svg:last-child{break-after:auto}</style><body>'+pg.join('')+'</body></html>')
const pg=fs.readFileSync('edition.html','utf8').match(/<svg .*?<\/svg>/g)
pg[0]=svg(1320,820,rect(0,0,1320,820,K)+group(637,-54,8.65,ribbon())+put(W,51,61,164)+H(50,418,'Logo',100)+I(54,516,'Guidelines',94,G)+T(58,587,'品牌标志设计手册',26)+ln(57,703,607,703)+E(57,750,'VOL. 01    /    07 C',16,F)+E(448,750,'EDITION  03'))
pg[3]=pg[3].replace('让字标的后半段保持相同节奏。','两个字腔等宽，开口方向相对。').replace('两个字腔等宽，开口方向相对。','竖笔分列两侧，字腔等宽。')
pg[5]=pg[5].replace('避免横向拉伸','避免压扁或拉长').replace('深底反白','深底反白')
pg.splice(5,0,svg(1320,820,rect(0,0,1320,820,F)+head(6,'OPTICAL SIZE     /     实际尺寸对照',true)+H(52,217,'Small',104,K)+I(335,217,'details.',100,D)+T(723,168,'缩小后，先看切口是否清楚，',23,K,700)+T(723,207,'再看 e 的开口与 b、a 的内部留白。',22,K)+[96,64,40,24,16].map((n,i)=>{
const x=[58,484,791,1020,1175][i];return E(x,329,n+' px',17,D)+put(V,x,373-n/2,n,K)+put(W,x,490-n/2,n,K)+ln(x,291,x+70,291,'#93AC9F')}).join('')+rect(0,602,1320,218,K)+T(57,681,'读图方法',25,G,700)+T(334,677,'标注值为画布高度。上排是独立 V，下排是完整字标。',22)+T(334,726,'PDF 缩放会改变显示大小，最终以目标设备上的实际效果为准。',20,M)))
pg[6]=pg[6].replace('07 C   /   06','07 C   /   07')
render('logo03','标志设计手册 03',pg)
const photo=(file,x,y,w,h)=>`<image href="${file}.png" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`
const top=(n,s,l=false)=>head(n,s,l).replace('07 C','VOL. 02')
page(K,photo('page',0,0,1320,820)+put(W,53,57,101,white)+E(60,219,'VISUAL IDENTITY    /    01',16,G)+H(50,340,'From page',91,white)+I(55,436,'to voice.',99,G)+T(60,507,'从阅读到表达',26,white,700)+E(60,761,'VOL. 02    /    2026',16,white))
page(F,top(2,'PALETTE     /     品牌色与产品色',true)+H(52,205,'Green,',94,K)+I(361,205,'in context.',90,D)+T(60,269,'宣传以深绿和纸白铺底，用翡翠绿提亮。学习页把亮绿留给主要操作。',22,K)+
[[0,520,K,'墨绿','主背景'],[520,320,D,'松绿','辅助图形'],[840,285,G,'翡翠绿','宣传强调'],[1125,195,F,'纸白','阅读底色']].map(([x,w,c,a,b],i)=>rect(x,323,w,301,c)+T(x+30,385,a,24,i<2?F:K,700)+T(x+30,425,b,17,i<2?F:K)+E(x+30,589,c,18,i<2?F:K)).join('')+rect(0,624,1320,196,white)+T(56,703,'产品现用色',23,K,700)+T(56,744,'保留原有界面色值',17,D)+['#101214','#4E5561','#F3F5F6','#00E065','#072916'].map((c,i)=>rect(350+i*185,677,155,41,c)+E(350+i*185,754,c,16,K)).join(''))
page(K,top(3,'GRAPHIC LANGUAGE     /     折页线条')+put(V,71,155,144,G)+H(60,418,'One cut.',90)+I(63,505,'Many pages.',80,G)+T(65,596,'沿 V 的切口方向，依次平移两翼的轮廓。',21)+T(65,634,'间距越密，越像合上时的书页边缘。',21)+T(65,728,'线稿用于大幅背景。小尺寸保留实心标志。',18,M)+group(635,96,6,ribbon(G,28)))
page(F,top(4,'TYPE     /     双语排版',true)+H(44,281,'Make words',154,K)+I(54,443,'your own.',161,D)+T(63,538,'让学过的，成为你会说的。',41,K,700)+ln(60,602,1260,602,'#A0B4AA')+['Arial Bold','Georgia Italic','微软雅黑','Consolas'].map((a,i)=>E(61+i*309,665,'0'+(i+1),15,D)+T(61+i*309,711,a,24,K,700)+T(61+i*309,752,['英文标题','强调与阅读引文','中文标题与正文','编号与数据'][i],18,K)).join(''))
page(K,photo('voice',656,0,664,820)+put(W,53,49,62)+E(60,207,'SPEAKING     /     01')+H(49,366,'Say it',134,F)+I(55,492,'your way.',123,G)+T(61,610,'刚才读的是他们的故事。',26)+T(61,656,'现在，讲讲你的。',26)+E(60,764,'VERBA    /    口语练习',16,M))
const ui=rect(60,164,1200,574,white,12)+put(W,94,195,43,ink)+ln(61,261,1259,261,'#E4E7E6')+ln(343,261,343,737,'#E4E7E6')+['今日学习','词库','阅读','口语'].map((a,i)=>T(102,331+i*65,a,19,i?'#4E5561':ink,i?400:700)).join('')+T(413,344,'今日任务',31,ink,700)+T(413,391,'先复习，再学新词。',19,'#4E5561')+['复习','新词'].map((a,i)=>T(414+390*i,480,a,20,ink,700)+H(412+390*i,551,i?'0':'12',61,ink)+T(496+390*i,548,i?'/ 10':'/ 20',23,'#4E5561')+rect(414+390*i,579,338,6,'#E4E7E6',3)).join('')+rect(414,579,203,6,ink,3)+rect(412,640,182,52,'#00E065',9)+T(465,674,'快速开始',19,'#072916',700)
page('#F3F5F6',top(6,'PRODUCT     /     学习页用色样稿',true)+ui+T(62,784,'示例数据   /   仅演示品牌用色与标志尺寸',17,'#4E5561'))
const panel=(x,y,w,h,s)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="hidden">${s}</svg>`
const covers=[
rect(0,0,380,502,G)+put(W,28,31,41,K)+H(26,163,'Read.',76,K)+T(30,208,'读懂一个词',22,K,700)+group(32,205,3.8,ribbon(K,19)),
photo('page',0,0,380,502)+rect(0,0,380,113,K)+put(W,22,22,35)+T(27,88,'在文章里遇见它',20,F,700),
rect(0,0,380,502,K)+photo('voice',0,0,380,309)+put(W,254,20,34,white)+I(20,395,'Speak.',82,G)+T(26,459,'用它说自己的故事',22,F,700)]
page(F,top(7,'SERIES     /     社交媒体系列封面',true)+covers.map((s,i)=>panel(57+412*i,144,380,502,s)+E(57+412*i,701,['01    /    WORD','02    /    CONTEXT','03    /    VOICE'][i],17,D)).join('')+T(57,766,'三张封面分别对应识词、阅读与表达。单独发布时保留各自的标题和字标。',19,K))
page(K,top(8,'PRINT     /     学习手册与书签')+rect(57,136,462,624,F)+put(W,92,175,62,K)+H(88,365,'In your',81,K)+I(90,448,'own words.',76,D)+T(94,514,'英语学习指南',23,K,700)+E(94,716,'01    /    READING',16,D)+panel(545,136,160,624,rect(0,0,160,624,G)+put(V,37,41,90,K)+group(-99,244,3.7,ribbon(K,22)))+H(775,333,'Keep',110)+I(777,441,'your place.',96,G)+T(782,539,'纸白封面保留大面积留白。',22)+T(782,581,'书签接住亮绿，让翻页的线条',22)+T(782,623,'从书里露出来。',22)+T(782,735,'平面示意，印刷色待打样。',17,M))
render('visual','品牌视觉提案 01',ps)

fs.writeFileSync('Fold.svg',svg(1020,1160,group(0,0,10,ribbon(G,28))))
fs.writeFileSync('covers.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Verba | 封面</title><style>@page{size:380px 502px;margin:0}body{margin:0}svg{display:block;break-after:page}svg:last-child{break-after:auto}</style><body>'+covers.map(s=>svg(380,502,s)).join('')+'</body></html>')
