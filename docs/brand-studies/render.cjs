const fs=require('fs'),sharp=require('sharp')
process.chdir(__dirname)
const read=n=>fs.readFileSync('../brand-logo/'+n+'.svg','utf8').split('</title>')[1].split('</svg>')[0]
const v=read('V'),w=read('Verba')
if(!w.startsWith(v))throw Error('Check master')
const [left,right]=v.match(/ d="([^"]+)"/)[1].split(/ (?=M)/)
const names=['翡翠玻璃','青柠渐变','多色极光','流光纤维','翡翠丝绸','星尘粒子','液态铂金','折纸叠色','棱镜玻璃']
const {sin,cos,exp,abs,pow,min,max,floor,sqrt,PI}=Math
const clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a.map((n,k)=>n+(b[k]-n)*clamp(t)),col=s=>s.split(' ').map(c=>c.match(/../g).map(n=>parseInt(n,16)))
function pal(p,t){let q=clamp(t)*(p.length-1),i=min(p.length-2,floor(q));return mix(p[i],p[i+1],q-i)}
const g=col('001c1a 004037 007656 05ad73 20ea92 a2ffd6 f6fff0'),a=col('0730cf 0096c1 00eaa0 5bfd88 edff76'),b=col('5727e1 3065ff 00c1eb 0ceda7 b6ff83 ffe58f ff725e ff5e9d'),m=col('051418 4e6364 c4d1d0 ffffff 718486 132625 9eaba7 f9f8e9 527971'),h=col('061945 4055cf 40dbc5 92ffcd fce4fd f9a998 b095fa 3666cb 0be592')
let seed=1228
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)

const ray=(x,y,R)=>R?y+.76*x+.033*sin(19*x+6*y)+.045*cos(8*x-2*y):x-.42*y+.049*sin(y*8+x*3)
const glow=(x,w)=>exp(-(x*x)/(w*w))
const svg=(W,H,s)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 96 100">${s}</svg>`)
const label=(i)=>'0'+(i+1)
const W=1152,H=1200,N=W*H,raw={width:W,height:H,channels:4}
const white=[235,255,248]
async function main(){
const mask=await sharp(svg(W,H,v)).ensureAlpha().extractChannel(3).raw().toBuffer()
const inner=await sharp(svg(W,H,v.replace('/>',' stroke="white" stroke-width="1.35"/>'))).greyscale().removeAlpha().raw().toBuffer()
const glyph=await sharp(Buffer.from('<svg width="3630" height="1200" viewBox="0 0 302.5 100" xmlns="http://www.w3.org/2000/svg">'+w.slice(v.length).replaceAll('#191B1A','#F3F7F4')+'</svg>')).png().toBuffer()
for(let i=0;i<9;i++){
let data=Buffer.alloc(N*4)
if(i===0)data=await sharp('../brand-material/V.png').resize(W,H).raw().toBuffer()
else for(let j=0;j<N;j++){
 if(!mask[j])continue
 const x=j%W/1200,y=floor(j/W)/1200,R=x>.37*y+.293,edge=inner[j]>100
 let c
 switch(i){
 case 1:c=pal(a,.49+.45*cos(3.4*x+1.8*y-1.31)+(R?.1:-.07));break
 case 2:c=pal(b,.44+.4*sin(6*x-2*y-2.8)+.25*cos(6*y+4*x)+.13*sin(8*y-2*x)+(R?.16:0));break
 case 3:{let z=ray(x,y,R),k=z-(R?.88:.12),f=pow(abs(cos(z*182+3*sin(z*37))),14),q=glow(k,.078)
 c=pal(g,.14+.24*q+.39*f+.38*glow(k-.047,.009)+.43*glow(k+.017,.004)+.12*sin(z*51+7*y)+.08*cos(x*13+y*16));if(edge)c=mix(c,[85,255,189],.38);break}
 case 4:{let z=R?y+.69*x+.081*sin(10*x+2*y):x-.35*y+.066*sin(y*7+x*3),u=sin(z*36+2*sin(9*x-3*y)),q=.42+.25*u+.28*pow((1+u)/2,8)+.095*cos(z*81+3*x)+.058*(rnd()-.5)+.036*cos(2280*z);c=pal(g,q);break}
 case 5:{let q=ray(x,y,R)-(R?.875:.15),z=glow(q,.055)+.55*glow(q-.112,.02);c=pal(g,.045+.25*z+.045*rnd()+(edge?.32:0));break}
 case 6:{let u=.46+.35*sin(4*y+4*x+1.9*sin(6*x-2*y))+.13*cos(6*y-3*x)+.08*sin(12*x+5*y)
 c=pal(m,edge?1-u:u);if(R)c=mix(c,[81,237,181],.26*glow(u-.61,.21));break}
 case 7:{const z=R?(y+.92*x-.86+.035*cos(x*13)):(x-.52*y+.025*sin(7*y)-.06)
 let q=(z+.6)*14,fr=q-floor(q);c=pal(g,.25+.075*(floor(q)-6)+.23*fr+.09*cos(10*y)+(rnd()-.5)*.045);break}
 case 8:{let z=(x+.19*y)*31,t=z-floor(z),s=t*t*t+.08*sin(PI*t);c=pal(h,.44+.22*cos(4*x+7*y)+.18*sin(8*x-5*y)+.19*s);c=mix(c,[3,32,38],.49*(1-t)**4);c=mix(c,white,.65*glow(t-.94,.038));break}
 }
 for(let k=0;k<3;k++)data[4*j+k]=Math.round(c[k])
 data[4*j+3]=mask[j]
}
if(i===5)for(let n=0;n<24500;n++){
 let X=floor(rnd()*W),Y=floor(rnd()*H),x=X/1200,y=Y/1200,R=x>.37*y+.293
 if(!mask[Y*W+X])continue
 let z=ray(x,y,R)-(R?.875:.15),p=glow(z,.06)+.6*glow(z-.112,.018),radius=.6+pow(rnd(),5)*4.3+.9*p
 if(rnd()>.39+.7*p)continue
 let color=pal(g,.44+.43*rnd()+.2*p)
 for(let b=-14;b<=14;b++)for(let a=-14;a<=14;a++){
 let j=((Y+b)*W+X+a)*4;if(!data[j+3])continue
 let d=sqrt(a*a+b*b),u=clamp(radius+.52-d)+.26*glow(d,radius*2.3)
 for(let k=0;k<3;k++)data[j+k]=min(255,data[j+k]+u*color[k])
 }}
const buf=await sharp(data,{raw}).png().toBuffer()
fs.writeFileSync(label(i)+'.png',buf)
await sharp({create:{width:3630,height:H,channels:4,background:'#00000000'}}).composite([{input:buf,left:0,top:0},{input:glyph,left:0,top:0}]).resize(3630).png().toFile(label(i)+'-word.png')
}
}
main()

