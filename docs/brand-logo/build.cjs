const sharp=require('sharp'),fs=require('fs')
process.chdir(__dirname)
const ink='#191B1A',white='#FFFFFF',cn='Microsoft YaHei',sans='Arial',serif='Georgia'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(s,x,y,z,c=ink,f=cn,b=400,l=0,a='start',i=false)=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-weight="${b}" font-size="${z}" letter-spacing="${l}" text-anchor="${a}" font-style="${i?'italic':'normal'}">${s}</text>`
const group=(x,y,k,v)=>`<g transform="translate(${x} ${y}) scale(${k})">${v}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(w,h,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${v}</svg>`
const night='#031B15',jade='#00EA94',fog='#F2F5F2',muted='#50615A',line='#C4D0C9',green='#006644'
const read=n=>fs.readFileSync('../brand-round7/'+n+'-07.svg','utf8')
const [W,V]=['Verba','V'].map((n,i)=>{
const orig=read(n)
for(const [suffix,color] of [['',ink],['-white',white]])fs.writeFileSync(n+suffix+'.svg',orig.replaceAll(ink,color))
return orig.split('</title>')[1].split('</svg>')[0]})
const put=(v,x,y,h,c=ink)=>group(x,y,h/100,v.replaceAll(ink,c))
const t=(x,y,s,z=20,c=ink,b=400)=>txt(s,x,y,z,c,cn,b)
const en=(x,y,s,c=green,z=16)=>txt(s,x,y,z,c,sans,700,1.5)
const rule=(x,y,X,Y,c=line,d='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="1.4" stroke-dasharray="${d||'none'}"/>`
const pages=[]
function add(n,title,sub,content,bg=white){
let dark=bg===night,fg=dark?white:ink
pages.push(svg(1200,760,rect(0,0,1200,760,bg)+en(54,54,'VERBA    /    '+sub,dark?jade:green)+en(1072,54,'0'+n+'   /   05',fg)+t(52,126,title,42,fg,700)+content))}
add(1,'标志设计与使用规范','LOGO GUIDELINES',put(W,139,209,304,white)+rule(54,600,1146,600,'#365447')+en(54,655,'07 C     /     MASTER',jade)+t(54,705,'字标与独立图形已确认',20,white)+t(752,655,'两页之间的留白，勾出一个 V。',23,white,700)+t(752,705,'从阅读中的理解，到自己的表达。',20,'#BDD5CB'),night)
let g=rect(52,166,580,529,fog)
for(let k=0;k<=10;k++)g+=rule(100+48*k,190,100+48*k,670,'#DFE6E1')+rule(100,190+48*k,580,190+48*k,'#DFE6E1')
g+=put(V,100,190,480,night)
for(const [x,y] of [[33,21],[47.470588,40]])g+=rule(100+4.8*(x-25*y/68),190,100+4.8*(x+25*(100-y)/68),670,'#00BC76','6 5')
g+=rule(114.4,224,546.4,224,green)+en(302,215,'90 u')+rule(566,247.6,566,617.2,green)+en(573,443,'77 u',green,13)
;[['01   /   双页','左页落在基线上，右页略短。','上缘向外舒展，保留翻页的弧度。'],['02   /   切口','两条内边平行，与水平线约成 69.8°。','沿垂直于斜边的方向量，间隔约 7.0 u。'],['03   /   外框','可见图形宽 90 u、高 77 u。','SVG 画布为 96 × 100 u，居中时按图形对齐。']].forEach(([a,b,c],i)=>{let y=218+i*162;g+=t(675,y,a,23,green,700)+t(675,y+47,b)+t(675,y+81,c)})
add(2,'独立图形的构成','CONSTRUCTION',g+t(54,734,'u 为 SVG 内部设计单位，网格每格 10 u。',16,muted))
let w=put(W,143,176,300)
for(let [y,s] of [[9.8,'9.8'],[36.5,'36.5'],[89,'89']])w+=rule(89,176+3*y,1144,176+3*y,'#60B698','6 5')+en(38,181+3*y,s,green,14)
;[['V + e','相较第六轮，后四个字母整体','右移 4.5 u，留出清晰的字间空隙。'],['e + r','e 的横画向右上方倾斜。','r 的末端斜切，呼应 V 的切口。'],['b + a','两个字母共享镜像的内轮廓。','b 顶部斜切，a 采用单层结构。']].forEach(([a,b,c],i)=>{let x=54+375*i;w+=en(x,557,a,green,25)+t(x,606,b,19)+t(x,639,c,19)})
add(3,'五个字母，一组轮廓','LETTERING',w+rule(54,682,1146,682)+t(54,723,'字标画布为 302.5 × 100 u。使用完整矢量文件，保留字距、曲线与字母比例。',18,muted),fog)
let space=rect(54,175,1092,314,fog)
for(const [v,x,y,h,l,r,top,bot] of [[W,102,220,220,3,299.5,9.8,90.5],[V,854,220,220,3,93,12,89]]){
let X=x+l*2.2,Y=y+top*2.2,B=(r-l)*2.2,H=(bot-top)*2.2,D=H/4
space+=rect(X-D,Y-D,B+D*2,H+2*D,'#D2F6E6')+rect(X,Y,B,H,white)+put(v,x,y,h)+en(X-D+11,Y+H/2+6,'X')
}
space+=t(54,546,'建议净空',23,green,700)+t(54,590,'以可见图形高度的 1/4 为 X。',20)+t(54,628,'四周各保留至少 1 X，避开文字、图像和裁切线。',19)
space+=t(635,546,'建议屏幕尺寸',23,green,700)+put(W,635,570,32)+t(758,594,'完整字标建议宽度至少 96 px。',19)+put(V,637,625,25)+t(699,644,'独立 V 建议宽度至少 24 px。',19)
add(4,'留白与缩放','CLEAR SPACE',space+rule(54,683,1146,683)+t(54,722,'以上是排版建议。16 px 浏览器图标需在目标设备上单独检查切口。印刷最小尺寸待打样确认。',17,muted))
let u=rect(54,177,528,208,fog)+put(W,120,215,132)+rect(600,177,546,208,night)+put(W,672,215,132,white)
u+=en(54,420,'#191B1A')+t(177,420,'浅底深色版',18)+en(600,420,'#FFFFFF')+t(722,420,'深底反白版',18)+rule(54,457,1146,457)
;[group(64,509,1,'<g transform="scale(1 .64)">'+W+'</g>'),put(V,427,494,78)+put(W,499,494,78),put(W,819,494,90,'#BECAC2')].forEach((m,i)=>{u+=m+t(54+380*i,633,['避免压扁或拉长字标','避免在字标前重复添加 V','避免前景与背景过于接近'][i],19,ink,700)})
add(5,'单色版本与使用示例','VERSIONS',u+rule(54,676,1146,676)+t(54,722,'首次出现时优先使用完整字标。已有品牌名称的紧凑位置可单独使用 V。',18,muted))
fs.writeFileSync('guide.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Verba | 标志设计与使用规范</title><style>@page{size:1200px 760px;margin:0}body{margin:0}svg{display:block;break-after:page}svg:last-child{break-after:auto}</style><body>'+pages.join('')+'</body></html>')
sharp(Buffer.from(svg(1200,3824,pages.map((s,i)=>group(0,i*766,1,s)).join('')))).png().toFile('guide.png')
