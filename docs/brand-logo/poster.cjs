const sharp=require('sharp')
process.chdir(__dirname)
async function make(){
const widths=[2400,1198,1198,2400,1198,1198]
const imgs=await Promise.all(widths.map((w,i)=>sharp('test-'+(i+1)+'.png').resize(w).png().toBuffer({resolveWithObject:true})))
let y=0,arr=[]
for(let i=0;i<6;i++){
 arr.push({input:imgs[i].data,left:i===2||i===5?1202:0,top:y})
 if(i!==1&&i!==4)y+=imgs[i].info.height+4
}
await sharp({create:{width:2400,height:y-4,channels:3,background:'#365447'}}).composite(arr).png().toFile('Verba-Poster.png')
await sharp('Verba-Poster.png').resize(960).png().toFile('preview.png')
}
make()
