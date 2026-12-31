function frame(t,click,pointer,rest){
 const {min,max,sin,cos,exp,hypot,PI}=Math,limit=x=>min(1,max(0,x)),smooth=x=>limit(x)**2*(3-2*limit(x)),bell=x=>exp(-x*x)
 const fmt=x=>x.toFixed(2),wave=click>=0&&click<1.28&&!rest
 const swipe=rest?-2:wave?click*1.7-.38:((t+.23)%5.8)*.54-.47
 const rise=rest?1:smooth((t-.34)/1.06),peak=95-122*rise
 const cut=shape.split(' Z M')
 const line=(d,c,w,a)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-linecap="round" stroke-width="'+fmt(w)+'" opacity="'+fmt(limit(a))+'"/>'
 const point=(x,y,r,c,a)=>'<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+fmt(r)+'" fill="'+c+'" opacity="'+fmt(limit(a))+'"/>'
 const stops=(c)=>c.split(' ').map((n,i,l)=>'<stop offset="'+i/(l.length-1)+'" stop-color="#'+n+'"/>').join('')
 let s='<defs><clipPath id="maskV"><path d="'+shape+'"/></clipPath><linearGradient id="L" x1="1" y1="0" x2="0" y2=".7">'+stops('01352d 00644a 039569 014633')+'</linearGradient><linearGradient id="R" x1="0" y1=".9" x2="1" y2=".1">'+stops('016548 00aa72 13d689')+'</linearGradient><linearGradient id="veil" x1="0" y1="1" x2="0" y2="0"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="emerge" maskUnits="userSpaceOnUse" x="-5" y="-20" width="110" height="130"><rect x="0" y="'+peak+'" width="100" height="22" fill="url(#veil)"/><rect y="'+(peak+21.9)+'" width="100" height="114" fill="white"/></mask></defs>'
 s+='<g clip-path="url(#maskV)"'+(rise<1?' mask="url(#emerge)"':'')+'><path d="'+cut[0]+'Z" fill="url(#L)"/><path d="M'+cut[1]+'" fill="url(#R)"/>'
 for(let i=0;i<3;i++){
 const y=52+i*7
 s+='<path d="M3 12 Q34 '+(y+30)+' 93 12 Q42 '+(y+43)+' 3 12" opacity="'+(.14-.035*i)+'" fill="#90ffc1"/>'
 }
 if(swipe<1.45&&swipe>-.36){
 const y=92-swipe*88
 const arc='M-4 '+(y-18)+' Q47 '+(y+21)+' 99 '+(y-24)
 for(const [w,a] of [[28,.045],[20,.06],[14,.085],[9,.11],[5,.14],[2,.19],[.6,.52]])s+=line(arc,'#baffdd',w,a)
 }
 s+='</g>'
 if(rest)return s
 if(t<.68)s+=point(51,87,1.8+1.6*sin(t*6),'#009e6c',1-smooth((t-.18)/.5))
 if(t<1.45){
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
 const k=i/7,side=j?1:-1
 const path=q=>[51+side*((j?10:5)*sin(q*PI)+(15+28*k)*q),87-((j?64:67)+8*k)*q]
 const q=smooth((t-.24-k*.14)/.98)
 const p=path(q),p0=path(q*.46)
 s+=line('M51 87 Q'+(2*p0[0]-.5*(51+p[0]))+' '+p0[1]+' '+p.join(' '),j?'#00c879':'#007855',.44,(1-smooth((t-.56)/.47))*.48)
 }}
 for(let i=0;i<dots.length;i++){
 const [x,y,u]=dots[i],h=(89-y)/77,side=x>29+.368*y?1:-1
 const q=smooth((t-.23*h-.17*u)/(.75+.15*u)),arc=sin(q*PI)
 const r=hypot(x-50,y-57),d=pointer?hypot(pointer.x-x,pointer.y-y):999
 const kick=wave?bell((r-85*click)/16)*(4+11*u)*sin(PI*limit(click/.87)):0
 const move=pointer?bell(d/19)*11*pointer.a:0
 const focus=bell((h-swipe)/.12)
 const a=limit(.8*(1-smooth((t-.48-.32*h)/.42))+.36*focus+kick*.09+move*.05)
 if(q<=0||a<.014)continue
 const X=51+(x-51)*q+arc*side*(5+10*u)+kick*(x-50)/(r+2)+(pointer?move*(x-pointer.x)/(d+1):0)
 const Y=87+(y-87)*q-arc*(3+8*u)+kick*(y-57)/(r+2)+(pointer?move*(y-pointer.y)/(d+1):0)
 const c=q<.985||move+kick>1?(side===1?'#00b97b':'#027555'):'#c5ffe6'
 const size=.19+.33*u+.14*arc+.1*focus
 if(arc>.05&&i%5===0)s+=line('M'+fmt(X)+' '+fmt(Y)+' l'+fmt(-side*2.4*arc)+' '+fmt(5*arc),c,.4,.48*arc)
 s+=point(X,Y,size,c,a)
 }
 if(wave)s+=line('M50 53 m-'+(click*63+3)+',0 a1,1 0 1,0 '+(click*126+6)+',0 a1,1 0 1,0 -'+(click*126+6)+',0','#05b07d',.48,.36*(1-smooth(click)))
 if(pointer&&pointer.a>0)for(let i=0;i<3;i++){
 const angle=i*2.094+.32+t*.14,r=47-10*pointer.a
 s+='<text font-size="8" font-family="Georgia" fill="#007953" opacity="'+.7*pointer.a+'" x="'+(pointer.x*.18+37+r*cos(angle))+'" y="'+(pointer.y*.18+39+r*sin(angle))+'">'+['ə','V','æ'][i]+'</text>'
 }
 return s
}
// browser

const $=s=>document.querySelector(s),stage=$('#stage'),hint=$('#hint'),reduce=$('#reduce')
const staticV='<svg aria-hidden="true" viewBox="0 0 96 100"><path fill="#078554" d="'+shape+'"/></svg>'
let quiet=false,mode=0,clock=0,last=0,raf=0,click=-5,pointer=null,draft='',timer=0,inside=true
const mq=matchMedia('(prefers-reduced-motion: reduce)')
reduce.checked=mq.matches
mq.onchange=()=>{reduce.checked=mq.matches;restart()}
function animate(ts){
 raf=0
 if(mode!==0||document.hidden||!inside)return
 const stop=reduce.checked||!!draft
 if(!stop)raf=requestAnimationFrame(animate)
 if(!stop&&last&&ts-last<(clock>1.5&&clock-click>1.28&&!pointer?32:15))return
 clock+=last?Math.min(ts-last,65)/1000:0;last=ts
 if(pointer){pointer.a=Math.max(0,1-(clock-pointer.t)*1.25);if(!pointer.a)pointer=null}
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
 field.oninput=()=>{draft=field.value;$('.input button').disabled=!draft.trim();clock=3.5;click=-5;restart()}
 $('.input').onsubmit=e=>{e.preventDefault();if(draft.trim())show(1)}
 mark.onpointermove=e=>{const b=mark.getBoundingClientRect();pointer={x:e.clientX-b.left-30,y:e.clientY-b.top-12,t:clock,a:1}}
 mark.onclick=()=>{if(!draft&&!reduce.checked){clock=Math.max(clock,1.5);click=clock}}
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


