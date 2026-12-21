import {
  getDb,
  getRawSettings,
  getTodayDateStr,
  mapWordRow,
  computeSM2,
  incrementDailyLog,
} from "./db";
import type { VocabWord, AppSettings } from "./types";
import { createHash, randomInt } from "node:crypto";

export type Kind = "learn" | "review";
type Grade = "mastered" | "fuzzy" | "unfamiliar";
export type Attempt = {
  mode: AppSettings["reviewMode"];
  errors: number;
  hint: 0 | 1 | 2;
  grade?: Grade;
};
type Result = {
  at: string;
  retryAt?: string;
  id: number;
  kind: Kind;
  first: Attempt;
  retry?: Attempt;
  rank: number;
  order: number;
  previous?: ReturnType<typeof memory>;
};
type Day = {
  day: string;
  end: string;
  version: number;
  base: number;
  limit: number;
  extra: number;
  more: number;
  free: boolean;
  records: Result[];
  last?: string;
  receipts?: Array<[string, string]>;
};
export type StudyAction = {
  op: "start" | "answer" | "extra" | "stop" | "free" | "undo";
  kind: Kind;
  id?: number;
  attempt?: Attempt;
  retry?: boolean;
  amount?: number;
  day: string;
  version: number;
  token: string;
  // Present for durable answers. Old clients still use the version check.
  parent?: string;
  generation?: string;
  bookId?: number;
};
export type StudyPlan = ReturnType<typeof build>;
export function initZone(req: Request) {
  const zone = req.headers.get("X-Study-Zone");
  if (!zone) return;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
  } catch {
    return;
  }
  getDb().prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('study_zone',?)").run(zone);
}
function memory(w: VocabWord) {
  return {
    status: w.status,
    easeFactor: w.easeFactor,
    intervalDays: w.intervalDays,
    repetitions: w.repetitions,
    nextReviewAt: w.nextReviewAt,
    lastReviewedAt: w.lastReviewedAt,
    studiedTodayDate: w.studiedTodayDate,
  };
}
// Treat review intervals as calendar days, even if the learner starts earlier than yesterday.
function dayEnd(day: string) {
  const zone = String(
    getDb().prepare("SELECT value FROM settings WHERE key='study_zone'").get()?.value || "Asia/Shanghai",
  );
  const fmt = new Intl.DateTimeFormat("sv-SE", { timeZone: zone });
  const at = Date.parse(day + "T00:00:00Z");
  let left = at,
    right = at + 48 * 3600000;
  while (right - left > 1) {
    const mid = Math.floor((left + right) / 2);
    if (fmt.format(mid) <= day) left = mid;
    else right = mid;
  }
  return new Date(left).toISOString();
}
function readDay() {
  const db = getDb(),
    day = getTodayDateStr(),
    settings = getRawSettings();
  const row = db.prepare("SELECT value FROM study_days WHERE day=?").get(day);
  if (row) return JSON.parse(String(row.value)) as Day;
  const end = dayEnd(day);
  const limit = Number(
    db
      .prepare(
        "SELECT count(*) n FROM words WHERE status!='new' AND (next_review_at IS NULL OR next_review_at<=?) AND studied_today_date IS NOT ?",
      )
      .get(end, day)?.n,
  );
  const d: Day = {
    day,
    end,
    version: 0,
    base: settings.dailyWordGoal,
    limit: Math.min(limit, settings.reviewLimit || Infinity),
    extra: 0,
    more: 0,
    free: false,
    records: [],
  };
  // V1 only retained a date, not the training method. Do not infer historical outcomes.
  return d;
}
function generation() {
  return String(getDb().prepare("SELECT value FROM settings WHERE key='study_generation'").get()?.value ?? "initial");
}

function activeBookId() {
  const row = getDb().prepare("SELECT id FROM wordbooks ORDER BY is_active DESC,id LIMIT 1").get();
  return row ? Number(row.id) : undefined;
}

const due = " FROM words WHERE status!='new' AND (next_review_at IS NULL OR next_review_at<=?) AND studied_today_date IS NOT ?";
const freshFilter = ` FROM words w WHERE w.status='new' AND w.studied_today_date IS NOT ?
 AND (? IS NULL OR EXISTS(SELECT 1 FROM wordbook_words WHERE wordbook_id=? AND word_id=w.id))`;
const dueOrder = " ORDER BY next_review_at, ease_factor,id LIMIT 12";
const freshOrder = " ORDER BY w.id LIMIT 12";
const freshParams = (d: Day, id?: number) => [d.day, id ?? null, id ?? null];
const dueParams = (d: Day) => [d.end ?? dayEnd(d.day), d.day];

