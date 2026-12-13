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
let calls = 0;
const mock = createServer(async (req, res) => {
  for await (const chunk of req) void chunk;
  calls++;
  started.resolve();
  await gate.promise;
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      choices: [
        { message: { content: JSON.stringify({ title: "Task test", content: "One result." }) } },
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
  db.close();
  console.log("PASS · 任务状态、并发去重、恢复互斥、账号隔离、已读与超时核对");
} finally {
  clearTimeout(timeout);
  gate.resolve();
  proc.kill();
  mock.closeAllConnections();
  mock.close();
}
