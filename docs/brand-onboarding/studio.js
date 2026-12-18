// One animation loop per visible lesson. SVG geometry comes from the brand study.
const mountStudio=(()=>{
 /*renderers*/
 const prompts=[
  ['词汇辨析','adapt 和 adopt 有什么区别？','adapt to 是「适应」，adopt 是「采纳」或「收养」。想表达适应工作，用 adapt to a new job。','It took me a week to adapt to my new job.'],
  ['语法解析','为什么是 adapt to working？','这里的 to 是介词，后面接名词或动词的 -ing 形式。','I’m still adapting to working from home.'],
  ['中英翻译','“我正慢慢适应新环境”怎么说？','这里用现在进行时，表示适应的过程还在继续。','I’m gradually adapting to my new surroundings.']
 ]
 return function mount(page){
  const qa=page==='ask',svg=$('#motionV'),input=$('#question'),mark=$('#touchV')
  let raf=0,last=0,t=0,hit=-8,ptr=null,mode=-1,prev=null,changed=0,timer
  function draw(ms){
   raf=0
   if(document.hidden||!svg.isConnected)return
   const still=reduced.matches||!!input?.value
   if(!still&&last&&ms-last<32){raf=requestAnimationFrame(draw);return}
   t+=last?Math.min(ms-last,80)/1000:0;last=ms
   if(qa){
    if(ptr){ptr.a=Math.max(0,1-(t-ptr.t)*1.5);if(!ptr.a)ptr=null}
    let art=frame(still?4:Math.min(3.5,t*1.18),t-hit,ptr,still)
    if(!still&&t<1.1)for(let i=0;i<6;i++){
     const q=Math.max(0,Math.min(1,(t-i*.04)/.85)),s=1-(1-q)**2
     const x=48+(i%2?1:-1)*((68+i*3)*(1-s)+(19+i*2)*s)
     art+='<text x="'+x+'" y="'+(86-s*(48+i*3)-18*Math.sin(q*Math.PI))+'" font-family="Georgia" font-size="'+(10-5*s)+'" fill="#007953" opacity="'+(.67*Math.sin(q*Math.PI))+'">'+['ə','a','V','æ','e','r'][i]+'</text>'
    }
    svg.innerHTML=art
    if(t>3&&!ptr&&t-hit>1.3)return
   }else{
    const k=mode<0?pick(t):mode,u=Math.min(1,(t-changed)/.42),a=u*u*(3-2*u)
    svg.innerHTML=paint(t,weights(t,mode).map((w,i)=>prev?prev[i]*(1-a)+w*a:w),still)
    const status=$('#voiceState')
    if(status.textContent!==titles[k])status.textContent=titles[k]
    if(mode===3&&u===1)return
   }
   if(!still)raf=requestAnimationFrame(draw)
  }
  function wake(){cancelAnimationFrame(raf);last=0;draw(performance.now())}
  function stop(){
   cancelAnimationFrame(raf);clearTimeout(timer)
   document.removeEventListener('visibilitychange',wake)
   reduced.removeEventListener('change',wake)
  }
  document.addEventListener('visibilitychange',wake)
  reduced.addEventListener('change',wake)
  if(qa){
   mark.onpointermove=e=>{
    if(input.value||reduced.matches)return
    const r=svg.getBoundingClientRect()
    ptr={x:(e.clientX-r.left)*180/r.width-42,y:(e.clientY-r.top)*124/r.height-12,t,a:1}
    if(!raf)wake()
   }
   mark.onclick=()=>{if(!input.value){hit=t;wake()}}
   input.oninput=()=>{$('#sendQ').disabled=!input.value.trim();ptr=null;t=3;wake()}
   all('[data-prompt]').forEach((b,i)=>b.onclick=()=>{input.value=prompts[i][1];input.oninput();input.focus()})
   input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#sendQ').click()}}
   $('#sendQ').onclick=()=>{
    const q=input.value.trim(),sample=prompts.find(p=>p[1]===q),before=svg.getBoundingClientRect()
    stop()
    $('.lesson-box').innerHTML='<div class="chat"><div class="bubble">'+safe(q)+'</div><div class="respond waiting"><svg viewBox="0 0 96 100"><path fill="#00885d" d="'+shape+'"/></svg><b>正在构思回答…</b></div><div id="reply" aria-live="polite"></div></div>'+button('ask','@i(ArrowLeft) 再问一句')
    const v=$('.respond svg'),r=v.getBoundingClientRect()
    if(!reduced.matches)v.animate([{transform:'translate('+(before.left+before.width/2-r.left-r.width/2)+'px,'+(before.top+before.height/2-r.top-r.height/2)+'px) scale(4)'},{transform:'none'}],{duration:450,easing:'cubic-bezier(.22,.8,.25,1)'})
    timer=setTimeout(()=>{
     $('.respond').classList.remove('waiting')
     $('.respond b').textContent='Verba · 示例回答'
     $('#reply').innerHTML=sample?'<p>'+sample[2]+'</p><div class="en">'+sample[3]+'</div><button class="primary" data-do="practice" data-phrase="'+safe(sample[3])+'">@i(AudioLines) 用这句练口语</button>':'<p>离线预览不会向 AI 发送内容。请返回选择一个快捷问题，查看示例回答。</p>'
     enter($('#reply'))
    },reduced.matches?0:1650)
   }
  }else{
   all('[data-voice]').forEach(b=>b.onclick=()=>{
    prev=weights(t,mode);changed=t;mode=Number(b.dataset.voice)
    all('[data-voice]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
    wake()
   })
  }
  wake()
  return stop
 }
})()
function questionStage(){
 return '<button id="touchV" aria-label="触发 V 光波"><svg id="motionV" viewBox="-42 -12 180 124" aria-hidden="true"></svg></button><h1>今天想学点什么？</h1><div class="composer"><textarea id="question" aria-label="英语问题" rows="2" maxlength="500" placeholder="试试下方的快捷问题…" autocomplete="off" spellcheck="false"></textarea><div class="between"><small>离线示例 · 不发送输入内容</small><button id="sendQ" disabled aria-label="发送">@i(ArrowUp)</button></div></div><div class="slots"><button data-prompt class="slot">@i(BookOpen) 词汇辨析</button><button data-prompt class="slot">@i(Layers) 语法解析</button><button data-prompt class="slot">@i(Languages) 中英翻译</button></div>'
}
function liveStage(){
 return '<div class="voice"><svg id="motionV" aria-hidden="true" viewBox="0 0 440 226"></svg><strong id="voiceState"></strong><div class="slots">'+['自动','聆听','思考','回答','停顿'].map((s,i)=>'<button class="slot" aria-pressed="'+(i===0)+'" data-voice="'+(i-1)+'">'+s+'</button>').join('')+'</div></div>'
}
