// Keep edits separate from the saved plan, including across refresh.
function cancelEdit(){
 if(state.beforeEdit){state=state.beforeEdit;save()}
}
function endReplay(){
 delete state.beforeReplay
}
function startPractice(){
 if(interactive){
   try{sessionStorage.removeItem('verba:preview:tour:v2')}catch{}
   location.assign('/')
   return
 }
 if(!state.guest&&!validName(state.name))return navigate('profile')
 if(!state.created&&!state.guest){
   state.created=true
   state.id='V-DEMO-'+Math.floor(10000+Math.random()*90000)
 }
 delete state.beforeEdit
 state.name=state.name.trim()||'访客'
 navigate('home')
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
 $('#streak').textContent=state.guest?'访客体验':state.id+' · '+(state.secured?'已设置密码':state.recovery?'已保存恢复码':'待设置密码')
 $('#intro').textContent=state.spoken?'你已完成 adapt 的表达练习，可以再换个场景试试。':state.learned?'刚学过 adapt，试着把它用起来。':'每天学习 '+state.count+' 个新词。先从一个词开始。'
 $('#action').textContent=state.learned?'复习示例词':'开始学习'
 $('#past').innerHTML=state.learned?button('card','<span class="tile">@i(BookOpen)</span><span><strong>adapt</strong><small>已学习'+(state.read?' · 已阅读':'')+(state.spoken?' · 已完成口语示范':'')+'</small></span>@i(ChevronRight)','entry'):'<small>完成第一次练习后，学习足迹会出现在这里。</small>'
 const tour=state.beforeReplay||state
 if(!tour.learned)guide('[data-do=continue]',1,'试着学一个词','点「开始学习」，这次只体验一个示例词。')
 else if(!tour.read)guide('.feature[data-do=read]',3,'在文章里再遇见它','点「语境阅读」，看看 adapt 在句子里怎么用。')
 else if(!tour.spoken)guide('.feature.live',4,'把刚学的词说出来','点 Live，试试用 adapt 回答问题。')
}
let attempt='', stopStudio=()=>{}, practice=''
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
  return note('Live 示范　/　'+state.teacher+'　·　'+state.difficulty)+liveStage()+text(practice||['Was your new job hard at first?','How did you adapt to your new job?','What helped you adapt to a different working environment?'][i])+'<p>'+(practice?'跟读上面的句子。':'试着用 adapt to 回答。')+'模拟声纹，不会录音。</p>'+'<div class="translation"><label for="attempt">也可以先写一句（选填）</label><textarea id="attempt" lang="en" autocomplete="off" spellcheck="false" rows="2" maxlength="280" placeholder="'+(practice?'写下刚刚练习的句子…':'It took me time to adapt to…')+'" ></textarea><small>内容只在当前练习里显示，刷新后清空。</small></div>'+next('answer',practice?'对照跟读原句':'对照示范回答')
 }
 case 'ask':return questionStage()
 case 'answer':if(practice)return note('Live · 跟读示范')+text(safe(practice))+(attempt?text(safe(attempt)):'')+actions(button('retryTalk','再练一次'),next('ask','返回问答'))
 return note('Live 示范　/　表达参考')+(attempt?'<small>你的回答</small>'+text(safe(attempt))+'<small>示范回答</small>':'')+text(state.difficulty==='A1–A2'?'Yes, but my team helped me <mark>adapt</mark>.':state.difficulty==='C1–C2'?'Asking my colleagues for feedback helped me <mark>adapt to</mark> a different way of working.':'I asked a lot of questions. That helped me <mark>adapt to</mark> my new job.')+'<p>adapt to 后面可以接名词，也可以接动词的 -ing 形式。比如 adapt to working from home（适应居家办公）。</p>'+actions(button('retryTalk','换个说法'),next('finish','完成体验'))
 case 'finish':return '<div class="success">@i(Check)</div><h1>从认识到表达</h1>'+text('adapt → adapt to a new job')+'<p>在短文里读懂一个词，再试着用它讲自己的经历。</p>'+protectionCard()+actions(button('ask','@i(MessageCircle) 试试 AI 问答'),next('home',state.secured||state.guest?'返回首页':'稍后再说'))+button('replay','重播引导')
 }
}
function render(backward=false,from=null){
 stopStudio();stopStudio=()=>{}
 hideHint()
 const p=state.page,index=stages.indexOf(p)
 $('#setup').hidden=index<0
 $('#workspace').hidden=p!=='home'
 $('#lesson').hidden=p==='home'||index>=0
 if($('#lesson').hidden)$('#lesson').replaceChildren()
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
   if(p==='ask'||p==='talk')stopStudio=mountStudio(p)

   if(p==='card')guide('[data-do=meaning]',2,'先回想，再翻开','点击查看释义，读一遍语境例句。')
   if(p==='meaning')guide('[data-do=known]',2,'给自己一次反馈','记住了就继续，想再练一次也可以。')
   if(p==='read')guide('[data-do=lookup]',3,'点词查义','点击高亮词查看用法。下方还可以看译文、收藏首句。')
   if(p==='live')guide('[data-do=talk]',4,'准备开口','选好口音和难度，点击进入示范。')
   if(p==='talk'&&!practice)guide('[data-do=answer]',5,'用自己的话回答','试着说出一句话，然后看看示范。')
 }
 save()
}
function navigate(page){
 if(page==='home')cancelEdit()
 if(page!=='answer'&&page!=='talk')practice=''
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
function protectionCard(){
 if(state.guest)return '<p>访客体验未创建账号。</p>'+button('join','制定我的计划','primary')
 if(state.secured)return '<p>已模拟设置密码，可在个人设置中查看找回方式。</p>'
 return '<div class="protect">@i(ShieldCheck)<div><strong>保护你的学习进度</strong><p>设置密码或保存恢复码后，换设备也能继续学习。</p></div>'+button('secure','设置密码','secondary')+'</div>'
}
function settings(){
 open('学习设置','<h3>'+shortName()+'</h3><p>'+safe(state.id||'访客')+' · 仅本标签页模拟</p>'+
 (state.guest?button('join','制定我的计划','option'):button('secure',state.secured?'查看账号保护方式':'设置密码与找回方式','option')+button('edit','调整学习计划','option'))+
 button('replay','重新播放操作引导','option')+button('logout','退出体验','option')+button('restart','清空并重新开始','option'))
}
let savedDemo
function account(action){
 switch(action){
 case 'login':return open('很高兴再次见面','<div class="authBox">'+emblem+'<p>用 Verba ID 或原有账号登录。这里只展示示例，不接收真实密码。</p><label>账号<input readonly value="'+safe(savedDemo?.secured?savedDemo.id:'Alex')+'"></label><label>密码<input readonly value="••••••••••"></label>'+next('existing','模拟登录')+button('recover','使用恢复码')+'</div>')
 case 'recover':return open('找回学习进度','<p>使用之前单独保存的一次性恢复码，验证后重新设置密码。仅凭用户名不能找回账号。</p><p class="demoCode">DEMO · 仅演示</p>'+next('restore','模拟验证并重设密码')+button('login','返回登录'))
 case 'restore':if(!savedDemo?.recovery)savedDemo=null;dismiss(true);animation?.cancel();animation=null;state={...(savedDemo||fresh()),created:true,guest:false,name:savedDemo?.name||'Alex',id:savedDemo?.id||'V-DEMO-01',guided:false,secured:false,level:savedDemo?.level||'B1',goal:savedDemo?.goal||'general',page:'home',recovery:false};render();return go('secure')
 case 'existing':state=savedDemo?.secured?{...savedDemo}:{...fresh(),name:'Alex',id:'V-DEMO-01',created:true,secured:true,guided:false,level:'B1',goal:'general',difficulty:'B1–B2',learned:true};return navigate('home')
 case 'secure':return open(state.secured?'账号保护':'保护你的学习进度','<div class="authBox"><p>Verba ID · '+safe(state.id)+'</p>'+(state.secured?'':('<label>设置密码<input value="••••••••••••" readonly></label><p>预览使用示例密码，不收集真实凭证。</p>'+next('secured','模拟设置密码')))+button('code',state.recovery?'查看恢复码示例':'保存恢复码示例','secondary')+button('close','稍后再说')+'</div>')
 case 'code':return open('单独保存恢复码','<p>在其他设备找回账号时使用。请保存到浏览器以外的安全位置，不要分享给别人。</p><p class="demoCode">DEMO · ONLY · 0000</p><p>这是无效样例，正式使用后会换发新码。</p>'+next('saved','模拟已保存'))
 case 'saved':state.recovery=true;save();if(state.page==='home')home();return dismiss()
 case 'secured':state.secured=true;save();if(state.page==='home')home();return open('已模拟设置密码','<p>请记住你的 Verba ID</p><p class="demoCode">'+safe(state.id)+'</p>'+next('code','查看恢复码示例')+button('close','完成'))
 case 'logout':if(!state.secured&&!state.guest)return open('还没有设置密码', '<p>'+(state.recovery?'退出后需要用已保存的恢复码找回账号。':'退出后可能找不回当前进度。建议先设置密码。')+'</p>'+next('secure','设置密码')+button('close','取消退出','secondary')+button('leave','仍然退出'))
 return go('leave')
 case 'leave':savedDemo=state.created&&(state.secured||state.recovery)?{...state}:null;state=fresh();return navigate('welcome')
 }
}
function go(action,el){
 if(animation||selectOption(action,el))return
 switch(action){
 case 'studio':return open('体验品牌动效','<p>可直接体验，也可在学习首页进入。使用示例回答和模拟声纹，不调用 AI 或麦克风。</p>'+next('demoAsk','AI 问答')+button('demoLive','Live 口语','secondary'))
 case 'demoAsk':case 'demoLive':state={...fresh(),guest:true,name:'访客',guided:false,goal:'general',level:'unsure'};return navigate(action==='demoAsk'?'ask':'talk')
 case 'join':if(sampleMode){location.assign('/welcome');return}state=fresh();return navigate('profile')
 case 'login':if(sampleMode){location.assign('/welcome');return}return account(action)
 case 'existing':case 'secure':case 'secured':case 'code':case 'saved':case 'logout':case 'leave':case 'recover':case 'restore':return account(action)
 case 'close':return dismiss()
 case 'skip':endReplay();state.guided=false;hideHint();save();return
 case 'restart':return open('重新开始体验？','<p>仅清空此标签页的演示进度，现有学习记录不受影响。</p>'+next('reset','重新开始')+button('close','取消','secondary'))
 case 'reset':if(sampleMode){try{sessionStorage.removeItem(cacheKey)}catch{}location.assign('/welcome');return}savedDemo=null;state=fresh();return navigate('welcome')
 case 'demo':return go('restart')
 case 'replay':state.beforeReplay={learned:false,read:false,spoken:false};state.guided=true;return navigate('home')
 case 'edit':endReplay();state.beforeEdit={...state};return navigate('profile')
 case 'books':case 'book':return open('选择词书',catalog.map(c=>button('pick-'+c.tag,safe(c.name)+'<small>'+c.suggestedLevel+'</small>',currentBook().tag===c.tag?'option chosen':'option')).join(''))
 case 'quick':
   state={...fresh(),guest:true,level:'unsure',goal:'general'}
   return startPractice()
 case 'create':return startPractice()
 case 'profile':if(!stages.includes(state.page))return settings();break
 case 'settings':return settings()
 case 'again':case 'continue':case 'words':return navigate('card')
 case 'known':(state.beforeReplay||state).learned=true;return navigate('home')
 case 'lookup':case 'search':hideHint();return open('示例词 · adapt','<p class="en">adapt to a new job</p><h3>适应新工作</h3><p>to 在这里是介词，可以接名词或动名词。</p>'+button('close','知道了','primary'))
 case 'translate':{
  hideHint();const tr=$('#translated');tr.hidden=!tr.hidden
  el.lastChild.textContent=tr.hidden?' 查看译文':' 收起译文';enter(tr);return
 }
 case 'star':hideHint();state.star=!state.star;save();el.innerHTML=state.star?'@i(BookmarkCheck) 已收藏':'@i(Bookmark) 收藏首句';return
 case 'readDone':(state.beforeReplay||state).read=true;return navigate('home')
 case 'speak':return navigate('live')
 case 'ask':return navigate('ask')
 case 'practice':practice=el.dataset.phrase;return navigate('talk')
 case 'answer':attempt=$('#attempt').value.trim();return navigate('answer')
 case 'retryTalk':navigate('talk');$('#attempt').value=attempt;$('#attempt').focus();return
 case 'finish':(state.beforeReplay||state).spoken=true;endReplay();state.guided=false;break
 }
 if([...stages,'home','card','meaning','read','live','talk','answer','finish'].includes(action))navigate(action)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]')
 if(b)go(b.dataset.do,b)
 else if(e.target===panel)dismiss()
})
document.addEventListener('input',e=>{if(e.target.id==='nickname'){checkName()}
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
if(sampleMode){
 $('.gateNav').hidden=true
 if(!state.guest)state={...fresh(),guest:true,name:'访客',level:'unsure',goal:'general',page:'home'}
}
if(!state.created&&!state.guest&&!stages.includes(state.page))state=fresh()
if(!state.guest&&state.page!=='welcome'&&!validName(state.name)){if(state.beforeEdit)cancelEdit();else state={...fresh(),page:'profile'}}
render()