// Check only the submitted lane under the write lock. Never build the whole
// before-image (including glosses, candidates and all of today's history).
function eligible(d: Day, a: StudyAction) {
  const db = getDb();
  const reviewed = d.records.filter(r=>r.kind==="review").length;
  const remaining = d.limit + d.more - reviewed;
  if (a.retry) {
    if (a.kind !== "review" || !a.id || (remaining > 0 &&
        db.prepare("SELECT 1"+due+" LIMIT 1").get(...dueParams(d)))) return;
    return db.prepare("SELECT * FROM words WHERE id=? AND studied_today_date=?").get(a.id,d.day);
  }
  const learn = a.kind === "learn";
  const limit = learn ? (d.free ? 12 : d.base + d.extra - (d.records.length-reviewed)) : remaining;
  if (limit <= 0) return;
  const rows = learn
    ? db.prepare("SELECT w.*"+freshFilter+freshOrder).all(...freshParams(d,activeBookId()))
    : db.prepare("SELECT *"+due+dueOrder).all(...dueParams(d));
  return rows.slice(0,limit).find(row=>row.id===a.id);
}

function build(d: Day) {
  const db = getDb(), bookId = activeBookId(), settings = getRawSettings();
  const rows = db.prepare("SELECT * FROM words WHERE studied_today_date=?").all(d.day).map(mapWordRow);
  const byId = new Map(d.records.map((r) => [r.id, r]));
  const studied = rows
    .map(
      (w) =>
        ({
          ...w,
          kind: byId.get(w.id)?.kind ?? "legacy",
          rank: byId.get(w.id)?.rank ?? 7,
        }) as VocabWord & { kind: Kind | "legacy"; rank: number },
    )
    .sort((a, b) => a.rank - b.rank || a.id - b.id);
  const review = d.records.filter((r) => r.kind === "review").length;
  const learn = d.records.length - review;
  const studiedMap = new Map(studied.map((w) => [w.id, w]));
  const baseReview = d.records.filter((r) => r.kind === "review").slice(0, d.limit);
  const baseRetries = baseReview.some((r) => r.first.errors > 0 && !r.retry && studiedMap.has(r.id));
  const retry = d.records
    .filter((r) => r.first.errors > 0 && !r.retry)
    .sort((a, b) => a.order - b.order)
    .flatMap((r) => {
      const word = studiedMap.get(r.id);
      return word ? [{ ...word, method: r.first.mode }] : [];
    });
  const params = dueParams(d);
  const dueCount = Number(db.prepare("SELECT count(*) n" + due).get(...params)?.n);
  const old = db
    .prepare("SELECT *" + due + dueOrder)
    .all(...params)
    .map(mapWordRow);
  const freshArgs = freshParams(d,bookId);
  const freshCount = Number(db.prepare("SELECT count(*) n" + freshFilter).get(...freshArgs)?.n);
  const fresh = db
    .prepare("SELECT w.*" + freshFilter + freshOrder)
    .all(...freshArgs)
    .map(mapWordRow);
  const target = d.base + d.extra,
    cap = Math.min(d.limit + d.more, review + dueCount);
  const queue = {
    learn: fresh.slice(0, d.free ? 12 : Math.max(0, target - learn)),
    review: old.slice(0, Math.max(0, cap - review)),
  };
  const last = d.records.at(-1);
  const candidates = studied.length
    ? studied
    : [...old.slice(0, cap), ...fresh]
        .slice(0, 8)
        .map((w) => ({ ...w, kind: "pending" as const, rank: 8 }));
  return {
    freshCount,
    available: {
      learn: Math.min(1000, Math.max(0, freshCount - Math.max(0, target - learn))),
      review: Math.min(1000, Math.max(0, dueCount - (cap - review))),
    },
    bookId,
    generation: generation(),
    head: d.last ?? "",
    day: d.day,
    end: d.end,
    version: d.version,
    base: d.base,
    limit: Math.min(d.limit, cap),
    free: d.free,
    target,
    cap,
    learn,
    review,
    queue,
    retry,
    dueCount,
    studied,
    candidates,
    mode: settings.reviewMode,
    repeats: settings.repeats,
    gap: settings.gap,
    weak: studied.filter((w) => w.rank === 1 || w.rank === 4),
    undoKind: last?.kind,
    undo: last?.previous && last.first.mode === "cards" ? last.id : null,
    retried: d.records.filter((r) => r.retry).length,
    attempts: d.records.length + d.records.filter((r) => r.retry).length,
    passed: d.records.filter((r) => r.retry?.errors === 0).length,
    clean: d.records.filter(
      (r) => r.kind === "review" && !r.first.errors && (!r.first.grade || r.first.grade === "mastered"),
    ).length,
    checked:
      learn >= d.base ||
      (Math.min(d.limit, cap) > 0 && review >= Math.min(d.limit, cap) && !baseRetries),
    complete: learn >= d.base && review >= Math.min(d.limit, cap) && !baseRetries,
  };
}
export function plan() {
  return build(readDay());
}
function restore(id: number, m: ReturnType<typeof memory>, revision?: string) {
  getDb()
    .prepare(
      "UPDATE words SET status=?,ease_factor=?,interval_days=?,repetitions=?,next_review_at=?,last_reviewed_at=?,studied_today_date=?,memory_revision=coalesce(?,lower(hex(randomblob(16)))) WHERE id=?",
    )
    .run(
      m.status,
      m.easeFactor,
      m.intervalDays,
      m.repetitions,
      m.nextReviewAt ?? null,
      m.lastReviewedAt ?? null,
      m.studiedTodayDate ?? null,
      revision ?? null,
      id,
    );
}
function submit(d: Day, a: StudyAction) {
  const t = a.attempt;
  if (
    (a.kind === "learn" && t?.mode !== "cards") ||
    !t ||
    !["cards", "dictation", "spelling"].includes(t.mode) ||
    !Number.isInteger(t.errors) ||
    t.errors < 0 ||
    ![0, 1, 2].includes(t.hint)
  )
    throw new StudyConflict("invalid");
  if (
    t.mode === "cards" &&
    (!t.grade || !["mastered", "fuzzy", "unfamiliar"].includes(t.grade) || t.errors !== 0)
  )
    throw new StudyConflict("rating");
  const row = eligible(d,a);
  if (!row) throw new StudyConflict("queue");
  const w = mapWordRow(row);
  let r = d.records.find((x) => x.id === w.id);
  if (a.retry) {
    if (!r || !r.first.errors || r.retry || t.mode === "cards" || t.mode !== r.first.mode)
      throw new StudyConflict("retry");
    r.retry = t;
    r.retryAt = new Date().toISOString();
    r.rank = t.errors ? 1 : r.first.hint === 2 ? 2 : r.first.hint === 1 ? 3 : 6;
  } else {
    if (r) throw new StudyConflict("duplicate");
    const rank =
      a.kind === "learn"
        ? t.grade === "mastered"
          ? 5
          : 4
        : t.grade === "unfamiliar"
          ? 1
          : t.grade === "fuzzy"
            ? 3
            : t.errors
              ? 2
              : 7;
    r = {
      at: new Date().toISOString(),
      id: w.id,
      kind: a.kind,
      first: t,
      rank,
      order: randomInt(10000000),
      previous: memory(w),
    };
    d.records.push(r);
    incrementDailyLog("words_reviewed");
  }
  // Recompute from the original interval even when a second pass completes on another device.
  const prev = r.previous!;
  const grade: Grade =
    t.mode === "cards" ? t.grade! : t.errors ? "unfamiliar" : r.first.hint ? "fuzzy" : "mastered";
  const next = computeSM2(prev, grade);
  if (grade === "fuzzy" && r.first.hint) {
    next.intervalDays = 1;
    next.nextReviewAt = new Date(Date.now() + 86400000).toISOString();
  }
  const pending = !a.retry && t.errors > 0;
  restore(w.id, {
    ...(pending ? { ...prev, nextReviewAt: new Date().toISOString() } : next),
    lastReviewedAt: new Date().toISOString(),
    studiedTodayDate: d.day,
  });
}
// Bind a durable receipt to the exact attempt, not just to the last request.
function signature(a: StudyAction) {
  const t = a.attempt;
  return createHash("sha256").update(JSON.stringify([a.day,a.version,a.kind,a.id,
    !!a.retry,t?.mode,t?.errors,t?.hint,t?.grade,a.parent,a.generation,a.bookId])).digest("base64url");
}

