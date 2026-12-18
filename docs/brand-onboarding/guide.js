const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const cacheKey='verba-onboarding-demo-v1'
const fresh=()=>({page:'welcome',name:'',level:'',goal:'',exam:'',book:'',count:10,guided:true,learned:false,read:false,spoken:false,secured:false,teacher:'美式英语',difficulty:'',mode:'Live',star:false,created:false})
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
const stages=['welcome','profile','goal','plan']
const button=(action,title,cls='quiet')=>'<button type="button" class="'+cls+'" data-do="'+action+'">'+title+'</button>'
const next=(action,title='继续')=>button(action,title+' @i(ArrowRight)','primary')
const back=(action,title='上一步')=>button(action,'@i(ArrowLeft) '+title)
const nav=(prev,to,text)=>'<div class="g-controls">'+back(prev)+next(to,text)+'</div>'
const slot=(field,key,text)=>'<button data-do="'+field+'-'+key+'" class="slot" aria-pressed="'+(String(state[field])===key)+'">'+text+'</button>'
const opt=(field,key,icon,label,sub='')=>'<button data-do="'+field+'-'+key+'" aria-pressed="'+(state[field]===key)+'" class="choice"><span>'+icon+'</span><span><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><span>@i(Check)</span></button>'
const sheet=(title,html)=>'<section class="sheet"><h1 tabindex="-1">'+title+'</h1>'+html+'</section>'
function recommended(){
 if(state.goal==='exam')return state.exam
 if(['speak','daily'].includes(state.goal)||['A1','A2'].includes(state.level))return 'spoken'
 if(state.goal==='read'&&['B2','C1','C2'].includes(state.level))return 'nawl'
 return 'ngsl'
}
function currentBook(){return catalog.find(c=>c.tag===(state.book||recommended()))||catalog[0]}
const label=()=>state.level==='unsure'?'暂不定级':state.level
function welcome(){
 return '<section class="welcome"><div class="art"><svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">'+$('#silk').innerHTML+'</svg><img src="@glass" alt=""></div><h1 tabindex="-1">欢迎来到 <span>Verba</span></h1><p>让读得懂的单词，成为说得出的话。</p>'+next('profile','开始体验')+'</section>'
}
function profile(){
 return sheet('怎么称呼你？','<p>给自己选个喜欢的称呼，随时可以改。</p><input id="nickname" aria-label="称呼" maxlength="40" autocomplete="off" placeholder="你的名字或昵称" value="'+safe(state.name)+'"><h2>你的英语水平如何？</h2><div class="choice-grid">'+levels.map(l=>opt('level',l.value,l.value,l.label.split(' · ')[1])).join('')+'</div><button class="unsure" data-do="level-unsure" aria-pressed="'+(state.level==='unsure')+'">@i(Check) 不太确定，先试试看</button>'+nav('welcome','goal'))
}
function goals(){
 return sheet('最想用英语做什么？','<p>选一个最想实现的目标，之后可以调整。</p><div class="choice-grid">'+picker.map(p=>opt('goal',...p)).join('')+'</div><div class="exams"><div><h2>准备哪一场考试？</h2><div class="slots">'+Object.entries(tests).map(([id,name])=>slot('exam',id,name)).join('')+'</div></div></div>'+nav('profile','plan','查看计划'))
}
function plan(){
 const book=currentBook(),goal=picker.find(row=>row[0]===state.goal)?.[2]||'综合提升'
 return sheet(safe(state.name)+'，从这里开始','<p>'+label()+'　·　'+goal+'　·　先试一次，再调整节奏。</p><div class="recommend"><div class="cover"><img src="@mark" alt=""><small>'+book.suggestedLevel+'</small></div><div><small>'+(book.tag===recommended()?'推荐词书':'已选词书')+'</small><h3>'+book.name+'</h3><p>'+book.desc+'</p></div>'+button('books','更换 @i(ChevronRight)')+'</div><div class="between amount"><b>每日新词</b><div class="slots">'+[5,10,15,20].map(n=>slot('count',String(n),n+' 词')).join('')+'</div></div><div class="between amount"><b>复习安排</b><small>根据记忆情况安排，每天最多 50 词</small></div><p class="notice">@i(ShieldCheck) 开始后会自动分配 Verba ID，稍后可设置密码。本次仅模拟。</p>'+nav('goal','create','开始学习'))
}
function sync(){
 const p=state.page
 if(p==='profile')$('#stage [data-do=goal]').disabled=!(state.name.trim()&&state.level)
 if(p==='goal'){
   const visible=state.goal==='exam'
   $('.exams').classList.toggle('active',visible)
   $('.exams').inert=!visible
   $('#stage [data-do=plan]').disabled=!state.goal||(visible&&!state.exam)
 }
 save()
}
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
 $('#intro').textContent=state.spoken?'你已经把 adapt 用在自己的表达里了。':state.learned?'刚学过 adapt，试着把它用起来。':'每天学习 '+state.count+' 个新词。先从一个词开始。'
 $('#action').textContent=state.learned?'复习示例词':'开始学习'
 $('#past').innerHTML=state.learned?button('card','<span class="tile">@i(BookOpen)</span><span><strong>adapt</strong><small>已学习'+(state.read?' · 已阅读':'')+(state.spoken?' · 已完成口语示范':'')+'</small></span>@i(ChevronRight)','entry'):'<small>完成第一次练习后，学习足迹会出现在这里。</small>'
 if(!state.learned)guide('[data-do=continue]',1,'试着学一个词','点「开始学习」，这次只体验一个示例词。')
 else if(!state.read)guide('.feature[data-do=read]',3,'在文章里再遇见它','点「语境阅读」，看看 adapt 在句子里怎么用。')
 else if(!state.spoken)guide('.feature.live',4,'把刚学的词说出来','点 Live，试试用 adapt 回答问题。')
}
function lesson(page){
 const text=(body)=>'<p class="en">'+body+'</p>'
 const note=(body)=>'<div class="eyebrow">'+body+'</div>'
 const actions=(one,two)=>'<div class="row">'+one+two+'</div>'
 const phrase='I needed time to <mark>adapt</mark> to my new job.'
 switch(page){
 case 'card':return note('单词学习　/　示例词 1 · 1')+'<h1 class="english">adapt</h1><p>/əˈdæpt/</p><br>'+next('meaning','查看释义')
 case 'meaning':return note('单词学习　/　示例词 1 · 1')+'<h1 class="english">adapt</h1><h3>v. 适应</h3>'+text(phrase)+'<p>我需要时间来适应新工作。</p><div class="translation"><p>adapt to + 名词　·　适应某事物</p></div>'+actions(button('again','再想想'),button('known','记住了 @i(Check)','primary'))
 case 'read':return note('语境阅读　/　示例短文')+'<h1>A Fresh Start</h1>'+text('It took me a week to <button class="inline" data-do="lookup">adapt</button> to my new job. On my first day, I barely spoke. By Friday, I was asking questions and sharing ideas.')+
 '<div class="row">'+button('translate','@i(Languages) 查看译文')+button('star',state.star?'@i(BookmarkCheck) 已收藏':'@i(Bookmark) 收藏首句')+'</div><p id="translated" hidden>我花了一周才适应新工作。第一天我几乎没说话。到了周五，我已经会提问，也会分享自己的想法了。</p>'+next('readDone','读完了')
 case 'live':return note('Live 实时对话　/　准备')+'<h1>聊聊你的新体验</h1><p>这一次，试着在回答里用上 adapt。</p><br><strong>选择口音</strong><div class="slots">'+['美式英语','英式英语'].map(k=>slot('teacher',k,k)).join('')+'</div><strong>练习难度</strong><div class="slots">'+['A1–A2','B1–B2','C1–C2'].map(k=>slot('difficulty',k,k)).join('')+'</div><p>离线文字示范，不开启麦克风，不消耗额度。</p>'+next('talk','进入 Live 示范')
 case 'talk':{
  const i=['A1–A2','B1–B2','C1–C2'].indexOf(state.difficulty)
  return note('Live 示范　/　'+state.teacher+'　·　'+state.difficulty)+'<div class="dialogArt playing"><span class="wave">'+wave+'</span></div>'+text(['Was your new job hard at first?','How did you adapt to your new job?','What helped you adapt to a different working environment?'][i])+'<p>试着用 adapt to 回答。你可以直接对着屏幕说，不会录音。</p>'+next('answer','看看示范回答')
 }
 case 'answer':return note('Live 示范　/　表达参考')+text(state.difficulty==='A1–A2'?'Yes, but my team helped me <mark>adapt</mark>.':state.difficulty==='C1–C2'?'Asking my colleagues for feedback helped me <mark>adapt to</mark> a different way of working.':'I asked a lot of questions. That helped me <mark>adapt to</mark> my new job.')+'<p>换成你自己的经历，再说一遍。</p>'+next('finish','完成体验')
 case 'finish':return '<div class="success">@i(Check)</div><h1>从认识到表达</h1>'+text('adapt → adapt to a new job')+'<p>在短文里读懂一个词，再试着用它讲自己的经历。</p>'+(!state.secured?'<div class="translation"><h3>保存你的学习成果</h3><p>设置登录方式，以后可以在其他设备继续学习。</p>'+actions(button('home','稍后再说'),next('secure','设置密码'))+'</div>':next('home','返回首页'))
 }
}
function render(backward=false){
 hideHint()
 const p=state.page,index=stages.indexOf(p)
 $('#setup').hidden=index<0
 $('#workspace').hidden=p!=='home'
 $('#lesson').hidden=p==='home'||index>=0
 window.scrollTo(0,0)
 if(index>=0){
  $('#step').hidden=!index
  all('#step i').forEach((el,i)=>el.className=i===index?'now':i<index?'past':'')
  $('#stage').innerHTML=({welcome,profile,goal:goals,plan})[p]()
  sync()
  const title=$('#stage h1')
  title.focus({preventScroll:true})
  if(!index)all('.welcome h1,.welcome p,.welcome button').forEach((el,i)=>{
   if(!reduced.matches)el.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:360,delay:90+i*55,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'})
  })
  else enter($('.sheet'),backward)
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
 dismiss(true)
 const backwards=stages.indexOf(page)<stages.indexOf(state.page)
 state.page=page
 animation?.cancel()
 const out=$('#stage .sheet')||$('.welcome')
 if(out&&!$('#setup').hidden&&!reduced.matches){
  animation=out.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY('+(backwards?6:-6)+'px)'}],{duration:120,easing:'ease-out'})
  animation.onfinish=()=>{animation=null;render(backwards)}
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
   if(key==='level')state.difficulty=['A1','A2'].includes(value)?'A1–A2':['C1','C2'].includes(value)?'C1–C2':'B1–B2'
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
 case 'replay':Object.assign(state,{guided:true,learned:false,read:false,spoken:false,star:false});return navigate('home')
 case 'edit':return navigate('profile')
 case 'books':case 'book':return open('选择词书',catalog.map(c=>button('pick-'+c.tag,safe(c.name)+'<small>'+c.suggestedLevel+'</small>',currentBook().tag===c.tag?'option chosen':'option')).join(''))
 case 'create':
   if(location.pathname==='/welcome' && location.hostname==='127.0.0.1'){
     location.assign('/')
     return
   }
   state.created=true;state.name=state.name.trim();return navigate('home')
 case 'profile':if(state.page!=='welcome'&&state.page!=='goal')return settings();break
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
 case 'finish':state.spoken=true;state.guided=false;break
 }
 if([...stages,'home','card','meaning','read','live','talk','answer','finish'].includes(action))navigate(action)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]')
 if(b)go(b.dataset.do,b)
 else if(e.target===panel)dismiss()
})
document.addEventListener('input',e=>{if(e.target.id==='nickname'){state.name=e.target.value;sync()}})
panel.oncancel=e=>{e.preventDefault();dismiss()}
document.addEventListener('keydown',e=>{
 if(e.isComposing||panel.open)return
 if(e.key==='Escape'&&!hint.hidden)go('skip')
 if(e.key==='Enter'&&e.target.id==='nickname')$('#stage [data-do=goal]').click()
 if(state.page==='home'&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();go('search')}
})
if(!state.created&&!stages.includes(state.page))state=fresh()
render()
