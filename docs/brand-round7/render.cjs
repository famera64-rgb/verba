const sharp=require('sharp'),fs=require('fs')
process.chdir(__dirname)
const ink='#191B1A',white='#FFFFFF',cn='Microsoft YaHei',sans='Arial',serif='Georgia'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(s,x,y,z,c=ink,f=cn,b=400,l=0,a='start',i=false)=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-weight="${b}" font-size="${z}" letter-spacing="${l}" text-anchor="${a}" font-style="${i?'italic':'normal'}">${s}</text>`
const group=(x,y,k,v)=>`<g transform="translate(${x} ${y}) scale(${k})">${v}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(w,h,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${v}</svg>`
const old=fs.readFileSync('../brand-round6/Verba-Sans.svg','utf8').split('</title>')[1].split('</svg>')[0]
const v=old.match(/<path [^>]+\/>/)[0]
const slim=v.replace('M46 36 C58 21 75 13 95 12 L61.441176 78','M47.470588 40 C59 25 74 15 93 12 L60.705882 76')
const e='M12 68.1 C14 76.1 20.2 80.6 28.7 80.6 C35 80.6 39.5 78.2 43.5 73.5 L50.6 79.8 C45.4 86.6 38 90.5 28.2 90.5 C11.4 90.5 0 79 0 63.5 C0 48 11.5 36.5 27 36.5 C43.1 36.5 54.3 48.2 52.5 63.7 Z M11.5 60 L41.2 56.9 C39.7 50.1 34.2 45.9 26.9 45.9 C18.8 45.9 12.6 51.7 11.5 60 Z'
const r='M0 38 H11.1 V48 C14.7 40.3 21.5 36.2 34 36.8 L31.9 48.7 C19.6 47.8 11.8 54.7 11.8 66.3 V89 H0 Z'
const bowl='C16.4 39.5 23 36.5 30.7 36.5 C45.4 36.5 55.8 48.2 55.8 63.5 C55.8 78.8 45.4 90.5 30.7 90.5 C22.8 90.5 16.6 87.3 11.3 81 V89 H0 Z M11.4 63.5 C11.4 73.1 18.3 80 27.6 80 C37 80 43.9 73.1 43.9 63.5 C43.9 53.9 37 47 27.6 47 C18.3 47 11.4 53.9 11.4 63.5 Z'
const b='M0 13.1 L11.8 9.8 V45.4 '+bowl
const a='M0 38 H11.3 V46 '+bowl
const letter=d=>'<path fill-rule="evenodd" fill="'+ink+'" d="'+d+'"/>'
const light=group(78,0,1,letter(e))+group(138,0,1,letter(r))+group(178,0,1,letter(b))+'<g transform="translate(295 0) scale(-1 1)">'+letter(a)+'</g>'
const logos=[v,v,slim].map((s,i)=>s+group(4.5,0,1,i?light:old.slice(v.length)))
const put=(s,x,y,h,c=ink)=>group(x,y,h/100,s.replaceAll(ink,c))
let p=rect(0,0,1440,960,white)+rect(1080,0,360,960,ink)
logos.forEach((s,i)=>{
const y=320*i
p+=txt('ABC'[i],48,y+145,30,ink,sans,700)+txt(['仅调字距','小写减重','再收右翼'][i],48,y+181,17)+put(s,216,y+32,256)+put(i===2?slim:v,1204,y+43,112,white)+put(s,1154,y+197,70,white)
if(i)p+=rect(48,y,982,1,'#DFE1E0')+rect(1115,y,290,1,'#3F4140')
})
sharp(Buffer.from(svg(1440,960,p))).png().toFile('compare.png')
fs.writeFileSync('Verba-07.svg',svg(302.5,100,'<title>Verba 07 C</title>'+logos[2]))
fs.writeFileSync('V-07.svg',svg(96,100,'<title>V 07 C</title>'+slim))
for(const mark of [v,slim]){
const [l,r]=mark.split(' d="')[1].split('"')[0].split(' Z M')
Promise.all([l+' Z','M'+r].map(async d=>{
const a=await sharp(Buffer.from(svg(100,100,path(d,ink))),{density:720}).extractChannel(3).raw().toBuffer()
return Math.round(a.reduce((n,x)=>n+x,0)/25500)
})).then(n=>console.log(mark===v?'old':'new',n))
}
