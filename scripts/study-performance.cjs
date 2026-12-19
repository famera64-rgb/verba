// Run from a built checkout. Optionally pass --baseline for an older full-plan API.
// Uses disposable local data and public word lists only. No external API calls.
const {spawn}=require("node:child_process");
const {DatabaseSync}=require("node:sqlite");
const {mkdtempSync,rmSync,readFileSync,statSync}=require("node:fs");
const {once}=require("node:events");
const {createServer}=require("node:net");
const {gzipSync}=require("node:zlib");
const {resolve}=require("node:path");
const {tmpdir}=require("node:os");
const assert=require("node:assert/strict");
const ts=require("typescript");
const baseline=process.argv.includes("--baseline");
require.extensions[".ts"]=(mod,path)=>mod._compile(ts.transpileModule(readFileSync(path,"utf8"),
  {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,path);
const {StudyOutbox,remaining}=require("../src/lib/study-outbox.ts");
const {applyAnswer,knownWindow}=require("../src/lib/study-wire.ts");
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
class Store extends Map {
  get length(){return this.size}
  key(i){return [...this.keys()][i]}
  getItem(k){return this.get(k)??null}
  setItem(k,v){this.set(k,v)}
  removeItem(k){this.delete(k)}
}
async function waitFor(box,phase){
  for(let i=0;i<200;i++){
    if(box.read().phase===phase)return;
    await sleep(20);
  }
  assert.fail("Expected "+phase+" got "+box.read().phase);
}

async function run(){
  const dir=mkdtempSync(resolve(tmpdir(),"verba-speed-"));
  const socket=createServer();
  socket.listen(0,"127.0.0.1");
  await once(socket,"listening");
  const port=socket.address().port;
  socket.close();
  const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",String(port)],{
    stdio:["ignore","pipe","inherit"],
    env:{...process.env,VERBA_LOCAL_ONLY:"true",VERBA_DATA_DIR:dir,VERBA_REQUIRE_AUTH:"false",VERBA_DEFAULT_API_KEY:"",VERBA_PREPARE_SPEECH:"false"},
  });
  let db;
  try{
    await new Promise((ok,fail)=>{
      const timer=setTimeout(()=>fail(Error("startup")),20000);
      server.stdout.on("data",b=>{if(String(b).includes("Ready")){clearTimeout(timer);ok()}});
    });
    const origin="http://127.0.0.1:"+port;
    const html=await (await fetch(origin)).text();
    const files=[...new Set([...html.matchAll(/\/_next\/static\/chunks\/[\w.-]+\.js/g)].map(m=>m[0]))];
    assert(files.length);
    let js=0;
    for(const f of files)js+=gzipSync(readFileSync(".next"+f.slice(6))).length;
    const avatars=baseline?["anna","sara","lukas","jordan"].map(x=>"/avatars/"+x+".jpg"):JSON.parse(readFileSync("src/lib/avatar-preload.json","utf8"));
    let avatarBytes=0;
    for(const path of avatars){
      avatarBytes+=statSync("public"+path).size;
      const res=await fetch(origin+path);
      assert.equal(res.status,200);
      if(!baseline)assert.match(res.headers.get("cache-control"),/immutable/);
      await res.arrayBuffer();
    }
    async function request(path,body,protocol="",status=200,owner="0"){
      const start=performance.now();
      const res=await fetch(origin+"/api/"+path,{
        method:body?(path==="settings"?"PUT":"POST"):"GET",
        headers:{"Content-Type":"application/json","X-Study-Zone":"Asia/Shanghai","X-Verba-Account":owner,"X-Study-Reply":protocol},
        body:JSON.stringify(body)
      });
      const bytes=Buffer.from(await res.arrayBuffer());
      const ms=performance.now()-start;
      assert.equal(res.status,status,path+" "+res.status);
      return {data:JSON.parse(bytes),ms,raw:bytes.length,zip:gzipSync(bytes).length};
    }
    await request("settings",{reviewLimit:100,reviewMode:"spelling"});
    await request("wordbooks/import",{presetTag:"ky",setActive:true},"",201);
    db=new DatabaseSync(resolve(dir,"verba.db"));
    db.exec("DELETE FROM study_days; UPDATE words SET status='fuzzy',next_review_at='2020-01-01' WHERE id IN (SELECT id FROM words ORDER BY id DESC LIMIT 100)");
    let p=(await request("study")).data;
    const books=await request("wordbooks");
    const list=await request("vocab?wordbookId=active");
    const first=baseline?list:await request("vocab?wordbookId=active&mode=first");
    if(!baseline){
      const {rest,words}=first.data;
      const ids=[...words.map(w=>w.id),...Object.values(rest).flat()];
      assert.equal(ids.length,list.data.words.length);
      assert.deepEqual(new Set(ids),new Set(list.data.words.map(w=>w.id)));
      const batch=rest.new.slice(0,100);
      const page=await request("vocab?wordbookId=active&mode=page&ids="+batch.join(","));
      assert.deepEqual(page.data.words.map(w=>w.id),batch);
      await request("vocab?wordbookId=active&mode=page&ids="+Array(102).fill(1).join(","),undefined,"",400);
    }
    const make=(op="answer")=>({op,kind:"review",day:p.day,version:p.version,
      parent:p.head,generation:p.generation,bookId:p.bookId,token:crypto.randomUUID(),
      ...(op==="answer"?{id:p.queue.review[0].id,attempt:{mode:"spelling",errors:0,hint:0}}:{})});
    p=(await request("study",make("start"))).data;
    if(!baseline)await request("study",{...make(),token:p.head},"",409);
    const measurements=[];
    for(let i=1;i<=40;i++){
      const a=make();
      if(!baseline)a.known=knownWindow(p);
      const {data,ms,raw,zip}=await request("study",a,baseline?"":"patch-v1");
      p=baseline?data:applyAnswer(p,a,data.patch);
      assert.equal(p.review,i);
      measurements.push({ms,raw,zip});
    }
    const times=measurements.map(x=>x.ms).sort((a,b)=>a-b);
    assert.deepEqual(JSON.parse(JSON.stringify(p)),(await request("study")).data);
    const report={baseline,js,avatarBytes,words:list.data.words.length,metadataZip:books.zip,
      listZip:list.zip,listMs:list.ms,firstZip:first.zip,firstMs:first.ms,firstWords:first.data.words.length,median:times[19],p95:times[37],last:measurements.at(-1),
      allRaw:measurements.reduce((s,m)=>s+m.raw,0),allZip:measurements.reduce((s,m)=>s+m.zip,0)};
    console.log(JSON.stringify(report));
    if(baseline)return;
    const store=new Store();
    const send=async(a,compact,signal)=>fetch(origin+"/api/study",{method:"POST",signal,headers:{
      "Content-Type":"application/json","X-Verba-Account":"0","X-Study-Reply":compact?"patch-v1":"full-v1"
    },body:JSON.stringify(a)});
    const accept=next=>{p=next};
    const boxWith=post=>new StudyOutbox(0,store,post,accept);
    const insert=(box,i=0)=>box.enqueue(p,{kind:"review",id:p.queue.review[i].id,attempt:{mode:"spelling",errors:0,hint:0}},crypto.randomUUID());
    // Server commits, first response disappears. A fresh instance can resume.
    let lost;
    const one=boxWith(async(...args)=>{lost=args[0];await send(...args);throw Error("lost reply")});
    one.start(); assert(insert(one)); await waitFor(one,"offline");one.stop();
    assert.equal(store.size,1);
    const other=new StudyOutbox(2,store,()=>assert.fail("wrong owner"),accept);
    other.start();assert.equal(other.read().items.length,0);other.stop();
    await request("study",lost,"full-v1",401,"2");
    const two=boxWith(send);two.start();await waitFor(two,"ready");
    assert.equal(p.review,41);assert.equal(store.size,0);
    // A slow connection: visible next ID must be available before the receipt.
    const slow=boxWith(async(...args)=>{await sleep(250);return send(...args)});
    slow.start();
    const start=performance.now(),target=p.queue.review[1].id;
    assert(insert(slow));
    assert.equal(remaining(p.queue.review,slow.read().items,false)[0].id,target);
    const visible=performance.now()-start;
    assert(visible<100);
    assert(!insert(slow));
    await waitFor(slow,"ready");
    console.log("250ms delayed reply, next ID ready / committed ms",visible,performance.now()-start);
    assert.equal(p.review,42);
    await request("study",lost,"full-v1");
    await request("study",{...lost,id:p.queue.review[0].id},"",409);
    assert.equal((await request("study")).data.review,42);
    const offline=boxWith(async()=>{throw Error("offline")});
    offline.start();for(let i=0;i<12;i++)assert(insert(offline,i));
    await waitFor(offline,"offline");offline.stop();
    assert.equal(store.size,12);
    const recovered=boxWith(send);recovered.start();await waitFor(recovered,"ready");
    assert.equal(p.review,54);assert.equal(store.size,0);
    const race=make();
    await Promise.all([request("study",race),request("study",race)]);
    const stale=boxWith(send);stale.start();assert(insert(stale));
    await waitFor(stale,"conflict");assert.equal(p.review,55);assert.equal(store.size,1);
    stale.discardConflict(stale.read().items);assert.equal(store.size,0);
    const independent=make();
    const rejected={...independent,token:"branch-a"};
    const child={...make(),parent:rejected.token,version:rejected.version+1};
    independent.token="branch-b";
    for(const a of [rejected,child,independent])store.setItem("verba:study:v1:0:"+a.token,JSON.stringify(a));
    const split=boxWith(async()=>Response.json({},{status:409}));
    split.start();await waitFor(split,"conflict");
    split.discardConflict(split.read().items);await waitFor(split,"conflict");
    assert.deepEqual(split.read().items,[independent]);
    split.discardConflict(split.read().items);assert.equal(store.size,0);split.stop();
    const dated=make();dated.day="2001-01-01";await request("study",dated,"",409);
    const preRestore=make();
    const backup=(await request("backup")).data;
    const restore=await fetch(origin+"/api/backup",{method:"POST",headers:{"Content-Type":"application/json","X-Restore":"replace","X-Verba-Account":"0"},body:JSON.stringify(backup)});
    assert.equal(restore.status,200);
    await request("study",preRestore,"",409);
    assert.equal((await request("study")).data.review,55);
    assert.equal(db.prepare("SELECT sum(words_reviewed) n FROM daily_logs").get().n,55);
    const full=new Store();full.setItem=()=>{throw Error("quota")};
    const noSpace=new StudyOutbox(0,full,()=>assert.fail("no durable record"),accept);
    noSpace.start();assert(!insert(noSpace));assert.equal(noSpace.read().phase,"storage");
    console.log("PASS: lost ACK, refresh, owner mismatch, replay, 12 offline, concurrent writes, conflict, day, restore, quota");
  }finally{
    db?.close();
    if(server.exitCode===null){const exited=once(server,"exit");server.kill();await exited}
    rmSync(dir,{recursive:true,force:true});
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
