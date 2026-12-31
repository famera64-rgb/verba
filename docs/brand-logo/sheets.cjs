const sharp=require('sharp')
process.chdir(__dirname)
async function sheet(file,order){
const arr=[]
let y=0
for(let row of order){
 const w=row.length===1?2160:1078
 const batch=await Promise.all(row.map(i=>sharp(file+'-'+i+'.png').resize(w).png().toBuffer({resolveWithObject:true})))
 batch.forEach((b,i)=>arr.push({input:b.data,top:y,left:i*(w+4)}))
 y+=batch[0].info.height+4
}
await sharp({create:{width:2160,height:y-4,channels:3,background:'#365447'}}).composite(arr).png().toFile(file+'.png')
await sharp(file+'.png').resize(880).png().toFile(file+'-preview.png')
}
Promise.all([sheet('visual',[[1],[2,3],[4,5],[6,7],[8]]),sheet('logo03',[[1],[2,3],[4,5],[6,7]])])
