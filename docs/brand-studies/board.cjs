const sharp=require('sharp'),fs=require('fs')
const names=['翡翠玻璃','青柠渐变','多色极光','流光纤维','翡翠丝绸','星尘粒子','液态铂金','折纸叠色','棱镜玻璃']
process.chdir(__dirname)
async function run(){
const list=[]
for(let i=0;i<9;i++){
let id='0'+(i+1),x=i%3*600,y=Math.floor(i/3)*620
list.push({input:Buffer.from(`<svg width="600" height="620" xmlns="http://www.w3.org/2000/svg"><rect width="599" height="619" fill="#061311"/><text font-size="22" font-family="Consolas" x="38" y="52" fill="#7debbc">${id}</text><text font-size="22" font-family="Microsoft YaHei" x="562" text-anchor="end" y="52" fill="#dfebe6">${names[i]}</text></svg>`),left:x,top:y})
for(const [f,t,size] of [['',76,390],['-word',483,94]]){
const input=await sharp(id+f+'.png').resize({height:size}).png().toBuffer({resolveWithObject:true})
list.push({left:x+Math.round(300-input.info.width/2),top:y+t,input:input.data})}}
await sharp({create:{width:1800,height:1860,channels:3,background:'#34433f'}}).composite(list).png().toFile('comparison.png')
await sharp('comparison.png').resize(1050).png().toFile('small.png')
}
run()
