const fs=require('fs'),sharp=require('sharp')
process.chdir(__dirname)
const read=n=>fs.readFileSync('../brand-logo/'+n+'.svg','utf8').split('</title>')[1].split('</svg>')[0]
const v=read('V'),w=read('Verba')
if(!w.startsWith(v))throw Error('Check master')
const [left,right]=v.match(/ d="([^"]+)"/)[1].split(/ (?=M)/)
const lin=(n,p,stops)=>{let [x,y,a,b]=p;return `<linearGradient id="vm${n}" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${a}" y2="${b}">`+stops.split(' ').map(z=>{const [t,c,o]=z.split(':');return '<stop offset="'+t+'%" stop-color="#'+c+'" stop-opacity="'+(o||1)+'"/>'}).join('')+'</linearGradient>'}
const grad=n=>'url(#vm'+n+')'
const path=(d,f,sw=0,op=1)=>'<path d="'+d+'" opacity="'+op+'" '+(sw?'fill="none" stroke-width="'+sw+'" stroke="'+f+'"':'fill="'+f+'"')+'/>'
const light='M5 13 C16 24 19 56 45 54 C64 53 85 32 92 13'
const pages=[
'M5 13 C16 22 22 69 49 69 C73 69 87 28 92 13',
'M5 13 C17 22 17 62 47 61 C69 60 86 29 92 13',
'M5 13 C20 22 27 52 46 50 C63 48 84 34 92 13',
'M5 13 C22 30 25 18 43 49 C59 55 60 38 74 33 Q86 28 92 13']
const defs='<defs><clipPath id="vmbounds">'+v+'</clipPath>'+
lin('base',[21,17,46,90],'0:001d16 20:003628 49:006743 75:006b4b 90:008557 100:00b877')+
lin('depth',[27,60,52,33],'0:00ce82:.55 27:005e43:.1 52:00180f:.45 87:00b36c:.38 100:001d16:.2')+
lin('page',[10,25,88,30],'0:65e499 14:bbffd4 29:60faab 48:1fc679 61:27c684 80:23dc89 100:97ffd5')+
lin('edge',[12,20,86,40],'0:c9ffdc 19:00995d 27:98ffda 44:16b583 51:dbffe5 68:01804d 87:79efab 100:dbfff6')+
lin('rim',[26,12,42,89],'0:efffff 13:22ba78 22:006341 35:e5fff2 48:1be194 62:00634c 79:00b979 97:004229 100:d2ffe2')+
lin('spark',[10,33,88,39],'0:60cc8a 23:f7ffcf 44:dcffae 69:ffffe4 97:a4ffde')+
lin('polish',[3,12,93,12],'0:bbffe3 12:f2fff8 24:03905f 37:beecc9 51:008449 65:baffec 80:009e6e 92:f3fffc 100:88d394')+'</defs>'
const layers=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1))).join('')
const shade=(d,size,opacity)=>'<g opacity="'+opacity+'">'+path(d+' Z',grad('page'),0,.025)+layers(22,t=>path(d,grad('page'),.3+size*(1-t)**1.6,.044))+path(d,grad('edge'),.14,.74)+'</g>'
let inside=path(left,grad('base'))+path(left,grad('depth'))+path(right,grad('base'))
for(const [i,d] of pages.entries()){
const cut=d+' L99 100 H0 Z'
inside+=path(cut,'#001e17',0,[.12,.21,.16,.22][i])+shade(d,[12,10,7,4][i],[.8,.96,.91,.55][i])
}
inside+=layers(28,t=>path(light,'#8aff9d',.3+8*(1-t)**2,.022))+path(light,grad('spark'),.25)
for(const d of [left,right])inside+=path(d,'#001c15',3.8,.39)+path(d,grad('rim'),2.15,.82)+path(d,'#002b22',1.47,.81)+path(d,grad('edge'),.77)+path(d,'#eafff3',.19,.7)
inside+=path('M3 12 C15 12 25 15 33 21 M47.470588 40 C59 25 74 15 93 12',grad('polish'),1.05)+path('M45 89 H58',grad('polish'),1)
const mark=defs+'<g clip-path="url(#vmbounds)">'+inside+'</g>'
const logo=(c)=>mark+w.slice(v.length).replaceAll('#191B1A',c)
const svg=(width,height,content)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><title>Verba</title>${content}</svg>`
const put=(x,y,k,s)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>'
const file=async(n,s,width)=>{fs.writeFileSync(n+'.svg',s);await sharp(Buffer.from(s)).resize(width).png().toFile(n+'.png')}
const dark='#021610',paper='#f4f5ee'
async function main(){
await Promise.all([file('Icon',svg(512,512,'<rect width="512" height="512" rx="116" fill="#021610"/>'+put(64,54,4,mark)),1536),file('V',svg(96,100,mark),1920),file('Verba-dark',svg(302.5,100,logo(paper)),3025),file('Verba-light',svg(302.5,100,logo(dark)),3025)])
const board=svg(1440,974,'<rect width="1440" height="974" fill="'+dark+'"/><rect y="572" width="1440" height="402" fill="'+paper+'"/>'+put(145,96,3.8,logo(paper))+put(141,643,2.6,logo(dark).replaceAll('vm','vl'))+'<rect x="1090" y="673" rx="46" width="200" height="200" fill="'+dark+'"/>'+put(1114,693,1.58,mark.replaceAll('vm','vi')))
await sharp(Buffer.from(board)).png().toFile('proof.png')
}
main()

