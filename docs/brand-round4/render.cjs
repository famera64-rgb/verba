const sharp=require('sharp'),fs=require('fs')
process.chdir(__dirname)
const ink='#191B1A',white='#FFFFFF',cn='Microsoft YaHei',sans='Arial',serif='Georgia'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(s,x,y,z,c=ink,f=cn,b=400,l=0,a='start',i=false)=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-weight="${b}" font-size="${z}" letter-spacing="${l}" text-anchor="${a}" font-style="${i?'italic':'normal'}">${s}</text>`
const group=(x,y,k,v)=>`<g transform="translate(${x} ${y}) scale(${k})">${v}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(w,h,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${v}</svg>`
const master=fs.readFileSync('../brand-round3/Verba-02.svg','utf8').split(/<svg[^>]*>/)[1].split('</svg>')[0]
const v=master.match(/<path [^>]+\/>/)[0]
const lock=(x,y,s,c,d=c)=>group(x,y,s/100,master.replaceAll('#141C19',d).replace('fill="'+d+'"','fill="'+c+'"'))
const icon=(x,y,s,c)=>group(x,y,s/100,v.replace('#141C19',c))
const night='#031B15',jade='#00EA94',green='#00E065',deep='#072916',paper='#F6F3EA'
const label=(s,x,y,c)=>txt(s,x,y,14,c,sans,700,2)
let b=rect(0,0,1440,890,'#E8EBE9')+rect(0,0,1440,390,night)+lock(73,82,213,jade,white)+label('01    /    VERBA     +     CAMPAIGN',49,49,'#ACC4B9')
b+='<defs><linearGradient id="sea" x1="0" x2=".9" y1="1" y2="0"><stop stop-color="#00110C"/><stop offset=".45" stop-color="#004332"/><stop offset=".78" stop-color="#008655"/><stop offset="1" stop-color="#00271D"/></linearGradient><linearGradient id="ice" x2=".4" y2="1"><stop stop-color="#C3FFDC"/><stop offset=".6" stop-color="#00F598"/><stop offset="1" stop-color="#04BB66"/></linearGradient></defs>'
b+=rect(900,80,217,217,'url(#sea)',48)+icon(926,106,164,'url(#ice)')+rect(1150,80,217,217,paper,48)+icon(1176,106,164,night)
b+=rect(0,393,890,497,white)+label('02    /    STUDY',49,444,'#69716E')+lock(49,494,55,ink)+rect(50,581,788,1,'#EAEBEC')
b+=txt('今日复习',50,653,28,ink,cn,700)+txt('12 / 20',835,653,22,ink,sans,700,0,'end')+rect(50,682,786,7,'#F0F1F2',3)+rect(50,682,472,7,ink,3)+rect(50,744,249,62,green,12)+txt('继续复习',174,782,20,deep,cn,700,0,'middle')
b+=rect(893,393,547,497,paper)+label('03    /    PRINT',934,444,night)+lock(977,503,130,night)+txt('Make words your own.',1167,696,29,night,serif,400,0,'middle',true)
;[night,'#006644',jade,paper].forEach((c,i)=>{b+=rect(893+i*137,773,137,117,c)+txt(c,961+i*137,838,15,i<2?white:night,sans,700,0,'middle')})
sharp(Buffer.from(svg(1440,890,b))).png().toFile('proof.png')
