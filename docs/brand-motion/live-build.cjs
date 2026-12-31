const fs=require('fs'),sharp=require('sharp')
process.chdir(__dirname)
const art=fs.readFileSync('live-art.js','utf8')
const base=fs.readFileSync('Verba-Fine.html','utf8')
const live=`
 }else if(n===2){
 hint.textContent='自动演示听说切换，也可以点选单个状态。'
 stage.innerHTML='<div class="sound"><svg viewBox="0 0 440 226" aria-hidden="true" id="sound"></svg></div><h1 id="status"></h1><div class="switches">'+['自动','聆听','思考','回答','停顿'].map((s,i)=>'<button data-v="'+(i-1)+'">'+s+'</button>').join('')+'</div>'
 liveMode=-1;previous=null;blendAt=0
 stage.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{previous=weights(clock,liveMode);blendAt=clock;liveMode=+b.dataset.v;restart()})
`
let html=base.replace('预览 01','预览 03').replace('预览 02','预览 03').replace('<title>Verba · AI 问答','<title>Verba · Live 口语')
html=html.slice(0,html.indexOf(' }else{\n hint.textContent=\'点击切换听说'))+live+html.slice(html.indexOf(' }\n restart()\n}\ndocument.querySelectorAll'))
if(!html.includes('id="sound"')||html.length>80000)throw Error('template')
html=html.replace('</style>',`.sound{width:min(100%,475px);margin:0 auto}.sound svg{width:100%;display:block}.switches{display:flex;gap:3px;justify-content:center;flex-wrap:wrap}.switches button{font-size:13px;padding:8px 11px}#status{font-size:21px;letter-spacing:0;min-height:32px;margin:0 0 26px}@media(max-width:480px){.switches button{padding:8px 5px}} </style>`)
.replace('function animate(ts){',art+`
let liveMode=-1,previous=null,blendAt=0
function soundTick(ts){
 if(mode!==2||document.hidden||!inside)return
 if(!reduce.checked)raf=requestAnimationFrame(soundTick)
 if(last&&ts-last<24)return
 clock+=last?Math.min(ts-last,60)/1000:0;last=ts
 const auto=liveMode===-1
 const state=auto?pick(clock):liveMode
 const alpha=Math.min(1,(clock-blendAt)/.42)
 const ws=weights(clock,liveMode).map((x,i)=>previous?previous[i]+(x-previous[i])*alpha*alpha*(3-2*alpha):x)
 if($('#status').textContent!==titles[state])$('#status').textContent=titles[state]
 $('#sound').innerHTML=paint(clock,ws,reduce.checked)
}
function animate(ts){`).replace('if(mode===0)animate(performance.now())',`if(mode===0)animate(performance.now())
 if(mode===2){
 stage.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===liveMode))
 soundTick(performance.now())}`).replace(/show\(0\)\s*<\/script>/,'show(2)</script>')
fs.writeFileSync('Verba-Live.html',html)
const {paint,weights,pick,titles}=new Function(art+';return {paint,weights,pick,titles}')()
const ff=require('child_process').spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','25','-i','-','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart','live.mp4'],{stdio:['pipe','inherit','inherit']})
async function make(){
for(let i=0;i<225;i++){
 const t=i/25,svg=`<svg width="960" height="596" viewBox="0 0 480 298" xmlns="http://www.w3.org/2000/svg"><rect width="480" height="298" fill="white"/><g transform="translate(20 5)">${paint(t,weights(t))}</g><text x="240" y="253" font-family="Microsoft YaHei" font-size="18" font-weight="bold" text-anchor="middle" fill="#13261e">${titles[pick(t)]}</text></svg>`
 const b=await sharp(Buffer.from(svg)).png().toBuffer()
 if([35,95,145,213].includes(i))fs.writeFileSync('state-'+pick(t)+'.png',b)
 if(!ff.stdin.write(b))await new Promise(res=>ff.stdin.once('drain',res))
}
ff.stdin.end()
}
make()
