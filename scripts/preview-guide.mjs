// Run after npm run build. Only this loopback preview opts into the tour.
import { createServer } from "node:http";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const hostname = "127.0.0.1";
const port = Number(process.argv[2] || 3341);
const dir = mkdtempSync(join(tmpdir(), "verba-guide-"));
Object.assign(process.env, {
  NODE_ENV: "production", VERBA_DATA_DIR: dir, VERBA_LOCAL_ONLY: "true",
  VERBA_REQUIRE_AUTH: "false", VERBA_DEFAULT_API_KEY: "",
});
const { default: next } = await import("next");
const app = next({ dev: false, hostname, port });
await app.prepare();
const handle = app.getRequestHandler();
const origin = "http://" + hostname + ":" + port;
const server = createServer((req, res) => {
  delete req.headers.cookie;
  const path = new URL(req.url, origin).pathname;
  if (req.headers.host !== hostname + ":" + port || (req.headers.origin && req.headers.origin !== origin)) {
    res.writeHead(403).end();
    return;
  }
  if (path === "/welcome") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    res.end(readFileSync("docs/brand-onboarding/Verba-Start.html", "utf8"));
    return;
  }
  if (path === "/api/dashboard") res.setHeader("X-Verba-Guide", "1");
  const allowed = req.method === "GET"
    ? /^\/api\/(dashboard|auth\/me|settings|tasks|wordbooks|vocab(\/reference)?|articles|speaking\/sessions|dict\/search|word-notes)$/
    : /^\/api\/(study|vocab\/(forms|lookup))$/;
  if (path.startsWith("/api/") && !allowed.test(path)) {
    res.writeHead(403, { "Content-Type": "application/json" }).end(JSON.stringify({error:"引导体验中未开放此功能"}));
    return;
  }
  return handle(req, res);
});
server.listen(port, hostname, async () => {
  const response = await fetch(origin + "/api/dashboard");
  if (!response.ok) throw new Error("Preview initialization failed");
  const db = new DatabaseSync(join(dir, "verba.db"), { open: true });
  db.exec("UPDATE settings SET value=json_set(value,'$.autoSpeak',json('false')) WHERE key='app_settings'");
  db.close();
  console.log("Ready", origin, dir);
});
