// Run after npm run build. Starts a private local server with a new database.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { resolve } from "node:path";
import { once } from "node:events";
import { createServer } from "node:net";
import { empty, typeLetter } from "../src/lib/spell.ts";

let s = empty;
for (const letter of "xxx") s = typeLetter(s, letter, "cat");
assert.equal(s.hint, 1);
s = typeLetter(s, "c", "cat");
s = typeLetter(s, "x", "cat");
assert.equal(s.hint, 2);
assert.equal(s.typed, "");
for (const letter of "cat") s = typeLetter(s, letter, "cat");
assert.equal(s.typed, "cat");
s = empty;
for (const letter of "xxcxxax") s = typeLetter(s, letter, "cat");
assert.equal(s.hint, 1);
const dir = mkdtempSync(resolve(".next", "test-study-"));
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
    env: { ...process.env, VERBA_DATA_DIR: dir, VERBA_REQUIRE_AUTH: "false", VERBA_LOCAL_ONLY:"true", VERBA_DEFAULT_API_KEY: "" },
  },
);
async function request(path = "study", data, status = 200) {
  const response = await fetch("http://127.0.0.1:" + port + "/api/" + path, {
    method: data ? (path === "settings" ? "PUT" : "POST") : "GET",
    headers: {
      "Content-Type": "application/json",
      "X-Study-Zone": "Asia/Shanghai",
      "X-Restore": "replace",
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  const value = await response.json();
  assert.equal(response.status, status, JSON.stringify(value).slice(0, 200));
  return value;
}
try {
  await new Promise((ok, fail) => {
    const t = setTimeout(() => fail(Error("Server timeout")), 15000);
    proc.stdout.on("data", (b) => {
      if (String(b).includes("Ready")) {
        clearTimeout(t);
        ok();
      }
    });
  });
  const initial = await request();
  const db = new DatabaseSync(resolve(dir, "verba.db"));
  db.exec("UPDATE words SET status='fuzzy',next_review_at='2020-01-01' WHERE id IN (1,2)");
  await request("settings", { dailyWordGoal: 3, reviewLimit: 1 });
  let p = await request();
  assert.equal(p.limit, 1);
  const action = (op, fields = {}) => ({
    day: p.day,
    version: p.version,
    kind: "review",
    op,
    token: crypto.randomUUID(),
    ...fields,
  });
  p = await request("study", action("start"));
  await request("settings", { dailyWordGoal: 20, reviewLimit: 2 });
  assert.equal((await request()).base, 3);
  const id = p.queue.review[0].id;
  const answer = action("answer", { id, attempt: { mode: "dictation", errors: 1, hint: 0 } });
  p = await request("study", answer);
  assert.equal(p.retry.length, 1);
  assert.equal((await request()).retry[0].id, id);
  assert.equal((await request("study", answer)).version, p.version);
  await request("study", { ...answer, token: crypto.randomUUID() }, 409);
  p = await request(
    "study",
    action("answer", { id, retry: true, attempt: { mode: "dictation", errors: 0, hint: 0 } }),
  );
  assert.equal(p.passed, 1);
  assert.equal(p.review, 1);
  assert.equal(p.retry.length, 0);
  assert.equal(p.available.review, 1);
  await request("study", action("extra", { amount: 5 }), 409);
  p = await request("study", action("extra", { amount: 1 }));
  assert.equal(p.cap, 2);
  const other = p.queue.review[0].id;
  for (const retry of [false, true]) {
    p = await request(
      "study",
      action("answer", { id: other, retry, attempt: { mode: "dictation", errors: 4, hint: 2 } }),
    );
    assert.ok(p.checked);
  }
  assert.equal(p.weak[0].id, other);
  for (let i = 0; i < 3; i++)
    p = await request(
      "study",
      action("answer", {
        kind: "learn",
        id: p.queue.learn[0].id,
        attempt: { mode: "cards", errors: 0, hint: 0, grade: "mastered" },
      }),
    );
  assert.ok(p.complete);
  assert.equal(p.learn, 3);
  assert.equal(p.candidates[0].id, other);
  await request("study", action("extra", { kind: "learn", amount: 5, bookId: -1 }), 409);
  p = await request("study", action("extra", { kind: "learn", amount: 5 }));
  assert.ok(p.available.learn > 12);
  assert.equal(p.target, 8);
  assert.ok(p.complete);
  await request("study", action("start", { day: "2001-01-01" }), 409);
  const learned = p.studied.find((w) => w.kind === "learn");
  await request(
    "wordbooks/import",
    { bookName: "跨词书测试", rawContent: learned.word + ",已学\nnewexample,新词" },
    201,
  );
  p = await request();
  assert.equal(p.available.learn, 0);
  await request("study", action("extra", { kind: "learn", amount: 1 }), 409);
  assert.equal(p.queue.learn.length, 1);
  assert.equal(p.queue.learn[0].word, "newexample");
  assert.equal(p.learn, 3);
  const generated = await request("articles/generate", { words: [], demoMode: true }, 200);
  assert.deepEqual(generated.article.targetWords, []);
  const backup = await request("backup");
  await request("backup", backup);
  assert.equal((await request("dashboard")).plan.version, p.version);
  await request("backup", { ...backup, study_days: [{ day: "bad", value: "{}" }] }, 400);
  assert.equal((await request()).version, p.version);
  assert.equal(initial.day, p.day);
  const zone = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" });
  assert.equal(zone.format(Date.parse(p.end)), p.day);
  assert.notEqual(zone.format(Date.parse(p.end) + 1), p.day);
  assert.equal((await request("dict/search?q=resilient")).entries[0].word, "resilient");
  db.close();
  console.log("PASS · 拼写提示、计划锁定、复习上限、幂等、冲突、强化、推荐、加练、跨日拒绝、备份与回滚");
} finally {
  proc.kill();
}
