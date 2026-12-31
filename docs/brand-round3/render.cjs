const sharp=require('sharp'),fs=require('fs')
process.chdir(__dirname)
const ink='#191B1A',white='#FFFFFF',cn='Microsoft YaHei',sans='Arial',serif='Georgia'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(s,x,y,z,c=ink,f=cn,b=400,l=0,a='start',i=false)=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-weight="${b}" font-size="${z}" letter-spacing="${l}" text-anchor="${a}" font-style="${i?'italic':'normal'}">${s}</text>`
const group=(x,y,k,v)=>`<g transform="translate(${x} ${y}) scale(${k})">${v}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(w,h,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${v}</svg>`
const dark='#072916',lime='#00E065',paper='#F6F7EF'
const forms=[
'M2 14 Q24 13 42 28 L48 90 Q35 75 19 72 Z M58 28 Q76 13 98 14 L81 72 Q65 75 52 90 Z',
'M1 13 Q20 12 35 22 L54 84 L50 91 L45 91 Z M59 73 L48 37 Q66 16 96 11 L61 84 Z',
'M0 14 H44 V17 Q32 17 37 30 L57 75 L75 30 Q81 17 63 17 V14 H98 V17 Q86 18 80 33 L55 90 H46 L17 29 Q12 17 0 17 Z M45 27 Q57 21 70 23 L56 57 Z']
const letters=[
[0,'M48 62 H14 C14 86 35 89 46 75 L49 77 C38 101 0 95 0 65 C0 30 49 27 48 62 Z M14 58 H34 C34 34 15 35 14 58 Z'],
[51,'M0 89 V86 Q7 86 7 80 V52 Q7 46 0 46 V43 L19 38 H21 V50 Q27 37 36 38 C48 38 48 56 37 55 C31 55 32 49 28 49 Q24 49 21 56 V80 Q21 86 31 86 V89 Z'],
[96,'M0 19 V16 L20 10 V46 C38 27 61 42 56 69 Q52 95 23 90 L16 87 L8 91 H6 V25 Q6 19 0 19 Z M20 51 V76 C20 92 42 92 42 65 C42 43 30 41 20 51 Z'],
[156,'M4 51 C4 36 44 30 44 53 V79 Q44 87 51 81 L53 83 Q43 98 31 85 C12 101 -5 84 4 71 Q9 64 30 59 V51 C30 37 15 39 17 49 C20 61 4 61 4 51 Z M30 63 C6 69 16 92 30 80 Z']]
function mark(j,x,y,s,c){return group(x,y,s/100,path(forms[j],c))}
function word(j,x,y,s,c){
 return group(x,y,s/100,path(forms[j],c)+group([92,83,82][j],0,1,letters.map(([x,d])=>group(x,0,1,'<path fill-rule="evenodd" fill="'+c+'" d="'+d+'"/>')).join('')))
}
const label=(s,x,y,c=dark)=>txt(s,x,y,14,c,sans,700,2)
const mid=(s,x,y,z,c=dark)=>txt(s,x,y,z,c,cn,400,0,'middle')
const out=async(name,w,h,v)=>sharp(Buffer.from(svg(w,h,v))).png().toFile(name+'.png')
const old=forms.slice()
forms[0]='M4 14 Q31 14 46 32 V90 Q36 75 19 70 L4 31 Q24 33 37 50 Q26 27 4 24 Z M96 14 Q69 14 54 32 V90 Q64 75 81 70 L96 31 Q76 33 63 50 Q74 27 96 24 Z'
forms[1]='M2 12 Q22 12 34 22 L59 90 H45 Z M49 40 Q66 15 98 12 L62.2353 76 Z'
forms[2]='M1 15 Q28 8 39 32 L56 72 C63 38 65 12 98 12 C78 31 80 62 54 90 H44 L17 32 Q11 20 1 15 Z'
const palettes=[
['01','墨绿 × 雾紫','#063E32','#00E065','#D6C8FF','#F7F8F4'],
['02','松绿 × 奶油黄','#123D30','#ACF486','#FFE894','#FAF8EF'],
['03','深青绿 × 蜜桃','#003F40','#50E5B0','#FFB69C','#FAF6F2']]
async function run(){
const black='#141C19'
let f=rect(0,0,1440,865,'#F1F2ED')+label('VERBA    /    03     +     FORM',40,49)+txt('字标与独立图形',1400,50,18,dark,cn,500,0,'end')
let p=rect(0,0,1440,1110,'#F1F2ED')+label('VERBA    /    03     +     COLOUR',40,49)+txt('学习界面   /   应用图标   /   手册封面',1400,50,18,dark,cn,500,0,'end')
for(let j=0;j<3;j++){
const x=40+458*j
fs.writeFileSync('Verba-0'+(j+1)+'.svg',svg(j?295:303,100,word(j,0,0,100,black)))
let t=rect(0,0,444,653,white)+label('0'+(j+1),24,40)+txt(['双页','斜切','连笔'][j],419,41,19,dark,cn,700,0,'end')+mark(j,126,78,192,black)+word(j,j?54:49,321,115,black)
t+=rect(0,487,444,166,'#063E32')+rect(33,519,102,102,'#D6C8FF',23)+mark(j,46,532,76,'#063E32')
;[48,32,16].forEach((s,i)=>{t+=mark(j,211+i*89-s/2,560-s/2,s,white)+mid(s+' px',211+i*89,615,13,white)})
f+=group(x,83,1,t)+mid(['两道弧线，像翻开的第二层书页','两条平行边，留出等宽的书脊','一笔连成 V，右侧向上提笔'][j],x+222,785,17)
let [id,name,c,a,b,bg]=palettes[j]
let h=rect(0,0,444,988,white)+label(id,23,38)+txt(name,420,40,18,c,cn,700,0,'end')
h+=rect(0,65,444,167,c)+word(1,77,97,100,b)
h+=word(1,28,260,41,c)+rect(352,254,62,62,a,15)+mark(1,361,263,44,c)+txt('今日复习',29,366,23,c,cn,700)+txt('12 / 20',415,366,19,c,sans,700,0,'end')+rect(29,388,386,6,'#EDF0ED',3)+rect(29,388,231,6,c,3)+rect(29,424,386,51,a,9)+mid('继续复习',222,456,17,c)
h+=rect(0,506,444,405,bg)
let book=rect(8,9,262,352,'#00000018')+rect(0,0,262,352,c)+word(1,20,18,32,b)+txt('In your',20,108,49,white,serif,400,-2)+txt('own words.',20,157,46,white,serif,400,-2,'start',true)
book+=path('M0 185 Q95 182 134 276 Q167 191 262 177 V236 Q169 234 134 315 Q98 240 0 245 Z',b)+path('M0 206 Q106 203 134 291 Q170 210 262 196 V215 Q176 220 134 304 Q89 226 0 226 Z',c)+txt('英语学习指南',18,333,13,b)+txt('01',225,333,14,b,sans)+rect(6,0,2,352,'#00000018')
h+=group(91,530,1,book)
;[c,a,b,bg].forEach((v,i)=>h+=rect(i*111,911,111,77,v)+mid(v,i*111+55,955,13,i?c:white))
p+=group(x,83,1,h)
const lum=v=>v.slice(1).match(/../g).map(n=>parseInt(n,16)/255).reduce((sum,k,i)=>sum+[.2126,.7152,.0722][i]*(k<=.04045?k/12.92:((k+.055)/1.055)**2.4),0)
console.log(id,[a,b,white].map(v=>((lum(v)+.05)/(lum(c)+.05)).toFixed(2)))
}
await out('forms',1440,865,f)
await out('colour',1440,1110,p)
}
run()
async function compare(){
 const c='#063E32',b='#D6C8FF'
 let q=rect(0,0,1200,556,'#F1F2ED')+label('VERBA    /    02     +     DETAIL',32,42)
 for(const [j,shape] of [old[1],forms[1]].entries()){
 let g=rect(0,0,560,452,white)+txt(j?'本轮   /   等宽切口':'上一轮   /   翻页',23,38,17,c,cn,700)+group(130,56,3,path(shape,c))
 if(j)g+=group(130,56,3,'<path d="M29.5882 10 L60.8382 95 M37.9706 10 L69.2206 95" fill="none" stroke="#9563ED" stroke-width=".65" stroke-dasharray="2 1"/>')
 g+=mid(j?'两边平行，底部直接水平收笔':'切口宽度有变化，底部多一次转折',280,414,17,c)
 q+=group(32+j*576,74,1,g)
 }
 await out('detail',1200,556,q)
}
compare()

