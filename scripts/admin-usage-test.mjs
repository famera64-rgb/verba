import * as asyncHooks from "node:async_hooks";
import * as crypto from "node:crypto";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import ts from "typescript";
import vm from "node:vm";

const db = new DatabaseSync(":memory:");
db.exec(`
  CREATE TABLE first_use(user_id INTEGER PRIMARY KEY,protected INTEGER);
  CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT UNIQUE, password_hash TEXT, role TEXT DEFAULT 'user', created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE settings(key TEXT PRIMARY KEY, value TEXT);
  INSERT INTO users(id, username, password_hash, role) VALUES(1, 'sen', 'h', 'admin');
  INSERT INTO users(id, username, password_hash, role) VALUES(2, 'tester', 'h', 'user');
`);

const cache = new Map();
const stubs = {
  "./db": {
    getAuthDb: () => db,
    maskApiKey: (k) => (k ? k.slice(0, 4) + "••••" : ""),
    DEFAULT_PROVIDERS: {
      deepseek: {
        id: "deepseek",
        name: "DeepSeek",
        baseUrl: "https://api.deepseek.com/v1",
        model: "deepseek-chat",
        availableModels: ["deepseek-chat", "deepseek-reasoner"],
        apiKey: "",
      },
    },
  },
  "./speaking-presets": {
    LIVE_PERSONAS: [
      { id: "live-aiden", voice: "Aiden" },
      { id: "live-mione", voice: "Mione" },
    ],
  },
};

function loadTs(relPath) {
  if (cache.has(relPath)) return cache.get(relPath);
  const full = `src/lib/${relPath}.ts`;
  const code = ts.transpileModule(readFileSync(full, "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const mod = { exports: {} };
  cache.set(relPath, mod.exports);
  vm.runInNewContext("(function(exports,require,module){" + code + "})", {
    process,
    Date,
    Math,
    Number,
    String,
    Object,
    Array,
    Map,
    Set,
    JSON,
    Error,
    URL,
    structuredClone,
  })(
    mod.exports,
    (id) => {
      if (id==="node:async_hooks")return asyncHooks;
      if (id==="node:crypto")return crypto;
      if (stubs[id]) return stubs[id];
      if (id.startsWith("./")) return loadTs(id.slice(2));
      throw new Error("Unexpected require: " + id);
    },
    mod,
  );
  cache.set(relPath, mod.exports);
  return mod.exports;
}

const aiUsage = loadTs("ai-usage");
const platformModels = loadTs("platform-models");

// 1. Default quota config
const defaults = aiUsage.getQuotaConfig();
assert.equal(defaults.dailyTokenLimit, 150000);
assert.equal(defaults.exemptAdmins, true);

// 2. Estimation with cache hit discount
const noCache = aiUsage.estimateLlmMicro("deepseek-chat", 1000, 500, 0);
const withCache = aiUsage.estimateLlmMicro("deepseek-chat", 1000, 500, 800);
assert.ok(withCache < noCache);

// 3. Quota enforcement for tester vs exempt admin
assert.equal(aiUsage.checkLlmQuota(2).allowed, true);
aiUsage.recordPlatformLlmUsage(2, {
  provider: "deepseek",
  model: "deepseek-chat",
  promptTokens: 100000,
  completionTokens: 50000,
  cachedTokens: 40000,
});
assert.equal(aiUsage.checkLlmQuota(2).allowed, false);
assert.equal(aiUsage.checkLlmQuota(1).allowed, true);

// 4. Per-account override (-1 unlimited, 0 paused)
aiUsage.saveQuotaConfig({ overrides: { "2": -1 } });
assert.equal(aiUsage.checkLlmQuota(2).allowed, true);
aiUsage.saveQuotaConfig({ overrides: { "2": 0 } });
assert.equal(aiUsage.checkLlmQuota(2).allowed, false);

// 5. SOE usage recording & summary aggregation
aiUsage.recordPlatformSoeUsage(2, 8);
const summary = aiUsage.getAdminUsageSummary("today");
assert.equal(summary.totals.llmTokens, 150000);
assert.equal(summary.totals.soeCalls, 1);
assert.equal(summary.totals.activeAccounts, 1);
assert.ok(summary.totals.micro > 0);
assert.ok(summary.byService.some((s) => s.service === "llm"));
assert.ok(summary.byService.some((s) => s.service === "soe"));
assert.throws(()=>aiUsage.saveQuotaConfig({dailyBudgetYuan:""}));
aiUsage.saveQuotaConfig({dailyBudgetYuan:1,exemptBudget:false,soeDaily:2,avatarDaily:1,overrides:{"2":150100}});
const pending=aiUsage.reserveUsage(2,"llm",1000,95);
assert.throws(()=>aiUsage.reserveUsage(2,"llm",1000,10));
pending.settle();
const check=aiUsage.reserveUsage(2,"llm",1000,10);
check.settle();
const paid=aiUsage.reserveUsage(2,"soe",3000);
assert.throws(()=>aiUsage.reserveUsage(2,"soe",3000));
paid.settle();
const avatar=aiUsage.reserveUsage(2,"avatar",0);
avatar.settle(()=>aiUsage.recordAvatar(2));
avatar.settle(()=>aiUsage.recordAvatar(2));
assert.throws(()=>aiUsage.reserveUsage(2,"avatar",0));
aiUsage.saveQuotaConfig({dailyBudgetYuan:0.01});
for(const service of ["llm","live","asr","soe","avatar"])assert.throws(()=>aiUsage.reserveUsage(1,service,1),aiUsage.QuotaError);
aiUsage.saveQuotaConfig({exemptBudget:true});
aiUsage.reserveUsage(1,"live",1000).settle();
assert.equal(db.prepare("SELECT count(*) n FROM ai_holds").get().n,0);
aiUsage.saveQuotaConfig({textEnabled:false});
assert.throws(()=>aiUsage.reserveUsage(1,"llm",1),aiUsage.QuotaError);
aiUsage.saveQuotaConfig({textEnabled:true,dailyBudgetYuan:1,exemptBudget:false});
const call=aiUsage.reserveUsage(2,"live",350000);
assert.throws(()=>aiUsage.reserveUsage(1,"asr",350000),aiUsage.QuotaError);
call.renew(100);
call.settle();

// 6. Platform models default DeepSeek + add/remove mainstream catalog
const initialModels = platformModels.publicModels();
assert.deepEqual([...initialModels.visibleProviders], ["deepseek"]);
assert.ok(initialModels.catalog.some((c) => c.id === "gemini"));

const added = platformModels.addPlatformProvider("gemini");
assert.ok(added.visibleProviders.includes("gemini"));
assert.equal(added.providers.gemini.name, "Google Gemini");

const removed = platformModels.removePlatformProvider("gemini");
assert.ok(!removed.visibleProviders.includes("gemini"));
assert.throws(() => platformModels.removePlatformProvider("deepseek"));

db.close();
console.log("PASS admin AI usage ledger, quota enforcement, SOE metering and model catalog");
