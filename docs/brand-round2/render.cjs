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
 return group(x,y,s/100,path(forms[j],c)+group([94,81,79][j],0,1,letters.map(([x,d])=>group(x,0,1,'<path fill-rule="evenodd" fill="'+c+'" d="'+d+'"/>')).join('')))
}
const label=(s,x,y,c=dark)=>txt(s,x,y,14,c,sans,700,2)
const mid=(s,x,y,z,c=dark)=>txt(s,x,y,z,c,cn,400,0,'middle')
const out=async(name,w,h,v)=>sharp(Buffer.from(svg(w,h,v))).png().toFile(name+'.png')
async function run(){
let v=rect(0,0,1440,890,paper)+label('VERBA    /    02     +     LETTERFORMS',40,47)+txt('折页与字标     /     造型比较',1400,47,18,dark,cn,500,0,'end')
for(let j=0;j<3;j++){
 const x=40+458*j
 fs.writeFileSync('V'+(j+1)+'.svg',svg(100,100,mark(j,0,0,100,dark)))
 fs.writeFileSync('Verba'+(j+1)+'.svg',svg(j?292:305,100,word(j,0,0,100,dark)))
 v+=group(x,83,1,rect(0,0,444,687,white)+label('0'+(j+1),25,39)+txt(['展开','翻页','书签'][j],418,40,19,dark,cn,700,0,'end')+mark(j,128,95,188,dark)+word(j,j?59:52,330,112,dark)+rect(0,492,444,195,dark)+rect(55,536,106,106,lime,24)+mark(j,68,549,80,dark)+mark(j,222,572,34,white)+mark(j,348,581,16,white)+mid('34 px',239,658,14,white)+mid('16 px',356,658,14,white))
 v+=mid(['像打开的书，保留 A 的对称轮廓','右页向上翻起，整本书写成一个 V','保留衬线 V，在笔画间藏入折页'][j],x+222,826,18)
}
await out('forms',1440,890,v)
let p=rect(0,0,1440,875,'#EEEFEA')+label('VERBA    /    02     +     COLOUR',40,47)+txt('同一字标     /     两种用绿方式',1400,47,18,dark,cn,500,0,'end')
for(let i=0;i<2;i++){
const c=i?'#104C3E':dark,a=i?'#A9E9BB':lime
let row=rect(0,0,1360,366,white)+rect(0,0,435,366,c)+label(i?'B    /    SOFT':'A    /    ORIGINAL',28,39,white)+word(1,57,96,111,white)+txt('Make words your own.',217,253,24,a,serif,400,0,'middle',true)+label(c,28,337,white)+label(a,300,337,a)
row+=word(1,562,37,49,c)+mid('登录你的英语学习空间',634,129,16,c)
for(let k=0;k<2;k++)row+=rect(502,157+k*54,266,43,'#F4F5F3',7)+txt(k?'密码':'邮箱',516,184+k*54,14,'#5A655F')
row+=rect(502,276,266,44,a,7)+mid('登录',635,304,16,c)+rect(834,0,526,366,paper)
row+=rect(886,112,142,142,a,32)+mark(1,905,131,104,c)
let cover=rect(7,7,217,298,'#D8DBD2')+rect(0,0,217,298,c)+word(1,17,17,28,white)+mark(1,26,64,164,a)+txt('英语学习指南',19,271,14,white)+txt('01',174,271,15,white,serif)+rect(6,0,2,298,'#00000022')
row+=group(1082,31,1,cover)
p+=group(40,79+i*383,1,row)
}
await out('colour',1440,875,p)
}
run()
