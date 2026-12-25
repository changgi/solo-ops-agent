#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""build_report.py — reports/benchmark.json 에서 BENCHMARK_REPORT.md 를 만든다.

    python3 scripts/build_report.py      # node scripts/benchmark.mjs 다음에 실행

verify_doc_sync.py 가 이 문서의 표 행을 benchmark.json 과 글자까지 대조한다.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

CAT = {'stockout': '재고 소진 임박', 'oversell': '재고 초과 판매', 'quota': '업로드·호출 한도', 'credit': 'API 크레딧',
       'shipping': '배송 지연', 'margin': '가격·마진', 'mixed': '복합', 'quiet': '조용히 통과할 변동', 'ambiguous': '판단 갈림'}
QUIET = {'within_range': '정상 범위 내 변동', 'transient_spike': '일시 스파이크 (하루 변동)',
         'replenishment_scheduled': '예약 입고가 소진 전 도착', 'auto_recharge': '자동 충전·한도 상향 예정',
         'test_account': '테스트 계정 변동', 'not_selling': '판매 중지·비공개 품목', 'quota_window_reset': '한도 리셋이 소진보다 먼저'}
GRAY = {'seasonal_safety': '비수기 안전재고 기준', 'bundle_component': '묶음상품 구성품 변동',
        'partial_restock': '부분 입고 예약', 'carrier_notice': '택배사 지연 공지 (자체 출고 정상)'}
KIND = {'stock': '재고', 'quota': '업로드·호출 한도', 'credit': 'API 크레딧', 'shipping': '배송', 'price': '가격·마진'}


def p3(x: float) -> str:
    return f"{x:.3f}"


