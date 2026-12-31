const fs=require('fs'),sharp=require('sharp')
process.chdir(__dirname)
const read=n=>fs.readFileSync('../brand-logo/'+n+'.svg','utf8').split('</title>')[1].split('</svg>')[0]
const v=read('V'),w=read('Verba')
if(!w.startsWith(v))throw Error('Check master')
const [left,right]=v.match(/ d="([^"]+)"/)[1].split(/ (?=M)/)
const curve='M53 65 C53.5 37 80 42 93 12'
const lin=(n,p,stops)=>{let [x,y,a,b]=p;return `<linearGradient id="vm${n}" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${a}" y2="${b}">`+stops.split(' ').map(z=>{const [t,c,o]=z.split(':');return '<stop offset="'+t+'%" stop-color="#'+c+'" stop-opacity="'+(o||1)+'"/>'}).join('')+'</linearGradient>'}
const grad=n=>'url(#vm'+n+')'
const path=(d,f,sw=0,op=1)=>'<path d="'+d+'" opacity="'+op+'" '+(sw?'fill="none" stroke-width="'+sw+'" stroke="'+f+'"':'fill="'+f+'"')+'/>'
const defs='<defs><clipPath id="vmshape">'+v+'</clipPath><clipPath id="vmright">'+path(right,'black')+'</clipPath>'+
lin('silk',[15,11,49,89],'0:bbffdb 10:51df96 30:049964 55:00533e 80:007652 100:28dc8c')+
lin('sheen',[23,49,47,37],'0:ebffe0:.87 14:9bffbd:.42 47:0f875f:.1 78:00362c:.44 100:56e698:.3')+
lin('glass',[51,30,81,54],'0:018653 22:00593f 55:00895a 83:00533e 100:20ea8b')+
lin('under',[62,43,75,54],'0:00865a 48:003e30 88:008054 100:2aff9a')+
lin('edge',[15,14,50,89],'0:edfff5 12:4dda86 24:f2ffe8 47:008a54 65:00ef93 78:05563d 97:9bffd1 100:00d989')+
lin('rim',[46,42,90,25],'0:d8fff3 25:22fb99 59:008153 80:7affc4 100:e5ffed')+
lin('ray',[54,59,91,14],'0:edffe3 28:62ffae 59:adffce 83:f1fff9 100:73ffb5')+
'</defs>'
const bevel=(d,n)=>path(d,grad(n),2.25,.68)+path(d,'#003b29',1.47,.7)+path(d,grad(n),.88)
const glow=Array.from({length:32},(_,i)=>path(curve,grad('ray'),.55+19*(1-i/32)**2,.054)).join('')
const mark=defs+'<g clip-path="url(#vmshape)">'+path(left,grad('silk'))+path(left,grad('sheen'))+bevel(left,'edge')+path('M3 12 C15 12 25 15 33 21 L58 89','#e4ffdf',.46,.92)+'<g clip-path="url(#vmright)">'+path(right,grad('glass'))+glow+path(curve+' L94 80 H53Z',grad('under'))+path(curve,grad('ray'),4,.14)+path(curve,grad('ray'),1.6,.3)+path(curve,grad('ray'),.48)+bevel(right,'rim')+path('M47.470588 40 C59 25 74 15 93 12','#dcffee',.5)+'</g></g>'
const logo=(dark)=>mark+w.slice(v.length).replaceAll('#191B1A',dark?'#F4F8F3':'#071B14')
const svg=(width,height,content)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><title>Verba</title>${content}</svg>`
const file=async(n,s,width)=>{fs.writeFileSync(n+'.svg',s);await sharp(Buffer.from(s)).resize(width).png().toFile(n+'.png')}
const box=(y,h,c)=>'<rect width="1440" height="'+h+'" y="'+y+'" fill="'+c+'"/>'
const put=(x,y,k,s)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>'
async function run(){
await file('Icon',svg(512,512,'<rect width="512" height="512" rx="116" fill="#021610"/>'+put(64,54,4,mark)),2048);await file('V',svg(96,100,mark),1536)
for(const dark of [true,false])await file(dark?'Verba-on-dark':'Verba-on-light',svg(302.5,100,logo(dark)),2420)
const board=svg(1440,1060,box(0,604,'#021610')+box(604,456,'#f4f5ef')+put(145,111,3.8,logo(true))+put(145,703,2.55,logo(false).replace(defs,'').replaceAll('vm','vm2').replace('<g clip',defs.replaceAll('vm','vm2')+'<g clip'))+'<rect x="1093" y="728" width="200" height="200" rx="45" fill="#021610"/>'+put(1117,748,1.59,mark.replace(defs,'')))
await sharp(Buffer.from(board)).png().toFile('review.png')
}
run()


