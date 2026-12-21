import { unzipSync, zipSync } from "fflate";
// Local integration tests only. Build first. All accounts, messages and files use a fresh temporary directory.
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:net";
import { once } from "node:events";
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  rmSync,
  utimesSync,
  renameSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { tmpdir } from "node:os";

const root = mkdtempSync(resolve(tmpdir(), "verba-accounts-"));
const audio = resolve(root, "user-audio");
const key = randomUUID();
const password = randomUUID();
let proc, base;
async function stop() {
  if (!proc || proc.exitCode !== null || proc.signalCode) return;
  const done = once(proc, "exit");
  proc.kill();
  await done;
}
async function start(secret = key) {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  socket.close();
  base = "http://127.0.0.1:" + port;
  proc = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        VERBA_AUTH_SECRET: secret,
        VERBA_DATA_DIR: root,
        VERBA_ECDICT_PATH: resolve(root, "dict.db"),
        VERBA_REQUIRE_AUTH: "true",
        VERBA_DEFAULT_API_KEY: "",
      },
    },
  );
  let errors = "";
  proc.stderr.on("data", (b) => (errors += b));
  await new Promise((ok, fail) => {
    const timeout = setTimeout(() => fail(Error("No readiness signal")), 15000);
    proc.stdout.on("data", (b) => {
      if (secret && String(b).includes("Ready")) {
        clearTimeout(timeout);
        ok();
      }
    });
    proc.once("exit", () => {
      clearTimeout(timeout);
      fail(Error(errors.slice(0, 1800)));
    });
  });
}
const request = (path, cookie = "", data, extra = {}, method = data ? "POST" : "GET") =>
  fetch(base + path, {
    method,
    headers: {
      cookie,
      ...(data instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...extra,
    },
    body: data instanceof FormData || Buffer.isBuffer(data) ? data : JSON.stringify(data),
  });
async function signin(username, mode = "login") {
  const response = await request("/api/auth/" + mode, "", { username, password });
  assert.ok(response.ok);
  const value = response.headers.get("set-cookie");
  assert.match(value, /HttpOnly/i);
  assert.match(value, /Secure/i);
  return value.split(";")[0];
}
async function upload(cookie, id) {
  const data = new FormData();
  data.append("messageId", String(id));
  data.append(
    "audio",
    new Blob([Buffer.from("1a45dfa301020304", "hex")], { type: "audio/webm" }),
    "sample.webm",
  );
  return request("/api/speaking/audio", cookie, data);
}
function seed(file, legacy, ambiguous) {
  const db = new DatabaseSync(file);
  db.exec("INSERT INTO speaking_sessions (id,title) VALUES (1,'fixture')");
  const add = db.prepare(
    "INSERT INTO speaking_messages (id,session_id,role,content,audio_url) VALUES(?,1,'user','test',?)",
  );
  add.run(1, legacy);
  add.run(2, ambiguous);
  db.close();
}
const adminDb = resolve(root, "verba.db");
const dbB = resolve(root, "users", "user_2.db");
const legacy = "1700000000000-123456789abc.webm",
  ambiguous = "1700000000001-123456789abc.webm";
const url = (name) => "/api/speaking/audio?file=" + name;
try {
  const dictionary = new DatabaseSync(resolve(root, "dict.db"));
  dictionary.exec(
    "CREATE TABLE stardict(word TEXT,sw TEXT,translation TEXT,exchange TEXT,collins INTEGER,oxford INTEGER,bnc INTEGER,tag TEXT)",
  );
  for (const word of ["art", "arts", "artistic", "platypus", "go", "went", "take off"]) {
    dictionary
      .prepare("INSERT INTO stardict VALUES(?,?,?,?,1,1,1,'')")
      .run(word, word, "n. " + word, word === "art" ? "s:arts" : word === "go" ? "p:went" : "");
  }
  for(const [word,zh,exchange] of [
    ["maintain","vt. 保持","d:maintained/i:maintaining/p:maintained/3:maintains"],
    ["maintains","v. 保持","0:maintain/1:3"],["maintaining","[化] 维护","0:maintain/1:i"],
    ["maintained","a. 被保持的","0:maintain/1:dp/p:maintained/d:maintained"],
    ["see","v. 看见","p:saw"],["saw","n. 锯子","0:see/1:p/i:sawing/s:saws"],
    ["run","v. 跑","i:running"],["running","n. 赛跑","0:run/1:i/s:runnings"]
  ]) dictionary.prepare("INSERT INTO stardict VALUES(?,?,?,?,1,1,1,'')").run(word,word,zh,exchange);
  dictionary.close();
  await assert.rejects(start(""), /VERBA_AUTH_SECRET/);
  await start();
  const a = await signin("test_owner", "register"),
    b = await signin("test_second", "register");
  const search = async (q, owner = a) =>
    (await (await request("/api/dict/search?q=" + encodeURIComponent(q), owner)).json()).entries;
  for (const word of ["article", "artist", "smart", "heart", "start", "party", "artwork", "artful"]) {
    await request("/api/vocab", a, { word, meaningZh: "测试" });
  }
  const matches = await search(" ART ");
  assert.deepEqual(
    matches.slice(0, 2).map((e) => e.word),
    ["art", "arts"],
  );
  assert.ok(matches.findIndex((e) => e.word === "artist") < matches.findIndex((e) => e.word === "heart"));
  assert.equal((await search("go"))[1].word, "went");
  assert.equal((await search("take off"))[0].word, "take off");
  assert.equal((await search("platypus"))[0].source, "ecdict");
  assert.equal((await request("/api/vocab", a, { word: "art", meaningZh: "艺术测试" })).ok, true);
  const merged = await search("art");
  assert.equal(merged[0].word, "art");
  assert.equal(merged[0].meaningZh, "艺术测试");
  assert.equal(merged[0].inBook, true);
  assert.equal(merged.filter((hit) => hit.word === "art").length, 1);
  assert.equal((await search("艺术测试"))[0].word, "art");
  assert.equal((await search("art", b))[0].source, "ecdict");
  assert.equal(
    (await (await request("/api/vocab/lookup", a, { word: "zzzzmissing" })).json()).notFound,
    true,
  );
  assert.equal((await request("/api/vocab/lookup", a, { word: "art", forceAI: true })).status, 409);
  // Shared memory, isolated membership and atomic batch changes.
  const artId = merged[0].personal.id;
  const firstBook = (await (await request("/api/wordbooks", a)).json()).activeWordbook;
  const library = await (await request("/api/wordbooks", a, { name: "other", setActive: false })).json();
  const otherBook = library.wordbooks.find((book) => book.name === "other");
  const batch = (action, bookId, ids = [artId]) =>
    request("/api/vocab/batch", a, { action, ids, bookId });
  assert.equal((await batch("copy", otherBook.id)).status, 200);
  const { day:editDay, generation } = await (await request("/api/study", a)).json();
  const art = (await (await request("/api/vocab/" + artId, a)).json()).word;
  const mark = {
    action: "mastered", day:editDay, generation, token:globalThis.crypto.randomUUID(),
    targets:[{id:artId,word:art.word,createdAt:art.createdAt,revision:art.memoryRevision}],
  };
  assert.equal((await request("/api/vocab/batch", a, mark)).status, 200);
  assert.equal((await request("/api/vocab/batch", a, mark)).status, 200);
  assert.equal((await request("/api/vocab/batch", a, {...mark, action:"fuzzy"})).status, 409);
  const stats = (await (await request("/api/wordbooks", a)).json()).wordbooks.find(
    (book) => book.id === otherBook.id,
  );
  assert.deepEqual([stats.learnedWords, stats.masteredWords, stats.sharedLearned], [1, 1, 1]);
  assert.equal((await batch("remove", firstBook.id, [artId, 999999])).status, 409);
  const detail = async () => await (await request("/api/vocab/" + artId, a)).json();
  assert.equal((await detail()).books.length, 2);
  assert.equal((await batch("remove", firstBook.id)).status, 200);
  const remaining = await detail();
  assert.equal(remaining.word.status, "mastered");
  assert.deepEqual(
    remaining.books.map((b) => b.id),
    [otherBook.id],
  );
  const destroy = (bookIds) =>
    request("/api/vocab/" + artId, a, { action: "delete-custom", word: "art", bookIds }, {}, "DELETE");
  assert.equal((await destroy([])).status, 409);
  const history = new DatabaseSync(adminDb);
  const day = "2020-01-01";
  try {
    const records = [{ id: artId, kind: "new", previous: { status: "new" } }];
    history
      .prepare("INSERT INTO study_days(day,value) VALUES(?,?)")
      .run(day, JSON.stringify({ version: 4, records }));
    assert.equal((await detail()).studyCount, 1);
    assert.equal((await destroy([otherBook.id])).status, 200);
    const stored = JSON.parse(history.prepare("SELECT value FROM study_days WHERE day=?").get(day).value);
    assert.equal(stored.version, 5);
    assert.deepEqual(stored.records, [{ id: null, kind: "new" }]);
  } finally {
    history.prepare("DELETE FROM study_days WHERE day=?").run(day);
    history.close();
  }
  assert.equal((await request("/api/vocab/" + artId, a)).status, 404);
  const alt = await signin("test_owner");
  assert.equal((await request("/api/dashboard", b)).status, 200);
  assert.equal((await request("/api/auth/logout", alt, {})).status, 200);
  assert.equal((await request("/api/dashboard", alt)).status, 401);
  assert.equal((await request("/api/dashboard", a)).status, 200);
  assert.equal((await request("/api/dashboard", a, undefined, { "X-Verba-Account": "2" })).status, 401);
  await stop();
  const cache = resolve(root, "tts-cache");
  mkdirSync(cache, { recursive: true });
  const expired = resolve(cache, "a".repeat(64) + ".mp3");
  const freshCache = resolve(cache, "b".repeat(64) + ".mp3");
  for (const file of [expired, freshCache, resolve(cache, "keep.mp3")]) writeFileSync(file, "fixture");
  utimesSync(expired, 1, 1);
  const stale = resolve(root, ".restore-Abc123");
  mkdirSync(stale);
  writeFileSync(resolve(stale, "upload"), "fixture");
  utimesSync(stale, 1, 1);
  mkdirSync(audio, { recursive: true });
  for (const file of [legacy, ambiguous]) writeFileSync(resolve(audio, file), "audio fixture");
  seed(adminDb, url(legacy), url(ambiguous));
  seed(dbB, null, url(ambiguous));
  await start();
  assert.equal((await request(url(legacy), a)).status, 200);
  assert.equal((await request(url(legacy), b)).status, 404);
  assert.equal((await request(url(ambiguous), a)).status, 404);
  assert.ok(existsSync(resolve(audio, "unassigned", ambiguous)));
  for (let i = 0; i < 100 && existsSync(expired); i++)
    await new Promise((resolve) => setTimeout(resolve, 25));
  assert.ok(!existsSync(expired) && existsSync(freshCache) && existsSync(resolve(cache, "keep.mp3")));
  assert.ok(!existsSync(stale));
  assert.equal((await upload(b, 999)).status, 404);
  const invalid = new FormData();
  invalid.append("audio", new Blob(["not audio"], { type: "audio/webm" }), "bad.webm");
  invalid.append("messageId", "1");
  assert.equal((await request("/api/speaking/audio", b, invalid)).status, 415);
  const first = await (await upload(b, 1)).json();
  assert.ok(first.audioUrl);
  assert.equal((await request(first.audioUrl, a)).status, 404);
  const replacement = await (await upload(b, 1)).json();
  assert.ok(replacement.audioUrl);
  assert.equal((await request(first.audioUrl, b)).status, 404);
  const result = await request(replacement.audioUrl, b);
  assert.equal(result.status, 200);
  assert.match(result.headers.get("cache-control"), /no-store/);
  const articleId = (
    await (
      await request("/api/articles", b, {
        title: "Test passage",
        content: "First sentence.\nSecond paragraph.",
      })
    ).json()
  ).article.id;
  const point = { id: articleId, paragraph: 1, sentence: 0, fraction: 0.25, progress: 61 };
  const savePoint = (cookie, data) => request("/api/articles", cookie, data, {}, "PATCH");
  assert.equal((await savePoint(b, { ...point, progress: 101 })).status, 400);
  assert.equal((await savePoint(b, point)).status, 200);
  const readArticle = async (cookie) =>
    (await (await request("/api/articles", cookie)).json()).articles.find(
      (item) => item.id === articleId,
    );
  assert.equal((await readArticle(b)).position.progress, 61);
  const ask = async (cookie) =>
    request("/api/grammar/ask", cookie, { articleId, question: "概括全文", demoMode: true });
  const whole = (await (await ask(b)).json()).note;
  assert.ok(whole.wholeArticle);
  const again = (await (await ask(b)).json()).note;
  assert.equal(whole.id, again.id);
  assert.equal(again.chatHistory.length, 4);
  const parsedSentence = (
    await (
      await request("/api/grammar/analyze", b, { articleId, sentence: "First sentence.", demoMode: true })
    ).json()
  ).note;
  assert.notEqual(parsedSentence.id, whole.id);
  assert.equal(
    (
      await request(
        "/api/qa/history",
        b,
        { uid: "note_" + parsedSentence.id, title: "Review later" },
        {},
        "PATCH",
      )
    ).status,
    200,
  );
  const notesBefore = (await (await request("/api/grammar/notes", b)).json()).notes;
  assert.equal(notesBefore.find((n) => n.id === parsedSentence.id).sentence, "First sentence.");
  const demo = (await (await request("/api/articles/generate", b, { demoMode: true, words: [] })).json())
    .article;
  assert.equal(demo.translation.paragraphs.flat().length, 5);
  const getNote = async (word,account=b) => (await request("/api/word-notes?word="+encodeURIComponent(word),account)).json();
  const putNote = (note,account=b) => request("/api/word-notes",account,note,{},"PUT");
  assert.equal((await getNote("P.M.")).word,"p.m.");
  const blank = await getNote("maintains");
  assert.equal(blank.word,"maintain");
  assert.equal((await getNote("maintaining")).word,"maintain");
  assert.equal((await getNote("saw")).word,"saw");
  assert.equal((await getNote("running")).word,"running");
  const noteBody={...blank,body:"only-me-测试",quote:"I maintain the garden."};
  const storedNote=await (await putNote(noteBody)).json();
  assert.ok(storedNote.revision);
  assert.equal((await getNote("Maintain")).body,noteBody.body);
  assert.equal((await getNote("maintained")).quote,noteBody.quote);
  assert.equal((await getNote("maintain",a)).body,"");
  assert.equal((await putNote(noteBody)).status,409);
  assert.equal((await putNote({...storedNote,body:"x".repeat(2001)})).status,400);
  assert.equal(JSON.stringify(await search("maintain",b)).includes("only-me"),false);
  const backup = await (await request("/api/backup", b)).json();
  assert.equal(backup.word_notes.length,1);
  const restore = (data) => request("/api/backup", b, data, { "X-Restore": "replace" });
  const withExamples=structuredClone(backup);
  const targetWord=withExamples.words[0];
  const two=[1,2].map(i=>({en:"Personal "+i,zh:"个人句"+i,personalId:crypto.randomUUID(),senseId:"private",senseLabel:"自定义"}));
  const historical={en:"Earlier.",zh:"之前。"};
  targetWord.examples_json=JSON.stringify([historical,...two]);
  assert.equal((await restore(withExamples)).status,200);
  const restoredBackup=await (await request("/api/backup",b)).json();
  assert.deepEqual(JSON.parse(restoredBackup.words.find(w=>w.id===targetWord.id).examples_json),[historical,...two]);
  targetWord.examples_json=JSON.stringify([...two,{...two[0],personalId:crypto.randomUUID()}]);
  assert.equal((await restore(withExamples)).status,400);
  assert.equal((await restore(backup)).status,200);
  storedNote.revision=(await getNote("maintain")).revision;
  const withoutNotes=structuredClone(backup);
  delete withoutNotes.word_notes;
  assert.equal((await restore(withoutNotes)).status,200);
  assert.equal((await getNote("maintain")).revision,storedNote.revision);
  assert.equal((await restore({...backup,word_notes:[...backup.word_notes,...backup.word_notes]})).status,400);
  assert.equal((await putNote({...storedNote,body:"",quote:""})).status,200);
  assert.equal((await getNote("maintain")).body,"");
  assert.equal((await putNote(noteBody)).status,409);
  assert.equal((await restore(backup)).status,200);
  assert.equal((await getNote("maintain")).body,noteBody.body);
  assert.equal((await putNote(storedNote)).status,409);
  console.log("PASS word notes: privacy, lemma, conflict, delete, restore");
  assert.equal((await restore({ ...backup, preferences: {} })).status, 400);
  assert.equal((await request(replacement.audioUrl, b)).status, 200);
  const crossAccount = structuredClone(backup);
  crossAccount.speaking_messages[1].audio_url = url(legacy);
  assert.equal((await (await restore(crossAccount)).json()).missingAudio, 1);
  assert.equal((await request(url(legacy), b)).status, 404);
  assert.equal((await request(url(legacy), a)).status, 200);
  assert.equal((await restore(backup)).status, 200);
  assert.equal((await request(replacement.audioUrl, b)).status, 200);
  const c = await signin("test_receiver", "register");
  assert.equal((await savePoint(c, point)).status, 404);
  assert.equal((await ask(c)).status, 404);
  const response = await request("/api/backup?format=zip", b);
  assert.equal(response.status, 200);
  const archive = Buffer.from(await response.arrayBuffer());
  const estimate = await (await request("/api/backup?format=zip&estimate=1", b)).json();
  assert.equal(estimate.size, archive.length);
  assert.equal((await request("/api/backup?format=zip&owner=" + estimate.owner, c)).status, 409);
  const sendZip = (bytes, preview = false) =>
    request("/api/backup" + (preview ? "?preview=1" : ""), c, bytes, {
      "Content-Type": "application/zip",
      ...(preview ? {} : { "X-Restore": "replace" }),
    });
  const preview = await sendZip(archive, true);
  assert.equal((await preview.json()).recordings, 1);
  const snapshot = async () => (await (await request("/api/backup", c)).json()).speaking_messages;
  assert.equal((await snapshot()).length, 0);
  // Simulate an unwritable account media directory after SQL replacement has started.
  writeFileSync(resolve(audio, "3"), "blocked");
  assert.equal((await sendZip(archive)).status, 400);
  assert.equal((await snapshot()).length, 0);
  renameSync(resolve(audio, "3"), resolve(root, "blocked-fixture"));
  assert.equal((await sendZip(archive)).status, 200);
  assert.equal((await readArticle(c)).position.fraction, 0.25);
  const restored = (await (await request("/api/articles", c)).json()).articles;
  assert.deepEqual(restored.find((item) => item.id === demo.id).translation, demo.translation);
  assert.equal(restored.find((item) => item.sourceType === "seed").translation.paragraphs.length, 3);
  assert.equal((await request("/api/articles/" + articleId, c, undefined, {}, "DELETE")).status, 200);
  assert.equal((await savePoint(c, point)).status, 404);
  const savedNotes = (await (await request("/api/grammar/notes", c)).json()).notes;
  assert.equal(savedNotes.find((n) => n.id === whole.id).articleId, null);
  const current = (await snapshot())[0].audio_url;
  assert.notEqual(current, replacement.audioUrl);
  assert.equal((await request(current, b)).status, 404);
  assert.equal((await request(replacement.audioUrl, c)).status, 404);
  const files = unzipSync(archive);
  const manifest = JSON.parse(Buffer.from(files["manifest.json"]));
  const repack = () => Buffer.from(zipSync(files, { level: 0 }));
  const data = JSON.parse(Buffer.from(files["data.json"]));
  files["data.json"] = Buffer.from(JSON.stringify({ ...data, exportedAt: "changed" }));
  assert.equal((await sendZip(repack())).status, 400);
  data.preferences = {};
  files["data.json"] = Buffer.from(JSON.stringify(data));
  assert.equal((await sendZip(repack())).status, 400);
  const entry = manifest.files.find((f) => f.name === "data.json");
  entry.size = files["data.json"].length;
  entry.sha256 = createHash("sha256").update(files["data.json"]).digest("hex");
  files["manifest.json"] = Buffer.from(JSON.stringify(manifest));
  assert.equal((await sendZip(repack())).status, 400);
  assert.equal((await snapshot())[0].audio_url, current);
  assert.equal(
    Buffer.from(await (await request(current, c)).arrayBuffer()).toString("hex"),
    "1a45dfa301020304",
  );
  if (process.env.VERBA_TEST_LARGE === "1") {
    const db = new DatabaseSync(resolve(root, "users", "user_2.db"));
    const bytes = Buffer.alloc(2 * 1024 * 1024);
    bytes.writeUInt32BE(0x1a45dfa3);
    const add = db.prepare(
      "INSERT INTO speaking_messages(session_id,role,content,audio_url) VALUES(1,'user','test',?)",
    );
    for (let i = 1; i <= 33; i++) {
      const name = String(i).padStart(32, "0") + ".webm";
      writeFileSync(resolve(audio, "2", name), bytes);
      add.run(url(name));
    }
    db.close();
    const large = await request("/api/backup?format=zip", b);
    assert.equal(large.status, 200);
    const bytesOut = Buffer.from(await large.arrayBuffer());
    assert.ok(bytesOut.length > 64 * 1024 * 1024);
    const uploaded = await sendZip(bytesOut);
    assert.equal((await uploaded.json()).recordings, 34);
    assert.equal((await snapshot()).filter((m) => m.audio_url).length, 34);
    console.log("PASS · 66 MiB streaming zip");
  }
  const disk = resolve(audio, "2", replacement.audioUrl.split("=")[1]);
  assert.ok(existsSync(disk));
  assert.equal((await request("/api/speaking/sessions/1", b, undefined, {}, "DELETE")).status, 200);
  assert.ok(!existsSync(disk));
  assert.equal((await request(url(legacy), a)).status, 200);
  const imported = await (await restore(backup)).json();
  assert.ok(imported.missingAudio >= 1);
  assert.equal((await request(replacement.audioUrl, b)).status, 404);
  await stop();
  await start();
  assert.equal((await request(url(ambiguous), a)).status, 404);
  assert.equal((await request(url(legacy), a)).status, 200);
  let admin = await signin("sen", "register");
  const put = (url, cookie, data) => request(url, cookie, data, {}, "PUT");
  const adminEndpoint = "/api/admin/models";
  assert.equal((await request(adminEndpoint, admin)).status, 403);
  assert.equal((await request(adminEndpoint, a)).status, 403);
  assert.equal((await request("/api/settings/test", b, {})).status, 403);
  assert.equal((await put("/api/settings", b, { providers: {} })).status, 403);
  assert.equal((await put(adminEndpoint, b, { providerId: "custom" })).status, 403);
  const db = new DatabaseSync(adminDb);
  try {
  const checkAdmin = (...args) =>
    spawnSync(process.execPath, ["scripts/model-admin.mjs", ...args], {
      env: { ...process.env, VERBA_DATA_DIR: root },
    });
  assert.equal(checkAdmin().status, 0);
  assert.notEqual(checkAdmin("--grant", "1").status, 0);
  const senId = db.prepare("SELECT id FROM users WHERE username='sen'").get().id;
  assert.equal(checkAdmin("--grant", String(senId)).status, 0);
  assert.equal((await request(adminEndpoint, admin)).status, 401);
  admin = await signin("sen");
  db.exec("UPDATE users SET role='admin' WHERE username='test_owner'");
  assert.equal((await (await request("/api/auth/me", admin)).json()).user.canManageModels, true);
  assert.equal((await (await request("/api/auth/me", a)).json()).user.canManageModels, false);
  assert.equal((await request(adminEndpoint, a)).status, 403);
  assert.equal((await request(adminEndpoint, admin)).status, 200);
  const lex = "/api/admin/lexicon";
  const ref = "/api/vocab/reference?word=maintain";
  assert.equal((await request(lex, a)).status, 403);
  assert.equal((await put(lex, b, {})).status, 403);
  const summary = await (await request(lex, admin)).json();
  assert.equal(summary.stats.total, 15116);
  assert.equal((await (await request(lex+"?pilot=1", admin)).json()).stats.total,100);
  const { item, release } = await (await request(lex+"?word=maintain",admin)).json();
  assert.equal(item.review,null);
  assert.deepEqual(item.plan.filter(s=>s.examples.length).map(s=>[s.gloss,s.examples[0].difficulty]),
    [["维持，保持","advanced"],["保养，维修","basic"],["坚持认为","B2"]]);
  assert.equal((await (await request(ref,b)).json()).content,null);
  const choice = {word:item.word,release,updated:0,sense:item.senses[0].id,phrases:[],zh:"测试统一词义"};
  assert.equal((await put(lex,admin,{...choice,phrases:["unknown"]})).status,400);
  const published = await (await put(lex,admin,choice)).json();
  assert.equal((await search("maintain",b))[0].meaningZh,choice.zh);
  assert.equal((await (await request("/api/vocab/lookup",a,{word:"maintain"})).json()).entry.meaningZh,choice.zh);
  const visible = await (await request(ref,b)).json();
  assert.equal(visible.content.definition,item.senses[0].definition);
  assert.equal(JSON.stringify(visible).includes("oewn"),false);
  assert.equal((await put(lex,admin,choice)).status,409);
  assert.equal((await put(lex,admin,{...choice,updated:published.item.review.updated,sense:"",zh:""})).status,200);
  assert.equal((await search("maintain",b))[0].meaningZh,item.standard);
  assert.equal((await (await request(ref,b)).json()).content,null);
  console.log("PASS lexicon permissions, publishing, version conflicts and withdrawal");
  const mockSecret = randomUUID();
  assert.equal((await request("/api/admin/live", a)).status, 403);
  assert.equal((await put("/api/admin/live", b, {})).status, 403);
  const liveConfig = await (await request("/api/admin/live", admin)).json();
  const saved = await put("/api/admin/live", admin, {
    ...liveConfig,
    enabled: false,
    space: "test-only",
    secret: mockSecret,
  });
  assert.ok(saved.ok);
  assert.ok(!(await saved.text()).includes(mockSecret));
  const publicLive = await request("/api/speaking/live", b);
  assert.ok(!(await publicLive.text()).includes(mockSecret));
  const created = await request("/api/speaking/sessions", admin, {
    mode: "free",
    practiceMode: "live",
    topic: "Mock conversation",
    personaId: "anna",
  });
  const live = await created.json();
  assert.equal(live.session.practiceMode, "live");
  assert.equal(live.messages.length, 0);
  assert.equal((await request("/api/speaking/live", admin, { session: live.session.id })).status, 400);
  assert.equal(
    (await request("/api/speaking/sessions/" + live.session.id, admin, undefined, {}, "DELETE")).status,
    200,
  );
  const configured = await put(adminEndpoint, admin, { providerId: "deepseek", apiKey: mockSecret });
  assert.ok(configured.ok);
  assert.ok(!(await configured.text()).includes(mockSecret));
  assert.equal((await put("/api/settings", b, { dailyWordGoal: 17 })).status, 200);
  const pref = await (await request("/api/settings", b)).json();
  assert.equal(pref.dailyWordGoal, 17);
  assert.equal(pref.providers, undefined);
  assert.equal((await (await request("/api/dashboard", b)).json()).hasConfiguredProvider, true);
  assert.ok(!(await (await request("/api/backup", admin)).text()).includes(mockSecret));
  const previousLogin = await signin("sen");
  const beforeName = db.prepare("SELECT display_name FROM users WHERE username='sen'").get().display_name;
  const changedPassword = randomUUID();
  assert.equal(
    (await put("/api/auth/profile", admin, { password, newPassword: changedPassword }))
      .status,
    200,
  );
  assert.equal(db.prepare("SELECT display_name FROM users WHERE username='sen'").get().display_name, beforeName);
  assert.equal((await request(adminEndpoint, previousLogin)).status, 401);
  const relogin = await request("/api/auth/login", "", { username:"sen", password:changedPassword });
  assert.ok(relogin.ok);
  const changedSession = relogin.headers.get("set-cookie").split(";")[0];
  assert.equal((await put("/api/auth/profile", changedSession, {
    displayName:"test", password:changedPassword, newPassword:randomUUID(),
  })).status, 200);
  assert.equal(db.prepare("SELECT display_name FROM users WHERE username='sen'").get().display_name, "test");
  const previous = Date.now() - 120000;
  db.prepare("UPDATE login_sessions SET last_seen=? WHERE user_id=1").run(previous);
  await request("/api/dashboard", a, undefined, { "X-Verba-Passive": "1" });
  assert.equal(
    db.prepare("SELECT last_seen FROM login_sessions WHERE user_id=1").get().last_seen,
    previous,
  );
  await request("/api/study", a);
  assert.ok(
    db.prepare("SELECT last_seen FROM login_sessions WHERE user_id=1").get().last_seen > previous,
  );
  db.prepare("UPDATE login_sessions SET last_seen=? WHERE user_id=1").run(Date.now() - 8 * 86400000);
  assert.equal((await request("/api/dashboard", a)).status, 401);
  const fresh = await signin("test_owner");
  db.exec("UPDATE login_sessions SET expires=0 WHERE user_id=1");
  assert.equal((await request("/api/dashboard", fresh)).status, 401);
  db.exec("UPDATE users SET password_hash='test-change' WHERE id=2");
  assert.equal((await request("/api/dashboard", b)).status, 401);
  } finally {
    db.close();
  }
  for (let i = 0; i < 8; i++)
    assert.equal(
      (await request("/api/auth/login", "", { username: "test_owner", password: "wrong" })).status,
      401,
    );
  assert.equal((await request("/api/auth/login", "", { username: "test_owner", password })).status, 429);
  console.log(
    "PASS · 启动配置、会话撤销和过期、登录限流、跨账号文件隔离、旧录音迁移、替换、备份回滚与删除",
  );
} finally {
  await stop();
  rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}
