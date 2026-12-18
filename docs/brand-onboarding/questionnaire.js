const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const sampleMode=location.pathname==='/welcome'&&new URLSearchParams(location.search).has('sample')
const cacheKey=realEntry?'verba:plan-draft:v1':sampleMode?'verba:sample':'verba-onboarding-demo-v3'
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
const interactive=!realEntry&&location.pathname==='/welcome' && location.hostname==='127.0.0.1' && new URLSearchParams(location.search).has('tour')
function recommended(){
 if(state.goal==='exam')return state.exam
 if(['speak','daily'].includes(state.goal)||['A1','A2'].includes(state.level))return 'spoken'
 if(state.goal==='read'&&['B2','C1','C2'].includes(state.level))return 'nawl'
 return 'ngsl'
}
function currentBook(){return catalog.find(c=>c.tag===(state.book||recommended()))||catalog[0]}
const emblem='<div class="jewel" aria-hidden="true"><img src="@glass" alt=""><i></i></div>'
function sheet(title,subtitle,body){
 return '<section class="sheet">'+emblem+'<h1 tabindex="-1">'+title+'</h1><p class="lead">'+subtitle+'</p>'+body+'</section>'
}
function welcome(){
 return '<section class="welcome">'+emblem+'<h1 tabindex="-1">欢迎来到 <em>Verba</em></h1><p>让读得懂的单词，成为说得出的话。</p>'+next('profile','开始学习')+button('quick','先用一个词试试','quiet quick')+'</section>'
}
const validName=name=>/^[a-zA-Z][a-zA-Z0-9_]{0,19}$/.test(name)
function profile(){
 return sheet('怎么称呼你？','取一个英文用户名。可以重名，稍后再设置密码。',
   '<div class="namefield"><input id="nickname" aria-label="英文用户名" aria-describedby="nameTip" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="例如 Alex_7" value="'+safe(state.name)+'"><i></i></div><p id="nameTip" aria-live="polite"></p>'+nav(state.created?'home':'welcome','ability'))
}
function checkName(){
 const field=$('#nickname'),valid=validName(field.value)
 const bad=!!field.value&&!valid
 field.setAttribute('aria-invalid',String(bad))
 $('#nameTip').textContent=bad?'请用英文字母开头，只能包含英文字母、数字和下划线，最多 20 位。':'1–20 位，英文字母开头，可加数字和下划线。'
 $('#stage [data-do=ability]').disabled=!valid
 if(valid||!field.value){state.name=field.value;save()}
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
   '<div class="summary"><div class="recommend"><div class="cover"><img src="@mark" alt=""><small>'+book.suggestedLevel+'</small></div><div><small>'+(book.tag===recommended()?'推荐词书':'已选词书')+'</small><h3>'+book.name+'</h3><p>'+book.desc+'</p></div>'+button('books','更换 @i(ChevronRight)')+'</div><div class="facts">'+parts.map(([k,v],i)=>`<div style="--i:${i}"><small>${k}</small><strong>${safe(v)}</strong></div>`).join('')+'</div></div><p class="notice">'+(realEntry?'继续即创建独立账号。密码可以稍后设置，换设备前请先保存恢复码或设置密码。':interactive?'体验使用临时词书，设置不会写入正式账号。':state.created?'调整只对当前演示账号生效。':'确认后模拟创建独立账号。用 adapt 体验首次学习，进度仅留在本标签页。')+'</p>'+nav('pace','create',state.created?'保存学习计划':'开始第一次学习'))
}
function sync(){
 const p=state.page
 if(p==='profile')checkName()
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
 $('.gateNav').hidden=state.created
 $('#step').hidden=!index
 $('#step').setAttribute('aria-label','第 '+(index+1)+' 步，共 6 步')
 all('#step i').forEach((el,i)=>el.className=i===index?'now':i<index?'past':'')
 $('#pageLabel').textContent=['初次体验','用户名','英语水平','学习目标','学习节奏','我的计划'][index]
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
function selectOption(action,el){
 const [key,value]=action.split('-')
 if(['level','goal','exam','count','difficulty','teacher'].includes(key)&&value){
   if(['level','goal','exam'].includes(key)&&state[key]!==value)state.book=''
   state[key]=key==='count'?Number(value):value
   all('[data-do^="'+key+'-"]').forEach(b=>b.setAttribute('aria-pressed',String(el===b)))
   if(key==='level')state.difficulty=['A1','A2','unsure'].includes(value)?'A1–A2':['C1','C2'].includes(value)?'C1–C2':'B1–B2'
   sync()
   return true
 }
 if(key==='pick'){
   state.book=value;dismiss(true)
   render()
   save();return true
 }
 return false
}
