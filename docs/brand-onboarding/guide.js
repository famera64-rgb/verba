const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const cacheKey='verba-onboarding-demo-v2'
const fresh=()=>({page:'welcome',name:'',level:'',goal:'',exam:'',book:'',count:10,guided:true,learned:false,read:false,spoken:false,secured:false,teacher:'美式英语',difficulty:'A1–A2',mode:'Live',star:false,created:false})
let state=fresh()
try { const previous=JSON.parse(sessionStorage.getItem(cacheKey));if(previous)state={...state,...previous} }catch{}
const save=()=>{try{sessionStorage.setItem(cacheKey,JSON.stringify(state))}catch{}}
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const all=selector=>Array.from(document.querySelectorAll(selector))
const panel=$('dialog'), content=$('#content'), hint=$('#hint')
let closeTimer, focusBefore, animation, hintTarget
const picker=[
 ['daily','@i(MessagesSquare)','日常交流','生活中的实用表达'],
 ['speak','@i(AudioLines)','提升口语','更自然地开口说'],
 ['read','@i(BookOpen)','阅读理解','看懂英文文章'],
 ['work','@i(BriefcaseBusiness)','职场英语','会议、邮件和协作'],
 ['exam','@i(GraduationCap)','考试备考','为具体考试做准备'],
 ['general','@i(Layers)','综合提升','兼顾词汇、阅读和表达']]