def main() -> None:
    b = json.loads((ROOT / "reports" / "benchmark.json").read_text(encoding="utf-8"))
    s = b["systems"]
    base, a0, a1 = s["baseline"], s["agentBase"], s["agentLearned"]
    c = b["corpus"]
    L: list[str] = []
    L.append("# BENCHMARK_REPORT — 가게지기 (solo-ops-agent)")
    L.append("")
    L.append("> 32개 운영 점검 시나리오(관측 이벤트 128건 · 정답 긴급 알림 26건)를 **단순 고정 임계치 Baseline** · **에이전트 기본 규칙** · **에이전트 학습 규칙 후** 세 시스템에 같은 채점으로 돌린 실측입니다. 시스템마다 7회 반복(총 224회 실행).")
    L.append("> ※ 스토어·채널·품목·수치는 모두 벤치마크용 예시 데이터이며 실제 판매·계정과 무관합니다.")
    L.append("")
    L.append("## 1. 핵심 결과 (7회 반복 집계)")
    L.append("")
    L.append("| 시스템 | 정밀도 | 재현율 | F1 | TP | FP | FN | 오알람률 | 지연 중앙(ms) | p95(ms) |")
    L.append("| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |")
    L.append(f"| 단순 Baseline (고정 임계치 룰) | {p3(base['precision'])} | {p3(base['recall'])} | {p3(base['f1'])} | {base['tp']} | {base['fp']} | {base['fn']} | {base['falseAlarmRate']*100:.1f}% | {base['latencyMs']['median']:.2f} | {base['latencyMs']['p95']:.2f} |")
    L.append(f"| 에이전트 · 기본 규칙 | {p3(a0['precision'])} | {p3(a0['recall'])} | {p3(a0['f1'])} | {a0['tp']} | {a0['fp']} | {a0['fn']} | {a0['falseAlarmRate']*100:.1f}% | {a0['latencyMs']['median']:.2f} | {a0['latencyMs']['p95']:.2f} |")
    L.append(f"| **에이전트 · 학습 규칙 후** | **{p3(a1['precision'])}** | **{p3(a1['recall'])}** | **{p3(a1['f1'])}** | **{a1['tp']}** | **{a1['fp']}** | **{a1['fn']}** | **{a1['falseAlarmRate']*100:.1f}%** | **{a1['latencyMs']['median']:.2f}** | **{a1['latencyMs']['p95']:.2f}** |")
    L.append("")
    L.append("- 오알람률 = 오탐 / 전체 알림 (불필요한 알림률).")
    L.append(f"- **시나리오 {c['scenarios']}개 · 정답 긴급 알림 {c['mustAlert']}건 · 관측 이벤트 {c['events']}건 · 조용히 통과 {c['quietEvents']}건 · 판단 갈림 {c['grayAlerts']}건**")
    L.append(f"- 7회 × {c['scenarios']}건 = {b['repeat'] * c['scenarios']}회/시스템 · 판단은 결정적이라 정밀도·재현율은 회차마다 같고 지연만 달라진다.")
    L.append("")
    L.append("### 무엇을 맞히는가")
    L.append("")
    L.append("정답 긴급 알림(mustAlert)은 실제로 발주·충전·차단·가격 조정이 필요한 6종입니다.")
    L.append("")
    L.append("| 코드 | 알림 유형 | 정답 수 | 조건 |")
    L.append("| --- | --- | ---: | --- |")
    L.append(f"| W1 | 재고 소진 임박 | {c['mustByType']['stockout_imminent']} | 현재 재고 < 하루 판매량 × 리드타임 + 안전재고, 소진 전 입고 예약 없음 |")
    L.append(f"| W2 | 재고 초과 판매·품절 후 주문 | {c['mustByType']['oversell']} | 재고 0 이하인데 주문·판매가 이어짐 |")
    L.append(f"| W3 | 업로드·호출 한도 소진 임박 | {c['mustByType']['quota_exhaust_imminent']} | 잔여 한도 ÷ 하루 소모 < 리셋까지 남은 일수 |")
    L.append(f"| W4 | API 크레딧 소진 임박 | {c['mustByType']['credit_runway']} | 잔여 크레딧 ÷ 하루 소모 < 다음 충전일까지 남은 일수, 자동 충전 없음 |")
    L.append(f"| W5 | 배송 지연 임계 초과 | {c['mustByType']['shipping_delay']} | 평균 배송 지연 > 약속 배송일 × 1.5 |")
    L.append(f"| W6 | 마진 붕괴·가격 조정 필요 | {c['mustByType']['margin_breach']} | 마진 < 품목 기준 마진 |")
    L.append("")
    L.append("조용히 통과(quiet)는 7종, 판단 갈림(gray)은 4종입니다. **판단 갈림을 포함해 mustAlert 가 아닌 알림은 모두 오탐(FP)으로 셉니다.**")
    L.append("")
    L.append("| 구분 | 종류 | 건수 |")
    L.append("| --- | --- | ---: |")
    for k in ['within_range', 'transient_spike', 'replenishment_scheduled', 'auto_recharge', 'test_account', 'not_selling', 'quota_window_reset']:
        L.append(f"| 조용히 통과 | {QUIET[k]} | {c['quietByClass'].get(k, 0)} |")
    for k in ['seasonal_safety', 'bundle_component', 'partial_restock', 'carrier_notice']:
        L.append(f"| 판단 갈림 | {GRAY[k]} | {c['grayByClass'].get(k, 0)} |")
    L.append("")
    L.append("### 코퍼스 구성")
    L.append("")
    L.append("| 분류 | 시나리오 수 |")
    L.append("| --- | ---: |")
    for k in ['stockout', 'oversell', 'quota', 'credit', 'shipping', 'margin', 'mixed', 'quiet', 'ambiguous']:
        L.append(f"| {CAT[k]} | {c['byCategory'][k]} |")
    L.append("")
    L.append("| 관측 이벤트 유형 | 건수 |")
    L.append("| --- | ---: |")
    for k in ['stock', 'quota', 'credit', 'shipping', 'price']:
        L.append(f"| {KIND[k]} | {c['byKind'][k]} |")
    L.append("")
    L.append("## 2. 회차별 결과 — 에이전트(학습 규칙 후) 7회")
    L.append("")
    L.append("| 회차 | 정밀도 | 재현율 | F1 | TP | FP | FN | 시나리오 평균 지연(ms) |")
    L.append("| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |")
    for i, r in enumerate(a1['perRun'], 1):
        L.append(f"| {i} | {p3(r['precision'])} | {p3(r['recall'])} | {p3(r['f1'])} | {r['tp']} | {r['fp']} | {r['fn']} | {r['meanLatencyMs']:.3f} |")
    L.append("")
    lat = a1['latencyMs']
    bl = base['latencyMs']
    L.append(f"- 지연(시나리오 1건): 학습 후 평균 {lat['mean']:.3f}ms ± {lat['sd']:.3f}ms · 중앙 {lat['median']:.2f}ms · p95 {lat['p95']:.2f}ms · 범위 {lat['min']:.2f}–{lat['max']:.2f}ms")
    L.append(f"- Baseline 지연 중앙 {bl['median']:.2f}ms — 에이전트가 더 걸리지만 1ms 아래이고, 판단 비용보다 알림 하나를 놓치지 않는 것이 목적이다.")
    L.append("")
    L.append("## 3. 거절 → 규칙 → 회귀시험 기록")
    L.append("")
    L.append("| 시나리오 | 이벤트 | 거절 사유 | 판정 | 회귀시험 (과거 32개 시나리오) |")
    L.append("| --- | --- | --- | --- | --- |")
    for e in b['learning']['episodes']:
        v = e['validation']
        if e['accepted']:
            status = "활성화"
            fp_txt = f"오탐 {v['fpBefore']} → {v['fpAfter']} (−{v['fpReduced']}) · 미탐 {v['misses']}"
        else:
            status = "**차단**"
            fp_txt = f"오탐 {v['fpBefore']} → {v['fpAfter']} (변화 없음) · **미탐 {v['misses']}**"
        L.append(f"| {e['scenarioId']} | {e['eventId']} | {e['reasonCode']} | {status} | {fp_txt} |")
    L.append("")
    L.append("- 스크립트 에피소드는 거절 사유 코드(reasonCode)와 함께 기록된다. 사유 이름은 `engine/lexicon.js` 의 `REJECT_REASONS` 에 있다.")
    L.append("- 활성화 조건: **오탐 감소 + 미탐 0건**. 하나라도 놓치면 차단하고 판단에 쓰지 않는다.")
    L.append("- 화면 E2E 흐름: S21 택배사 지연 공지 거절 → R-5 활성(오탐 1→0) · S13 OpenAI 크레딧 거절 → R-6 차단(미탐 1).")
    L.append("")
    L.append("## 4. 시나리오별 오탐/미탐 (FP/FN)")
    L.append("")
    L.append("| ID | 운영 시나리오 | 분류 | Baseline | 에이전트 기본 | 에이전트 학습 후 |")
    L.append("| --- | --- | --- | ---: | ---: | ---: |")
    for i, d in enumerate(a1['perScenario']):
        bb = base['perScenario'][i]
        b0 = a0['perScenario'][i]
        bl2 = a1['perScenario'][i]
        L.append(f"| {d['id']} | {d['title']} | {CAT[d['category']]} | {bb['fp']}/{bb['fn']} | {b0['fp']}/{b0['fn']} | {bl2['fp']}/{bl2['fn']} |")
    L.append("")
    L.append("- 칸은 `FP/FN`. Baseline 은 32개 중 31개 시나리오에서 오탐을 내고 9건의 정답 긴급 알림을 놓친다.")
    L.append("- 에이전트 기본은 정답 26건을 모두 잡고(미탐 0), 판단 갈림 5건만 남긴다. 학습 후 남는 오탐은 S21 E3 택배사 지연 공지 1건이다.")
    L.append("")
    L.append("## 5. 검증 재현")
    L.append("")
    L.append("- 단위 시험 (84개) — `npm test`")
    L.append("- 화면 E2E (Chromium, 47개 검사) — `python3 tests/e2e_ui.py --base http://127.0.0.1:8787`")
    L.append("- 벤치마크 게이트 — `node scripts/benchmark.mjs --gate --no-write`")
    L.append("- 문서 수치 대조 — `python3 scripts/verify_doc_sync.py --gate`")
    L.append("- 에이전트 표준 — `python3 <toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py lint --project .` · `run --project .`")
    L.append("")
    L.append("## 6. 산식")
    L.append("")
    L.append("- 정밀도 = TP / (TP + FP) · 재현율 = TP / (TP + FN) · F1 = 2PR / (P + R)")
    L.append("- 오알람률 = FP / (TP + FP) = 1 − 정밀도 (불필요한 알림률)")
    L.append("- TP = 정답 긴급 알림(mustAlert)과 같은 이벤트·같은 유형으로 맞춘 알림. 같은 이벤트를 다른 유형으로 올리면 TP 가 아니다.")
    L.append("- 지연 = `analyzeSnapshot` 진입부터 반환까지 `performance.now()` 실측 (시나리오 1건 단위).")
    L.append("")
    (ROOT / "BENCHMARK_REPORT.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print("BENCHMARK_REPORT.md written")


if __name__ == "__main__":
    main()
