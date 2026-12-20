// Real account actions are compiled only into /welcome. The offline demo has no network access.
let pending=false, invite=''
async function startPlan(page){
 if(pending)return
 pending=true
 try{
 const response=await fetch('/api/auth/invite',{cache:'no-store'})
 if(!response.ok)throw Error()
 const {mode}=await response.json()
 if(mode==='open')return navigate(page)
 if(mode==='closed')return open('暂未开放注册','<p>已有账号可以继续学习。</p>'+next('login','登录')+button('close','返回'))
 inviteForm(page)
 }catch{open('连接中断','<p>请检查网络后重试。</p>'+button('close','返回'))}
 finally{pending=false}
}
function inviteForm(page){
 open('输入内测码','<form class="authBox signBody">'+emblem+'<h3>输入内测码</h3><p>完成注册后才会使用这枚内测码。</p><label>内测码<input name="invite" placeholder="VB-XXXXX-XXXXX" autocomplete="off" maxlength="24" required></label><p role="alert"></p><button class="primary" type="submit" disabled>继续 @i(ArrowRight)</button>'+button('login','已有账号，直接登录')+'</form>')
 const form=$('.authBox'),input=form.elements.namedItem('invite'),msg=form.querySelector('[role=alert]'),submit=form.querySelector('[type=submit]')
 let version=0,verified=''
 input.focus({preventScroll:true})
 input.oninput=async()=>{
 const n=++version
 const clean=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'')
 if(clean==='V'||clean==='VB'){input.value=clean;verified='';submit.disabled=true;msg.textContent='';return}
 const raw=clean.replace(/^VB/,'').slice(0,10)
 const value=input.value=raw?'VB-'+raw.slice(0,5)+(raw.length>5?'-'+raw.slice(5):''):''
 verified='';submit.disabled=true;msg.textContent=''
 if(raw.length!==10)return
 msg.textContent='正在验证…'
 try{
 const res=await fetch('/api/auth/invite',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({invite:value})})
 const data=await res.json()
 if(n!==version)return
 if(!res.ok){msg.textContent=data.error;return}
 verified=value;msg.textContent='';submit.disabled=false;submit.textContent='验证通过，继续'
 }catch{if(n===version)msg.textContent='网络异常，请重新输入'}
 }
 form.onsubmit=e=>{e.preventDefault();if(verified&&verified===input.value){invite=verified;navigate(page)}}
}
function accountForm(recovery=false,username=''){
 const previousHeight=panel.open?$('.panel').offsetHeight:0
 const title=recovery?'找回账号':'欢迎回来'
 const fields=recovery?'<label>一次性恢复码<input required name="code" autocomplete="off" maxlength="80"></label>':
   '<label>Verba ID 或原有账号<input required name="username" autocomplete="username" maxlength="24" value="'+safe(username)+'"></label>'
 function password(label,name){
   return '<div class="secretField"><label for="'+name+'">'+label+'</label><div class="pwd"><input id="'+name+'" type="password" name="'+name+'" required autocomplete="'+(recovery?'new-password':'current-password')+'" maxlength="'+(recovery?128:256)+'" '+(recovery?'minlength="8"':'')+'><button type="button" class="peek" aria-label="显示'+label+'" aria-controls="'+name+'">@i(Eye)</button></div></div>'
 }
 open(title,'<form class="authBox signBody">'+emblem+'<h3 aria-hidden="true">'+title+'</h3><p>'+(recovery?'使用保存的恢复码重新设置密码':'继续你的英语学习之旅')+'</p>'+fields+
  password(recovery?'新密码 · 8–128 位':'密码','password')+
  (recovery?password('确认新密码','again')+'<p>恢复后原来的登录和恢复码会失效。</p>':'')+
  '<p role="alert"></p><button class="primary" type="submit">'+(recovery?'重设密码':'登录')+' @i(ArrowRight)</button>'+
  button(recovery?'login':'recover',recovery?'返回登录':'使用恢复码')+'</form>')
 const form=$('.authBox')
 for(const eye of form.querySelectorAll('.peek')){
   eye.onclick=()=>{
     const field=eye.previousElementSibling
     const reveal=field.type==='password'
     field.type=reveal?'text':'password'
     eye.innerHTML=reveal?'@i(EyeOff)':'@i(Eye)'
     eye.setAttribute('aria-label',(reveal?'隐藏':'显示')+field.labels[0].textContent)
   }
 }
 if(!reduced.matches){
   const area=$('.panel')
   if(previousHeight)area.animate([{height:previousHeight+'px'},{height:area.offsetHeight+'px'}],{duration:280,easing:'cubic-bezier(.2,.7,.2,1)'})
   all('.signBody>label,.secretField,.signBody>.primary,.signBody>.quiet').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:230,delay:80+i*36,fill:'backwards'}))
 }
 form.elements.namedItem(username?'password':recovery?'code':'username').focus({preventScroll:true})
 form.onsubmit=e=>{
  e.preventDefault()
  const body=Object.fromEntries(new FormData(form))
  if(recovery&&body.password!==body.again){form.querySelector('[role=alert]').textContent='两次密码不一致';return}
  send(recovery?'recover':'login',body)
 }
}
async function send(action,body){
 if(pending)return
 pending=true
 const submit=panel.open?$('.authBox button[type=submit]'):$('#stage [data-do=create]')
 const msg=panel.open?$('.authBox [role=alert]'):$('#stage .notice')
 const original=submit.innerHTML
 submit.disabled=true
 submit.innerHTML='<span class="waitingV" aria-hidden="true"></span>'+(action==='onboard'?'正在准备词书…':action==='recover'?'正在重设…':'正在登录…')
 msg.textContent=''
 try{
  const response=await fetch('/api/auth/'+action,{method:'POST',headers:{'Content-Type':'application/json','X-Verba-Form':'1'},body:JSON.stringify(body)})
  const result=await response.json()
  if(!response.ok){
   if(action==='onboard'&&response.status===409&&result.code==='SIGNED_IN'){location.replace('/');return}
   if(result.invite){invite='';pending=false;return startPlan('plan')}
   msg.textContent=result.error||'请稍后重试';return
  }
  if(action==='recover'){
   accountForm(false,result.username)
   $('.authBox [role=alert]').textContent='密码已重设，请使用下方账号登录。'
   return
  }
  if(action==='login'&&!reduced.matches){
    panel.classList.add('arriving')
    await new Promise(resolve=>setTimeout(resolve,280))
  }
  try{
   sessionStorage.removeItem(cacheKey)
   localStorage.setItem('verba:known','1')
   const channel=new BroadcastChannel('verba-account');channel.postMessage('changed');channel.close()
  }catch{}
  location.replace('/')
 }catch{msg.textContent='连接中断，请刷新核对。问卷会在当前标签页保留。'}
 finally{pending=false;submit.disabled=false;submit.innerHTML=original}
}
function go(action,el){
 if(pending||animation||selectOption(action,el))return
 switch(action){
 case 'login':return accountForm()
 case 'recover':return accountForm(true)
 case 'close':return dismiss()
 case 'quick':location.assign('/welcome?sample=1');return
 case 'profile':if(state.page==='welcome'&&!invite)return startPlan('profile');return navigate('profile')
 case 'create':return send('onboard',{invite,name:state.name,level:state.level,goal:state.goal,exam:state.exam,book:currentBook().tag,count:state.count})
 case 'restart':return open('重新开始？','<p>只清空当前问卷。</p>'+next('reset','重新开始')+button('close','取消','secondary'))
 case 'reset':state=fresh();return navigate('welcome')
 case 'books':return open('选择词书',catalog.map(c=>button('pick-'+c.tag,safe(c.name)+'<small>'+c.suggestedLevel+'</small>','option')).join(''))
 }
 if(stages.includes(action))navigate(action)
}
function navigate(page){
 dismiss(true)
 const backwards=stages.indexOf(page)<stages.indexOf(state.page)
 const from=$('#stage .jewel')?.getBoundingClientRect()
 state.page=page
 render(backwards,from)
}
function render(backwards=false,from=null){
 layoutSetup(state.page,stages.indexOf(state.page),backwards,from)
}
document.addEventListener('click',e=>{
 const target=e.target.closest('button[data-do]')
 if(target)go(target.dataset.do,target)
 else if(e.target===panel&&!pending)dismiss()
})
document.addEventListener('input',e=>{
 if(e.target.id==='nickname')checkName()
 if(e.target.id==='quotaRange'){state.count=Number(e.target.value);sync()}
})
document.addEventListener('keydown',e=>{
 if(!e.isComposing&&!panel.open&&e.key==='Enter'&&e.target.id==='nickname')$('#stage [data-do=ability]').click()
})
panel.oncancel=e=>{e.preventDefault();if(!pending)dismiss()}
if(typeof BroadcastChannel!=='undefined'){
 const accountEvents=new BroadcastChannel('verba-account')
 accountEvents.onmessage=()=>location.replace('/')
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if((['pace','plan'].includes(state.page)&&(!picker.some(row=>row[0]===state.goal)||(state.goal==='exam'&&!Object.hasOwn(tests,state.exam))))||!stages.includes(state.page)||state.created||state.guest||(!validName(state.name)&&stages.indexOf(state.page)>1))state=fresh()
render()
try{if(state.page==='welcome'&&localStorage.getItem('verba:known'))accountForm()}catch{}
