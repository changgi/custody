/*!
 * app.js — Custody 화면. 셈은 custody.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, VERSION, RULE_DATE } from "./custody.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `기록물 ${NF.format(s.stats.records)}건 · 인수인계 ${NF.format(s.stats.events)}건 · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 기록물번호 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `통과율 평균 ${d1(p)}`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 서명 원본과 실제 보관 장소를 눈으로 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      seq_gap: { title: () => "순번이 건너뛰었습니다", text: (d) => `순번 1부터 ${d.max}까지 가운데 ${NF.format(d.n)}개가 비었습니다. 빠진 인수인계서가 있는지 확인하세요.` },
      seq_dup: { title: () => "같은 순번이 두 번 있습니다", text: (d) => `${NF.format(d.n)}개 순번이 겹칩니다. 어느 쪽이 실제 인수인계인지 가려야 합니다.` },
      seq_missing: { title: () => "순번 열이 없습니다", text: () => "줄 순서로 읽었습니다. 순번을 적으면 사슬의 순서를 대장 자체로 확인할 수 있습니다." },
      date_unparsable: { title: () => "일시를 읽지 못했습니다", text: (d) => `${NF.format(d.n)}건: “${d.sample || "—"}”. 2026-12-09 또는 2026.12.09 14:30 형식으로 적어 주세요.` },
      date_reverse: { title: () => "일시가 순번을 거스릅니다", text: (d) => `${NF.format(d.n)}건에서 다음 순번의 일시가 앞 순번보다 앞섭니다. 나중에 받은 사람이 먼저 받은 것으로 적혀 있습니다.` },
      date_future: { title: () => "일시가 미래입니다", text: (d) => `${NF.format(d.n)}건: ${d.sample || "—"}. 오늘 이후 날짜는 대장에 올 수 없습니다.` },
      party_missing: { title: () => "인계자나 인수자가 비었습니다", text: (d) => `${NF.format(d.n)}건에 한쪽 이름이 없습니다. 누가 넘기고 누가 받았는지 없으면 관리권이 이어지지 않습니다.` },
      party_same: { title: () => "인계자와 인수자가 같습니다", text: (d) => `${NF.format(d.n)}건에서 같은 사람이 넘기고 받았습니다. 실제 이전이 있었는지 확인하세요.` },
      party_break: { title: () => "사슬이 끊겼습니다", text: (d) => `${d.at}번째 인수인계의 인계자 “${d.now}”가 앞선 인수자 “${d.prev}”와 다릅니다. 두 사람 사이의 인수인계서가 빠졌거나 이름이 다르게 적혔습니다.` },
      sign_missing: { title: () => "서명이 빠졌습니다", text: (d) => `${NF.format(d.n)}쪽 서명이 비었습니다(행 ${(d.events || []).join(", ")}). 인계자와 인수자 양쪽이 서명해야 합니다.` },
      place_missing: { title: () => "보관 장소가 비었습니다", text: (d) => `${NF.format(d.n)}건에 장소가 없습니다(행 ${(d.events || []).join(", ")}). 어디에 두었는지 남기지 않으면 소재를 확인할 수 없습니다.` },
      condition_missing: { title: () => "상태가 비었습니다", text: (d) => `${NF.format(d.n)}건에 상태가 없습니다. 정상·일부 손상·손상을 적어야 다음 사람이 이어받습니다.` },
      condition_drop: { title: () => "상태가 나빠졌는데 조치가 없습니다", text: (d) => `${d.at}번째 인수인계(행 ${d.line})에서 “${d.state}”로 적혔지만 비고에 조치가 없습니다. 보수·복원·격리 중 무엇을 했는지 남기세요.` },
      condition_persist: { title: () => "손상 상태가 이어집니다", text: (d) => `${d.at}번째 인수인계(행 ${d.line})에도 “${d.state}”이고 조치 기록이 없습니다. 손상된 채로 계속 넘어가고 있습니다.` },
      seal_missing: { title: () => "봉인번호가 없습니다", text: (d) => `외부로 반출한 ${NF.format(d.n)}건에 봉인번호가 없습니다(행 ${(d.events || []).join(", ")}). 반출·반입의 봉인을 남겨야 합니다.` },
      seal_change: { title: () => "봉인이 바뀌었는데 기록이 없습니다", text: (d) => `${NF.format(d.n)}건에서 봉인번호가 바뀌었지만 재봉인 기록이 없습니다.` },
      open_end: { title: () => "지금 주인이 없습니다", text: (d) => `마지막 인수인계(행 ${d.line})의 인수자가 “${d.to || "비어 있음"}”, 상태가 “${d.state || "비어 있음"}”입니다. 기록물이 이동 중인 채로 대장이 끝났습니다.` },
      title_conflict: { title: () => "같은 번호에 다른 이름이 붙었습니다", text: (d) => `한 기록물번호에 기록물명이 ${NF.format(d.n)}가지입니다. 어느 것이 맞는지 확인하세요.` },
      move_unnoted: { title: () => "장소가 바뀌었는데 사유가 없습니다", text: () => "앞선 인수인계와 보관 장소가 다르지만 이동·이관 기록이 없습니다. 옮긴 사유를 비고에 남기세요." },
    },
    penaltyNote: (d) => `감점 −${d1(d.penalty)}점 · 높은 지적이 있는 기록물 ${NF.format(d.highRecords)}/${NF.format(d.records)}건`,
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 서명 원본과 실제 보관 장소를 눈으로 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      seq: "빠진 순번의 인수인계서를 찾아 채우고, 겹친 순번은 실제 건으로 다시 매깁니다.",
      date: "일시를 한 형식(2026-12-09 14:30)으로 맞추고, 순번과 시간의 순서를 견줍니다.",
      party: "앞선 인수자와 다음 인계자가 같은지 확인하고, 빠진 인수인계서를 새로 받습니다.",
      sign: "인계자·인수자 양쪽 서명을 받습니다. 전자 서명이면 서명 기록을 남깁니다.",
      place: "인수인계마다 보관 장소를 적고, 옮겼으면 이동 사유를 비고에 남깁니다.",
      condition: "상태를 적고, 손상이 생기면 보수·복원·격리 조치를 그 자리에 남깁니다.",
      seal: "외부 반출에는 봉인번호를, 봉인이 바뀌면 재봉인 기록을 남깁니다.",
      close: "마지막 인수인계의 인수자와 상태를 채워 기록물의 현재 주인을 확정합니다.",
    },
    mapNote: (n) => `${NF.format(n)}건`,
    chainNote: (n) => `${NF.format(n)}건`,
    chainHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. ‘미종결’은 마지막 인수자가 없거나 이동 중인 기록물, ‘확인’은 점수가 90 미만인 기록물입니다.` : "—"),
    verdict: { ok: "정상", check: "확인", open: "미종결" },
    band: {
      ready: "그대로 넘겨도 되는 대장 — 남은 것은 서명 원본 확인",
      partial: "이을 사슬이 있는 대장 — 높은 지적부터",
      poor: "관리권이 끊긴 대장 — 책임 공백과 사슬부터",
    },
    headers: { id: "기록물번호", title: "기록물명", events: "인수인계", to: "마지막 인수자", date: "최근 일시", state: "상태", verdict: "판정" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      return [
        `기록물 ${NF.format(r.stats.records)}건의 인수인계 ${NF.format(r.stats.events)}건을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
        `양쪽 서명이 있는 인수인계는 ${NF.format(r.stats.signed)}/${NF.format(r.stats.events)}건이고, 외부 반출 ${NF.format(r.stats.external)}건, 손상 상태 ${NF.format(r.stats.damaged)}건, 미종결 ${NF.format(r.stats.open)}건입니다.`,
        `지적은 모두 ${NF.format(r.findings.length)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})입니다. 기록물별 평균 ${d1(r.stats.rawScore)}점에서 높은 지적이 있는 기록물 ${NF.format(r.stats.highRecords)}건의 비율만큼 ${d1(r.stats.penalty)}점을 빼 최종 ${r.score.toFixed(1)} ${r.grade}입니다.`,
        r.stats.worst ? `가장 낮은 기록물은 ${r.stats.worst.id} “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점이고, 가장 많이 잃은 신호는 ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).ko} ${d1(x.lost)}점`).join(" · ") || "없음"}입니다.` : "",
        "이 도구는 대장에 적힌 값만 봅니다. 서명의 진위, 실제 보관 장소, 봉인 상태, 인수인계서 원본은 확인하지 못합니다. 기준은 「공공기록물 관리에 관한 법률」 제19조와 같은 법 시행령 제32조·제35조, 국가기록원의 인수인계 실무 지침입니다.",
      ].filter(Boolean);
    },
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.records)} records · ${NF.format(s.stats.events)} handovers · rules ${s.ruleDate}`,
    empty: "Waiting for a ledger.",
    noDoc: "No ledger to judge.",
    badHeader: "No record id column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `average pass rate ${d1(p)}`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking the signed originals and the actual storage place by eye.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      seq_gap: { title: () => "A step is missing", text: (d) => `${NF.format(d.n)} of the steps from 1 to ${d.max} are missing. Look for the missing handover form.` },
      seq_dup: { title: () => "A step number repeats", text: (d) => `${NF.format(d.n)} step numbers repeat. Decide which handover actually happened.` },
      seq_missing: { title: () => "No step column", text: () => "Rows were read in order. A step column lets the ledger itself prove the order of the chain." },
      date_unparsable: { title: () => "The date cannot be read", text: (d) => `${NF.format(d.n)} rows: “${d.sample || "—"}”. Write 2026-12-09 or 2026.12.09 14:30.` },
      date_reverse: { title: () => "A date runs against the step order", text: (d) => `${NF.format(d.n)} rows have a later step dated earlier than the step before it. The person who received later is recorded as receiving first.` },
      date_future: { title: () => "A date is in the future", text: (d) => `${NF.format(d.n)} rows: ${d.sample || "—"}. A date after today cannot be in the ledger.` },
      party_missing: { title: () => "A hander or receiver is missing", text: (d) => `${NF.format(d.n)} handovers lack one name. Without who handed over and who received, custody does not continue.` },
      party_same: { title: () => "The same person handed over and received", text: (d) => `${NF.format(d.n)} handovers have one person on both sides. Check whether a transfer really took place.` },
      party_break: { title: () => "The chain is broken", text: (d) => `At handover ${d.at}, the hander “${d.now}” is not the previous receiver “${d.prev}”. A handover form is missing between them, or a name is written differently.` },
      sign_missing: { title: () => "A signature is missing", text: (d) => `${NF.format(d.n)} signatures are blank (lines ${(d.events || []).join(", ")}). Both the hander and the receiver must sign.` },
      place_missing: { title: () => "The storage place is missing", text: (d) => `${NF.format(d.n)} handovers have no place (lines ${(d.events || []).join(", ")}). Without it the record's location cannot be checked.` },
      condition_missing: { title: () => "The condition is missing", text: (d) => `${NF.format(d.n)} handovers have no condition. Good, minor damage or damaged tells the next holder what they receive.` },
      condition_drop: { title: () => "The condition worsened with no action", text: (d) => `At handover ${d.at} (line ${d.line}) the condition is “${d.state}” but the note records no action. Say whether it was repaired, restored or isolated.` },
      condition_persist: { title: () => "Damage continues unaddressed", text: (d) => `At handover ${d.at} (line ${d.line}) the condition is still “${d.state}” with no action. The record keeps moving while damaged.` },
      seal_missing: { title: () => "No seal number", text: (d) => `${NF.format(d.n)} external moves have no seal number (lines ${(d.events || []).join(", ")}). The seal must be recorded on the way out and back.` },
      seal_change: { title: () => "The seal changed with no record", text: (d) => `In ${NF.format(d.n)} cases the seal number changed with no re-sealing note.` },
      open_end: { title: () => "No one holds it now", text: (d) => `The last handover (line ${d.line}) has receiver “${d.to || "blank"}” and condition “${d.state || "blank"}”. The ledger ends while the record is in transit.` },
      title_conflict: { title: () => "One id carries different titles", text: (d) => `One record id has ${NF.format(d.n)} titles. Decide which is right.` },
      move_unnoted: { title: () => "The place changed with no reason", text: () => "The storage place differs from the previous handover but no move is recorded. Note why it moved." },
    },
    penaltyNote: (d) => `−${d1(d.penalty)} pts · ${NF.format(d.highRecords)} of ${NF.format(d.records)} records carry a high finding`,
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking the signed originals and the actual storage place by eye.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      seq: "Find the forms for the missing steps and renumber any duplicate step to the real handover.",
      date: "Write every date in one format (2026-12-09 14:30) and check it against the step order.",
      party: "Check that the previous receiver is the next hander, and obtain the missing handover form.",
      sign: "Obtain both signatures. For electronic signatures, keep the signature record.",
      place: "Record the storage place at every handover, and the reason in the note when it moves.",
      condition: "Record the condition, and put the repair, restoration or isolation in the note when damage occurs.",
      seal: "Record a seal number for external moves and a re-sealing note when the seal changes.",
      close: "Fill the receiver and condition at the last handover so the record has a current holder.",
    },
    mapNote: (n) => `${NF.format(n)} records`,
    chainNote: (n) => `${NF.format(n)} records`,
    chainHint: (n) => (n ? `${NF.format(n)} records shown. “Open” means no last receiver or still in transit; “check” means the record scores under 90.` : "—"),
    verdict: { ok: "ok", check: "check", open: "open" },
    band: {
      ready: "A ledger fit to hand over — what remains is checking signed originals",
      partial: "Chains to join — start with the high findings",
      poor: "A ledger with broken custody — responsibility gaps and chains first",
    },
    headers: { id: "Record", title: "Title", events: "Handovers", to: "Last holder", date: "Last handover", state: "Condition", verdict: "Verdict" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      return [
        `${NF.format(r.stats.events)} handovers of ${NF.format(r.stats.records)} records were judged on eight signals, rules ${r.ruleDate}.`,
        `${NF.format(r.stats.signed)} of ${NF.format(r.stats.events)} handovers carry both signatures; ${NF.format(r.stats.external)} are external moves, ${NF.format(r.stats.damaged)} are damaged, and ${NF.format(r.stats.open)} are open.`,
        `${NF.format(r.findings.length)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low). From the record average of ${d1(r.stats.rawScore)}, ${d1(r.stats.penalty)} points were deducted for the share of records with a high finding, leaving ${r.score.toFixed(1)} ${r.grade}.`,
        r.stats.worst ? `The lowest record is ${r.stats.worst.id} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}; the signals that lost the most are ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).en} ${d1(x.lost)} pts`).join(" · ") || "none"}.` : "",
        "This tool sees only the values written in the ledger. It cannot verify a signature, the actual storage place, the seal, or the signed original. The rules follow Article 19 of the Public Records Management Act, Articles 32 and 35 of its Enforcement Decree and the National Archives' handover guidance.",
      ].filter(Boolean);
    },
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-records", "#k-events", "#k-signed", "#k-open"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#fix-cards", "#fix-list", "#report-body", "#record-chart"]) $(id).innerHTML = "";
  $("#chain-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#chain-note").textContent = "—";
  $("#chain-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#axes-note").textContent = t.axesNote(r.stats.rawScore);
  $("#penalty-note").textContent = t.penaltyNote(r.stats);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderChains(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  return { title: c.title(f.data || {}), text: c.text(f.data || {}) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "findings__empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.records && f.records.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      const list2 = f.records.slice(0, 4).join(", ");
      where.textContent = `${list2}${f.records.length > 4 ? ` +${f.records.length - 4}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderChains(r) {
  const box = $("#record-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.records.length);
  const sorted = [...r.records].sort((a, b) => a.score - b.score);
  for (const rec of sorted) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = rec.high ? "tight" : rec.score >= 90 ? "ok" : rec.score >= 75 ? "watch" : "tight";
    el.title = `${rec.id} · ${rec.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = rec.id.replace(/^R-\d{4}-/, "");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, rec.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(rec.score);
    el.append(name, track, val);
    box.appendChild(el);
  }

  $("#k-records").textContent = NF.format(r.stats.records);
  $("#k-events").textContent = NF.format(r.stats.events);
  $("#k-signed").textContent = `${NF.format(r.stats.signed)}/${NF.format(r.stats.events)}`;
  $("#k-open").textContent = NF.format(r.stats.open);

  const tb = $("#chain-table tbody");
  tb.innerHTML = "";
  $("#chain-note").textContent = t.chainNote(r.records.length);
  $("#chain-hint").textContent = t.chainHint(r.records.length);
  for (const rec of r.records) {
    const verdict = rec.open ? "open" : rec.high ? "check" : "ok";
    const cells = [
      [rec.id, "num"],
      [rec.title, "name"],
      [String(rec.events), "num"],
      [rec.last.to || "—", rec.last.to ? "" : "bad"],
      [rec.last.date || "—", ""],
      [rec.last.condition || "—", rec.open ? "bad" : ""],
      [t.verdict[verdict], verdict === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      if (cls === "num") td.className = "num";
      else if (cls === "name") td.className = "name";
      else if (cls === "bad") td.dataset.k = "bad";
      else if (cls === "ok") td.dataset.k = "ok";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied || (EN ? "Copied." : "복사했습니다.");
  } catch (e) {
    statusEl.textContent = EN ? "Could not copy. Select the text and copy it yourself." : "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.";
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Custody verdict — Custody" : "인수인계 연속성 판정 — Custody"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("custody-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("custody-records.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
