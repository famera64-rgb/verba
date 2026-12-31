const fs=require('fs'),sharp=require('sharp')
const read=n=>fs.readFileSync(n+'-mono.svg','utf8').split('100">')[1].split('</svg>')[0]
const c=read('C'),b=read('B')
const mark=c.slice(0,c.indexOf('<g transform="translate(316'))+b.slice(b.indexOf('<g transform="translate(304')).replaceAll('translate(304','translate(316')
if(mark.match(/<path/g).length!==7)throw Error('incomplete')
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>VERBA</title>${body}</svg>`
let board=''
for(const [i,color] of ['#191B1A','#ffffff'].entries()){
const body=mark.replaceAll('#191B1A',color)
const file='Verba-CB'+(i?'-white':'')
const src=svg(411,100,body)
fs.writeFileSync(file+'.svg',src)
sharp(Buffer.from(src)).resize(3288).png().toFile(file+'.png')
board+=`<rect y="${i*448}" width="1440" height="448" fill="${i?'#071A15':'#FFFFFF'}"/><g transform="translate(103.5 ${74+i*448}) scale(3)">${body}</g>`
}
sharp(Buffer.from(svg(1440,896,board))).png().toFile('CB-review.png')
