const sharp=require('sharp'),fs=require('fs')
process.chdir(__dirname)
const ink='#191B1A',white='#FFFFFF',cn='Microsoft YaHei',sans='Arial',serif='Georgia'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(s,x,y,z,c=ink,f=cn,b=400,l=0,a='start',i=false)=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-weight="${b}" font-size="${z}" letter-spacing="${l}" text-anchor="${a}" font-style="${i?'italic':'normal'}">${s}</text>`
const group=(x,y,k,v)=>`<g transform="translate(${x} ${y}) scale(${k})">${v}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(w,h,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${v}</svg>`
const master=fs.readFileSync('../brand-round3/Verba-02.svg','utf8').split(/<svg[^>]*>/)[1].split('</svg>')[0]
const shapes=[
'M3 12 C15 12 25 15 33 21 L58 89 H45 Z M46 36 C58 21 75 13 95 12 L61.441176 78 Z',
'M14 64 C14.7 75.5 21 82 31 82 C38 82 43 78.5 47 73 L49.4 75 C45 85.4 37 90.5 26 90.5 C10.5 90.5 0 79.8 0 64 C0 48.6 11 36.5 26.5 36.5 C40.5 36.5 48.5 45.8 49 57.5 Z M14 60 L35.5 56 C35.5 46.4 32 40.3 26 40.3 C18.5 40.3 14.4 48.5 14 60 Z',
'M0 41.6 L19 36.5 V49 C24 39.5 31 34.4 42.5 37.4 L39 50 C31.3 46.1 24.2 46.5 19.5 54 V77 C19.5 84 21 85.5 30 86.5 V89 H0 V86.5 C5.3 85.5 6.5 83 6.5 77 V54 C6.5 47 5 45.5 0 44 Z',
'M0 15 L19.5 9.8 V44.3 C24 39.2 29.8 36.5 36.4 36.5 C49.5 36.5 58 46.8 58 61.2 C58 78.7 46.4 90.5 29 90.5 C22.4 90.5 17.3 88.6 13.6 86.5 L6.5 90 V27 C6.5 21 5 19 0 17.5 Z M19.5 49.8 V71 C19.5 81.8 23.7 86.6 30.5 86.6 C39.2 86.6 43.8 77.5 43.8 64 C43.8 50.5 39 43.7 31.3 43.7 C26.5 43.7 22.1 46.6 19.5 49.8 Z',
'M3 52 C5.7 42 15.3 36.5 26.5 36.5 C39 36.5 46 42.8 46 54 V76.5 C46 82.6 48 84.4 52 81.9 L53 84 C49.3 91.7 36.8 94 33.5 83.1 C28.8 88 23 90.5 16.4 90.5 C6.4 90.5 0 85 0 77.1 C0 66 11 62 33 57.8 V54 C33 45 30 40.4 24 40.4 C18 40.4 15.8 46.6 15 55.2 Z M33 61.7 C18.5 64.4 13.3 68.2 13.3 75.1 C13.3 80.7 16.7 84 22 84 C26 84 30 81.8 33 78.6 Z']
const offsets=[0,77.5,132,177,241]
const glyph=(i,c)=>'<path fill="'+c+'" fill-rule="evenodd" d="'+shapes[i]+'"/>'
const word=(c=ink)=>shapes.map((_,i)=>group(offsets[i],0,1,glyph(i,c))).join('')
const mid=(s,x,y,z,c=ink)=>txt(s,x,y,z,c,cn,400,0,'middle')
const tag=(s,x,y,c=ink)=>txt(s,x,y,14,c,sans,700,2)
const board=(name,w,h,data)=>sharp(Buffer.from(svg(w,h,data))).png().toFile(name+'.png')
for(const [name,w,content] of [['Verba',297,word()],['V',98,glyph(0,ink)]])
fs.writeFileSync(name+'.svg',svg(w,100,'<title>'+name+' — Verba 05</title>'+content))
let proof=rect(0,0,1440,1010,white)+tag('VERBA    /    05     +     WORDMARK',52,56)+txt('字标精修稿',1388,56,18,ink,cn,500,0,'end')+group(267,100,3.05,word())
proof+=rect(0,475,1440,284,ink)+group(100,544,1.46,master.replaceAll('#141C19',white))+group(803,544,1.46,word(white))+mid('上轮',316,729,17,white)+mid('本轮',1020,729,17,white)
;[48,32,24,16].forEach((s,i)=>{let x=[250,660,977,1215][i];proof+=group(x-s*1.5,872-s/2,s/100,word())+mid(s+' px',x,949,16)})
board('proof',1440,1010,proof)
let compare=rect(0,0,1440,846,'#F7F8F6')+tag('VERBA    /    05     +     LETTERS',46,57)
const old=master.match(/<path [^>]+\/>/g)
;['V','e','r','b','a'].forEach((l,i)=>{
let x=48+i*271
compare+=rect(x,98,258,658,white)+tag('0'+(i+1),x+18,137)+group(x+129-[50,24,22,29,27][i]*2.25,178,2.25,old[i].replace('#141C19','#777E79'))+rect(x+24,427,210,1,'#EBEDEB')+group(x+129-[49,25,21,29,28][i]*2.25,458,2.25,glyph(i,ink))+mid(['收窄两翼','抬高横画右端','圆头改为斜切','打开内侧留白','呼应斜切，收紧尾笔'][i],x+129,718,17)
})
compare+=txt('上排为原稿，下排为精修稿',46,809,18)
board('letters',1440,846,compare)

let test=rect(0,0,1000,300,white)+rect(0,165,1000,135,ink)
;[64,48,32,24,16].forEach((s,i)=>{
const x=100+i*200
test+=group(x-s*.49,70-s/2,s/100,glyph(0,ink))+mid(s+' px',x,135,15)+group(x-s*.49,232-s/2,s/100,glyph(0,white))
})
board('sizes',1000,300,test)
