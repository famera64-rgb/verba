const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const sampleMode=location.pathname==='/welcome'&&new URLSearchParams(location.search).has('sample')
const cacheKey=realEntry?'verba:plan-draft:v1':sampleMode?'verba:sample':'verba-onboarding-demo-v3'
const fresh=()=>({page:'welcome',name:'',level:'',goal:'',exam:'',book:'',count:10,guided:true,learned:false,read:false,spoken:false,secured:false,teacher:'美式英语',difficulty:'A1–A2',mode:'Live',star:false,created:false})
let state=fresh()
try { const previous=JSON.parse(sessionStorage.getItem(cacheKey));if(previous)state={...state,...previous} }catch{}
// Preserve the chosen book when resuming older drafts, including the former reading track.
if(['speak','read','work'].includes(state.goal)){
 const earlier=state.goal
 state.goal=earlier==='speak'?'daily':'general'
 if(!state.book && ['pace','plan'].includes(state.page)){
   state.book=earlier==='speak'||['A1','A2'].includes(state.level)?'spoken':
     earlier==='read'&&['B2','C1','C2'].includes(state.level)?'nawl':'ngsl'
 }
}
const save=()=>{try{sessionStorage.setItem(cacheKey,JSON.stringify(state))}catch{}}
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const all=selector=>Array.from(document.querySelectorAll(selector))
const panel=$('dialog'), content=$('#content'), hint=$('#hint')
let closeTimer, focusBefore, animation, hintTarget
const counts={spoken:721,ngsl:2809,zk:1602,gk:3677,cet4:3849,cet6:5407,ky:4801,ielts:5038,toefl:6970,gre:7504,nawl:957,pilot:100}
const picker=[
 ['daily','','日常交流','在生活中自然开口','日常口语 · '+counts.spoken.toLocaleString('en-US')+' 词'],
 ['general','','综合提升','积累词汇，读懂也会说','通用英语 · '+counts.ngsl.toLocaleString('en-US')+' 词'],
 ['exam','','考试备考','围绕考试积累词汇','选择考试词书']]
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
 return state.goal==='daily'?'spoken':'ngsl'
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
 return sheet('怎么称呼你？','填一个英文名字，可以重名。登录用的 Verba ID 会单独生成。',
   '<div class="namefield"><input id="nickname" aria-label="英文名字" aria-describedby="nameTip" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="例如 Alex_7" value="'+safe(state.name)+'"><i></i></div><p id="nameTip" aria-live="polite"></p>'+nav(state.created?'home':'welcome','ability'))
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
const abilities=['刚开始学英语','能简单交流','能聊熟悉话题','能清楚表达观点','能理解复杂内容','能自如表达细微差别']
const stepTitles=['入门','基础','交流','进阶','熟练','精通']
function ability(){
 const steps=levels.map(({value},n)=>`
   <button type="button" class="facet" style="--tier:${n}" data-do="level-${value}"
     aria-label="${value}，${abilities[n]}" aria-pressed="${state.level===value}">
     <span class="crystal" aria-hidden="true"><i></i><b></b></span>
     <span class="caption"><strong>${value}</strong><small>${stepTitles[n]}</small></span>
   </button>`).join('')
 return `<section class="sheet">
   <h1 tabindex="-1">你的英语水平如何？</h1>
   <p class="lead">点一点台阶，选一句你大致能读懂的英文。</p>
   <div class="ascent" role="group" aria-label="英语水平">${steps}${emblem}</div>
   <div class="levelSample" aria-live="polite" aria-atomic="true"></div>
   <button class="unsure" data-do="level-unsure" aria-pressed="${state.level==='unsure'}">@i(Check) 不太确定，先试试看</button>
   ${nav('profile','goal')}
 </section>`
}
function showLevel(){
 const chosen=levels.findIndex(l=>l.value===state.level)
 const undecided=state.level==='unsure'
 const chart=$('.ascent'), box=$('.levelSample')
 const preview=n=>{
   const demo=n<0 && !undecided
   const active=demo?2:n
   chart.style.setProperty('--active',Math.max(0,active))
   chart.classList.toggle('undecided',active<0)
   chart.classList.toggle('demo',demo)
   all('.facet').forEach((b,j)=>{
     b.classList.toggle('below',j<active)
     b.classList.toggle('current',j===active)
   })
   box.innerHTML=active<0?'<strong>先体验，再决定</strong><p>暂不定级，之后可以在学习偏好中调整。</p>':
     '<strong><span>'+(demo?'试读 · ':'')+levels[active].value+'</span>'+abilities[active]+'</strong><p lang="en">'+examples[active]+'</p>'
   if(!reduced.matches){
     box.getAnimations().forEach(a=>a.cancel())
     enter(box)
     const v=chart.querySelector('.jewel img')
     v.getAnimations().forEach(a=>a.cancel())
     if(chart.dataset.ready && active>=0)v.animate([{transform:'translateY(0)'},{transform:'translateY(-11px)',offset:.38},{transform:'translateY(0)'}],{duration:440,easing:'ease-in-out'})
   }
   chart.dataset.ready='yes'
 }
 preview(chosen)
 const buttons=all('.facet')
 buttons.forEach((b,n)=>{
   b.onkeydown=e=>{
     const k=({ArrowLeft:n-1,ArrowDown:n-1,ArrowRight:n+1,ArrowUp:n+1,Home:0,End:5})[e.key]
     if(k==null)return
     e.preventDefault()
     const target=buttons[Math.max(0,Math.min(5,k))]
     target.focus({preventScroll:true})
     target.click()
   }
 })
}
const art={
 daily:`<g class="bubble2"><path fill="url(#celadon)" d="M43 8H68Q81 8 81 21V31Q81 41 72 44L75 54L59 45H43Q29 45 29 32V21Q29 8 43 8Z"/><path d="M48 19H70M52 25H65" stroke="white" stroke-width="2.3" stroke-linecap="round"/></g>
 <g class="bubble1"><path fill="url(#jade)" fill-opacity=".94" stroke="#f5fffb" d="M22 25H49Q63 25 63 39V53Q63 66 49 66H31L14 76L17 65Q7 62 7 51V39Q7 25 22 25Z"/>
 ${[8,16,25,14,7].map((h,i)=>'<rect class="barV" style="--n:'+i+'" fill="white" width="3.6" height="'+h+'" rx="2" x="'+(19+i*7)+'" y="'+(45-h/2)+'"/>').join('')}</g>`,
 general:`<path fill="#06684e" d="M4 23Q22 18 44 28Q66 18 84 23V68Q64 64 44 73Q24 64 4 68Z"/>
 <path fill="url(#jade)" d="M7 17Q27 15 44 27V70Q27 60 7 64Z"/><path fill="url(#celadon)" d="M81 17Q61 15 44 27V70Q61 60 81 64Z"/>
 <path fill="none" stroke="#fff" opacity=".8" stroke-width="2" stroke-linecap="round" d="M16 30q9 0 19 5M16 38q9 0 19 5M16 46q6 0 12 2M54 35q9-5 19-5M54 43q9-5 19-5"/>
 <path class="leafV" fill="url(#paperV)" stroke="#f8fffa" stroke-width=".9" d="M44 27Q55 13 73 9V54Q55 56 44 70Z"/>
 <path d="M44 27V70" stroke="#eafff7" stroke-width="1.5"/>`,
 exam:`<g class="targetV"><circle cx="40" cy="46" r="32" fill="url(#jade)"/><circle cx="40" cy="46" r="24" fill="#f1fff8"/><circle cx="40" cy="46" r="17" fill="url(#celadon)"/><circle cx="40" cy="46" r="10" fill="#f3fff9"/><circle cx="40" cy="46" r="5" fill="#008563"/></g>
 <circle cx="40" cy="46" r="17" class="hitV" fill="none" stroke="#10be89" stroke-width="1.5"/>
 <g class="arrowV"><path d="M40 46L75 11" stroke="#034c3b" stroke-width="3.6" stroke-linecap="round"/><path fill="url(#jade)" d="M62 24V13L75 1V12H86L74 24Z"/></g>`
}
function scene(id,title,detail){
 return `<button class="scene" data-do="goal-${id}" aria-pressed="${state.goal===id}"><svg aria-hidden="true" viewBox="0 0 88 84">${art[id]}</svg><b>${title}</b><small>${detail}</small><span class="bookHint">${picker.find(g=>g[0]===id)[4]}</span><i>@i(Check)</i></button>`
}
function goals(){
 return sheet('你想从哪里开始？','目标决定第一本词书。阅读和口语练习都可以使用。',
   '<div class="scenes">'+picker.map(([id,,title,detail])=>scene(id,title,detail)).join('')+'</div><div class="exams"><div><h2>准备哪一场考试？</h2><div class="slots">'+Object.entries(tests).map(([id,name])=>slot('exam',id,name)).join('')+'</div></div></div>'+nav('ability','pace'))
}
const minutes=()=>state.count+'–'+Math.ceil(state.count*4/3)+' 分钟'
function pace(){
 const marks=Array.from({length:81},(_,i)=>`<line transform="rotate(${-120+3*i} 160 160)" x1="160" x2="160" y1="14" y2="${i%8?26:35}" stroke-linecap="round"/>`).join('')
 return sheet('每天想学多少个新词？','按每天学习估算，复习还需另留时间。',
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
 $('.duration span').textContent='每周 '+count*7+' 个新词　·　每天约 '+minutes()
 all('.dial line').forEach((line,i)=>line.classList.toggle('lit',i<=Math.round(80*ratio)))
 all('.tick').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.textContent)===count)))
}
function plan(){
 const book=currentBook(),goal=state.goal==='exam'?tests[state.exam]:picker.find(row=>row[0]===state.goal)?.[2]
 const total=counts[book.tag],days=Math.ceil(total/state.count)
 const parts=[['英语水平',label()],['学习目标',goal],['每日新词',state.count+' 个'],['首轮预计',days+' 天']]
 return sheet(greeting()+'你的学习计划已准备好','从 '+total.toLocaleString('en-US')+' 个词开始，每天学 '+state.count+' 个新词，约 '+days+' 天学完一轮。',
   '<div class="summary"><div class="recommend"><div class="cover"><img src="@mark" alt=""><small>'+book.suggestedLevel+'</small></div><div><small>'+(book.tag===recommended()?'推荐词书':'已选词书')+'</small><h3>'+book.name+'</h3><p>'+book.desc+'</p></div>'+button('books','更换 @i(ChevronRight)')+'</div><div class="facts">'+parts.map(([k,v],i)=>'<div style="--i:'+i+'"><small>'+k+'</small><strong>'+safe(v)+'</strong></div>').join('')+'</div></div><div class="routeV">@i(Layers) 记住单词 <i></i> @i(BookOpen) 读懂语境 <i></i> @i(AudioLines) 开口表达</div><p class="notice">'+(realEntry?'确认后将创建独立账号。请在换设备前设置密码或保存恢复码。':interactive?'体验使用临时词书，设置不会写入正式账号。':'仅体验示例词，不创建真实账号。')+'</p>'+nav('pace','create',state.created?'保存学习计划':'开始第一次学习'))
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
   $('[data-do=goal-exam] .bookHint').textContent=visible&&state.exam?tests[state.exam]+' · '+counts[state.exam].toLocaleString('en-US')+' 词':'选择考试词书'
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
 $('#pageLabel').textContent=['初次体验','英文名字','英语水平','学习目标','学习节奏','我的计划'][index]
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
 all('#stage section > :not(.jewel):not(.ascent)').forEach((el,i)=>{
   el.animate([{opacity:0,transform:'translateY('+distance+'px)'},{opacity:1,transform:'none'}],
     {...opts,duration:480,delay:page==='welcome'?100+i*70:30+i*32})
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
 panel.classList.toggle('signV',!!$('.signBody'));if(!panel.open){focusBefore=document.activeElement;panel.showModal();panel.getBoundingClientRect();panel.classList.add('shown')}
 else enter(content)
 $('.panel').scrollTop=0
 $('.panel header button').focus({preventScroll:true})
}
function dismiss(immediate=false){
 if(!panel.open)return
 clearTimeout(closeTimer);panel.classList.remove('shown')
 const finish=()=>{panel.close();panel.classList.remove('signV','arriving');focusBefore?.focus({preventScroll:true})}
 if(immediate||reduced.matches)finish();else closeTimer=setTimeout(finish,180)
}
function enter(el,backward=false){
 if(!el||reduced.matches)return
 el.animate([{opacity:0,transform:'translateY('+(backward?-9:10)+'px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'})
}
function selectOption(action,el){
 const [key,value]=action.split('-')
 if(['level','goal','exam','count','difficulty','teacher'].includes(key)&&value){
   if(['goal','exam'].includes(key)&&state[key]!==value)state.book=''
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
