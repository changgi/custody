/*!
 * custody.js — 기록물 이관·인수인계 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준의 출처는 「공공기록물 관리에 관한 법률」 제18조(관리권의 이전)·제19조(이관),
 * 같은 법 시행령 제32조(인수인계)와 국가기록원 「기록물 인수인계 지침」의
 * 인수인계서 서명·일시·상태·봉인 확인 항목이다. 이 파일은 대장의 값만 본다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "seq", ko: "연번 연속", en: "Sequence", max: 12 },
  { key: "date", ko: "일시 순서", en: "Chronology", max: 12 },
  { key: "party", ko: "당사자 연속", en: "Custody continuity", max: 20 },
  { key: "sign", ko: "서명", en: "Signatures", max: 15 },
  { key: "place", ko: "보관 장소", en: "Location", max: 10 },
  { key: "condition", ko: "상태", en: "Condition", max: 12 },
  { key: "seal", ko: "봉인", en: "Seal", max: 9 },
  { key: "close", ko: "종결·소재", en: "Closed & held", max: 10 },
];

const COLS = {
  id: ["기록물번호", "등록번호", "관리번호", "기록물등록번호", "record", "recordid", "id"],
  title: ["기록물명", "제목", "건명", "기록물제목", "title", "name"],
  seq: ["순번", "차수", "회차", "단계", "seq", "step", "no"],
  date: ["일시", "인수인계일시", "인계일시", "날짜", "일자", "date", "datetime"],
  from: ["인계자", "인계", "넘긴사람", "전임자", "from"],
  to: ["인수자", "인수", "받는사람", "후임자", "to"],
  signFrom: ["인계서명", "인계자서명", "전임서명", "signfrom", "sign_from", "signedout", "signed out"],
  signTo: ["인수서명", "인수자서명", "후임서명", "signto", "sign_to", "signedin", "signed in"],
  sign: ["서명", "signature", "sign"],
  place: ["장소", "보관장소", "인계장소", "보관처", "place", "location"],
  condition: ["상태", "보존상태", "기록물상태", "condition", "state"],
  seal: ["봉인번호", "봉인", "seal", "sealid"],
  note: ["비고", "조치", "조치사항", "note", "remark", "remarks"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\uFEFF/g, "").replace(/\s+/g, " ").trim();
const cut = (v, max) => Math.max(0, Math.min(max, Math.round(v * 10) / 10));

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(norm(h).toLowerCase().replace(/\s+/g, "")));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    const sign = pick("sign");
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      title: pick("title"),
      seqRaw: pick("seq"),
      dateRaw: pick("date"),
      from: pick("from"),
      to: pick("to"),
      signFrom: pick("signFrom") || sign,
      signTo: pick("signTo") || sign,
      place: pick("place"),
      condition: pick("condition"),
      seal: pick("seal"),
      note: pick("note"),
    });
  }
  return { ok: true, rows, header, map, has: { seq: map.seq !== undefined, sign: map.sign !== undefined || (map.signFrom !== undefined && map.signTo !== undefined) } };
}

/* ── 날짜 ───────────────────────────────────────────────────── */
export function parseDate(s) {
  const m = String(s || "").match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?(?:\s*[ T]?\s*(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const [y, mo, da, h, mi] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4] || 0), Number(m[5] || 0)];
  if (mo < 1 || mo > 12 || da < 1 || da > 31 || h > 23 || mi > 59) return null;
  const d = new Date(Date.UTC(y, mo - 1, da, h, mi));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== da) return null;
  return d.getTime();
}

const todayMs = (opts) => {
  const t = Date.parse(opts && opts.today ? opts.today : "2026-12-09T23:59:59+09:00");
  return Number.isFinite(t) ? t : Date.parse("2026-12-09T23:59:59+09:00");
};

/* ── 상태·봉인·서명 ─────────────────────────────────────────── */
const EMPTY_SIGN = new Set(["", "-", "—", "x", "X", "미서명", "없음", "n/a", "N/A", "해당없음"]);
const signed = (v) => !EMPTY_SIGN.has(norm(v));

export function conditionRank(s) {
  const v = norm(s).toLowerCase();
  if (!v) return -1;                       // missing
  if (/(이동\s*중|인계\s*중|미정|이관\s*중|in transit|pending)/.test(v)) return 3;
  if (/(일부|부분|경미|minor|partial)/.test(v)) return 1;
  if (/(손상|훼손|파손|곰팡이|습기|충해|부식|damaged|mould|mold|pest)/.test(v)) return 2;
  if (/(정상|양호|이상\s*없|good|ok|normal)/.test(v)) return 0;
  return 0.5;                              // a value we cannot grade — treat as normal but note
}

const EXTERNAL = /(외부|반출|이관|수장고\s*외|야외|출장|offsite|external)/i;
const MOVED = /(이동|이전|반출|이관|이송|옮|move|transfer)/;
const ACTION = /(조치|보수|복원|격리|이관|폐기|재봉인|교체|수리|action|repair|restore|isolat|re-?seal)/i;

