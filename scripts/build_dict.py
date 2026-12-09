#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Custody 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Custody — is this handover chain unbroken",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Is this handover chain unbroken",
        "og:description": "Paste a records handover ledger and Custody judges each record on sequence, chronology, custody continuity, signatures, location, condition, seal and current holder on eight signals — with the broken links and open custody pointed out by row. The ledger is never sent.",
        "twitter:title": "Custody — is this handover chain unbroken",
        "twitter:description": "Where one record's custody broke, by row number. In the browser only.",
        "description": "Judge a records handover ledger on sequence, chronology, custody continuity, signatures, location, condition, seal and current holder, and see broken links and open custody by row. The ledger never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Custody 홈": "Custody home",
    "기록물 인수인계 판정": "Records handover check",
    "주요 섹션": "Main sections",
    "대장": "Ledger",
    "판정": "Verdict",
    "사슬": "Chains",
    "할 일": "To do",
    "보고서": "Report",
    "기준": "Rules",
    "대장 넣기로 바로 가기": "Skip to the ledger",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 인수인계는": "Is this handover chain",
    "끊기지 않았는가": "unbroken",
    "기록물 이관·인수인계 대장을 그대로 넣으면 기록물마다 여덟 신호 — 연번의 연속, 일시의 순서, 인계자와 인수자가 이어지는지, 양쪽 서명, 보관 장소, 상태와 조치, 봉인, 마지막 소재 — 를 견주어 끊긴 사슬과 책임 공백을 행 번호로 짚습니다. 누가 언제 무엇을 받았는지가 한 줄이라도 비면 그 기록물의 관리권은 그 자리에서 끊깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a records transfer or handover ledger as it is: for each record eight signals — the sequence of steps, the order of dates, whether the hander and receiver connect, both signatures, the storage place, the condition and any action, the seal, and the last known holder — are compared, and broken links and open custody are pointed out by row. If even one line of who handed what to whom and when is blank, custody of that record stops there. The ledger is neither stored nor sent.",
    "바로 판정하기": "Judge the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 기준": "Verdict rules",
    "판정 신호": "decision signals",
    "양쪽 서명": "both signatures",
    "끊긴 사슬": "broken chain",
    "전송": "sent",
    "표본 · 한빛기록관 2026년 인수인계 대장": "Sample · Hanbit Records Centre, 2026 handover ledger",
    "12기록물 · 29건": "12 records · 29 handovers",
    "지적 13건": "13 findings",
    "당사자 연속": "Custody continuity",
    "서명": "Signatures",
    "봉인": "Seal",
    "종결·소재": "Closed & held",
    "기록물": "Record",
    "인사발령 대장": "Personnel register",
    "체인 끊김": "chain broken",
    "전자기록 이관 세트": "Digital transfer set",
    "봉인 없음": "no seal",
    "감사 결과 보고서": "Audit report",
    "책임 공백": "no holder",
    "미종결": "open",
    "높음": "High",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Ledger",
    "인수인계 대장을 그대로 넣으세요": "Paste the handover ledger as it is",
    "머리글 한 줄과 인수인계 건마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 그대로 붙여넣어도 됩니다. 기록물번호가 같은 줄끼리 한 건의 사슬로 묶어 순번 차례로 읽습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per handover is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Lines with the same record id are read as one chain in step order. The ledger is read in the browser only.",
    "기록물 인수인계 대장": "Records handover ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 사슬이 끊긴 대장": "Sample — a ledger with broken chains",
    "표본 — 사슬이 이어진 대장": "Sample — a ledger with unbroken chains",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 기록물번호, 기록물명, 순번, 일시, 인계자, 인수자, 인계서명, 인수서명, 장소, 상태, 봉인번호, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — record id, title, step, date, from, to, signed out, signed in, place, condition, seal, note. Column names may differ slightly; absent columns are skipped.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "관리권은 끊김 없이 이어졌는가": "Did custody continue without a break",
    "신호별 점수는 기록물별 충족 비율의 평균입니다. 여기에 높은 지적이 있는 기록물의 비율만큼 감점을 적용합니다 — 사슬 하나가 끊긴 대장은 평균이 높아도 그대로 넘길 수 없기 때문입니다. 점수와 별도로, 높은 지적은 배포·이관 전에 반드시 고칩니다.": "Each signal score is the average of the per-record pass rate. A deduction is then applied for the share of records carrying a high finding — a ledger with one broken chain cannot be passed on just because the average is high. Apart from the score, every high finding must be fixed before transfer.",
    "인수인계 연속성 점수": "Handover continuity score",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    # ── 03 사슬 ──────────────────────────────────────────────────
    "03 — 사슬": "03 — Chains",
    "어느 기록물의 사슬이 끊겼나": "Which record lost its chain",
    "막대 하나가 기록물 한 건이고, 길이는 그 기록물의 점수입니다. 점수가 낮은 건부터 손보면 대장 전체가 가장 빨리 올라갑니다. 표의 마지막 인수자가 비어 있거나 상태가 ‘이동 중’이면 그 기록물은 지금 주인이 없는 것입니다.": "One bar is one record and its length is that record's score. Fixing the lowest first raises the whole ledger fastest. If the last receiver is blank or the condition is “in transit”, no one holds that record now.",
    "인수인계": "Handovers",
    "기록물별 점수": "Score by record",
    "90점 이상": "90 or above",
    "75–90점": "75–90",
    "75점 미만": "under 75",
    "기록물별 현재 소재": "Where each record is now",
    "기록물번호": "Record",
    "기록물명": "Title",
    "마지막 인수자": "Last holder",
    "최근 일시": "Last handover",
    "상태": "Condition",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 이을 세 사슬": "Three chains to join now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 끊긴 사슬은 소급해 다시 서명을 받거나, 인수인계서를 새로 작성해 사슬을 잇습니다. 고친 뒤 같은 대장을 다시 넣어 점수와 미종결 건수가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. A broken chain is joined by obtaining the missing signature after the fact or writing a new handover form. After fixing, put the same ledger in again and record how the score and the number of open records move.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(기록물 수, 인수인계 건수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 관리권의 이전을 대신하지 않고, 이관·감사 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — record count, handover count, the rules applied and their source. This report does not replace the transfer of custody; it leaves the evidence to bring to a transfer or audit meeting.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 기준 ──────────────────────────────────────────────────
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "관리권은 사람에서 사람으로 잇는다": "Custody passes from person to person",
    "「공공기록물 관리에 관한 법률」 제19조와 같은 법 시행령 제32조(기록물의 이관)·제35조(처리과 기록물 인수)는 기록물을 넘길 때 인수·관리 절차를 거치도록 합니다. 이 도구는 그 절차에서 쓰는 인수인계서의 항목 — 앞선 인수자와 다음 인계자가 같은 사람인지, 양쪽 서명이 있는지, 마지막 인수자가 남았는지 — 을 신호로 삼습니다. 이름은 공백만 지우고 견주므로, 부서명이 함께 적히면 다른 사람으로 볼 수 있습니다.": "Article 19 of the Public Records Management Act and Articles 32 (transfer) and 35 (acceptance by the processing office) of its Enforcement Decree require a transfer procedure and acceptance. This tool takes the fields of the handover form used in that procedure — whether the receiver of one handover is the hander of the next, whether both signatures are present, and whether a last receiver remains — as its signals. Names are compared with only spaces removed, so a name written with a department may read as a different person.",
    "일시·상태·봉인은 그 자리에서 남긴다": "Date, condition and seal are recorded on the spot",
    "순번은 1부터 끊김 없이 이어져야 하고, 일시는 순번을 따라가야 합니다. 상태가 정상에서 손상으로 바뀌면 그 자리에 조치(보수·복원·격리)를 적어야 하며, 외부로 반출할 때는 봉인번호를 남기고 봉인이 바뀌면 재봉인 사실을 적습니다. 이 값이 비면 사슬이 끊긴 것으로 봅니다.": "Steps must run from 1 without a gap and dates must follow the steps. When the condition changes from good to damaged, the action (repair, restoration, isolation) must be written there; an external move needs a seal number and a seal change needs a re-sealing note. A blank here is read as a broken chain.",
    "대장은 남지 않는다": "The ledger does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 기록물입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented record from an invented institution.",
    "이 도구는 대장에 적힌 값만 봅니다. 서명이 실제로 본인 것인지, 기록물이 지금 표에 적힌 곳에 실제로 있는지, 봉인이 뜯기지 않았는지, 인수인계서 원본이 있는지는 확인하지 못합니다. 기관의 지침이 이 기준과 다르면 기관 지침을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot verify that a signature is genuine, that the record is actually where the table says, that the seal is intact, or that the signed original exists. When an institution's own guidance differs, follow that guidance first.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "기록물 이관·인수인계 대장을 연번·일시·당사자 연속·서명·보관 장소·상태·봉인·종결의 여덟 신호로 판정하고, 끊긴 사슬과 책임 공백을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a records handover ledger on eight signals — sequence, chronology, custody continuity, signatures, location, condition, seal and closure — and points at broken chains and open custody by row. It neither stores nor sends the ledger.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
    # ── 속성 ─────────────────────────────────────────────────────
    "표본 인수인계 대장 판정 요약": "Sample handover ledger verdict summary",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "심각도 필터": "Filter by severity",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
