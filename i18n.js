/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 사슬": "03 — Chains",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 기준": "06 — Rules",
"12기록물 · 29건": "12 records · 29 handovers",
"75–90점": "75–90",
"75점 미만": "under 75",
"90점 이상": "90 or above",
"CSV 저장": "Save CSV",
"Custody 홈": "Custody home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「공공기록물 관리에 관한 법률」 제19조와 같은 법 시행령 제32조(기록물의 이관)·제35조(처리과 기록물 인수)는 기록물을 넘길 때 인수·관리 절차를 거치도록 합니다. 이 도구는 그 절차에서 쓰는 인수인계서의 항목 — 앞선 인수자와 다음 인계자가 같은 사람인지, 양쪽 서명이 있는지, 마지막 인수자가 남았는지 — 을 신호로 삼습니다. 이름은 공백만 지우고 견주므로, 부서명이 함께 적히면 다른 사람으로 볼 수 있습니다.": "Article 19 of the Public Records Management Act and Articles 32 (transfer) and 35 (acceptance by the processing office) of its Enforcement Decree require a transfer procedure and acceptance. This tool takes the fields of the handover form used in that procedure — whether the receiver of one handover is the hander of the next, whether both signatures are present, and whether a last receiver remains — as its signals. Names are compared with only spaces removed, so a name written with a department may read as a different person.",
"감사 결과 보고서": "Audit report",
"관리권은 끊김 없이 이어졌는가": "Did custody continue without a break",
"관리권은 사람에서 사람으로 잇는다": "Custody passes from person to person",
"기록물": "Record",
"기록물 이관·인수인계 대장을 그대로 넣으면 기록물마다 여덟 신호 — 연번의 연속, 일시의 순서, 인계자와 인수자가 이어지는지, 양쪽 서명, 보관 장소, 상태와 조치, 봉인, 마지막 소재 — 를 견주어 끊긴 사슬과 책임 공백을 행 번호로 짚습니다. 누가 언제 무엇을 받았는지가 한 줄이라도 비면 그 기록물의 관리권은 그 자리에서 끊깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a records transfer or handover ledger as it is: for each record eight signals — the sequence of steps, the order of dates, whether the hander and receiver connect, both signatures, the storage place, the condition and any action, the seal, and the last known holder — are compared, and broken links and open custody are pointed out by row. If even one line of who handed what to whom and when is blank, custody of that record stops there. The ledger is neither stored nor sent.",
"기록물 이관·인수인계 대장을 연번·일시·당사자 연속·서명·보관 장소·상태·봉인·종결의 여덟 신호로 판정하고, 끊긴 사슬과 책임 공백을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a records handover ledger on eight signals — sequence, chronology, custody continuity, signatures, location, condition, seal and closure — and points at broken chains and open custody by row. It neither stores nor sends the ledger.",
"기록물 인수인계 대장": "Records handover ledger",
"기록물 인수인계 판정": "Records handover check",
"기록물명": "Title",
"기록물번호": "Record",
"기록물별 점수": "Score by record",
"기록물별 현재 소재": "Where each record is now",
"기준": "Rules",
"끊기지 않았는가": "unbroken",
"끊긴 사슬": "broken chain",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"당사자 연속": "Custody continuity",
"대장": "Ledger",
"대장 넣기로 바로 가기": "Skip to the ledger",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger does not stay",
"마지막 인수자": "Last holder",
"막대 하나가 기록물 한 건이고, 길이는 그 기록물의 점수입니다. 점수가 낮은 건부터 손보면 대장 전체가 가장 빨리 올라갑니다. 표의 마지막 인수자가 비어 있거나 상태가 ‘이동 중’이면 그 기록물은 지금 주인이 없는 것입니다.": "One bar is one record and its length is that record's score. Fixing the lowest first raises the whole ledger fastest. If the last receiver is blank or the condition is “in transit”, no one holds that record now.",
"만든 사람": "Made by",
"머리글 예 — 기록물번호, 기록물명, 순번, 일시, 인계자, 인수자, 인계서명, 인수서명, 장소, 상태, 봉인번호, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — record id, title, step, date, from, to, signed out, signed in, place, condition, seal, note. Column names may differ slightly; absent columns are skipped.",
"머리글 한 줄과 인수인계 건마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 그대로 붙여넣어도 됩니다. 기록물번호가 같은 줄끼리 한 건의 사슬로 묶어 순번 차례로 읽습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per handover is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Lines with the same record id are read as one chain in step order. The ledger is read in the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(기록물 수, 인수인계 건수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 관리권의 이전을 대신하지 않고, 이관·감사 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — record count, handover count, the rules applied and their source. This report does not replace the transfer of custody; it leaves the evidence to bring to a transfer or audit meeting.",
"미종결": "open",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"봉인": "Seal",
"봉인 없음": "no seal",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 기록물입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented record from an invented institution.",
"비우기": "Clear",
"사슬": "Chains",
"사용 안내": "User guide",
"상태": "Condition",
"서명": "Signatures",
"순번은 1부터 끊김 없이 이어져야 하고, 일시는 순번을 따라가야 합니다. 상태가 정상에서 손상으로 바뀌면 그 자리에 조치(보수·복원·격리)를 적어야 하며, 외부로 반출할 때는 봉인번호를 남기고 봉인이 바뀌면 재봉인 사실을 적습니다. 이 값이 비면 사슬이 끊긴 것으로 봅니다.": "Steps must run from 1 without a gap and dates must follow the steps. When the condition changes from good to damaged, the action (repair, restoration, isolation) must be written there; an external move needs a seal number and a seal change needs a re-sealing note. A blank here is read as a broken chain.",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"신호별 점수는 기록물별 충족 비율의 평균입니다. 여기에 높은 지적이 있는 기록물의 비율만큼 감점을 적용합니다 — 사슬 하나가 끊긴 대장은 평균이 높아도 그대로 넘길 수 없기 때문입니다. 점수와 별도로, 높은 지적은 배포·이관 전에 반드시 고칩니다.": "Each signal score is the average of the per-record pass rate. A deduction is then applied for the share of records carrying a high finding — a ledger with one broken chain cannot be passed on just because the average is high. Apart from the score, every high finding must be fixed before transfer.",
"심각도 필터": "Filter by severity",
"양쪽 서명": "both signatures",
"어느 기록물의 사슬이 끊겼나": "Which record lost its chain",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"이 도구는 대장에 적힌 값만 봅니다. 서명이 실제로 본인 것인지, 기록물이 지금 표에 적힌 곳에 실제로 있는지, 봉인이 뜯기지 않았는지, 인수인계서 원본이 있는지는 확인하지 못합니다. 기관의 지침이 이 기준과 다르면 기관 지침을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot verify that a signature is genuine, that the record is actually where the table says, that the seal is intact, or that the signed original exists. When an institution's own guidance differs, follow that guidance first.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
"이 인수인계는": "Is this handover chain",
"이번에 이을 세 사슬": "Three chains to join now",
"인사발령 대장": "Personnel register",
"인쇄 · PDF": "Print · PDF",
"인수인계": "Handovers",
"인수인계 대장을 그대로 넣으세요": "Paste the handover ledger as it is",
"인수인계 연속성 점수": "Handover continuity score",
"일시·상태·봉인은 그 자리에서 남긴다": "Date, condition and seal are recorded on the spot",
"전송": "sent",
"전자기록 이관 세트": "Digital transfer set",
"전체": "All",
"점수를 가장 많이 잃은 신호부터 정합니다. 끊긴 사슬은 소급해 다시 서명을 받거나, 인수인계서를 새로 작성해 사슬을 잇습니다. 고친 뒤 같은 대장을 다시 넣어 점수와 미종결 건수가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. A broken chain is joined by obtaining the missing signature after the fact or writing a new handover form. After fixing, put the same ledger in again and record how the score and the number of open records move.",
"종결·소재": "Closed & held",
"주요 섹션": "Main sections",
"지적 13건": "13 findings",
"책임 공백": "no holder",
"체인 끊김": "chain broken",
"최근 일시": "Last handover",
"판정": "Verdict",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛기록관 2026년 인수인계 대장": "Sample · Hanbit Records Centre, 2026 handover ledger",
"표본 — 사슬이 끊긴 대장": "Sample — a ledger with broken chains",
"표본 — 사슬이 이어진 대장": "Sample — a ledger with unbroken chains",
"표본 인수인계 대장 판정 요약": "Sample handover ledger verdict summary",
"할 일": "To do",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Custody — is this handover chain unbroken";
  var META_EN = {"og:locale": "en_US", "og:title": "Is this handover chain unbroken", "og:description": "Paste a records handover ledger and Custody judges each record on sequence, chronology, custody continuity, signatures, location, condition, seal and current holder on eight signals — with the broken links and open custody pointed out by row. The ledger is never sent.", "twitter:title": "Custody — is this handover chain unbroken", "twitter:description": "Where one record's custody broke, by row number. In the browser only.", "description": "Judge a records handover ledger on sequence, chronology, custody continuity, signatures, location, condition, seal and current holder, and see broken links and open custody by row. The ledger never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
