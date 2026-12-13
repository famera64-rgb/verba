import { unzipSync, zipSync } from "fflate";
// Local integration tests only. Build first. All accounts, messages and files use a fresh temporary directory.
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:net";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { existsSync, renameSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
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
  await assert.rejects(start(""), /VERBA_AUTH_SECRET/);
  await start();
  const a = await signin("test_owner", "register"),
    b = await signin("test_second", "register");
  const alt = await signin("test_owner");
  assert.equal((await request("/api/dashboard", b)).status, 200);
  assert.equal((await request("/api/auth/logout", alt, {})).status, 200);
  assert.equal((await request("/api/dashboard", alt)).status, 401);
  assert.equal((await request("/api/dashboard", a)).status, 200);
  assert.equal((await request("/api/dashboard", a, undefined, { "X-Verba-Account": "2" })).status, 401);
  await stop();
  mkdirSync(audio, { recursive: true });
  for (const file of [legacy, ambiguous]) writeFileSync(resolve(audio, file), "audio fixture");
  seed(adminDb, url(legacy), url(ambiguous));
  seed(dbB, null, url(ambiguous));
  await start();
  assert.equal((await request(url(legacy), a)).status, 200);
  assert.equal((await request(url(legacy), b)).status, 404);
  assert.equal((await request(url(ambiguous), a)).status, 404);
  assert.ok(existsSync(resolve(audio, "unassigned", ambiguous)));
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
  const backup = await (await request("/api/backup", b)).json();
  const restore = (data) => request("/api/backup", b, data, { "X-Restore": "replace" });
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
  const response = await request("/api/backup?format=zip", b);
  assert.equal(response.status, 200);
  const archive = Buffer.from(await response.arrayBuffer());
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
  const current = (await snapshot())[0].audio_url;
  assert.notEqual(current, replacement.audioUrl);
  assert.equal((await request(current, b)).status, 404);
  assert.equal((await request(replacement.audioUrl, c)).status, 404);
  const files = unzipSync(archive);
  const manifest = JSON.parse(Buffer.from(files["manifest.json"]));
  const repack = () => Buffer.from(zipSync(files, { level: 0 }));
  const data = JSON.parse(Buffer.from(files["data.json"]));
  files["data.json"] = Buffer.from(JSON.stringify({...data, exportedAt: "changed"}));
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
  const db = new DatabaseSync(adminDb);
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
  db.close();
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
}
