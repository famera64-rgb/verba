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
const wave=rows(112,i=>{
 const u=i/111
 return stroke(`M${598+617*u} -60 C${950+200*u} ${10+400*u} ${690+560*u} ${720-460*u} ${1020+470*u} 920`,G,.85,.12+.8*u)
})
const fold=rows(85,i=>stroke(`M${560+8*i} 935 Q${913+3*i} ${405+i*4.5} 1380 ${320+i*3.7}`,G,1.15,.2+.75*(1-i/85)))
page(K,'<defs><radialGradient id="glow"><stop stop-color="#008251"/><stop offset="1" stop-color="#071310"/></radialGradient></defs><ellipse cx="1240" cy="480" rx="570" ry="660" fill="url(#glow)"/>'+wave+fold+E(57,59,'VERBA   /   IDENTITY SERIES')+E(57,88,'VOL. 01     2026',15,M)+put(W,45,186,253,white)+H(55,612,'Logo',78)+I(245,612,'Guidelines',76,G)+T(59,666,'品牌标志设计手册',27)+ln(59,726,590,726)+E(58,769,'MASTER    07 C',16,F)+E(419,769,'EDITION    02'))
let p=head(2,'ORIGIN     /     标志演变')+H(48,225,'From page',103)+I(55,331,'to voice.',112,G)+T(57,411,'读到一个词，再把它说出口。',28,F,700)+T(57,461,'V 的两翼取自翻开的书页。左页落稳，',21,M)+T(57,496,'右页轻轻抬起，中间留出一道斜切的光。',21,M)
const old=['brand-round1/A','brand-round2/V2','brand-round3/Verba-02'].map(n=>fs.readFileSync('../'+n+'.svg','utf8').match(/<path [^>]+\/>/g))
p+=rect(682,110,582,475,G)+put(V,763,125,438,K)+ln(56,612,1264,612)
;[old[0].join(''),old[1].join(''),old[2][0],V].forEach((v,i)=>{
let x=55+309*i;p+=put(v.replace(/fill="#[a-fA-F0-9]+"/g,'fill="'+ink+'"'),x,649,99,i===3?G:F)+E(x+120,687,['01 / A','02 / 02','03 / 02','07 / C'][i],16,i===3?G:M)+T(x+120,727,['双页对称','右页抬起','切边平行','收窄右翼'][i],21)
if(i)p+=ln(x-15,639,x-15,772)})
page(K,p)
let g=head(3,'CONSTRUCTION     /     几何构成')+H(50,191,'The cut.',84)+ln(778,115,778,764)
const x=119,y=201,k=5.5
g+=rows(21,i=>ln(x+i*k*5,y,x+i*k*5,y+550,i%2?'#172B24':L)+ln(x,y+i*k*5,x+550,y+i*k*5,i%2?'#172B24':L))+put(V,x,y,550,F)
for(const [a,b] of [[33,21],[47.470588,40]])g+=ln(x+(a-25*b/68)*k,y,x+(a+25*(100-b)/68)*k,y+550,'#00C679',2)
for(const a of [[[3,12],[15,12]],[[33,21],[25,15]],[[47.47,40],[59,25]],[[93,12],[74,15]]]){
const [[X,Y],[U,B]]=a.map(([m,n])=>[x+m*k,y+n*k]);g+=ln(X,Y,U,B,'#00B96C',2)+dot(X,Y,5,G)+dot(U,B,4,G)}
g+=ln(136,236,630,236,G)+E(361,228,'90 u')+ln(691,267,691,690,G)+E(700,480,'77 u')
;[['69.8°','斜切角度','内侧两条直线平行，角度以水平线为准。'],['7.0 u','切口宽度','沿两条斜边的公垂线量取，保留等宽留白。'],['90 × 77','可见轮廓','画布为 96 × 100 u。对齐时以轮廓为准。']].forEach(([a,b,c],i)=>{
let Y=230+i*200;g+=H(823,Y,a,76,G)+T(827,Y+44,b,23,F,700)+T(827,Y+83,c,18,M)+ln(827,Y+114,1264,Y+114)})
page(K,g+E(120,787,'GRID   5 u',15,M)+T(307,787,'u 为 SVG 内部设计单位，角度与切口宽度取近似值。',16,M))
let w=head(4,'LETTERING     /     专属字形',true)+T(57,150,'五个字母的节奏',31,K,700)+E(995,149,'302.5 × 100 u    /    SVG',16,D)
w+=put(W,85,190,380,K)
for(const [a,s] of [[9.8,'9.8'],[36.5,'36.5'],[89,'89']])w+=ln(76,190+a*3.8,1263,190+a*3.8,'#4CAB84')+E(20,195+a*3.8,s,14,D)
w+=rect(0,602,1320,218,K)
;[['V + e','字距','相比第六轮，小写右移 4.5 u，','拉开 V 与 e 之间的距离。'],['e + r','斜切','e 的横画微微上扬，r 的末端','沿斜线收笔，回应 V 的切口。'],['b + a','镜像','两处内轮廓互为镜像，','让字标的后半段保持相同节奏。']].forEach(([a,b,c,d],i)=>{
const X=57+421*i;w+=H(X,677,a,42,G)+T(X+150,675,b,21,F,700)+T(X,730,c,19)+T(X,763,d,19)
if(i)w+=ln(X-39,634,X-39,784)})
page(F,w)
let s=head(5,'CLEAR SPACE     /     安全留白与缩放')+H(50,209,'Give it',94)+I(343,209,'space.',94,G)+T(874,162,'建议净空  X = H / 4',24,F,700)+T(874,201,'H 取可见轮廓的高度。',20,M)
for(const [v,X,Y,h,l,r,top,bot] of [[W,100,289,240,3,299.5,9.8,90.5],[V,955,289,240,3,93,12,89]]){
let a=X+l*h/100,b=Y+top*h/100,B=(r-l)*h/100,H=(bot-top)*h/100,D=H/4
s+=rect(a-D,b-D,B+D*2,H+2*D,'#114635')+rect(a,b,B,H,K)+put(v,X,Y,h)+E(a-D+17,b+H/2+6,'X')+E(a+B/2,b-15,'X')+E(a+B+17,b+H/2+6,'X')+E(a+B/2,b+H+31,'X')}
s+=ln(56,600,1264,600)+T(57,657,'屏幕建议下限',24,F,700)+put(W,58,693,32)+E(185,717,'96 px')+put(V,318,695,25)+E(372,717,'24 px')+T(574,657,'四周各留出至少一个 X，文字与裁切线都应在外侧。',21)+T(574,706,'16 px 浏览器图标需要在目标设备上检查切口。',19,M)+T(574,741,'印刷下限需结合纸张与工艺打样确认。',19,M)
page(K,s)
let u=head(6,'REPRODUCTION     /     单色与反白')+rect(0,116,660,283,F)+put(W,85,170,162,ink)+put(W,745,170,162,white)+E(55,369,'01    /    #191B1A',17,K)+E(715,369,'02    /    #FFFFFF',17,white)+ln(660,398,1320,398)
u+=T(54,456,'首次出现时使用完整字标。已有名称的紧凑位置可使用独立 V。',22)+ln(55,500,1264,500)
;[group(75,555,1,'<g transform="scale(1 .64)">'+W.replaceAll(ink,F)+'</g>'),put(V,492,544,85)+put(W,574,544,85),put(W,923,540,95,'#344A42')].forEach((m,i)=>{
let x=56+422*i;u+=m+E(x,688,'0'+(i+1)+'   /')+T(x+80,689,['避免横向拉伸','避免重复添加 V','避免低对比度背景'][i],19)})
page(K,u+rect(0,747,1320,73,G)+E(55,791,'VERBA    /    LOGO GUIDELINES',17,K)+E(1042,791,'MASTER    07 C',17,K))
fs.writeFileSync('edition.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Verba | 品牌标志设计手册</title><style>@page{size:1320px 820px;margin:0}body{margin:0}svg{display:block;break-after:page}svg:last-child{break-after:auto}</style><body>'+ps.join('')+'</body></html>')

