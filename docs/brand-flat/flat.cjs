const sharp=require('sharp'),fs=require('fs')
process.chdir(__dirname)
const ink='#191B1A',white='#FFFFFF',cn='Microsoft YaHei',sans='Arial',serif='Georgia'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(s,x,y,z,c=ink,f=cn,b=400,l=0,a='start',i=false)=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-weight="${b}" font-size="${z}" letter-spacing="${l}" text-anchor="${a}" font-style="${i?'italic':'normal'}">${s}</text>`
const group=(x,y,k,v)=>`<g transform="translate(${x} ${y}) scale(${k})">${v}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(w,h,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${v}</svg>`
const read=n=>fs.readFileSync('../brand-logo/'+n+'.svg','utf8').split('</title>')[1].split('</svg>')[0]
const V=read('V'),old=read('Verba')
const tone='#00AD70',night='#061A15',mint='#46EAA4'
const shape=(x,d,c=ink)=>group(x,0,1,'<path fill-rule="evenodd" fill="'+c+'" d="'+d+'"/>')
const piece=(d,c)=>shape(0,d,c)
const sign=c=>V.replaceAll(ink,c)
const a=(c,t)=>sign(c)+shape(81,'M14 68 C16 76 22 80 30 80 Q39 80 46 72 L54 79 Q45 91 29 91 C11 91 0 80 0 63 C0 46 12 34 29 34 C46 34 56 46 56 62 L55.5 65 Z M13.5 58.5 L42 56 Q39 45 28 45 Q16 45 13.5 58.5Z',c)+shape(143,'M0 39 Q7 35 13 35 V45 Q19 33 34 34 L27 48 Q14 47 14 65 V89 H0Z',c)+shape(182,'M0 19 Q7 13 14 12 V62 Q14 78 29 78 C49 78 49 47 29 47 Q24 47 19 50 V37 Q24 34 31 34 C65 34 68 91 28 91 Q0 91 0 64 Z',c)+shape(244,'M54 34 L54 89 H41 V82 Q35 91 23 91 C-8 91 -9 36 27 36 H37 L31 48 H27 C9 48 8 79 26 79 Q40 79 40 62 V49 Q42 40 54 34Z',c)
const capR='M0 12 H39 C76 12 78 53 55 61 L75 89 H51 L31 58 L37 48 H40 C53 48 53 29 39 29 H19 V89 H0 Z'
const capB='M0 12 H39 C65 12 72 36 57 48 C77 56 70 89 43 89 H0 Z M19 28 V42 H37 C49 42 49 28 37 28 Z M19 57 V73 H40 C53 73 53 57 40 57 Z'
const b=(c,t)=>sign(c)+piece('M100 12 H143 L134.4 29 H91.4 Z M86.9 38 H130 L121.9 54 H78.8 Z M69.7 72 H143 L134.4 89 H61.1 Z',c)+shape(150,capR,c)+shape(231,capB,c)+shape(304,'M0 89 L32 21 Q36 11 46 11 Q55 11 60 21 L92 89 H70 L46 36 L22 89 Z',c)+shape(304,'M41 60 H51 L57 74 H35 Z',t)
const c=(c,t)=>sign(c)+shape(88,'M70 12 L61 29 H37 Q23 29 20 42 H57 L49 58 H20 Q23 72 38 72 H70 L61 89 H37 C-12 89 -12 12 37 12 Z',c)+shape(165,'M0 12 H40 C74 12 79 53 51 63 H30 L38 47 H40 C53 47 53 29 40 29 H19 V89 H0 Z',c)+shape(165,'M30 68 H52 L68 89 H46 Z',t)+shape(243,'M0 12 H38 C67 12 70 38 56 48 C77 58 67 89 41 89 H0 V12 Z M19 28 V73 H39 C52 73 52 57 39 57 H24 L32 42 H37 C49 42 49 28 37 28 Z',c)+shape(316,'M0 89 L34 12 H50 L84 89 H63 L56 72 H28 L21 89 Z M34 57 H50 L42 38 Z',c)
const variants=[[old,302.5,'07 C','现有字标'],[a,302,'A','弧形小写'],[b,400,'B','平行切面'],[c,405,'C','圆角大写']]
const build=(v,c,t)=>typeof v==='string'?v.replaceAll(ink,c):v(c,t)
let chart=rect(0,0,1500,1260,white)+rect(1030,0,470,1260,night)
variants.forEach(([v,width,id,title],i)=>{
const y=i*315
const show=(x,y,h,c,t)=>group(x-width*h/200,y-h/2,h/100,build(v,c,t))
if(i)chart+=rect(45,y,930,1,'#DFE6E3')+rect(1060,y,410,1,'#2B413C')
chart+=txt(id,48,y+146,28,night,sans,700)+txt(title,48,y+186,19,night)+show(587,y+158,205,ink,tone)+show(1265,y+142,94,white,mint)+show(1265,y+249,30,white,white)
if(i)for(const [n,f,h] of [['',ink,tone],['-mono',ink,ink],['-reverse',white,mint]])fs.writeFileSync(id+n+'.svg',svg(width,100,build(v,f,h)))
})
sharp(Buffer.from(svg(1500,1260,chart))).png().toFile('review.png')



