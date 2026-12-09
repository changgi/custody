/*!
 * samples.js — Custody 표본 인수인계 대장. 한빛기록관의 가상 기록물이다. 가상 기관·가상 인물.
 */
const KO_BAD = `기록물번호,기록물명,순번,일시,인계자,인수자,인계서명,인수서명,장소,상태,봉인번호,비고
R-2026-001,2026년 업무계획,1,2026-01-05,김서연,이도현,서명,서명,제1수장고,정상,,
R-2026-001,2026년 업무계획,2,2026-03-02,이도현,박정우,서명,서명,제1수장고,정상,,
R-2026-001,2026년 업무계획,4,2026-06-01,박정우,최민지,서명,서명,제1수장고,정상,,
R-2026-002,인사발령 대장,1,2026-02-01,김서연,이도현,서명,서명,제2수장고,정상,,
R-2026-002,인사발령 대장,2,2026-04-01,이도현,박정우,서명,서명,제2수장고,정상,,
R-2026-002,인사발령 대장,3,2026-05-01,이수진,최민지,서명,서명,제2수장고,정상,,
R-2026-003,예산집행 기록,1,2026-01-10,김서연,이도현,서명,서명,제1수장고,정상,,
R-2026-003,예산집행 기록,2,2026-07-10,이도현,박정우,서명,,제1수장고,정상,,
R-2026-004,민원 처리 대장,1,2026-03-10,김서연,이도현,서명,서명,제3수장고,정상,,
R-2026-004,민원 처리 대장,2,2026-05-10,이도현,박정우,서명,서명,제3수장고,정상,,
R-2026-004,민원 처리 대장,3,2026-04-10,박정우,최민지,서명,서명,제3수장고,정상,,
R-2026-005,보존서고 수용 목록,1,2026-02-15,김서연,이도현,서명,서명,제1수장고,정상,,
R-2026-005,보존서고 수용 목록,2,2026-08-15,이도현,박정우,서명,서명,제1수장고,손상,,
R-2026-006,전자기록 이관 세트,1,2026-04-20,김서연,이도현,서명,서명,제2수장고,정상,,
R-2026-006,전자기록 이관 세트,2,2026-09-20,이도현,박정우,서명,서명,외부 인쇄소 반출,정상,,
R-2026-007,감사 결과 보고서,1,2026-05-02,김서연,이도현,서명,서명,제3수장고,정상,,
R-2026-007,감사 결과 보고서,2,2026-09-02,이도현,,서명,,제3수장고,이동 중,,
R-2026-008,기록관리 위원회 회의록,1,2026-01-20,김서연,이도현,서명,서명,제1수장고,정상,,
R-2026-008,기록관리 위원회 회의록,2,2026-06-20,이도현,박정우,서명,서명,제1수장고,정상,,
R-2026-008,기록관리 위원회 회의록,3,2026-11-20,박정우,최민지,서명,서명,제1수장고,정상,,
R-2026-009,시설 관리 카드,1,2026-02-25,김서연,이도현,서명,서명,제2수장고,정상,,
R-2026-009,시설 관리 카드,1,2026-04-25,이도현,박정우,서명,서명,제2수장고,정상,,
R-2026-009,시설 관리 카드,2,2026-06-25,박정우,최민지,서명,서명,제2수장고,정상,,
R-2026-010,교육 운영 기록,1,2026-03-15,김서연,이도현,서명,서명,제3수장고,정상,,
R-2026-010,교육 운영 기록,2,2027-01-05,이도현,박정우,서명,서명,제3수장고,정상,,
R-2026-011,용역 계약 기록,1,2026-04-05,김서연,이도현,서명,서명,제1수장고,정상,,
R-2026-011,용역 계약 기록,2,2026-08-05,이도현,박정우,서명,서명,,정상,,
R-2026-012,퇴직자 인수인계 묶음,1,2026-05-15,김서연,이도현,서명,서명,제2수장고,정상,B-0412,
R-2026-012,퇴직자 인수인계 묶음,2,2026-10-15,이도현,박정우,서명,서명,제2수장고,정상,B-0412,재봉인 확인`;

const KO_CLEAN = `기록물번호,기록물명,순번,일시,인계자,인수자,인계서명,인수서명,장소,상태,봉인번호,비고
R-2026-101,2026년 감사보고서,1,2026-01-08,김서연,이도현,서명,서명,제1수장고,정상,,
R-2026-101,2026년 감사보고서,2,2026-05-08,이도현,박정우,서명,서명,제1수장고,정상,,
R-2026-101,2026년 감사보고서,3,2026-09-08,박정우,최민지,서명,서명,제1수장고,정상,,
R-2026-102,전자기록 이관 세트,1,2026-02-12,김서연,이도현,서명,서명,제2수장고,정상,B-1001,
R-2026-102,전자기록 이관 세트,2,2026-06-12,이도현,박정우,서명,서명,외부 인쇄소 반출,정상,B-1001,반출 봉인 확인
R-2026-102,전자기록 이관 세트,3,2026-10-12,박정우,최민지,서명,서명,제2수장고,정상,B-1002,재봉인
R-2026-103,인사발령 대장,1,2026-03-03,김서연,이도현,서명,서명,제3수장고,정상,,
R-2026-103,인사발령 대장,2,2026-07-03,이도현,박정우,서명,서명,제3수장고,정상,,
R-2026-104,민원 처리 대장,1,2026-04-14,김서연,이도현,서명,서명,제1수장고,정상,,
R-2026-104,민원 처리 대장,2,2026-08-14,이도현,박정우,서명,서명,제1수장고,일부 손상,,
R-2026-104,민원 처리 대장,3,2026-11-14,박정우,최민지,서명,서명,제1수장고,일부 손상,,보수 완료`;