export class StudyConflict extends Error {}

export type MemoryTarget = Pick<VocabWord, "id" | "word" | "createdAt"> & { revision: string };
export type MemoryChange = Pick<StudyPlan, "day" | "generation"> & {
  token: string;
  rating: Grade | "new";
};

// A single edit and a batch use the same comparison, schedule and undo rules.
// The latest revision doubles as a receipt. A later edit makes old retries stale.
export function changeMemory(targets: MemoryTarget[], edit: MemoryChange) {
  if (!Array.isArray(targets) || !targets.length || targets.length > 200 ||
      targets.some(t => !t || !Number.isSafeInteger(t.id) || t.id < 1 ||
        typeof t.revision !== "string" || t.revision.length > 100) ||
      new Set(targets.map(t => t.id)).size !== targets.length ||
      typeof edit?.token !== "string" || !/^[a-zA-Z0-9_-]{16,100}$/.test(edit.token) ||
      !["new", "unfamiliar", "fuzzy", "mastered"].includes(edit.rating))
    throw new StudyConflict("invalid");

  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    if (edit.day !== getTodayDateStr() || edit.generation !== generation())
      throw new StudyConflict("stale");
    const getWord = db.prepare("SELECT * FROM words WHERE id=?");
    const stored = db.prepare("SELECT value FROM study_days WHERE day=?").get(edit.day);
    const day: Day | undefined = stored ? JSON.parse(String(stored.value)) : undefined;
    const records = new Map(day?.records.map(r => [r.id, r]));
    const status = edit.rating === "unfamiliar" ? "learning" : edit.rating;
    let last: string | undefined;
    for (const target of targets) {
      const { id } = target;
      const row = getWord.get(id);
      if (!row) throw new StudyConflict("missing");
      const w = mapWordRow(row);
      if (target.word !== w.word || target.createdAt !== w.createdAt) throw new StudyConflict("stale");
      const revision = createHash("sha256")
        .update(JSON.stringify([id, edit.token, edit.rating, target.revision])).digest("base64url");
      if (w.memoryRevision === revision) continue;
      if (w.memoryRevision !== target.revision) throw new StudyConflict("stale");
      if (status === w.status) continue;
      const record = records.get(id);
      if (record?.first.errors && !record.retry) throw new StudyConflict("retry");
      if (record?.first.mode === "cards") delete record.previous;
      const next = edit.rating === "new"
        ? { status: "new" as const, intervalDays: 0, repetitions: 0, nextReviewAt: null }
        : { ...computeSM2(w, edit.rating), lastReviewedAt: new Date().toISOString() };
      restore(id, { ...memory(w), ...next }, revision);
      last = revision;
    }
    // Manual edits must not start a day or freeze the user's daily goal.
    if (day && last) {
      day.version++;
      day.last = last;
      db.prepare("UPDATE study_days SET value=? WHERE day=?").run(JSON.stringify(day), edit.day);
    }
    const word = targets.length === 1 ? mapWordRow(getWord.get(targets[0].id)!) : undefined;
    db.exec("COMMIT");
    return word;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function change(a: StudyAction) {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const d = readDay();
    if (!a.token || !["learn", "review"].includes(a.kind) || d.day !== a.day) throw new StudyConflict("day");
    if (typeof a.token !== "string" || a.token.length > 100) throw new StudyConflict("token");
    const receipt = d.receipts?.find(([token])=>token===a.token);
    if (!receipt && a.op==="answer" && a.parent!==undefined && d.last===a.token) throw new StudyConflict("token reused");
    if (receipt && (a.op !== "answer" || receipt[1] !== signature(a))) throw new StudyConflict("token reused");
    if (!receipt && d.last !== a.token) {
      if (a.parent !== undefined && (a.parent !== (d.last ?? "") ||
          a.generation !== generation() || a.bookId !== activeBookId())) throw new StudyConflict("stale base");
      if (a.version !== d.version) throw new StudyConflict("version");
      const learn = a.kind === "learn";
      switch (a.op) {
        case "start":
          break;
        case "answer":
          submit(d, a);
          (d.receipts ??= []).push([a.token,signature(a)]);
          break;
        case "undo": {
          const p = build(d);
          const last = d.records.at(-1);
          if (!last?.previous || p.undo !== a.id || last.kind !== a.kind) throw new StudyConflict("undo");
          restore(last.id, last.previous);
          d.records.pop();
          incrementDailyLog("words_reviewed", -1);
          break;
        }
        case "extra": {
          const p = build(d);
          if (learn && a.bookId !== undefined && a.bookId !== p.bookId) throw new StudyConflict("book");
          if (learn ? p.learn < p.base : p.review < p.limit || p.retry.length > 0)
            throw new StudyConflict("incomplete");
          if (!a.amount || !Number.isInteger(a.amount) || a.amount < 1 || a.amount > p.available[a.kind])
            throw new StudyConflict("amount");
          if (learn) {
            d.extra = Math.max(d.extra, p.learn - p.base) + a.amount;
            d.free = false;
          } else d.more += a.amount;
          break;
        }
        case "free": {
          const p = build(d);
          if (p.learn < p.base || !p.freshCount) throw new StudyConflict("incomplete");
          d.free = true;
          break;
        }
        case "stop": {
          const p = build(d);
          if (learn) {
            d.free = false;
            d.extra = Math.max(0, p.learn - p.base);
          } else d.more = Math.max(0, p.review - p.limit);
          break;
        }
        default:
          throw new StudyConflict("op");
      }
      d.version++;
      d.last = a.token;
      db.prepare("INSERT OR REPLACE INTO study_days(day,value) VALUES (?,?)").run(
        d.day,
        JSON.stringify(d),
      );
    }
    const result = build(d);
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
