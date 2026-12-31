const sharp=require('sharp'),fs=require('fs')
process.chdir(__dirname)
const ink='#191B1A',white='#FFFFFF',cn='Microsoft YaHei',sans='Arial',serif='Georgia'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(s,x,y,z,c=ink,f=cn,b=400,l=0,a='start',i=false)=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-weight="${b}" font-size="${z}" letter-spacing="${l}" text-anchor="${a}" font-style="${i?'italic':'normal'}">${s}</text>`
const group=(x,y,k,v)=>`<g transform="translate(${x} ${y}) scale(${k})">${v}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(w,h,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${v}</svg>`
const marks=[
['M3 17 Q24 16 42 32 L48 85 Q31 67 16 65 Z','M58 32 Q73 16 97 17 L84 65 Q68 67 53 85 Z'],
['M47 84 L7 40 Q0 33 4 23 Q7 15 18 15 H43 V40 H28 L47 66 Z','M55 84 V40 H78 V27 H55 V15 H81 Q97 15 97 31 Q97 40 88 49 Z'],
['M3 14 H49 V17 Q34 18 40 32 L57 71 L74 32 Q80 17 63 17 V14 H97 V17 Q86 18 79 34 L54 89 H46 L17 28 Q13 17 3 17Z','M56 45 Q55 33 44 32 Q56 30 56 19 Q58 30 68 32 Q57 34 56 45Z']]
const sets=[
['A','折页','从阅读走向表达','#104C3E','#A9E9BB','#EDF2E9','Georgia','Georgia Bold','纸页的中缝留下了一道光。'],
['B','对话','一句接一句，练习开口','#3733A1','#FFC6A5','#EFEDFF','Arial','Arial Bold','两枚错落的引号围出一个 V。'],
['C','字标','把语言变成自己的表达','#552138','#EDB79E','#F8EFE2','Times New Roman','Times New Roman','让星芒成为首字母的细节。']]
function mark(j,x,y,s,c,d=c){return group(x,y,s/100,(j===2 && s<=16?[marks[j][0]]:marks[j]).map((p,i)=>path(p,i?d:c)).join(''))}
function lock(j,x,y,s,c){
 const f=sets[j][6]
 return group(x,y,s/100,mark(j,0,0,100,c)+txt(j===2?'erba':'Verba',j===2?76:110,j===2?88:81,j===2?109:90,c,f,700,j===2?-5:-4))
}
async function save(name,w,h,v){
 const file=svg(w,h,v)
 await sharp(Buffer.from(file)).png().toFile(name+'.png')
}
const mini=(s,x,y)=>txt(s,x,y,13,ink,sans,700,2)
let overview=rect(0,0,1440,850,'#F5F5F2')+mini('VERBA     /     VISUAL IDENTITY     +     ROUND 01',44,46)+txt('品牌方向初选',1394,46,17,ink,cn,700,0,'end')
const original=fs.readFileSync('../../src/components/ui/VerbaLogo.tsx','utf8').split('<defs>')[1].split('</svg>')[0].replace(/\{\/\*[\s\S]*?\*\/\}/g,'').replace(/id=\{(\w+)\}/g,'id="$1"').replace(/fill=\{.url\(#\$\{(\w+)\}\).\}/g,'fill="url(#$1)"').replaceAll('stopColor','stop-color').replaceAll('stopOpacity','stop-opacity').replaceAll('strokeWidth','stroke-width').replace('stroke={`url(#${ridgeId})`}', 'stroke="white"')
overview+=group(44,750,1.1,'<defs>'+original)+txt('现用标志',132,793,17)+txt('第一轮  /  先比较轮廓，再看配色与应用',1394,793,17,ink,cn,400,0,'end')
async function run(){
for(let j=0;j<3;j++){
 const [id,name,tag,c,d,p,f,en,note]=sets[j],x=44+j*456
 fs.writeFileSync(id+'.svg',svg(100,100,mark(j,0,0,100,c)))
 overview+=group(x,78,1,rect(0,0,440,640,white)+mini(id,24,36)+txt(name,414,36,17,ink,cn,700,0,'end')+mark(j,130,56,180,ink)+lock(j,j===2?109:88,258,78,ink)+rect(0,380,440,260,c)+rect(146,415,148,148,j===2?p:d,34)+mark(j,161,430,118,c)+txt(tag,220,606,18,white,cn,400,0,'middle'))
 let v=rect(0,0,1440,1000,'#F3F2EE')+mini('VERBA     /     IDENTITY STUDY     +     '+id,40,43)+txt(name+'    /    '+tag,1400,44,19,ink,cn,700,0,'end')
 v+=rect(40,76,806,352,p)+lock(j,j===2?221:187,151,158,c)+txt('Make words your own.',443,363,24,c,f,400,0,'middle',j!==1)
 v+=rect(862,76,538,352,c)+rect(1049,134,164,164,j===2?p:d,39)+mark(j,1066,151,130,c)+txt('APP ICON',1131,364,13,white,sans,700,3,'middle')
 v+=rect(40,444,462,478,white)+mini('01    /    SIGN IN',65,481)+lock(j,j===2?202:191,526,50,c)+txt('登录你的英语学习空间',271,616,17,ink,cn,400,0,'middle')
 for(let i=0;i<2;i++)v+=rect(115,654+62*i,312,48,'#F5F5F3',8)+txt(i?'密码':'邮箱',131,684+62*i,15,'#62645F')
 v+=rect(115,790,312,48,c,8)+txt('登录',271,821,16,white,cn,700,0,'middle')
 v+=rect(518,444,422,478,white)+mini('02    /    SCALE &amp; TYPE',544,481)+mark(j,546,519,16,ink)+txt('16 px',586,533,15,ink,sans)+lock(j,546,566,34,ink)+txt('34 px',705,589,15,ink,sans)
 v+=rect(544,634,368,1,'#ddddda')+txt('Aa',542,722,84,c,f,700,-3)+txt(en,675,690,17,ink,sans)+txt('微软雅黑',675,720,15)
 ;[c,d,p].forEach((color,i)=>{v+=rect(544+i*124,774,118,64,color)+txt(color,544+i*124,868,14,ink,sans,700)})
 v+=rect(956,444,444,478,'#E3E1DB')+mini('03    /    FIELD GUIDE',978,481)
 let book=rect(9,10,262,374,'#C6C3BD')+rect(0,0,262,374,c)+lock(j,22,19,28,white)+txt('Make words',22,116,37,white,f, j===1?700:400,-1)+txt('your own.',22,155,37,white,f, j===1?700:400,-1,'start',j!==1)
 for(let i=0;i<3;i++)book+=mark(j,21+75*i,200+(j===1?i%2*24:0),69,['#ffffff55','#ffffff99',white][i])
 book+=txt('英语学习指南',23,347,13,white)+txt('01',235,347,14,white,sans,400,0,'end')+rect(7,0,2,374,'#00000024')
 v+=group(1045,514,1,book)+txt(note,40,968,17)+txt('概念稿    /    未定稿',1400,968,15,ink,cn,400,0,'end')
 await save(id,1440,1000,v)
}
await save('compare',1440,850,overview)
}
run()

