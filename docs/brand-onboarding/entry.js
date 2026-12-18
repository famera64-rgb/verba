// Real account actions are compiled only into /welcome. The offline demo has no network access.
let pending=false
function accountForm(recovery=false,username=''){
 const fields=recovery?'<label>一次性恢复码<input required name="code" autocomplete="off" maxlength="80"></label>':
   '<label>Verba ID 或原有账号<input required name="username" autocomplete="username" maxlength="24" value="'+safe(username)+'"></label>'
 open(recovery?'找回账号':'很高兴再次见面','<form class="authBox">'+emblem+fields+
  '<label>'+(recovery?'新密码 · 8–128 位':'密码')+'<input type="password" name="password" required autocomplete="'+(recovery?'new-password':'current-password')+'" maxlength="'+(recovery?128:256)+'"></label>'+
  (recovery?'<label>确认新密码<input type="password" name="again" required autocomplete="new-password"></label><p>恢复后原来的登录和恢复码会失效。</p>':'')+
  '<p role="alert"></p><button class="primary" type="submit">'+(recovery?'重设密码':'登录')+'</button>'+
  button(recovery?'login':'recover',recovery?'返回登录':'使用恢复码')+'</form>')
 const form=$('.authBox')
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
 submit.textContent=action==='onboard'?'正在准备词书…':'请稍候…'
 msg.textContent=''
 try{
  const response=await fetch('/api/auth/'+action,{method:'POST',headers:{'Content-Type':'application/json','X-Verba-Form':'1'},body:JSON.stringify(body)})
  const result=await response.json()
  if(!response.ok){
   if(action==='onboard'&&response.status===409&&result.code==='SIGNED_IN'){location.replace('/');return}
   msg.textContent=result.error||'请稍后重试';return
  }
  if(action==='recover'){
   accountForm(false,result.username)
   $('.authBox [role=alert]').textContent='密码已重设，请使用下方账号登录。'
   return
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
 case 'create':return send('onboard',{name:state.name,level:state.level,goal:state.goal,exam:state.exam,book:currentBook().tag,count:state.count})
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
if(!stages.includes(state.page)||state.created||state.guest||(!validName(state.name)&&stages.indexOf(state.page)>1))state=fresh()
render()
try{if(state.page==='welcome'&&localStorage.getItem('verba:known'))accountForm()}catch{}
