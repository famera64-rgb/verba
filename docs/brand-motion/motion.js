function frame(t,click,pointer,rest){
 const {min,max,sin,cos,exp,hypot}=Math,limit=x=>min(1,max(0,x)),smooth=x=>limit(x)**2*(3-2*limit(x))
 const wave=click>=0&&click<1.18&&!rest, sweep=(t%4.6)*.64-.42
 const base=rest?1:smooth((t-.51)/.63)*.84
 const color=rest?'#08754d':'url(#jade)'
 let s='<defs><linearGradient id="jade" x1="0%" y1="55%" x2="100%" y2="15%"><stop stop-color="#01432e"/><stop offset=".5" stop-color="#008a58"/><stop offset="1" stop-color="#00d778"/></linearGradient></defs>'
 s+='<path fill="'+color+'" opacity="'+(wave?base*(1-.74*sin(click/1.18*Math.PI)):base)+'" d="'+shape+'"/>'
 if(rest)return s
 const circle=(x,y,r,c,a)=>'<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+r.toFixed(2)+'" fill="'+c+'" opacity="'+limit(a).toFixed(2)+'"/>'
 if(t<.65)s+=circle(51,87,2.3+5*t,'#05c478',1-t/.65)
 for(let i=0;i<dots.length;i++){
 const [x,y,u]=dots[i],rise=(89-y)/77,side=x>29+.368*y?1:-1
 const q=smooth((t-.29*rise-.19*u)/.64),z=1-q
 const arc=sin(q*Math.PI),r=hypot(x-50,y-57),d=pointer?hypot(pointer.x-x,pointer.y-y):999
 const kick=wave?exp(-(((r-88*click)/13)**2))*(6+9*u):0,move=pointer?exp(-((d/15)**2))*7:0
 const X=51+(x-51)*q+arc*side*(8+14*u)+kick*(x-50)/(r+2)+(pointer?move*(x-pointer.x)/(d+1):0)
 const Y=87+(y-87)*q-arc*(10+16*u)+kick*(y-57)/(r+2)+(pointer?move*(y-pointer.y)/(d+1):0)
 const shine=exp(-(((rise+.07*sin(x/10)-sweep)/.13)**2))
 const a=limit(.38+.43*u+shine*.3+arc*.4)
 const c=shine>.28+u*.7?'#8cfdc0':side===1?(u>.5?'#00b976':'#009768'):(u>.65?'#078357':'#004c38')
 if(q>0)s+=circle(X,Y,.58+.54*u+shine*.18,c,a)
 if((arc>.1||kick>1||move>1)&&i%7===0)s+=circle(X+side*(arc*14+kick+move)*u,Y-12*u*arc-(kick+move)*cos(i),.4+.45*u,'#00b979',arc+kick*.05+move*.08)
 }
 if(wave)s+='<circle cx="50" cy="54" r="'+(click*65+4)+'" fill="none" stroke="#00ac66" stroke-width=".55" opacity="'+(.45*limit(1-click))+'"/>'
 if(pointer&&pointer.a>0)for(let i=0;i<5;i++){
 const angle=i*1.257+t*.45,r=33+7*cos(i*7)
 s+='<text font-size="7" font-family="Georgia" fill="#00844d" opacity="'+.7*pointer.a+'" x="'+(pointer.x*.3+33+r*cos(angle))+'" y="'+(pointer.y*.3+35+r*sin(angle))+'">'+['ə','V','a','æ','b'][i]+'</text>'
 }
 return s
}
// browser
const $=s=>document.querySelector(s),stage=$('#stage'),hint=$('#hint'),reduce=$('#reduce')
const staticV='<svg aria-hidden="true" viewBox="0 0 96 100"><path fill="#078554" d="'+shape+'"/></svg>'
let mode=0,clock=0,last=0,raf=0,click=-5,pointer=null,draft='',timer=0,inside=true
const mq=matchMedia('(prefers-reduced-motion: reduce)')
reduce.checked=mq.matches
mq.onchange=()=>{reduce.checked=mq.matches;restart()}
function animate(ts){
 raf=0
 if(mode!==0||document.hidden||!inside)return
 const stop=reduce.checked||!!draft
 if(!stop)raf=requestAnimationFrame(animate)
 if(!stop&&last&&ts-last<32)return
 clock+=last?Math.min(ts-last,65)/1000:0;last=ts
 if(pointer){pointer.a=Math.max(0,1-(clock-pointer.t)*1.6);if(!pointer.a)pointer=null}
 $('#art').innerHTML=frame(clock,clock-click,pointer,stop)
}
function restart(){
 cancelAnimationFrame(raf);last=0;pointer=null
 document.body.classList.toggle('still',reduce.checked)
 document.body.classList.toggle('paused',document.hidden||!inside)
 $('#replay').disabled=reduce.checked||!!draft&&mode===0
 if(mode===0)animate(performance.now())
}
function show(n){
 clearTimeout(timer);mode=n;clock=0;click=-5
 document.querySelectorAll('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.mode===n))
 if(n===0){
 stage.innerHTML='<button id="mark" aria-label="触发粒子波纹"><svg id="art" viewBox="-30 -12 156 124" aria-hidden="true"></svg></button><h1>今天想学点什么？</h1><form class="input"><input aria-label="输入问题" autocomplete="off" placeholder="输入你的英语问题…"><button aria-label="模拟发送">↑</button></form>'
 hint.textContent='移过 V 试试拨动，点击看波纹。输入时静止。'
 const mark=$('#mark'),field=$('.input input')
 field.value=draft;$('.input button').disabled=!draft.trim()
 field.oninput=()=>{draft=field.value;$('.input button').disabled=!draft.trim();clock=1.5;click=-5;restart()}
 $('.input').onsubmit=e=>{e.preventDefault();if(draft.trim())show(1)}
 mark.onpointermove=e=>{const b=mark.getBoundingClientRect();pointer={x:e.clientX-b.left-30,y:e.clientY-b.top-12,t:clock,a:1}}
 mark.onclick=()=>{if(!draft&&!reduce.checked){clock=Math.max(clock,1.18);click=clock}}
 }else if(n===1){
 hint.textContent='18 px 呼吸标志，等待超过 180 ms 后出现。'
 stage.innerHTML='<div class="qa"><p class="user" style="overflow-wrap:anywhere"></p><div class="line" role="status" style="min-height:24px"></div><br><br><button id="back" class="bubble">返回欢迎页</button></div>'
 $('.user').textContent=draft||'怎么用英语自然地表达自己的看法？'
 timer=setTimeout(()=>{$('.line').innerHTML=staticV+'<span class="shine">正在构思回答…</span>'},180)
 $('#back').onclick=()=>{draft='';show(0)}
 }else{
 hint.textContent='点击切换听说状态，观察声环节奏。'
 stage.innerHTML='<div class="live"><i></i><i></i>'+staticV+'</div><h1>正在聆听</h1><button id="talk" class="bubble">模拟 Verba 回答</button>'
 $('#talk').onclick=()=>{let talk=$('.live').classList.toggle('talk');$('h1').textContent=talk?'Verba 正在说话':'正在聆听';$('#talk').textContent=talk?'切回聆听':'模拟 Verba 回答'}
 }
 restart()
}
document.querySelectorAll('[data-mode]').forEach(e=>e.onclick=()=>show(+e.dataset.mode))
document.querySelectorAll('[data-icon]').forEach(e=>e.onclick=()=>{
 const i=+e.dataset.icon
 $('#fav').href=document.querySelectorAll('.row')[i].children[2].src
 document.querySelectorAll('.tab').forEach(im=>im.src=document.querySelectorAll('.row')[i].children[1].src)
 document.querySelectorAll('[data-icon]').forEach(b=>b.setAttribute('aria-pressed',b===e))
})
$('#replay').onclick=()=>show(mode)
reduce.onchange=restart;document.onvisibilitychange=restart
new IntersectionObserver(entries=>{inside=entries[0].isIntersecting;restart()}).observe(stage)
show(0)
