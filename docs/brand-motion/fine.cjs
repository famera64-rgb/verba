const fs=require('fs'),sharp=require('sharp')
process.chdir(__dirname)
async function build(){
const d=fs.readFileSync('../brand-logo/V.svg','utf8').match(/ d="([^"]+)"/)[1]
const word=fs.readFileSync('../brand-flat/Verba-Balanced.svg','utf8')
const flat=`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100"><rect width="100" height="100" rx="23" fill="#053426"/><path transform="translate(8.24 6.065) scale(.87)" fill="#50f59d" d="${d}"/></svg>`
fs.writeFileSync('flat.svg',flat)
const icons=[[],[]]
for(let j=0;j<2;j++){
 const src=j?'../brand-folio/Icon.png':'flat.svg'
 const sizes=[16,32,48,64,180,512]
 for(const n of sizes){
 const buf=await sharp(src).resize(n).png().toBuffer()
 icons[j].push(buf)
 fs.writeFileSync((j?'glass':'flat')+'-'+n+'.png',buf)
 }
 const pics=icons[j].slice(0,3),head=Buffer.alloc(54)
 head[2]=1;head[4]=3;let offset=54
 pics.forEach((p,i)=>{let k=6+i*16;head[k]=head[k+1]=sizes[i];head[k+4]=1;head[k+6]=32;head.writeUInt32LE(p.length,k+8);head.writeUInt32LE(offset,k+12);offset+=p.length})
 fs.writeFileSync(j?'glass.ico':'flat.ico',Buffer.concat([head,...pics]))
}
const mask=await sharp(Buffer.from(`<svg width="384" height="400" viewBox="0 0 96 100" xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`)).extractChannel(3).raw().toBuffer()
let seed=719;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let dots=[]
for(let y=12;y<89;y+=2.02)for(let x=3;x<93;x+=2.16){
const X=x+rand()*1.25,Y=y+rand()*1.25
if(mask[Math.floor(Y*4)*384+Math.floor(X*4)]>150)dots.push([+X.toFixed(2),+Y.toFixed(2),+rand().toFixed(3)])
}
let data='const shape='+JSON.stringify(d)+',dots='+JSON.stringify(dots)+';'
const js=fs.readFileSync('fine.js','utf8')
let page=fs.readFileSync('view.html','utf8').replace('预览 01','预览 02').replace('WORDMARK',word).replace('SCRIPT',()=>data+js)
for(let j=0;j<2;j++)for(let i of [0,1,3,5])page=page.replaceAll('ICON'+j+i,'data:image/png;base64,'+icons[j][i].toString('base64'))
fs.writeFileSync('Verba-Fine.html',page)
console.log(dots.length)
const draw=new Function(data+js.split('// browser')[0]+';return frame')()
const frames=[]
for(let i=0;i<150;i++){
const t=i/30
let m=draw(t,t-2.63,null,false)
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="660" height="380" viewBox="0 0 330 190"><rect width="330" height="190" fill="white"/><g transform="translate(117 22)">${m}</g><text x="165" y="157" font-family="Microsoft YaHei" font-size="17" text-anchor="middle" font-weight="bold" fill="#11221c">今天想学点什么？</text></svg>`
frames.push(await sharp(Buffer.from(svg)).png().toBuffer())
}
const ff=require('child_process').spawnSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','-','-filter_complex','split[a][b];[a]palettegen=max_colors=240[p];[b][p]paletteuse=dither=none','fine.gif'],{input:Buffer.concat(frames)})
if(ff.status!==0)throw Error(ff.stderr||ff.error)
}
build()