const EN_BAD = `record,title,step,date,from,to,signed out,signed in,place,condition,seal,note
R-2026-001,2026 work plan,1,2026-01-05,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 1,good,,
R-2026-001,2026 work plan,2,2026-03-02,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 1,good,,
R-2026-001,2026 work plan,4,2026-06-01,Park Jeongwoo,Choi Minji,signed,signed,Vault 1,good,,
R-2026-002,Personnel register,1,2026-02-01,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 2,good,,
R-2026-002,Personnel register,2,2026-04-01,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 2,good,,
R-2026-002,Personnel register,3,2026-05-01,Lee Sujin,Choi Minji,signed,signed,Vault 2,good,,
R-2026-003,Budget execution file,1,2026-01-10,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 1,good,,
R-2026-003,Budget execution file,2,2026-07-10,Lee Dohyeon,Park Jeongwoo,signed,,Vault 1,good,,
R-2026-004,Civil complaint ledger,1,2026-03-10,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 3,good,,
R-2026-004,Civil complaint ledger,2,2026-05-10,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 3,good,,
R-2026-004,Civil complaint ledger,3,2026-04-10,Park Jeongwoo,Choi Minji,signed,signed,Vault 3,good,,
R-2026-005,Shelf inventory,1,2026-02-15,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 1,good,,
R-2026-005,Shelf inventory,2,2026-08-15,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 1,damaged,,
R-2026-006,Digital transfer set,1,2026-04-20,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 2,good,,
R-2026-006,Digital transfer set,2,2026-09-20,Lee Dohyeon,Park Jeongwoo,signed,signed,External printer,good,,
R-2026-007,Audit report,1,2026-05-02,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 3,good,,
R-2026-007,Audit report,2,2026-09-02,Lee Dohyeon,,signed,,Vault 3,in transit,,
R-2026-008,Committee minutes,1,2026-01-20,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 1,good,,
R-2026-008,Committee minutes,2,2026-06-20,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 1,good,,
R-2026-008,Committee minutes,3,2026-11-20,Park Jeongwoo,Choi Minji,signed,signed,Vault 1,good,,
R-2026-009,Facility card,1,2026-02-25,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 2,good,,
R-2026-009,Facility card,1,2026-04-25,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 2,good,,
R-2026-009,Facility card,2,2026-06-25,Park Jeongwoo,Choi Minji,signed,signed,Vault 2,good,,
R-2026-010,Training records,1,2026-03-15,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 3,good,,
R-2026-010,Training records,2,2027-01-05,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 3,good,,
R-2026-011,Service contract,1,2026-04-05,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 1,good,,
R-2026-011,Service contract,2,2026-08-05,Lee Dohyeon,Park Jeongwoo,signed,signed,,good,,
R-2026-012,Retiree handover set,1,2026-05-15,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 2,good,B-0412,
R-2026-012,Retiree handover set,2,2026-10-15,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 2,good,B-0412,re-sealed`;

const EN_CLEAN = `record,title,step,date,from,to,signed out,signed in,place,condition,seal,note
R-2026-101,Audit report 2026,1,2026-01-08,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 1,good,,
R-2026-101,Audit report 2026,2,2026-05-08,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 1,good,,
R-2026-101,Audit report 2026,3,2026-09-08,Park Jeongwoo,Choi Minji,signed,signed,Vault 1,good,,
R-2026-102,Digital transfer set,1,2026-02-12,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 2,good,B-1001,
R-2026-102,Digital transfer set,2,2026-06-12,Lee Dohyeon,Park Jeongwoo,signed,signed,External printer,good,B-1001,seal checked
R-2026-102,Digital transfer set,3,2026-10-12,Park Jeongwoo,Choi Minji,signed,signed,Vault 2,good,B-1002,re-sealed
R-2026-103,Personnel register,1,2026-03-03,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 3,good,,
R-2026-103,Personnel register,2,2026-07-03,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 3,good,,
R-2026-104,Civil complaint ledger,1,2026-04-14,Kim Seoyeon,Lee Dohyeon,signed,signed,Vault 1,good,,
R-2026-104,Civil complaint ledger,2,2026-08-14,Lee Dohyeon,Park Jeongwoo,signed,signed,Vault 1,minor damage,,
R-2026-104,Civil complaint ledger,3,2026-11-14,Park Jeongwoo,Choi Minji,signed,signed,Vault 1,minor damage,,repaired`;

export function sample(kind, lang = "ko") {
  const bad = lang === "en" ? EN_BAD : KO_BAD;
  const clean = lang === "en" ? EN_CLEAN : KO_CLEAN;
  return kind === "clean" ? clean : bad;
}
