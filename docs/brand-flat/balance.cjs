const fs=require('fs'),sharp=require('sharp')
process.chdir(__dirname)
const original=fs.readFileSync('Verba-CB.svg','utf8').split('</title>')[1].split('</svg>')[0]
const v=original.split('<g')[0]
const path=(x,d)=>`<path transform="translate(${x} 0)" fill="#191B1A" fill-rule="evenodd" d="${d}"/>`
const e='M69 12 L61 27.5 H37 Q21 27.5 18 43 H56 L48.5 57.5 H18 Q21 73.5 38 73.5 H69 L61 89 H37 C-12 89 -12 12 37 12 Z'
const r='M0 12 H39 C72 12 76 52 50 62 H29 L36.5 47 H39 C54 47 54 27.5 39 27.5 H17 V89 H0 Z M29 67 H49 L65 89 H45 Z'
const b='M0 12 H37 C65 12 69 37 55 48 C75 58 65 89 40 89 H0 Z M17 27 V74 H38 C53 74 53 57 38 57 H22 L29.5 42.5 H36 C50 42.5 50 27 36 27 Z'
const a='M0 89 L29.5 21 Q33.5 12 42 12 Q50.5 12 54.5 21 L84 89 H64 L42 36 L20 89 Z M37.5 60 H46.5 L52 73 H32 Z'
const body=v+path(88,e)+path(164,r)+path(237,b)
const refined=body+path(302,a)
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>Verba</title>${s}</svg>`
const put=(s,x,y,k,rev=false)=>`<g transform="translate(${x} ${y}) scale(${k})">${rev?s.replaceAll('#191B1A','#ffffff'):s}</g>`
const t=(x,y,s,rev=false)=>`<text x="${x}" y="${y}" fill="${rev?'#cedfd7':'#384e44'}" font-size="22" font-family="Microsoft YaHei">${s}</text>`
const proof='<rect width="1500" height="990" fill="white"/><rect width="1500" height="1" y="341" fill="#dee4df"/><rect width="1500" height="308" y="682" fill="#071A15"/>'+t(52,176,'原稿')+t(52,517,'精修')+put(original,192,22,2.95)+put(refined,192,363,2.95)+put(original,71,733,1.47,true)+put(refined,842,733,1.47,true)+put(original,268,909,.51,true)+put(refined,1029,909,.51,true)
sharp(Buffer.from(svg(1500,990,proof))).png().toFile('balance.png')
for(const rev of [false,true]){
 const name='Verba-Balanced'+(rev?'-white':'')
 const source=svg(389,100,put(refined,0,0,1,rev))
 fs.writeFileSync(name+'.svg',source)
 sharp(Buffer.from(source)).resize(3112).png().toFile(name+'.png')
}
