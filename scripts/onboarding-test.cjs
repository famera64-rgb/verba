// Exercise production route code against real isolated SQLite files. Only the
// Next request context (headers and cookies) is supplied by this harness.
const {readFileSync,mkdtempSync,rmSync}=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const ts=require('typescript')
const {randomBytes}=require('node:crypto')
const root=mkdtempSync(path.join(require('node:os').tmpdir(),'verba-onboard-'))
Object.assign(process.env,{VERBA_DATA_DIR:root,VERBA_AUTH_SECRET:randomBytes(32).toString('hex'),
 VERBA_REQUIRE_AUTH:'true',VERBA_ONBOARDING:'true',VERBA_DEFAULT_API_KEY:''})
const jar=new Map()
let headers
const modules=new Map()
function load(file){
 const f=path.resolve(file)
 if(modules.has(f))return modules.get(f)
 if(f.endsWith('.json'))return require(f)
 const mod={exports:{}}
 modules.set(f,mod.exports)
 const src=ts.transpileModule(readFileSync(f+'.ts','utf8'),{compilerOptions:{
  module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true
 }}).outputText
 const imported=name=>{
  if(name==='next/headers')return {cookies:async()=>({get:key=>jar.has(key)?{value:jar.get(key)}:undefined,set:(key,v)=>jar.set(key,v),delete:key=>jar.delete(key)}),headers:async()=>headers}
  if(name.startsWith('@/'))return load('src/'+name.slice(2))
  if(name.startsWith('.'))return load(path.join(path.dirname(f),name))
  return require(name)
 }
 new Function('exports','require','module',src)(mod.exports,imported,mod)
 return mod.exports
}
async function call(route,data,id=0,method='POST'){
 headers=new Headers({'Content-Type':'application/json','X-Verba-Form':'1','X-Verba-Account':String(id)})
 const request=new Request('http://localhost/api/auth/'+route,{method,headers,body:JSON.stringify(data)})
 return load('src/app/api/auth/'+route+'/route')[method](request)
}
async function run(){
 const {getAuthDb,getDb,runWithUserDbId,getRawSettings,getActiveWordbook}=load('src/lib/db')
 const {getCurrentUser,hashPassword}=load('src/lib/auth')
 const {identity}=load('src/lib/enrollment')
 const auth=getAuthDb()
 const password=randomBytes(12).toString('hex')
 auth.prepare("INSERT INTO users(username,password_hash,display_name,role) VALUES(?,?,?,?)").run('old-account',hashPassword(password),'旧用户','user')
 const plan={name:'Alex_9',level:'B2',goal:'exam',exam:'ielts',book:'ielts',count:15}
 assert.equal((await call('onboard',plan)).status,400)
 const {NextRequest}=require('next/server')
 const welcome=load('src/app/welcome/route')
 const entry=await welcome.GET(new NextRequest('http://localhost/welcome'))
 assert.equal(entry.status,200)
 const html=await entry.text()
 assert(html.includes("connect-src 'self'")&&!html.includes('V-DEMO-01'))
 // Run the generated questionnaire's pure renderers against the current catalog.
 const script=html.split('<script>')[1].split('</script>')[0]
 const setup=script.slice(script.indexOf('const $=selector'),script.indexOf('function backdrop()'))
 const questionnaire=new Function('draft','matchMedia','location','sessionStorage','document',
   setup+';return {state,ability,goals,plan,currentBook,counts,tests}')
 const render=draft=>questionnaire(draft,()=>({matches:true}),{pathname:'/welcome',search:''},
   {getItem:()=>JSON.stringify(draft)},{querySelector:()=>null})
 const ui=render({name:'Alex',goal:'daily',level:'A2',count:10})
 assert.equal((ui.ability().match(/class="facet"/g)||[]).length,6)
 assert.equal((ui.goals().match(/class="scene"/g)||[]).length,3)
 assert.equal(ui.currentBook().tag,'spoken')
 assert(ui.plan().includes('73 天')&&!ui.plan().includes('不创建真实账号'))
 ui.state.goal='general'
 assert.equal(ui.currentBook().tag,'ngsl')
 assert(ui.plan().includes('281 天'))
 ui.state.goal='exam'
 for(const exam of Object.keys(ui.tests)){
   ui.state.exam=exam
   assert.equal(ui.currentBook().tag,exam)
 }
 const sizes=load('src/lib/ecdict').catalogCounts()
 for(const [tag,n] of Object.entries(ui.counts))assert.equal(sizes[tag],n,tag)
 const oldDraft=render({page:'plan',goal:'read',level:'B2'})
 assert.equal(oldDraft.state.goal,'general')
 assert.equal(oldDraft.currentBook().tag,'nawl')
 assert.equal(render({goal:'work',book:'cet4'}).currentBook().tag,'cet4')
 const ticket=entry.cookies.get('verba_start').value
 assert(entry.cookies.get('verba_start').httpOnly)
 const guest=await welcome.GET(new NextRequest('http://localhost/welcome?sample=1'))
 assert(!(await guest.text()).includes("connect-src 'self'"))
 assert.equal(auth.prepare('SELECT COUNT(*) n FROM users').get().n,1)
 assert.equal((await call('register',{username:'other',password})).status,403)
 jar.set('verba_start',ticket)
 for(const bad of [{name:'小林'},{count:0},{book:'invalid'},{exam:''},{level:'unknown'}])
  assert.equal((await call('onboard',{...plan,...bad})).status,400)
 assert.equal((await call('onboard',plan)).status,200)
 const first=await getCurrentUser()
 assert.equal(first.id,2);assert.equal(first.role,'user')
 assert.equal(identity(first.id).passwordSet,false)
 assert.equal((await welcome.GET(new NextRequest('http://localhost/welcome'))).status,303)
 const ai=load('src/lib/ai-usage')
 assert.equal(ai.effectiveTokenLimitForAccount(first.id,ai.DEFAULT_QUOTA_CONFIG),20000)
 const firstToken=jar.get('verba_session')
 jar.clear();jar.set('verba_start',ticket)
 assert.equal((await call('onboard',plan)).status,200)
 assert.equal((await getCurrentUser()).id,first.id)
 await runWithUserDbId(first.id,async()=>{
   assert.equal(getRawSettings().dailyWordGoal,15)
   const tasks=load('src/lib/study').plan()
   assert.equal(tasks.target,15)
   assert(tasks.queue.learn.length>0)
   assert.equal(getRawSettings().englishLevel,'B2')
   assert.equal(getRawSettings().learningGoal,'留学备考')
   assert.equal(getActiveWordbook().catalogTag,'ielts')
   assert.equal(getDb().prepare("SELECT count(*) as n FROM wordbooks WHERE catalog_tag='ielts'").get().n,1)
 })
 assert.equal((await call('protect',{action:'tour',phase:'read'},first.id)).status,200)
 await call('protect',{action:'tour',phase:'study'},first.id)
 assert.equal(identity(first.id).phase,'read')
 auth.prepare('UPDATE login_sessions SET last_seen=? WHERE user_id=?').run(Date.now()-8*86400000,first.id)
 assert.equal((await getCurrentUser()).id,first.id)
 assert.equal((await call('protect',{action:'code'},3)).status,401)
 const {code}=await (await call('protect',{action:'code'},first.id)).json()
 assert(code)
 assert.equal((await call('protect',{action:'password',password},first.id)).status,200)
 assert.equal((await call('protect',{action:'password',password},first.id)).status,409)
 assert.equal((await call('protect',{action:'code',password:'wrong'},first.id)).status,400)
 assert.equal((await call('profile',{displayName:'中文'},first.id,'PUT')).status,400)
 assert.equal(ai.effectiveTokenLimitForAccount(first.id,ai.DEFAULT_QUOTA_CONFIG),150000)
 const session=jar.get('verba_session')
 jar.set('verba_session',firstToken);assert.equal(await getCurrentUser(),null)
 jar.clear()
 const updated=randomBytes(12).toString('hex')
 assert.equal((await call('recover',{code,password:updated})).status,200)
 assert.equal((await call('recover',{code,password:updated})).status,400)
 jar.set('verba_session',session);assert.equal(await getCurrentUser(),null)
 assert.equal((await call('login',{username:first.username,password:updated})).status,200)
 assert.equal((await call('logout',{},first.id)).status,200)
 jar.set('verba_start',randomBytes(24).toString('hex'))
 assert.equal((await call('onboard',{...plan,level:'unsure',goal:'work',book:'spoken'})).status,200)
 const other=await getCurrentUser()
 assert.notEqual(other.id,first.id);assert.notEqual(other.username,first.username)
 const priorSession=jar.get('verba_session')
 auth.prepare('UPDATE login_sessions SET expires=0 WHERE user_id=?').run(other.id)
 assert.equal(await getCurrentUser(),null)
 assert(priorSession)
 jar.clear()
 for(let n=1;n<=28;n++){
  const id=auth.prepare("INSERT INTO users(username,password_hash) VALUES(?,?)").run('reserved'+n,'!').lastInsertRowid
  auth.prepare("INSERT INTO first_use(user_id,signature,started) VALUES(?,'placeholder',?)").run(id,Date.now())
 }
 jar.set('verba_start',randomBytes(24).toString('hex'))
 assert.equal((await call('onboard',plan)).status,429)
 assert.equal((await call('login',{username:'old-account',password})).status,200)
 assert.equal((await getCurrentUser()).displayName,'旧用户')
 auth.prepare("UPDATE login_sessions SET last_seen=? WHERE user_id=1").run(Date.now()-8*86400000)
 assert.equal(await getCurrentUser(),null)
 console.log('PASS: independent accounts, plan, retry, protection, recovery, old login')
}
run().finally(()=>{for(const db of global.__verbaUserDbs?.values()||[])db.close();global.__verbaDb?.close();rmSync(root,{recursive:true,force:true})})
