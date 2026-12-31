const fs=require('fs'),sharp=require('sharp')
process.chdir(__dirname)
const original=fs.readFileSync('Verba-Balanced.svg','utf8').match(/<path [^>]+\/>/g)
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>Verba</title>${s}</svg>`
const put=(s,x,y,k,rev=false)=>`<g transform="translate(${x} ${y}) scale(${k})">${rev?s.replaceAll('#191B1A','#ffffff'):s}</g>`
const text=(x,y,s,size=20)=>`<text x="${x}" y="${y}" font-size="${size}" font-family="Microsoft YaHei" fill="#173c30">${s}</text>`
function make(t){
 const [v,e,r,b,a]=original
 if(!t)return original
 const tip=(x,y)=>'Q'+(x+4+3.2*t)+' '+(y-7.5+1.65*t)+' '+(x+8)+' '+(y-15.5)
 const head=t<1?'M0 15 Q9 12 22 12 H36':'M0 12 Q11 12 17 '+(12+t*5)+' Q25 12 36 12'
 return [v,e.replace('M69 12 L61 27.5','M69 12 Q'+(65+3.2*t)+' '+(19.75+1.65*t)+' 61 27.5').replace('L48.5 57.5','Q'+(52.25+3*t)+' '+(50.25+1.55*t)+' 48.5 57.5').replace('L61 89','Q'+(65+3.2*t)+' '+(81.25+1.65*t)+' 61 89'),
 r.replace('M0 12 H39',head+' H39').replace('L36.5 47','Q'+(32.75-3*t)+' '+(54.5-1.5*t)+' 36.5 47').replace('M29 67 H49',t<1?'M29 67 H49':'M29 67 Q39 '+(67+4*t)+' 49 67'),
 b.replace('M0 12 H37',head+' H37').replace('L29.5 42.5','Q'+(25.75-3*t)+' '+(49.75-1.55*t)+' 29.5 42.5'),a]
}
const versions=[make(0),make(.58),make(1.26)]
let page='<rect width="1500" height="1068" fill="white"/><rect x="1090" width="410" height="1068" fill="#071A15"/>'
for(let i=0;i<3;i++){
 const y=i*356,s=versions[i].join('')
 page+=text(43,y+166,['—','A','B'][i],30)+text(43,y+205,['上一版','微弧','深弧'][i])+put(s,173,y+66,2.24)+put(s,1120,y+96,.9,true)+put(s,1217,y+229,.4,true)
 if(i)page+='<path d="M40 '+y+'h1010 M1120 '+y+'h350" stroke="#8a9d95" opacity=".42"/>'
 if(i)for(const rev of [false,true]){
 let name='Verba-Curve-'+(i===1?'A':'B')+(rev?'-white':'')
 fs.writeFileSync(name+'.svg',svg(389,100,put(s,0,0,1,rev)))
 }
}
sharp(Buffer.from(svg(1500,1068,page))).png().toFile('curves.png')

const closeup=versions.map((s,i)=>put(s.slice(1,4).join(''),-303,16+328*i,3.9)+text(8,200+328*i,['原','A','B'][i])).join('')
const main=versions[1].join('')
sharp(Buffer.from(svg(1440,810,'<rect width="1440" height="810" fill="white"/><rect y="468" width="1440" height="342" fill="#071A15"/>'+put(main,146,86,2.95)+put(main,333,541,1.99,true)))).png().toFile('curve-A-proof.png')
for(const rev of [false,true]){
const file='Verba-Curve-A'+(rev?'-white':'')
sharp(file+'.svg').resize(3112).png().toFile(file+'.png')
}
