const sharp=require('sharp'),fs=require('fs')
process.chdir(__dirname)
const ink='#191B1A',white='#FFFFFF',cn='Microsoft YaHei',sans='Arial',serif='Georgia'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(s,x,y,z,c=ink,f=cn,b=400,l=0,a='start',i=false)=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-weight="${b}" font-size="${z}" letter-spacing="${l}" text-anchor="${a}" font-style="${i?'italic':'normal'}">${s}</text>`
const group=(x,y,k,v)=>`<g transform="translate(${x} ${y}) scale(${k})">${v}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(w,h,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${v}</svg>`
const prev=fs.readFileSync('../brand-round5/Verba.svg','utf8').split('</title>')[1].split('</svg>')[0]
const initial=prev.match(/<path [^>]+\/>/)[0]
const e='M13.4 69 C15.6 76 21 79.6 28.7 79.6 C35 79.6 39.3 77.2 43 73 L51 80 C45.6 87 38.2 90.5 28.2 90.5 C11.4 90.5 0 79 0 63.5 C0 48 11.5 36.5 27 36.5 C43.1 36.5 54.5 48.2 52.5 64.7 Z M12.7 59.8 L40 56.8 C38.7 50.9 33.5 46.9 26.9 46.9 C19.3 46.9 14 52 12.7 59.8 Z'
const r='M0 38 H12.3 V47.6 C16 40.1 22.5 36.2 34 36.8 L31.5 50 C20 49.2 13.2 55.1 13.2 66.3 V89 H0 Z'
const counter='M12.6 63.5 C12.6 72.4 19 78.8 27.6 78.8 C36.2 78.8 42.5 72.4 42.5 63.5 C42.5 54.6 36.2 48.2 27.6 48.2 C19 48.2 12.6 54.6 12.6 63.5 Z'
const bowl='C17.5 39.5 23.5 36.5 31 36.5 C45.4 36.5 55.8 48.2 55.8 63.5 C55.8 78.8 45.4 90.5 31 90.5 C23 90.5 17.1 87.3 12.6 81.8 V89 H0 Z '+counter
const b='M0 13.5 L13.2 9.8 V44.6 '+bowl
const a='M0 38 H12.6 V45.2 '+bowl
const letter=d=>'<path fill-rule="evenodd" fill="'+ink+'" d="'+d+'"/>'
const logo=initial+group(78,0,1,letter(e))+group(138,0,1,letter(r))+group(178,0,1,letter(b))+'<g transform="translate(295 0) scale(-1 1)">'+letter(a)+'</g>'
fs.writeFileSync('Verba-Sans.svg',svg(298,100,'<title>Verba Sans</title>'+logo))
const center=(s,x,y,z,c=ink)=>txt(s,x,y,z,c,cn,400,0,'middle')
const lock=(v,x,y,h,c=ink)=>group(x-149*h/100,y-h/2,h/100,v.replaceAll(ink,c))
let p=rect(0,0,1440,1020,white)+txt('VERBA    /    06     +     SANS',48,52,15,ink,sans,700,2)+txt('无衬线字标',1392,52,18,ink,cn,500,0,'end')+lock(logo,720,258,315)
p+=rect(0,480,1440,298,ink)+rect(720,518,1,222,'#434645')
for(const [i,v] of [prev,logo].entries()){
const x=360+i*720
p+=lock(v,x,609,161,white)+center(i?'06    无衬线':'05    衬线',x,733,18,white)
for(let h of [40,24])p+=lock(v,x,h===40?861:940,h)
}
sharp(Buffer.from(svg(1440,1020,p))).png().toFile('proof.png')
let k=rect(0,0,1200,840,white)+rect(901,0,299,840,ink)
for(const [i,d] of [0,3,6].entries()){
 const y=140+280*i
 const v=initial+group(d,0,1,logo.slice(initial.length))
 k+=txt(['A','B','C'][i],48,y-4,26,ink,sans,700)+txt(['原稿','+3','+6'][i],48,y+30,17)
 k+=group(161,y-110,2.2,v)+group(962,y-29,.58,v.replaceAll(ink,white))
 if(i)k+=rect(40,y-140,820,1,'#DDDFDD')
 if(d)fs.writeFileSync('Verba-Sans-plus'+d+'.svg',svg(298+d,100,'<title>Verba Sans</title>'+v))
}
sharp(Buffer.from(svg(1200,840,k))).png().toFile('spacing.png')