const tests={zk:'中考',gk:'高考',cet4:'四级',cet6:'六级',ky:'考研',ielts:'雅思',toefl:'托福',gre:'GRE'}
const stages=['welcome','profile','ability','goal','pace','plan']
const button=(action,title,cls='quiet')=>'<button type="button" data-do="'+action+'" class="'+cls+'">'+title+'</button>'
const next=(action,title='继续')=>button(action,title+' @i(ArrowRight)','primary')
const back=(action,title='上一步')=>button(action,'@i(ArrowLeft) '+title)
const nav=(prev,to,text)=>'<div class="g-controls">'+back(prev)+next(to,text)+'</div>'
const slot=(field,key,text)=>'<button data-do="'+field+'-'+key+'" class="slot" aria-pressed="'+(String(state[field])===key)+'">'+text+'</button>'
const shortName=()=>safe(state.name.trim())
const label=()=>state.level==='unsure'?'暂不定级':state.level
const greeting=()=>shortName()?'<b class="nickname">'+shortName()+'</b>，':''
const interactive=location.pathname==='/welcome' && location.hostname==='127.0.0.1'
function recommended(){
 if(state.goal==='exam')return state.exam
 if(['speak','daily'].includes(state.goal)||['A1','A2'].includes(state.level))return 'spoken'
 if(state.goal==='read'&&['B2','C1','C2'].includes(state.level))return 'nawl'
 return 'ngsl'
}
function currentBook(){return catalog.find(c=>c.tag===(state.book||recommended()))||catalog[0]}
function startPractice(){
 if(interactive){
   try{sessionStorage.removeItem('verba:preview:tour:v2')}catch{}
   location.assign('/')
   return
 }
 state.created=true
 state.name=state.name.trim()||'学习者'
 navigate('home')
}
const emblem='<div class="jewel" aria-hidden="true"><img src="@glass" alt=""><i></i></div>'
function sheet(title,subtitle,body){
 return '<section class="sheet">'+emblem+'<h1 tabindex="-1">'+title+'</h1><p class="lead">'+subtitle+'</p>'+body+'</section>'
}
function welcome(){
 return '<section class="welcome">'+emblem+'<h1 tabindex="-1">欢迎来到 <em>Verba</em></h1><p>让读得懂的单词，成为说得出的话。</p>'+next('profile','开始体验')+button('quick','先用一个词试试','quiet quick')+'</section>'
}
function profile(){
 return sheet('怎么称呼你？','给自己取个喜欢的昵称，或直接继续。',
   '<div class="namefield"><input id="nickname" aria-label="昵称（选填）" maxlength="40" autocomplete="off" placeholder="你的昵称" value="'+safe(state.name)+'"><i></i></div>'+nav('welcome','ability'))
}
const examples=[
 'I like my new school.',
 'I walk to school with my friends every morning.',
 'It took me a few weeks to get used to my new school.',
 'Although I missed my old friends, joining a club helped me settle in.',
 'What initially felt like a setback turned out to be a chance to reinvent myself.',
 'Only in retrospect did I grasp how subtly that change had reshaped my sense of belonging.'
]
function ability(){
 return sheet(greeting()+'你的英语水平如何？','点选一级，看看哪句英文读起来刚好有点挑战。',
   '<div class="stairs" role="group" aria-label="英语水平">'+levels.map((l,i)=>`<button class="riser" data-do="level-${l.value}" aria-label="${l.label}" style="--i:${i}" aria-pressed="${l.value===state.level}"><i><b></b></i><span>${l.value}</span></button>`).join('')+
   '</div><div class="sentence" aria-live="polite"></div><button class="unsure" data-do="level-unsure" aria-pressed="'+(state.level==='unsure')+'">@i(Check) 不太确定，先试试看</button>'+nav('profile','goal'))
}
function showLevel(){
 const i=levels.findIndex(l=>l.value===state.level)
 all('.riser').forEach((b,n)=>b.classList.toggle('reached',n<=i))
 const box=$('.sentence')
 const ix=i<0?2:i
 box.innerHTML=state.level==='unsure'?'<strong>先从简单表达开始</strong><p>暂不定级，体验后再按自己的感受调整。</p>':
   '<strong>'+(i<0?'例如 · ':'')+levels[ix].label+'</strong><p lang="en">'+examples[ix]+'</p>'
 enter(box)
}
const art={
 daily:'<path class="rear" d="M33 14h27q12 0 12 12v10q0 10-10 11l3 10-15-10H33q-11 0-11-11V25q0-11 11-11Z"/><path class="face" d="M19 26h26q11 0 11 11v8q0 11-11 11H29L15 65l2-9Q8 54 8 45v-8q0-11 11-11Z"/><g fill="white"><circle cx="23" cy="41" r="2.5"/><circle cx="32" cy="41" r="2.5"/><circle cx="41" cy="41" r="2.5"/></g>',
 speak:[14,26,40,29,54,39,19,30,12].map((h,i)=>`<rect class="sound" x="${8+i*7.4}" y="${38-h/2}" height="${h}" width="5" rx="2.5" style="--i:${i}"/>`).join(''),
 read:'<path class="rear" d="M7 23Q25 17 40 28Q56 17 73 23V60Q55 56 40 65Q25 56 7 60Z"/><path class="face" d="M40 26Q29 14 12 14V51Q29 51 40 62Q53 51 68 51V14Q53 14 40 26Z"/><path class="page" d="M40 26Q50 10 61 8V44Q47 50 40 62Z"/><path class="etch" d="M40 27V60M19 26l12 4m-12 5 12 4"/>',
 work:'<g class="rear"><rect x="22" y="10" width="40" height="46" rx="6" transform="rotate(11 42 33)"/></g><path class="face" d="M10 25q0-6 6-6h14l8 8h27q5 0 5 5v23q0 6-6 6H16q-6 0-6-6Z"/><path class="etch" d="M25 50v-6m10 6V39m10 11V34m10 16V38"/>',
 exam:'<circle class="rear" cx="36" cy="40" r="28"/><circle class="face" cx="36" cy="40" r="20"/><circle fill="white" cx="36" cy="40" r="9"/><path class="dart" stroke="#03664e" stroke-width="3.5" stroke-linecap="round" d="M36 40 66 10m-11 3v9h10"/>',
 general:[17,8,0].map((y,i)=>`<path class="${['rear','face','page'][i]}" d="M40 ${10+y} 73 ${27+y} 40 ${44+y} 7 ${27+y}Z"/>`).join('')
}
function scene(id,title,detail){
 return `<button class="scene" data-do="goal-${id}" aria-pressed="${state.goal===id}"><svg aria-hidden="true" viewBox="0 0 80 76">${art[id]}</svg><b>${title}</b><small>${detail}</small><i>@i(Check)</i></button>`
}
function goals(){
 return sheet('最想用英语做什么？','选一个最想实现的目标，之后可以随时调整。',
   '<div class="scenes">'+picker.map(([id,,title,detail])=>scene(id,title,detail)).join('')+'</div><div class="exams"><div><h2>准备哪一场考试？</h2><div class="slots">'+Object.entries(tests).map(([id,name])=>slot('exam',id,name)).join('')+'</div></div></div>'+nav('ability','pace'))
}
const minutes=()=>state.count+'–'+Math.ceil(state.count*4/3)+' 分钟'
function pace(){
 const marks=Array.from({length:81},(_,i)=>`<line transform="rotate(${-120+3*i} 160 160)" x1="160" x2="160" y1="14" y2="${i%8?26:35}" stroke-linecap="round"/>`).join('')
 return sheet('每天想学多少个新词？','从轻松坚持的节奏开始，之后还可以调整。',
   `<div class="dial"><svg viewBox="0 0 320 250" aria-hidden="true">${marks}</svg>
    <div><span>每日新词</span><output for="quotaRange">${state.count}</output><span>个</span></div></div>
    <div class="duration" aria-live="polite">@i(Clock3) <span></span></div>
    <div class="scale"><input type="range" min="5" max="30" step="1" value="${state.count}" id="quotaRange" aria-label="每天的新词数"><div>${[5,10,15,20,25,30].map(n=>button('count-'+n,n,'tick')).join('')}</div></div>`+nav('goal','plan','查看计划'))
}
function setPace(){
 const count=state.count,ratio=(count-5)/25,slider=$('#quotaRange')
 slider.value=count
 slider.setAttribute('aria-valuetext',count+' 个新词')
 slider.style.setProperty('--progress',ratio*100+'%')
 $('#setup').style.setProperty('--energy',.21+ratio*.6)
 const number=$('.dial output')
 if(number.value!==String(count)){
   number.getAnimations?.().forEach(a=>a.cancel())
   if(!reduced.matches)number.animate([{transform:'translateY('+(count>Number(number.value)?8:-8)+'px)',opacity:.6},{transform:'none',opacity:1}],{duration:190})
   number.value=count
 }
 $('.duration span').textContent='预计每天 '+minutes()
 all('.dial line').forEach((line,i)=>line.classList.toggle('lit',i<=Math.round(80*ratio)))
 all('.tick').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.textContent)===count)))
}
function plan(){
 const book=currentBook(),goal=state.goal==='exam'?tests[state.exam]:picker.find(row=>row[0]===state.goal)?.[2]
 const parts=[['英语水平',label()],['学习目标',goal],['每日新词',state.count+' 个'],['预计用时',minutes()]]
 return sheet(greeting()+'学习计划已准备好','在短文里重温今天学的词，再试着用它们聊聊自己的生活。',
   '<div class="summary"><div class="recommend"><div class="cover"><img src="@mark" alt=""><small>'+book.suggestedLevel+'</small></div><div><small>'+(book.tag===recommended()?'推荐词书':'已选词书')+'</small><h3>'+book.name+'</h3><p>'+book.desc+'</p></div>'+button('books','更换 @i(ChevronRight)')+'</div><div class="facts">'+parts.map(([k,v],i)=>`<div style="--i:${i}"><small>${k}</small><strong>${safe(v)}</strong></div>`).join('')+'</div></div><p class="notice">'+(interactive?'体验使用临时词书，设置不会写入正式账号。':'这次用 adapt 体验完整流程。计划仅保存在当前标签页。')+'</p>'+nav('pace','create','开始第一次学习'))
}
function sync(){
 const p=state.page
 if(p==='ability'){
   $('#stage [data-do=goal]').disabled=!state.level
   showLevel()
 }
 if(p==='pace')setPace()
 if(p==='goal'){
   const visible=state.goal==='exam'
   $('.exams').classList.toggle('active',visible)
   $('.exams').inert=!visible
   $('#stage [data-do=pace]').disabled=!state.goal||(visible&&!state.exam)
 }
 save()
}
function backdrop(){
 const ribbon=Array.from({length:34},(_,i)=>{
   const t=i/33
   return `<path d="M -40 ${96+t*280} C 220 ${295+t*235} 313 ${304-t*126} 552 ${248+t*32} S 810 ${438-t*85} 1055 ${124+t*60} S 1370 ${50+t*274} 1490 ${161+t*255}" />`
 }).join('')
 $('#silkField').innerHTML=ribbon
}
function layoutSetup(page,index,backward,from){
 const root=$('#setup')
 root.dataset.view=page
 root.style.removeProperty('--energy')
 $('#step').hidden=!index
 $('#step').setAttribute('aria-label','第 '+(index+1)+' 步，共 6 步')
 all('#step i').forEach((el,i)=>el.className=i===index?'now':i<index?'past':'')
 $('#pageLabel').textContent=['初次体验','称呼','英语水平','学习目标','学习节奏','我的计划'][index]
 $('#stage').innerHTML=({welcome,profile,ability,goal:goals,pace,plan})[page]()
 sync()
 $('#stage h1').focus({preventScroll:true})
 if(reduced.matches)return
 const stone=$('.jewel'),rect=stone.getBoundingClientRect()
 const opts={duration:620,easing:'cubic-bezier(.2,.85,.24,1)',fill:'backwards'}
 if(from?.width){
   const x=from.left+from.width/2-rect.left-rect.width/2
   const y=from.top+from.height/2-rect.top-rect.height/2
   stone.animate([{transform:'translate('+x+'px,'+y+'px) scale('+from.width/rect.width+')'}, {transform:'none'}],opts)
 }else stone.animate([{opacity:0,transform:'translateY(17px) scale(.8)'},{opacity:1,transform:'none'}],{...opts,duration:830})
 const distance=backward?-18:18
 all('#stage section > :not(.jewel)').forEach((el,i)=>{
   el.animate([{opacity:0,transform:'translateY('+distance+'px)'},{opacity:1,transform:'none'}],
     {...opts,duration:480,delay:page==='welcome'?150+i*85:50+i*38})
 })
 if(page==='plan'){
   all('.facts div,.recommend').forEach((el,i)=>{
     const r=el.getBoundingClientRect()
     el.animate([{opacity:0,transform:'translate('+(innerWidth/2-r.left-r.width/2)*.56+'px,-32px) scale(.83)'},{opacity:1,transform:'none'}],{...opts,delay:175+i*86,duration:690})
   })
 }
}
backdrop()
function open(title,html){
 clearTimeout(closeTimer)
 $('#title').textContent=title;content.innerHTML=html
 if(!panel.open){focusBefore=document.activeElement;panel.showModal();panel.getBoundingClientRect();panel.classList.add('shown')}
 else enter(content)
 $('.panel').scrollTop=0
 $('.panel header button').focus({preventScroll:true})
}
function dismiss(immediate=false){
 if(!panel.open)return
 clearTimeout(closeTimer);panel.classList.remove('shown')
 const finish=()=>{panel.close();focusBefore?.focus({preventScroll:true})}
 if(immediate||reduced.matches)finish();else closeTimer=setTimeout(finish,180)
}
function enter(el,backward=false){
 if(!el||reduced.matches)return
 el.animate([{opacity:0,transform:'translateY('+(backward?-9:10)+'px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'})
}
function hideHint(){
 hint.hidden=true
 document.body.append(hint)
 hint.classList.remove('inline-tip')
 hintTarget?.classList.remove('guided')
 hintTarget?.removeAttribute('aria-describedby')
 hintTarget=null
}
function place(){
 if(!hintTarget||hint.hidden||hint.classList.contains('inline-tip'))return
 const r=hintTarget.getBoundingClientRect(), w=hint.offsetWidth,h=hint.offsetHeight
 let x=r.right+22,y=r.top+(r.height-h)/2
 if(x+w>innerWidth-18||hintTarget.closest('#workspace')){
   x=r.left
   y=r.bottom+18
   if(y+h>innerHeight-14)y=r.top-h-18
 }
 hint.style.left=Math.max(12,Math.min(x,innerWidth-w-22))+'px'
 hint.style.top=Math.max(10,Math.min(y,innerHeight-h-10))+'px'
}
function guide(selector,step,title,body){
 if(!state.guided)return
 const target=$(selector);if(!target)return
 hintTarget=target
 target.classList.add('guided')
 target.setAttribute('aria-describedby','hint')
 $('#hint small').textContent=step+' / 5'
 $('#hint strong').textContent=title
 $('#hint p').textContent=body
 if(target.closest('#workspace')||target.matches('.inline')||innerWidth<980){
   hint.classList.add('inline-tip')
   if(target.closest('.features'))$('.features').before(hint)
   else if(target.closest('.hero'))$('.hero').append(hint)
   else $('.lesson-box').append(hint)
 }
 hint.hidden=false
 const r=target.getBoundingClientRect()
 if(r.bottom>innerHeight-85||r.top<10)target.scrollIntoView({block:'center'})
 place()
}
window.addEventListener('resize',place)
window.addEventListener('scroll',place,{passive:true})
function home(){
 const hour=new Date().getHours()
 $('#hello').textContent=(hour<6?'夜深了':hour<11?'早上好':hour<14?'中午好':hour<18?'下午好':'晚上好')+'，'+state.name
 $('#date').textContent=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})
 $('#book').textContent=currentBook().name
 $('.user span:nth-child(2)').textContent=state.name
 $('.avatar').textContent=Array.from(state.name)[0]||'V'
 $('#nw').textContent=Number(state.learned)
 $('#quota').textContent=' / '+state.count
 $('#nb').style.transform='scaleX('+(Number(state.learned)/state.count)+')'
 $('#streak').textContent='体验账号 · V-DEMO-01'
 $('#intro').textContent=state.spoken?'你已完成 adapt 的表达练习，可以再换个场景试试。':state.learned?'刚学过 adapt，试着把它用起来。':'每天学习 '+state.count+' 个新词。先从一个词开始。'
 $('#action').textContent=state.learned?'复习示例词':'开始学习'
 $('#past').innerHTML=state.learned?button('card','<span class="tile">@i(BookOpen)</span><span><strong>adapt</strong><small>已学习'+(state.read?' · 已阅读':'')+(state.spoken?' · 已完成口语示范':'')+'</small></span>@i(ChevronRight)','entry'):'<small>完成第一次练习后，学习足迹会出现在这里。</small>'
 if(!state.learned)guide('[data-do=continue]',1,'试着学一个词','点「开始学习」，这次只体验一个示例词。')
 else if(!state.read)guide('.feature[data-do=read]',3,'在文章里再遇见它','点「语境阅读」，看看 adapt 在句子里怎么用。')
 else if(!state.spoken)guide('.feature.live',4,'把刚学的词说出来','点 Live，试试用 adapt 回答问题。')
}
let attempt=''
function lesson(page){
 const text=(body)=>'<p class="en">'+body+'</p>'
 const note=(body)=>'<div class="eyebrow">'+body+'</div>'
 const actions=(one,two)=>'<div class="row">'+one+two+'</div>'
 const phrase='I needed time to <mark>adapt</mark> to my new job.'
 switch(page){
 case 'card':return note('单词学习　/　示例词 1 · 1')+'<h1 class="english">adapt</h1><p>/əˈdæpt/</p><br>'+next('meaning','查看释义')
 case 'meaning':return note('单词学习　/　示例词 1 · 1')+'<h1 class="english">adapt</h1><h3>v. 适应</h3>'+text(phrase)+'<p>我需要时间来适应新工作。</p><div class="translation"><p>adapt to + 名词　·　适应某事物</p></div>'+actions(button('again','再看一次'),button('known','记住了 @i(Check)','primary'))
 case 'read':return note('语境阅读　/　示例短文')+'<h1>A Fresh Start</h1>'+text('It took me a week to <button class="inline" data-do="lookup">adapt</button> to my new job. On my first day, I barely spoke. By Friday, I was asking questions and sharing ideas.')+
 '<div class="row">'+button('translate','@i(Languages) 查看译文')+button('star',state.star?'@i(BookmarkCheck) 已收藏':'@i(Bookmark) 收藏首句')+'</div><p id="translated" hidden>我花了一周才适应新工作。第一天我几乎没说话。到了周五，我已经会提问，也会分享自己的想法了。</p>'+next('readDone','读完了')
 case 'live':return note('Live 实时对话　/　准备')+'<h1>聊聊你的新体验</h1><p>选好难度，试着用 adapt 说说你适应新环境的经历。</p><br><strong>选择口音</strong><div class="slots">'+['美式英语','英式英语'].map(k=>slot('teacher',k,k)).join('')+'</div><strong>练习难度</strong><div class="slots">'+['A1–A2','B1–B2','C1–C2'].map(k=>slot('difficulty',k,k)).join('')+'</div><p>离线文字示范，不开启麦克风，不消耗额度。</p>'+next('talk','进入 Live 示范')
 case 'talk':{
  const i=Math.max(0,['A1–A2','B1–B2','C1–C2'].indexOf(state.difficulty))
  return note('Live 示范　/　'+state.teacher+'　·　'+state.difficulty)+'<div class="dialogArt playing"><span class="wave">'+wave+'</span></div>'+text(['Was your new job hard at first?','How did you adapt to your new job?','What helped you adapt to a different working environment?'][i])+'<p>试着用 adapt to 回答。你可以直接对着屏幕说，不会录音。</p>'+'<div class="translation"><label for="attempt">也可以先写一句（选填）</label><textarea id="attempt" lang="en" autocomplete="off" spellcheck="false" rows="2" maxlength="280" placeholder="It took me time to adapt to…"></textarea><small>内容只在当前练习里显示，刷新后清空。</small></div>'+next('answer','对照示范回答')
 }
 case 'answer':return note('Live 示范　/　表达参考')+(attempt?'<small>你的回答</small>'+text(safe(attempt))+'<small>示范回答</small>':'')+text(state.difficulty==='A1–A2'?'Yes, but my team helped me <mark>adapt</mark>.':state.difficulty==='C1–C2'?'Asking my colleagues for feedback helped me <mark>adapt to</mark> a different way of working.':'I asked a lot of questions. That helped me <mark>adapt to</mark> my new job.')+'<p>adapt to 后面可以接名词，也可以接动词的 -ing 形式。比如 adapt to working from home（适应居家办公）。</p>'+actions(button('retryTalk','换个说法'),next('finish','完成体验'))
 case 'finish':return '<div class="success">@i(Check)</div><h1>从认识到表达</h1>'+text('adapt → adapt to a new job')+'<p>在短文里读懂一个词，再试着用它讲自己的经历。</p>'+(actions(button('replay','重播引导'),next('home','返回首页')))
 }
}
function render(backward=false,from=null){
 hideHint()
 const p=state.page,index=stages.indexOf(p)
 $('#setup').hidden=index<0
 $('#workspace').hidden=p!=='home'
 $('#lesson').hidden=p==='home'||index>=0
 window.scrollTo(0,0)
 if(index>=0){
  layoutSetup(p,index,backward,from)
 }else if(p==='home'){
   home()
   $('main').classList.remove('enter')
   enter($('.wrap'))
 }else{
   $('#lesson').innerHTML='<header class="g-head between">'+back('home','首页')+'<small>Verba · 体验练习</small>'+button('settings','@i(Settings) 设置')+'</header><div id="study"><section class="lesson-box">'+lesson(p)+'</section></div>'
   enter($('.lesson-box'),backward)
   if(p==='card')guide('[data-do=meaning]',2,'先回想，再翻开','点击查看释义，读一遍语境例句。')
   if(p==='meaning')guide('[data-do=known]',2,'给自己一次反馈','记住了就继续，想再练一次也可以。')
   if(p==='read')guide('[data-do=lookup]',3,'点词查义','点击高亮词查看用法。下方还可以看译文、收藏首句。')
   if(p==='live')guide('[data-do=talk]',4,'准备开口','选好口音和难度，点击进入示范。')
   if(p==='talk')guide('[data-do=answer]',5,'用自己的话回答','试着说出一句话，然后看看示范。')
 }
 save()
}
function navigate(page){
 if(page!=='answer'&&page!=='talk')attempt=''
 dismiss(true)
 const backwards=stages.indexOf(page)<stages.indexOf(state.page)
 state.page=page
 animation?.cancel()
 const from=$('#stage .jewel')?.getBoundingClientRect()
 const out=$('#stage section')
 if(out&&!$('#setup').hidden&&!reduced.matches){
  for(const el of out.children)if(!el.classList.contains('jewel'))el.animate([{opacity:1},{opacity:0,transform:'translateY('+(backwards?8:-8)+'px)'}],{duration:120,fill:'forwards'})
  animation=out.animate([{opacity:1},{opacity:1}],{duration:120})
  animation.onfinish=()=>{animation=null;render(backwards,from)}
 }else render(backwards)
}
function settings(){
 open('学习设置','<h3>'+safe(state.name)+'</h3><p>Verba ID　V-DEMO-01 · 模拟账号</p>'+
 button('secure',state.secured?'登录方式已设置 · 模拟':'设置密码与找回方式','option')+
 button('edit','调整学习计划','option')+button('replay','重新播放操作引导','option')+
 button('restart','重新体验首次引导','option')+'<p>预览只在当前标签页保留体验进度，不会创建真实账号。</p>')
}
function go(action,el){
 if(animation)return
 const [key,value]=action.split('-')
 if(['level','goal','exam','count','difficulty','teacher'].includes(key)&&value){
   if(['level','goal','exam'].includes(key)&&state[key]!==value)state.book=''
   state[key]=key==='count'?Number(value):value
   all('[data-do^="'+key+'-"]').forEach(b=>b.setAttribute('aria-pressed',String(el===b)))
   if(key==='level')state.difficulty=['A1','A2','unsure'].includes(value)?'A1–A2':['C1','C2'].includes(value)?'C1–C2':'B1–B2'
   sync()
   return
 }
 if(key==='pick'){
   state.book=value;dismiss(true)
   if(state.page==='plan')render()
   else home()
   save();return
 }
 switch(action){
 case 'login':return open('已有账号登录','<p>已有用户从这里直接登录，继续原来的学习进度。</p><p>离线预览不会接收账号或密码。</p>'+next('existing','体验老用户登录')+button('close','返回','secondary'))
 case 'existing':state={...fresh(),name:'Alex',created:true,secured:true,guided:false,level:'B1',goal:'general',difficulty:'B1–B2',learned:true};return navigate('home')
 case 'close':return dismiss()
 case 'skip':state.guided=false;hideHint();save();return
 case 'restart':return open('重新开始体验？','<p>仅清空此标签页的演示进度，现有学习记录不受影响。</p>'+next('reset','重新开始')+button('close','取消','secondary'))
 case 'reset':state=fresh();return navigate('welcome')
 case 'demo':return go('restart')
 case 'replay':Object.assign(state,{guided:true,learned:false,read:false,spoken:false});return navigate('home')
 case 'edit':return navigate('profile')
 case 'books':case 'book':return open('选择词书',catalog.map(c=>button('pick-'+c.tag,safe(c.name)+'<small>'+c.suggestedLevel+'</small>',currentBook().tag===c.tag?'option chosen':'option')).join(''))
 case 'quick':
   state={...fresh(),level:'unsure',goal:'general'}
   return startPractice()
 case 'create':return startPractice()
 case 'profile':if(!stages.includes(state.page))return settings();break
 case 'settings':return settings()
 case 'again':case 'continue':case 'words':return navigate('card')
 case 'known':state.learned=true;return navigate('home')
 case 'lookup':case 'search':case 'ask':hideHint();return open('示例词 · adapt','<p class="en">adapt to a new job</p><h3>适应新工作</h3><p>to 在这里是介词，可以接名词或动名词。</p>'+button('close','知道了','primary'))
 case 'translate':{
  hideHint();const tr=$('#translated');tr.hidden=!tr.hidden
  el.lastChild.textContent=tr.hidden?' 查看译文':' 收起译文';enter(tr);return
 }
 case 'star':hideHint();state.star=!state.star;save();el.innerHTML=state.star?'@i(BookmarkCheck) 已收藏':'@i(Bookmark) 收藏首句';return
 case 'readDone':state.read=true;return navigate('home')
 case 'speak':return navigate('live')
 case 'secure':return open('设置登录方式','<p>你的 Verba ID</p><h3>V-DEMO-01</h3><p>正式版可在这里设置密码，并保存用于找回账号的恢复凭证。当前只演示流程，请勿输入真实密码。</p>'+next('secured','模拟完成设置')+button('close','稍后再说','secondary'))
 case 'secured':state.secured=true;save();return open('模拟设置完成','<p>演示账号已显示为可登录。没有生成真实密码或恢复凭证。</p>'+next('home','返回首页'))
 case 'answer':attempt=$('#attempt').value.trim();return navigate('answer')
 case 'retryTalk':navigate('talk');$('#attempt').value=attempt;$('#attempt').focus();return
 case 'finish':state.spoken=true;state.guided=false;break
 }
 if([...stages,'home','card','meaning','read','live','talk','answer','finish'].includes(action))navigate(action)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]')
 if(b)go(b.dataset.do,b)
 else if(e.target===panel)dismiss()
})
document.addEventListener('input',e=>{if(e.target.id==='nickname'){state.name=e.target.value;save()}
 if(e.target.id==='quotaRange'){state.count=Number(e.target.value);sync()}})
panel.oncancel=e=>{e.preventDefault();dismiss()}
document.addEventListener('keydown',e=>{
 if(e.isComposing||panel.open)return
 if(e.key==='Escape'&&!hint.hidden)go('skip')
 if(e.key==='Enter'&&e.target.id==='nickname')$('#stage [data-do=ability]').click()
 if(state.page==='home'&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();go('search')}
})
if(new URLSearchParams(location.search).has('restart')){
 state=fresh()
 try{history.replaceState(null,'',location.pathname)}catch{}
}
if(!state.created&&!stages.includes(state.page))state=fresh()
render()