const nameKey = (s) => norm(s).replace(/[\s.]/g, "").toLowerCase();

/* ── 판정 ───────────────────────────────────────────────────── */
export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (parsed.ok === false) return parsed;
  const rows = parsed.rows;
  if (!rows.length) return { ok: false, error: "empty" };

  const today = todayMs(opts);
  const groups = new Map();
  for (const r of rows) {
    if (!groups.has(r.id)) groups.set(r.id, []);
    groups.get(r.id).push(r);
  }

  const findings = [];
  const add = (code, severity, records, data = {}) => findings.push({ code, severity, records, data });

  const records = [];
  for (const [id, list] of groups) {
    const withSeq = list.every((r) => /^\d+$/.test(r.seqRaw));
    const events = [...list];
    if (withSeq) events.sort((a, b) => Number(a.seqRaw) - Number(b.seqRaw) || a.i - b.i);
    const n = events.length;
    const titles = [...new Set(list.map((r) => r.title).filter(Boolean))];
    const title = titles[0] || id;

    const bad = { seq: 0, date: 0, party: 0, sign: 0, place: 0, condition: 0, seal: 0, close: 0 };
    const notes = [];
    const axes = {};

    /* 연번 */
    if (!withSeq) {
      axes.seq = AXES[0].max;
      notes.push("seq_missing");
    } else {
      const seqs = events.map((e) => Number(e.seqRaw));
      const dup = seqs.length - new Set(seqs).size;
      let gap = 0;
      const maxSeq = Math.max(...seqs);
      for (let k = 1; k <= maxSeq; k++) if (!seqs.includes(k)) gap++;
      bad.seq = dup + gap;
      axes.seq = cut(AXES[0].max * (1 - bad.seq / Math.max(n, maxSeq)), AXES[0].max);
      if (gap) add("seq_gap", "med", [id], { n: gap, max: maxSeq });
      if (dup) add("seq_dup", "high", [id], { n: dup });
    }

    /* 일시 */
    const times = events.map((e) => parseDate(e.dateRaw));
    let dateBad = 0;
    let unparsable = 0;
    let reverse = 0;
    let future = 0;
    times.forEach((t, idx) => {
      if (t == null) { unparsable++; dateBad++; return; }
      if (t > today) { future++; dateBad++; }
      if (idx > 0 && times[idx - 1] != null && t < times[idx - 1]) { reverse++; dateBad++; }
    });
    axes.date = cut(AXES[1].max * (1 - dateBad / Math.max(n, 1)), AXES[1].max);
    if (unparsable) add("date_unparsable", "high", [id], { n: unparsable, sample: events.find((e) => parseDate(e.dateRaw) == null)?.dateRaw });
    if (reverse) add("date_reverse", "high", [id], { n: reverse });
    if (future) add("date_future", "high", [id], { n: future, sample: events.find((e) => { const t = parseDate(e.dateRaw); return t && t > today; })?.dateRaw });

    /* 당사자 */
    let partyBad = 0;
    let partyChecks = 0;
    events.forEach((e, idx) => {
      partyChecks += 1;
      if (!e.from || !e.to) partyBad++;
      else if (nameKey(e.from) === nameKey(e.to)) partyBad++;
      if (idx > 0) {
        partyChecks += 1;
        const prev = events[idx - 1];
        if (prev.to && e.from && nameKey(prev.to) !== nameKey(e.from)) {
          partyBad++;
          add("party_break", "high", [id], { at: idx + 1, prev: prev.to, now: e.from, line: e.line });
        }
      }
    });
    if (events.some((e) => !e.from || !e.to)) add("party_missing", "high", [id], { n: events.filter((e) => !e.from || !e.to).length });
    if (events.some((e) => e.from && e.to && nameKey(e.from) === nameKey(e.to))) add("party_same", "med", [id], { n: events.filter((e) => e.from && e.to && nameKey(e.from) === nameKey(e.to)).length });
    axes.party = cut(AXES[2].max * (1 - partyBad / Math.max(partyChecks, 1)), AXES[2].max);

    /* 서명 */
    let signBad = 0;
    for (const e of events) {
      if (!signed(e.signFrom)) signBad++;
      if (!signed(e.signTo)) signBad++;
    }
    axes.sign = cut(AXES[3].max * (1 - signBad / (2 * n)), AXES[3].max);
    if (signBad) add("sign_missing", "high", [id], { n: signBad, events: events.filter((e) => !signed(e.signFrom) || !signed(e.signTo)).map((e) => e.line) });

    /* 장소 */
    const placeMissing = events.filter((e) => !e.place).length;
    axes.place = cut(AXES[4].max * (1 - placeMissing / n), AXES[4].max);
    if (placeMissing) add("place_missing", "med", [id], { n: placeMissing, events: events.filter((e) => !e.place).map((e) => e.line) });
    for (let idx = 1; idx < n; idx++) {
      if (events[idx].place && events[idx - 1].place && events[idx].place !== events[idx - 1].place && !MOVED.test(events[idx].note || "")) {
        notes.push("move_unnoted");
        break;
      }
    }

    /* 상태 */
    let condBad = 0;
    events.forEach((e, idx) => {
      const rank = conditionRank(e.condition);
      if (rank < 0) { condBad++; return; }
      if (rank >= 2 && !ACTION.test(e.note || "")) {
        condBad++;
        if (idx === 0 || conditionRank(events[idx - 1].condition) < 2) add("condition_drop", "high", [id], { at: idx + 1, state: e.condition, line: e.line });
        else add("condition_persist", "med", [id], { at: idx + 1, state: e.condition, line: e.line });
      }
    });
    if (events.some((e) => conditionRank(e.condition) < 0)) add("condition_missing", "med", [id], { n: events.filter((e) => conditionRank(e.condition) < 0).length });
    axes.condition = cut(AXES[5].max * (1 - condBad / n), AXES[5].max);

    /* 봉인 */
    const ext = events.filter((e) => EXTERNAL.test(e.place || "") || EXTERNAL.test(e.note || ""));
    let sealBad = 0;
    if (!ext.length) {
      axes.seal = AXES[6].max;
    } else {
      for (const e of ext) {
        if (!norm(e.seal) || /^(없음|미봉인|n\/a|-)$/i.test(norm(e.seal))) sealBad++;
      }
      for (let idx = 1; idx < n; idx++) {
        const a = norm(events[idx - 1].seal);
        const b = norm(events[idx].seal);
        if (a && b && a !== b && !ACTION.test(events[idx].note || "")) sealBad++;
      }
      axes.seal = cut(AXES[6].max * (1 - sealBad / Math.max(ext.length, 1)), AXES[6].max);
      if (ext.some((e) => !norm(e.seal))) add("seal_missing", "high", [id], { n: ext.filter((e) => !norm(e.seal)).length, events: ext.filter((e) => !norm(e.seal)).map((e) => e.line) });
      if (sealBad > ext.filter((e) => !norm(e.seal)).length) add("seal_change", "med", [id], { n: sealBad - ext.filter((e) => !norm(e.seal)).length });
    }

    /* 종결 */
    const last = events[n - 1];
    const lastRank = last ? conditionRank(last.condition) : -1;
    const open = !last || !last.to || lastRank === 3;
    axes.close = open ? 0 : AXES[7].max;
    if (open) add("open_end", "high", [id], { to: last?.to || "", state: last?.condition || "", line: last?.line || 0 });

    if (titles.length > 1) add("title_conflict", "med", [id], { n: titles.length });
    if (!withSeq) add("seq_missing", "low", [id], {});

    const score = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
    records.push({
      id, title, events: n, axes, score,
      last: { to: last?.to || "", date: last?.dateRaw || "", place: last?.place || "", condition: last?.condition || "", seal: last?.seal || "" },
      flags: notes,
      open,
    });
  }

  for (const rec of records) {
    rec.high = findings.some((f) => f.severity === "high" && f.records.includes(rec.id));
    rec.med = findings.some((f) => f.severity === "med" && f.records.includes(rec.id));
  }

  const average = (key) => cut(records.reduce((a, r) => a + r.axes[key], 0) / records.length, 100);
  const axes = {};
  for (const a of AXES) axes[a.key] = average(a.key);

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highRecords = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records)).size;
  const penalty = cut(55 * (highRecords / records.length), 55);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  const signedEvents = rows.filter((r) => signed(r.signFrom) && signed(r.signTo)).length;
  const openCount = records.filter((r) => r.open).length;
  const stats = {
    records: records.length,
    events: rows.length,
    rawScore,
    highRecords,
    penalty,
    signed: signedEvents,
    external: rows.filter((r) => EXTERNAL.test(r.place || "") || EXTERNAL.test(r.note || "")).length,
    damaged: rows.filter((r) => { const k = conditionRank(r.condition); return k === 1 || k === 2; }).length,
    open: openCount,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    avgRecord: cut(records.reduce((a, r) => a + r.score, 0) / records.length, 100),
    worst: records.reduce((a, r) => (r.score < (a?.score ?? 101) ? r : a), null),
  };

  return { ok: true, score, grade, band, axes, findings, records, stats, ruleDate: RULE_DATE, version: VERSION, has: parsed.has };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "ko") {
  const head = lang === "en"
    ? ["record", "title", "handovers", "last holder", "last handover", "place", "condition", "seal", "score", "verdict"]
    : ["기록물번호", "기록물명", "인수인계", "마지막 인수자", "최근 일시", "보관 장소", "상태", "봉인", "점수", "판정"];
  const rows = r.records.map((rec) => [
    rec.id, rec.title, rec.events, rec.last.to, rec.last.date, rec.last.place, rec.last.condition, rec.last.seal,
    rec.score.toFixed(1), rec.open ? (lang === "en" ? "open" : "미종결") : rec.score >= 90 ? (lang === "en" ? "ok" : "정상") : (lang === "en" ? "check" : "확인"),
  ]);
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [head, ...rows].map((r2) => r2.map(esc).join(",")).join("\n") + "\n";
}
