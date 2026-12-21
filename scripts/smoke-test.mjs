#!/usr/bin/env node
/**
 * Verba Automated Smoke & Regression Test Suite (Zero-dependency, Node 22+)
 * Usage:
 *   npm run test:smoke
 *   BASE_URL=https://verbacube.com npm run test:smoke
 */

import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const BASE_URL = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const IS_LOCAL = BASE_URL.includes("localhost") || BASE_URL.includes("127.0.0.1");

let passed = 0;
let failed = 0;
const failures = [];
const createdUserIds = [];

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function test(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    passed++;
    console.log(`  \x1b[32m✓\x1b[0m ${name} \x1b[90m(${Date.now() - t0}ms)\x1b[0m`);
  } catch (err) {
    failed++;
    const detail = err instanceof Error ? err.message : String(err);
    failures.push({ name, detail });
    console.log(`  \x1b[31m✗\x1b[0m ${name} \x1b[31m— ${detail}\x1b[0m`);
  }
}

class Client {
  constructor() {
    this.cookie = "";
  }

  async req(method, urlPath, body) {
    const headers = {};
    if (this.cookie) headers["Cookie"] = this.cookie;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const res = await fetch(`${BASE_URL}${urlPath}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      redirect: "manual",
    });

    const setCookie = res.headers.getSetCookie?.() || [];
    for (const c of setCookie) {
      const pair = c.split(";")[0];
      if (pair.startsWith("verba_session=")) {
        const val = pair.slice("verba_session=".length);
        this.cookie = val ? pair : "";
      }
    }

    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // non-JSON response
    }
    return { status: res.status, json, text, headers: res.headers };
  }
}

function cleanupLocalTestUsers() {
  if (!IS_LOCAL || createdUserIds.length === 0) return;
  try {
    const dbPath = path.join(process.env.VERBA_DATA_DIR || path.join(process.cwd(), "data"), "verba.db");
    if (fs.existsSync(dbPath)) {
      const db = new DatabaseSync(dbPath);
      const del = db.prepare("DELETE FROM users WHERE id = ?");
      for (const uid of createdUserIds) {
        del.run(uid);
        for (const suffix of ["", "-wal", "-shm"]) {
          const userDb = path.join(process.env.VERBA_DATA_DIR || path.join(process.cwd(), "data"), "users", `user_${uid}.db${suffix}`);
          try {
            if (fs.existsSync(userDb)) fs.unlinkSync(userDb);
          } catch {
            // On Windows, running next dev may hold the SQLite file handle until restart
          }
        }
      }
      db.close();
    }
  } catch (e) {
    console.warn("  [cleanup warning]", e.message);
  }
}

async function main() {
  console.log(`\n\x1b[1mVerba Automated Smoke Test\x1b[0m → ${BASE_URL}\n`);

  const ts = Date.now().toString(36);
  const userA = new Client();
  const userB = new Client();
  const nameA = `smoke_a_${ts}`;
  const nameB = `smoke_b_${ts}`;
  const pass = "TestPass123!";

  let sessionAId = null;
  let sampleWordId = null;

  try {
    // 1. SSR Health
    await test("SSR 首页可正常渲染 (HTTP 200 & 无 Next 错误边界)", async () => {
      const res = await userA.req("GET", "/");
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      assert(!res.text.includes("__next_error__"), "Page contains __next_error__");
      assert(res.text.includes("Verba"), "Page missing Verba title/content");
    });

    // 2. Auth Lifecycle
    await test("注册两个独立测试账号 A / B", async () => {
      const rA = await userA.req("POST", "/api/auth/register", { username: nameA, password: pass });
      assert(rA.status === 200 || rA.status === 201, `Register A failed: ${rA.status} ${rA.text}`);
      if (rA.json?.user?.id) createdUserIds.push(rA.json.user.id);

      const rB = await userB.req("POST", "/api/auth/register", { username: nameB, password: pass });
      assert(rB.status === 200 || rB.status === 201, `Register B failed: ${rB.status} ${rB.text}`);
      if (rB.json?.user?.id) createdUserIds.push(rB.json.user.id);

      const meA = await userA.req("GET", "/api/auth/me");
      assert(meA.status === 200 && meA.json?.user?.username === nameA, `meA mismatch: ${meA.text}`);
    });

    await test("错误密码登录返回 401", async () => {
      const bad = new Client();
      const r = await bad.req("POST", "/api/auth/login", { username: nameA, password: "WrongPassword!" });
      assert(r.status === 401, `Expected 401, got ${r.status}`);
    });

    // 3. Core Read Endpoints
    await test("核心看板与设置接口正常 (/api/dashboard, /api/settings, /api/wordbooks)", async () => {
      for (const ep of ["/api/dashboard", "/api/settings", "/api/wordbooks", "/api/articles", "/api/qa/history"]) {
        const r = await userA.req("GET", ep);
        assert(r.status === 200, `${ep} returned ${r.status}: ${r.text.slice(0, 120)}`);
        assert(r.json !== null, `${ep} did not return valid JSON`);
      }
    });

    // 4. Dict Search
    await test("词库查词接口正常 (/api/dict/search?q=resilient)", async () => {
      const r = await userA.req("GET", "/api/dict/search?q=resilient");
      assert(r.status === 200, `Expected 200, got ${r.status}`);
      assert(Array.isArray(r.json?.entries) && r.json.entries.length > 0, `Unexpected dict response: ${r.text.slice(0, 120)}`);
    });

    // 5. Vocab State Machine
    await test("词库学习状态流转 (new → unfamiliar → mastered → new)", async () => {
      const list = await userA.req("GET", "/api/vocab?limit=5");
      assert(list.status === 200, `GET /api/vocab failed: ${list.status}`);
      const words = list.json?.words || list.json?.items || [];
      assert(words.length > 0, "No words returned from /api/vocab");
      sampleWordId = words[0].id;

      const { day, generation } = (await userA.req("GET", "/api/study")).json;
      let current = words[0];
      for (const rating of ["unfamiliar", "mastered", "new"]) {
        const upd = await userA.req("PATCH", "/api/vocab/" + sampleWordId, {
          day, generation, rating, token: globalThis.crypto.randomUUID(),
          word: current.word, createdAt: current.createdAt, revision: current.memoryRevision,
        });
        assert(upd.status === 200, "更新失败 " + upd.status);
        current = upd.json.word;
        assert(current.status === (rating === "unfamiliar" ? "learning" : rating), "状态未更新");
      }
    });

    // 6. Speaking Session Persistence + Persona + Rename
    await test("AI 口语会话创建、Lukas 角色持久化与重命名", async () => {
      const created = await userA.req("POST", "/api/speaking/sessions", {
        title: "Smoke Test Coffee",
        scenario: "Ordering coffee",
        personaId: "lukas",
        cefrLevel: "B1",
        practiceMode: true,
      });
      assert(created.status === 200 || created.status === 201, `Create session failed: ${created.status} ${created.text}`);
      sessionAId = created.json?.session?.id || created.json?.id;
      assert(sessionAId, `Missing session id in response: ${created.text}`);

      const detail = await userA.req("GET", `/api/speaking/sessions/${sessionAId}`);
      assert(detail.status === 200, `Get session failed: ${detail.status}`);
      const sess = detail.json?.session || detail.json;
      assert(sess.personaId === "lukas", `Expected personaId=lukas, got ${sess.personaId}`);
      assert(sess.cefrLevel === "B1", `Expected cefrLevel=B1, got ${sess.cefrLevel}`);

      const renamed = await userA.req("PATCH", `/api/speaking/sessions/${sessionAId}`, {
        title: "Renamed Coffee Session",
      });
      assert(renamed.status === 200, `Rename session failed: ${renamed.status}`);
    });

    // 7. Multi-User Data Isolation
    await test("多用户数据隔离 (账号 B 无法看到账号 A 的口语会话)", async () => {
      const listB = await userB.req("GET", "/api/speaking/sessions");
      assert(listB.status === 200, `GET /api/speaking/sessions for B failed: ${listB.status}`);
      const sessionsB = listB.json?.sessions || listB.json || [];
      const leaked = sessionsB.find((s) => s.id === sessionAId || s.title === "Renamed Coffee Session");
      assert(!leaked, `DATA LEAK: User B saw User A's session (${sessionAId})!`);
    });

    // 8. Speaking Session Delete
    await test("删除口语会话正常清理", async () => {
      if (!sessionAId) return;
      const del = await userA.req("DELETE", `/api/speaking/sessions/${sessionAId}`);
      assert(del.status === 200, `Delete session failed: ${del.status}`);
    });
  } finally {
    cleanupLocalTestUsers();
  }

  console.log(`\n\x1b[1m结果:\x1b[0m \x1b[32m${passed} 通过\x1b[0m, \x1b[${failed ? "31" : "90"}m${failed} 失败\x1b[0m\n`);
  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  cleanupLocalTestUsers();
  process.exit(1);
});
