// After npm run build. No external model, personal database or microphone required.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { resolve } from "node:path";
import { once } from "node:events";
import { DatabaseSync } from "node:sqlite";

const dir = mkdtempSync(resolve(".next", "test-tasks-"));
const gate = Promise.withResolvers();
const started = Promise.withResolvers();
const firstFeedback = Promise.withResolvers();
const readingGate = Promise.withResolvers();
let streams = 0;
let practiceAttempts = 0;
let failedAttempts = 0;
let calls = 0;
let translations = 0;
const translating = Promise.withResolvers(),
  translated = Promise.withResolvers();
const exampleStarted=Promise.withResolvers(), exampleRelease=Promise.withResolvers();
let vocabAttempts=0;
let exampleCalls=0;
const mock = createServer(async (req, res) => {
  let text = "";
  for await (const chunk of req) text += chunk;
  const body = JSON.parse(text);
  const instruction=body.messages[0].content;
  if(instruction.includes("Start the session with one crisp")||instruction.includes("Mode: daily_vocab")||
     instruction.startsWith("Return JSON only. Level")){
    const input=body.messages.at(-1).content;
    let value;
    if(instruction.includes("Start the session"))value={opener:"Would you trust a new minister?",openerZh:"你会信任新部长吗？"};
    else if(instruction.startsWith("Return JSON only.")){
      value={replyZh:"你需要什么证据？",corrected:input,grammarNotes:[],suggestedReply:"I would need evidence.",suggestedReplyZh:"我需要证据。"};
    }else{
      vocabAttempts++;
      assert.match(body.messages.at(-2).content,/minister/);
      value=input.startsWith("broken")?{}:vocabAttempts===3 ?
        {reply:"I'm doing great, thanks for asking! What would you like to talk about today?"}:
        {reply:"Trust takes time. What evidence would you need?",feedback:{suggestedReply:"I would look at his record."}};
    }
    res.writeHead(200,{"Content-Type":"application/json"});
    res.end(JSON.stringify({choices:[{finish_reason:"stop",message:{content:JSON.stringify(value)}}]}));
    return;
  }
  if(body.messages[0].content.includes("exact target word")){
    const n=++exampleCalls;
    if(n===1){exampleStarted.resolve();await exampleRelease.promise;}
    const en=["I will apply tomorrow.","Can we apply now?","These terms apply here.","Missing token.","You may apply online."][n-1];
    res.writeHead(200,{"Content-Type":"application/json"});
    res.end(JSON.stringify({choices:[{finish_reason:"stop",message:{content:JSON.stringify({en,zh:"本地测试译文"})}}]}));
    return;
  }
  if (body.messages[0].content.startsWith('Translate every entry in "lines"')) {
    translations++;
    translating.resolve();
    await translated.promise;
    const payload = JSON.parse(body.messages.at(-1).content);
    const items = Array.isArray(payload) ? payload : payload.lines;
    const lines = items.map(({ id, text }) => ({ id, zh: "译文" + text })).reverse();
    if (items.some((item) => item.text === "Incomplete")) lines.pop();
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ lines }) } }] }));
    return;
  }
  if (!body.stream && body.messages.at(-1).content.startsWith("read aloud")) {
    assert.match(body.messages.at(-1).content, /feedback\.suggestedReply/);
    const fail = body.messages.at(-1).content.startsWith("read aloud fail");
    if (fail || ++practiceAttempts === 1) {
      if (fail) failedAttempts++;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ choices: [{ finish_reason: "stop", message: {
        content: fail ? '{"reply":"Question?"}' : " ".repeat(102),
      } }] }));
      return;
    }
    assert.ok(body.messages[0].content.includes("suggestedReply"));
    assert.ok(body.messages[0].content.includes("nativeAlternatives"));
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                reply: "What next?",
                replyZh: "然后呢？",
                feedback: { suggestedReply: "Let's continue.", corrected:"Read aloud.", grammarNotes:[] },
              }),
            },
          },
        ],
      }),
    );
    return;
  }
  if (body.stream && body.messages.at(-1).content.startsWith("reader-")) {
    const test = body.messages.at(-1).content;
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    const write = (content, finish_reason = null) =>
      res.write(
        "data: " +
          JSON.stringify({ choices: [{ index: 0, delta: { content }, finish_reason }] }) +
          "\n\n",
      );
    write("第一段");
    if (test === "reader-normal") await readingGate.promise;
    if (test !== "reader-cut") write("回答", "stop");
    res.end("data: [DONE]\n\n");
    return;
  }
  if (body.stream) {
    const seq = ++streams;
    const input = body.messages.at(-1).content.split("\n\n[Output only")[0];
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    const send = (content) =>
      res.write("data: " + JSON.stringify({ choices: [{ index: 0, delta: { content } }] }) + "\n\n");
    const data = JSON.stringify({
      reply: 'He said "hi" ' + seq,
      replyZh: "你好",
      feedback: { corrected: input, grammarNotes: [], usedTargetWords: [] },
    });
    const split = data.indexOf('"feedback"');
    send(data.slice(0, 13));
    send(data.slice(13, split));
    if (seq === 1) await firstFeedback.promise;
    if (seq !== 3) send(data.slice(split));
    res.end("data: [DONE]\n\n");
    return;
  }
  calls++;
  started.resolve();
  await gate.promise;
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      choices: [
        {
          message: {
            content: JSON.stringify({
              title: "Task test",
              titleZh: "双语测试",
              paragraphs: [
                [{ en: "One result.", zh: "一个结果。" }],
                [{ en: "Second.", zh: "第二句。" }],
              ],
            }),
          },
        },
      ],
    }),
  );
});
mock.listen(0, "127.0.0.1");
await once(mock, "listening");
const socket = createServer();
socket.listen(0, "127.0.0.1");
await once(socket, "listening");
const port = socket.address().port;
socket.close();
const proc = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
  {
    stdio: ["ignore", "pipe", "inherit"],
    env: {
      ...process.env,
      VERBA_DATA_DIR: dir,
      VERBA_REQUIRE_AUTH: "true",
      VERBA_AUTH_SECRET: crypto.randomUUID(),
      VERBA_DEFAULT_API_KEY: "local-test",
      VERBA_DEFAULT_BASE_URL: "http://127.0.0.1:" + mock.address().port + "/v1",
    },
  },
);
const api = (cookie, path, body, id, method = body ? "POST" : "GET") =>
  fetch("http://127.0.0.1:" + port + "/api/" + path, {
    method,
    headers: { cookie, "Content-Type": "application/json", ...(id ? { "X-Task-Id": id } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
async function user(username) {
  const r = await api("", "auth/register", { username, password: crypto.randomUUID() });
  assert.ok(r.ok);
  return r.headers.get("set-cookie").split(";")[0];
}
const tasks = async (cookie) => (await (await api(cookie, "tasks")).json()).tasks;
const timeout = setTimeout(() => {
  proc.kill();
  process.exit(1);
}, 30000);
try {
  await new Promise((ok) =>
    proc.stdout.on("data", (b) => {
      if (String(b).includes("Ready")) ok();
    }),
  );
  assert.equal((await api("", "tasks")).status, 401);
  const a = await user("test_a"),
    b = await user("test_b");
  const id = crypto.randomUUID(),
    path = "articles/generate";
  const pending = api(a, path, { words: ["test"] }, id);
  await started.promise;
  assert.equal((await tasks(a))[0].state, "running");
  assert.deepEqual(await tasks(b), []);
  assert.equal((await api(a, path, {}, id)).status, 409);
  assert.equal((await api(a, path, {}, crypto.randomUUID())).status, 409);
  assert.equal((await api(a, "backup", { version: 1, words: [] })).status, 409);
  gate.resolve();
  const result = await pending;
  assert.equal(result.status, 201);
  const article = (await result.json()).article;
  assert.equal(article.content, "One result.\n\nSecond.");
  assert.equal(article.translation.paragraphs[1][0].zh, "第二句。");
  assert.deepEqual(await tasks(a), [{ id, kind: "article", state: "done", target: String(article.id) }]);
  await api(b, "tasks", { ids: [id] }, undefined, "PATCH");
  assert.equal((await tasks(a)).length, 1);
  await api(a, "tasks", { ids: [id] }, undefined, "PATCH");
  assert.deepEqual(await tasks(a), []);
  assert.equal((await api(a, path, {}, id)).status, 409);
  assert.equal(calls, 1);
  const db = new DatabaseSync(resolve(dir, "verba.db"));
  db.exec("UPDATE background_tasks SET started=started-360000,seen=0,state='running'");
  assert.equal((await tasks(a))[0].state, "unknown");
  const ask = (question) =>
    fetch("http://127.0.0.1:" + port + "/api/grammar/ask", {
      method: "POST",
      headers: { cookie: a, Accept: "application/x-ndjson", "Content-Type": "application/json" },
      body: JSON.stringify({ articleId: article.id, question }),
    });
  const firstAnswer = await ask("reader-normal");
  const stream = firstAnswer.body.pipeThrough(new TextDecoderStream()).getReader();
  const start = (await stream.read()).value;
  assert.match(start, /第一段/);
  assert.equal((await ask("reader-normal")).status, 409);
  assert.equal(
    db.prepare("SELECT count(*) n FROM sentence_notes WHERE article_id=?").get(article.id).n,
    0,
  );
  readingGate.resolve();
  let events = start;
  for (;;) {
    const next = await stream.read();
    if (next.done) break;
    events += next.value;
  }
  const last = JSON.parse(events.trim().split("\n").at(-1));
  assert.equal(last.result.note.chatHistory.at(-1).content, "第一段回答");
  const cut = await (await ask("reader-cut")).text();
  assert.match(cut, /回答中断/);
  assert.equal(
    JSON.parse(
      db.prepare("SELECT chat_history_json FROM sentence_notes WHERE article_id=?").get(article.id)
        .chat_history_json,
    ).length,
    2,
  );
  console.log(
    "PASS · reading deltas before completion, duplicate rejection, incomplete answer discarded",
  );
  const session = (
    await (
      await api(a, "speaking/sessions", {
        mode: "free",
        practiceMode: "free",
        targetWords: [],
        topic: "Open Free Chat · Anything on Your Mind",
      })
    ).json()
  ).session;
  const conversation = "speaking/sessions/" + session.id;
  async function sendTurn(content) {
    const res = await api(
      a,
      conversation + "/turn",
      { content, practiceMode: "free", voiceInput:content!=="third" },
      crypto.randomUUID(),
    );
    const data = await res.json();
    assert.equal(res.status, 200, JSON.stringify(data));
    return data;
  }
  async function checkTurn(message, expected) {
    const path = conversation + "?coach=" + message.id;
    for (let i = 0; i < 80; i++) {
      const saved = (await (await api(a, path)).json()).messages[0];
      if (saved.coachState !== "pending") {
        assert.equal(saved.feedback?.corrected ?? saved.coachState, expected);
        return;
      }
      await new Promise((r) => setTimeout(r, 40));
    }
    assert.fail("feedback did not settle");
  }
  const first = await sendTurn("first");
  assert.equal(first.userMessage.coachState, "pending");
  assert.equal(first.assistantMessage.content, 'He said "hi" 1');
  assert.equal((await api(a, "backup", { version: 1, words: [] })).status, 409);
  const second = await sendTurn("second");
  await checkTurn(second.userMessage, "second");
  for(const turn of [first,second]){
    const m=turn.userMessage;
    assert.equal(m.feedback.reading.reference,m.content);
    const scored=await api(a,"speaking/pronunciation",{messageId:m.id,attemptId:"demo",refText:m.content,transcript:m.content});
    assert.equal(scored.status,200);
  }
  firstFeedback.resolve();
  await checkTurn(first.userMessage, "first");
  const third = await sendTurn("third");
  await checkTurn(third.userMessage, "failed");
  assert.equal(streams, 3);
  const saved = (await (await api(a, conversation)).json()).messages;
  for(const m of saved.filter(m=>m.role==="user").slice(0,2)){
    assert.equal(m.feedback.analysisMode,"expression");
    assert.equal(m.feedback.reading.attempts.length,1);
  }
  assert.equal(saved.filter((m) => m.role === "user").length, 3);
  assert.equal(saved.at(-1).content, third.assistantMessage.content);
  console.log("PASS · early reply, overlapping feedback, recovery and truncated response");
  for (const [topic, scripted] of [
    ["Open Free Chat · Anything on Your Mind", false],
    ["Ordering a coffee at a cozy neighborhood café", true],
  ]) {
    const created = await (
      await api(a, "speaking/sessions", {
        mode: "free",
        topic,
        practiceMode: "practice",
        targetWords: [],
      })
    ).json();
    const turnPath = "speaking/sessions/" + created.session.id + "/turn";
    if(scripted){
      for(const content of ["I like movies","Hi! Can I have an iced tea, please?"]){
        assert.equal((await api(a,turnPath,{practiceMode:"free",content,step:0,voiceInput:true})).status,422);
      }
    }
    const next = await (
      await api(a, "speaking/sessions/" + created.session.id + "/turn", {
        practiceMode: "practice",
        content: scripted ? "Hi! Can I have an iced latte, please?" : "read aloud",
        step:0,voiceInput:true,reference:"Tell me about your holiday.",
      })
    ).json();
    assert.ok(next.userMessage.feedback.suggestedReply);
    assert.equal(next.userMessage.feedback.suggestedReply === "Let's continue.", !scripted);
    assert.equal(next.userMessage.coachState, undefined);
    assert.equal(next.userMessage.feedback.analysisMode,scripted?"repeat":"expression");
    if(!scripted)assert.equal(next.userMessage.feedback.reading.reference,"read aloud");
    if(scripted){
      const refText=next.userMessage.feedback.reading.reference;
      assert.equal(next.userMessage.feedback.reading.step,1);
      assert.equal((await api(a,turnPath,{content:refText,voiceInput:true,step:0})).status,409);
      for(const attemptId of ["one","two","two"]){
        const response=await api(a,"speaking/pronunciation",{refText,transcript:refText,attemptId,messageId:next.userMessage.id});
        assert.equal(response.status,200);
      }
      const history=(await (await api(a,"speaking/sessions/"+created.session.id)).json()).messages;
      assert.equal(history.find(m=>m.id===next.userMessage.id).feedback.reading.attempts.length,2);
      console.log("PASS · strict script gate, stale step and reading history");
    }
    if (!scripted) {
      assert.equal(practiceAttempts, 2);
      const path = "speaking/sessions/" + created.session.id;
      const failed = await api(a, path + "/turn", { practiceMode: "practice", content: "read aloud fail" });
      assert.equal(failed.status, 500);
      assert.match((await failed.json()).error, /排查编号 [a-f0-9-]+/);
      assert.equal(failedAttempts, 2);
      const saved = (await (await api(a, path)).json()).messages;
      assert.deepEqual(saved.filter(m => m.role === "user").map(m => m.content), ["read aloud"]);
      console.log("PASS · blank recovery, missing example, bounded retry and single save");
    }
  }
  assert.equal(streams, 3);
  assert.equal(calls, 1);
  const vocab=await (await api(a,"speaking/sessions",{mode:"daily_vocab",targetWords:["trust","minister"],personaId:"lukas",practiceMode:"practice"})).json();
  const sessionPath="speaking/sessions/"+vocab.session.id;
  const submit=body=>api(a,sessionPath+"/turn",body);
  const request={content:"Trust takes time.",turnId:crypto.randomUUID(),generation:"initial",parent:vocab.messages.at(-1).id};
  assert.equal((await submit({...request,content:"broken"})).status,500);
  assert.equal((await (await api(a,sessionPath)).json()).messages.length,vocab.messages.length);
  const reply=await (await submit(request)).json();
  assert.match(reply.assistantMessage.content,/evidence/);
  assert.equal(reply.userMessage.feedback.analysisMode,"incomplete");
  assert.equal(vocabAttempts,4);
  const upload=async(token)=>{
    const form=new FormData();
    form.append("messageId",String(reply.userMessage.id));
    form.append("turnId",token);
    form.append("audio",new Blob([Buffer.from("1a45dfa301020304","hex")],{type:"audio/webm"}),"example.webm");
    return fetch("http://127.0.0.1:"+port+"/api/speaking/audio",{method:"POST",headers:{cookie:a},body:form});
  };
  assert.equal((await upload(crypto.randomUUID())).status,409);
  const audio=(await (await upload(request.turnId)).json()).audioUrl;
  assert.ok(audio);
  assert.equal((await (await upload(request.turnId)).json()).audioUrl,audio);
  const repeat=await (await submit(request)).json();
  assert.equal(repeat.userMessage.audioUrl,audio);
  assert.equal(repeat.replayed,true);
  assert.equal(repeat.userMessage.id,reply.userMessage.id);
  assert.equal((await submit({...request,content:"tampered"})).status,409);
  assert.equal((await submit({...request,turnId:crypto.randomUUID()})).status,409);
  assert.equal((await submit({...request,generation:"old"})).status,409);
  assert.equal((await api(b,sessionPath+"/turn",request)).status,404);
  assert.equal((await submit({repair:"analysis",messageId:reply.userMessage.id})).status,200);
  assert.equal((await submit({repair:"translation",messageId:reply.assistantMessage.id})).status,200);
  const history=(await (await api(a,sessionPath)).json()).messages;
  assert.equal(history.length,vocab.messages.length+2);
  assert.equal(history.at(-1).replyZh,"你需要什么证据？");
  assert.equal(history.at(-2).feedback.analysisMode,"expression");
  assert.equal(vocabAttempts,4);
  console.log("PASS · vocabulary context, missing reply, safe partial results, independent repair, receipt replay and account isolation");
  const translate = (cookie, articleId) => api(cookie, "articles/translate", { articleId });
  const imported = async (title) =>
    (await (await api(a, "articles", { title, content: "Dr. Park paid $3.50. Why?\nYes." })).json())
      .article;
  const legacy = await imported("Old");
  assert.equal((await translate(b, legacy.id)).status, 404);
  const pendingTranslation = translate(a, legacy.id);
  await translating.promise;
  assert.equal((await translate(a, legacy.id)).status, 409);
  translated.resolve();
  const bilingual = (await (await pendingTranslation).json()).article;
  assert.equal(bilingual.translation.paragraphs[0][0].en, "Dr. Park paid $3.50.");
  assert.equal(bilingual.translation.paragraphs[0][1].zh, "译文Why?");
  assert.equal(bilingual.translation.paragraphs[1][0].zh, "译文Yes.");
  assert.deepEqual(
    (await (await translate(a, legacy.id)).json()).article.translation,
    bilingual.translation,
  );
  assert.equal(translations, 1);
  const invalid = await imported("Incomplete");
  assert.equal((await translate(a, invalid.id)).status, 502);
  assert.equal(
    db.prepare("SELECT translation_json FROM articles WHERE id=?").get(invalid.id).translation_json,
    null,
  );
  const tooLongImport = await api(a, "articles", {
    title: "Too Long",
    content: Array(5001).fill("word").join(" "),
  });
  assert.equal(tooLongImport.status, 400);
  const longEnough = (
    await (
      await api(a, "articles", {
        title: "Long Passage",
        content: Array(3005).fill("word").join(" ") + ".",
      })
    ).json()
  ).article;
  assert.equal((await translate(a, longEnough.id)).status, 400);
  console.log("PASS · 双语生成、句子编号、重复请求、跨账号及译文缺失");
  {
    const old={en:"Old example.",zh:"历史例句。"};
    const add=async cookie=>(await (await api(cookie,"vocab",{word:"apply",meaningZh:"申请",examples:[old]})).json()).word;
    const word=await add(a),other=await add(b);
    const ref=await (await api(a,"vocab/reference?word=apply")).json();
    const [first,second]=["申请","适用"].map(g=>ref.senses.find(s=>s.gloss===g).senseId);
    const endpoint="vocab/"+word.id+"/example";
    const identity={word:word.word,createdAt:word.createdAt};
    const generate=(senseId,count)=>api(a,endpoint,{...identity,senseId,count});
    assert.equal((await generate("wrong",0)).status,400);
    const inFlight=generate(first,0);
    await Promise.race([exampleStarted.promise,inFlight.then(async r=>{throw Error(await r.text())})]);
    assert.equal((await generate(first,0)).status,409);
    assert.equal((await api(a,"backup",{version:1,words:[]})).status,409);
    exampleRelease.resolve();
    assert.equal((await inFlight).status,200);
    assert.equal((await generate(first,1)).status,200);
    assert.equal((await generate(first,2)).status,409);
    assert.equal(exampleCalls,2);
    const third=await (await generate(second,0)).json();
    assert.deepEqual(third.examples.map(e=>e.senseId),[second,first,first,undefined]);
    assert.deepEqual(third.examples[3],old);
    assert.deepEqual((await (await api(b,"vocab/"+other.id)).json()).word.examples,[old]);
    const del=()=>api(a,endpoint,{...identity,index:1,example:third.examples[1]},undefined,"DELETE");
    assert.equal((await del()).status,200);
    assert.equal((await del()).status,409);
    assert.equal((await generate(first,1)).status,502);
    assert.equal((await generate(first,1)).status,200);
    assert.equal(exampleCalls,5);
    console.log("PASS · 个人例句按义限额、并发互斥、失败释放、删除冲突、旧句和账号隔离");
  }
  db.close();
  console.log("PASS · 任务状态、并发去重、恢复互斥、账号隔离、已读与超时核对");
} finally {
  clearTimeout(timeout);
  gate.resolve();
  proc.kill();
  mock.closeAllConnections();
  mock.close();
}
