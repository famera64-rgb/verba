import { getAuthDb } from "./db";
import { defaults, liveDay, voices } from "./live-policy";
const key = "live_config_v1";
export type Packet = { token: string; audio?: string; image?: string; stop?: boolean; keep?: boolean };
type Link = { token: string; session: number; push: (p: Packet) => void; avatar: boolean; faceId: string };
const shared = globalThis as typeof globalThis & { verbaLive?: Map<number, Link> };
export const calls = (shared.verbaLive ??= new Map<number, Link>());
export function config() {
  const row = getAuthDb().prepare("SELECT value FROM settings WHERE key=?").get(key);
  const data = JSON.parse(String(row?.value || "{}"));
  return {
    ...defaults,
    space: process.env.DASHSCOPE_WORKSPACE_ID || "",
    ...data,
    asrEnabled:data.asrEnabled??data.enabled??false,
    asrDaily:data.asrDaily??data.daily??defaults.daily,
    voices: Object.fromEntries(Object.entries(defaults.voices).map(([id, fallback]) =>
      [id, voices.includes(data.voices?.[id]) ? data.voices[id] : fallback]
    )),
    secret: data.secret || process.env.DASHSCOPE_API_KEY || "",
  } as typeof defaults & { secret: string; asrEnabled:boolean; asrDaily:number };
}
export function saveConfig(d: ReturnType<typeof config>) {
  const old = config();
  const asrDaily=d.asrDaily??old.asrDaily;
  if((d.asrEnabled!==undefined && typeof d.asrEnabled!=="boolean")||!Number.isInteger(asrDaily)||asrDaily<1||asrDaily>1440)throw Error("识别设置无效");
  const secret = d.secret?.trim() || old.secret;
  if (
    !/^[a-z0-9-]{1,63}$/i.test(d.space) ||
    !/^[-_a-zA-Z0-9.]{8,512}$/.test(secret) ||
    (old.space && d.space !== old.space && !d.secret) ||
    ![d.idle, d.minutes, d.daily].every(Number.isInteger) ||
    d.idle < 45 ||
    d.idle > 180 ||
    d.minutes < 1 ||
    d.minutes > 60 ||
    d.daily < d.minutes ||
    d.daily > 1440 ||
    !Number.isFinite(d.budget) ||
    d.budget < 0.01 ||
    d.budget > 1000
  )
    throw Error("配置无效");
  const mapping = { ...defaults.voices };
  for (const id of Object.keys(mapping)) {
    if (!voices.includes(d.voices[id])) throw Error("音色无效");
    mapping[id] = d.voices[id];
  }
  const stored = JSON.parse(
    String(getAuthDb().prepare("SELECT value FROM settings WHERE key=?").get(key)?.value || "{}"),
  );
  getAuthDb()
    .prepare("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)")
    .run(
      key,
      JSON.stringify({
        space: d.space,
        secret: d.secret?.trim() || stored.secret,
        enabled: d.enabled === true,
        asrEnabled:d.asrEnabled??old.asrEnabled,asrDaily,
        avatar: d.avatar === true,
        minutes: d.minutes,
        idle: d.idle,
        daily: d.daily,
        budget: d.budget,
        voices: mapping,
      }),
    );
}
export function ledger() {
  const db = getAuthDb();
  db.exec(
    "CREATE TABLE IF NOT EXISTS live_usage(account INTEGER,day TEXT,seconds INTEGER DEFAULT 0,micro INTEGER DEFAULT 0, PRIMARY KEY(account,day));" +
      "CREATE TABLE IF NOT EXISTS asr_usage(account INTEGER,day TEXT,ms INTEGER DEFAULT 0,micro INTEGER DEFAULT 0, PRIMARY KEY(account,day))",
  );
  const cols = db.prepare("PRAGMA table_info(asr_usage)").all() as { name: string }[];
  if (!cols.some((c) => c.name === "micro")) {
    db.exec("ALTER TABLE asr_usage ADD COLUMN micro INTEGER DEFAULT 0");
  }
  return db;
}
export function stats() {
  const { secret, ...rest } = config();
  const db = ledger();
  const day = liveDay();
  return {
    ...rest,
    hasKey: !!secret,
    usage: db
      .prepare("SELECT account,seconds,micro FROM live_usage WHERE day=? ORDER BY micro DESC")
      .all(day),
    asrUsage: db
      .prepare("SELECT account,ms,micro FROM asr_usage WHERE day=? ORDER BY ms DESC")
      .all(day),
  };
}
