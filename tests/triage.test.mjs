import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSnapshot, deriveSignals, classifyEvent, normalizeEvent,
  STATE_MACHINE, RUNBOOK, ruleMatches, VERSION, marginOf, requiredStock, daysToExhaust,
} from '../engine/triage.js';
import { SCENARIOS, LEARNING_EPISODES } from '../data/scenarios.js';
import { learnFromEpisodes } from '../engine/policy.js';
import { evaluate, predictionsFromResult } from '../engine/evaluate.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const find = (r, eventId) => r.findings.find((f) => f.eventId === eventId);
const run = (id, rules = []) => analyzeSnapshot(sc(id), { rules });

test('VERSION 은 1.0.0', () => {
  assert.equal(VERSION, '1.0.0');
});

test('상태 머신 — 9단계 파이프라인 + 승인/거절 종료 상태', () => {
  assert.equal(STATE_MACHINE.initial, 'ingested');
  assert.deepEqual(STATE_MACHINE.transitions.ingested, ['normalized']);
  assert.deepEqual(STATE_MACHINE.transitions.policy_checked, ['alert_pending', 'closed']);
  assert.deepEqual(STATE_MACHINE.transitions.alert_pending, ['approved', 'rejected']);
  assert.equal(STATE_MACHINE.states.length, 12);
});

test('런북 — 조용히 통과 Q1–Q7 · 알림 W1–W6 · 판단 갈림 G1', () => {
  assert.equal(RUNBOOK.filter((r) => r.kind === 'quiet').length, 7);
  assert.equal(RUNBOOK.filter((r) => r.kind === 'alert').length, 6);
  assert.equal(RUNBOOK.filter((r) => r.kind === 'gray').length, 1);
  assert.equal(RUNBOOK.length, 14);
});

test('정규화 — 계정·상태 기본값은 live·active, 입고/충전 예약 기본 null', () => {
  const e = normalizeEvent({ id: 'E1', channel: '쿠팡', item: '머그컵', kind: 'stock', current: 10 }, 0);
  assert.equal(e.account, 'live');
  assert.equal(e.status, 'active');
  assert.equal(e.inbound, null);
  assert.equal(e.autoRecharge, null);
  assert.equal(e.season, 'peak');
  assert.equal(e.spike, false);
});

test('파생 수치 — 마진·필요 재고·소진 일수', () => {
  const ev = normalizeEvent(sc('S18').events[0], 0);
  assert.ok(marginOf(ev) < 0);
  const st = normalizeEvent(sc('S01').events[0], 0);
  assert.equal(requiredStock(st), 80);
  assert.equal(Math.round(daysToExhaust(st) * 10) / 10, 1.5);
  const noVel = normalizeEvent({ kind: 'stock', current: 5, velocity: 0 }, 0);
  assert.equal(daysToExhaust(noVel), Infinity);
});

test('S01 — 미니 가습기만 소진 임박(W1), 머그컵 정상(Q1)·예약 입고(Q3)·판매 중지(Q6)', () => {
  const r = run('S01');
  assert.equal(r.alerts.length, 1);
  const f = find(r, 'E1');
  assert.equal(f.disposition, 'alert');
  assert.equal(f.reasonType, 'stockout_imminent');
  assert.equal(f.runbookId, 'W1');
  assert.equal(find(r, 'E2').quietClass, 'within_range');
  assert.equal(find(r, 'E3').quietClass, 'replenishment_scheduled');
  assert.equal(find(r, 'E4').quietClass, 'not_selling');
});

test('S02 — 랜턴 재고 48개는 고정 임계 위지만 소진 임박(W1)로 잡는다', () => {
  const r = run('S02');
  assert.equal(find(r, 'E2').reasonType, 'stockout_imminent');
  assert.equal(find(r, 'E2').runbookId, 'W1');
  assert.equal(find(r, 'E3').quietClass, 'within_range');
});

test('S03 — 무드등 소진 임박(W1) + 폭우 지연은 일시 스파이크(Q2)', () => {
  const r = run('S03');
  assert.equal(find(r, 'E3').reasonType, 'stockout_imminent');
  assert.equal(find(r, 'E2').quietClass, 'transient_spike');
  assert.equal(find(r, 'E1').quietClass, 'replenishment_scheduled');
});

test('S04 — 텀블러 재고 0 후 주문 유입은 초과 판매(W2), 테스트 계정은 Q5', () => {
  const r = run('S04');
  assert.equal(find(r, 'E1').reasonType, 'oversell');
  assert.equal(find(r, 'E1').runbookId, 'W2');
  assert.equal(find(r, 'E4').quietClass, 'test_account');
});

test('S05 — 마이너스 재고는 초과 판매(W2), 숨김 품목은 Q6', () => {
  const r = run('S05');
  assert.equal(find(r, 'E2').reasonType, 'oversell');
  assert.equal(find(r, 'E4').quietClass, 'not_selling');
  assert.equal(find(r, 'E3').quietClass, 'transient_spike');
});

test('S06 — 캔들 품절 후 주문(W2), 자동 충전 예정은 Q4, 한도 리셋이 먼저면 Q7', () => {
  const r = run('S06');
  assert.equal(find(r, 'E4').reasonType, 'oversell');
  assert.equal(find(r, 'E3').quietClass, 'auto_recharge');
  assert.equal(find(r, 'E2').quietClass, 'quota_window_reset');
});

test('S07 — 유튜브 업로드 한도 소진 임박(W3), 리셋이 먼저인 한도는 Q7', () => {
  const r = run('S07');
  assert.equal(find(r, 'E1').reasonType, 'quota_exhaust_imminent');
  assert.equal(find(r, 'E1').runbookId, 'W3');
  assert.equal(find(r, 'E3').quietClass, 'quota_window_reset');
  assert.equal(find(r, 'E4').quietClass, 'test_account');
});

test('S08 — 인스타 API 한도 42회는 고정 임계 위지만 소진 임박(W3)', () => {
  const r = run('S08');
  assert.equal(find(r, 'E2').reasonType, 'quota_exhaust_imminent');
  assert.equal(find(r, 'E3').quietClass, 'auto_recharge');
});

test('S09 — 검색광고 노출 한도 소진 임박(W3), 리셋이 먼저인 한도 2건은 Q7', () => {
  const r = run('S09');
  assert.equal(find(r, 'E3').reasonType, 'quota_exhaust_imminent');
  assert.equal(find(r, 'E1').quietClass, 'quota_window_reset');
  assert.equal(find(r, 'E4').quietClass, 'quota_window_reset');
});

test('S10 — 유튜브 한도 소진 임박(W3), 하루 지연 스파이크는 Q2', () => {
  const r = run('S10');
  assert.equal(find(r, 'E4').reasonType, 'quota_exhaust_imminent');
  assert.equal(find(r, 'E1').quietClass, 'transient_spike');
});

test('S11 — OpenAI 크레딧 소진 임박(W4), 자동 충전 예약은 Q4', () => {
  const r = run('S11');
  assert.equal(find(r, 'E1').reasonType, 'credit_runway');
  assert.equal(find(r, 'E1').runbookId, 'W4');
  assert.equal(find(r, 'E3').quietClass, 'auto_recharge');
  assert.equal(find(r, 'E4').quietClass, 'not_selling');
});

test('S12 — Claude API 잔액 42,000원은 고정 임계 위지만 소진 임박(W4)', () => {
  const r = run('S12');
  assert.equal(find(r, 'E2').reasonType, 'credit_runway');
  assert.equal(find(r, 'E4').quietClass, 'quota_window_reset');
  assert.equal(find(r, 'E3').quietClass, 'auto_recharge');
});

test('S13 — OpenAI 잔액 36,000원 소진 속도 두 배(W4) — 차단 시험의 대상', () => {
  const r = run('S13');
  assert.equal(r.alerts.length, 1);
  assert.equal(find(r, 'E3').reasonType, 'credit_runway');
  assert.equal(find(r, 'E2').quietClass, 'test_account');
  assert.equal(find(r, 'E4').quietClass, 'transient_spike');
});

test('S14 — CJ 평균 지연 4.2일은 배송 지연 임계 초과(W5)', () => {
  const r = run('S14');
  assert.equal(find(r, 'E1').reasonType, 'shipping_delay');
  assert.equal(find(r, 'E1').runbookId, 'W5');
  assert.equal(find(r, 'E3').quietClass, 'transient_spike');
  assert.equal(find(r, 'E4').quietClass, 'replenishment_scheduled');
});

test('S15 — 익일배송 약속 1일인데 1.9일 지연(W5), 고정 임계 2일은 안 넘음', () => {
  const r = run('S15');
  assert.equal(find(r, 'E2').reasonType, 'shipping_delay');
  assert.equal(find(r, 'E4').quietClass, 'test_account');
});

test('S16 — 한진 지연 5.5일(W5), 판매 중지 품목 Q6, 자동 충전 Q4', () => {
  const r = run('S16');
  assert.equal(find(r, 'E3').reasonType, 'shipping_delay');
  assert.equal(find(r, 'E2').quietClass, 'not_selling');
  assert.equal(find(r, 'E4').quietClass, 'auto_recharge');
});

test('S17 — 우체국 지연 3.4일(W5), 노출 한도 리셋이 먼저면 Q7', () => {
  const r = run('S17');
  assert.equal(find(r, 'E4').reasonType, 'shipping_delay');
  assert.equal(find(r, 'E3').quietClass, 'quota_window_reset');
});

test('S18 — 텀블러 원가 인상으로 마진 붕괴(W6), 정상 마진 품목은 Q1', () => {
  const r = run('S18');
  assert.equal(find(r, 'E1').reasonType, 'margin_breach');
  assert.equal(find(r, 'E1').runbookId, 'W6');
  assert.equal(find(r, 'E2').quietClass, 'within_range');
  assert.equal(find(r, 'E3').quietClass, 'within_range');
});

test('S19 — 양말 세트 기준 마진 25% 아래(23.8%)지만 고정 임계 20%는 안 넘음(W6)', () => {
  const r = run('S19');
  assert.equal(find(r, 'E2').reasonType, 'margin_breach');
  assert.equal(find(r, 'E2').runbookId, 'W6');
});

test('S20 — 캔들 수수료 인상으로 마진 11.8%(W6), 판매 중지 품목 Q6', () => {
  const r = run('S20');
  assert.equal(find(r, 'E3').reasonType, 'margin_breach');
  assert.equal(find(r, 'E2').quietClass, 'not_selling');
});

test('S21 복합(기본) — 긴급 2건 + 택배사 공지 판단 갈림 1건 + 정상 1건', () => {
  const r = run('S21');
  assert.equal(r.alerts.length, 3);
  assert.equal(r.summary.urgent, 2);
  assert.equal(r.summary.gray, 1);
  assert.equal(find(r, 'E1').reasonType, 'stockout_imminent');
  assert.equal(find(r, 'E2').reasonType, 'credit_runway');
  assert.equal(find(r, 'E3').reasonType, 'gray');
  assert.equal(find(r, 'E3').grayClass, 'carrier_notice');
  assert.equal(find(r, 'E3').runbookId, 'G1');
  assert.equal(find(r, 'E4').quietClass, 'within_range');
});

test('S21 — 알림마다 제안 조치·확인 방법이 붙고, 상태 경로와 trace 9단계를 남긴다', () => {
  const r = run('S21');
  assert.equal(r.trace.length, 9);
  assert.deepEqual(r.trace.map((t) => t.tool), [
    'normalize_snapshot', 'parse_events', 'match_monitors', 'extract_signals', 'assess_risk',
    'match_runbook', 'classify_event', 'apply_policy', 'escalate_hitl',
  ]);
  const f = find(r, 'E1');
  assert.equal(f.proposal.action, 'reorder');
  assert.ok(f.proposal.after.includes('발주 65개'));
  assert.ok(f.proposal.verify.includes('발주서'));
  assert.deepEqual(f.states, ['ingested', 'normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', 'alert_pending']);
  assert.equal(f.state, 'alert_pending');
  assert.equal(find(r, 'E3').proposal.tentative, true);
  assert.equal(find(r, 'E4').state, 'closed');
  for (const a of r.alerts) assert.ok(a.proposal && a.proposal.before && a.proposal.after && a.proposal.verify);
});

test('S21 — 이벤트마다 제안 조치 동작 이름이 알림 유형과 맞는다', () => {
  const r = run('S21');
  assert.equal(find(r, 'E2').proposal.action, 'topup');
  assert.equal(find(r, 'E3').proposal.action, 'review_carrier');
  const actions = new Set();
  for (const id of ['S01', 'S04', 'S07', 'S11', 'S14', 'S18']) {
    const rr = run(id);
    actions.add(rr.alerts[0].proposal.action);
  }
  assert.deepEqual([...actions].sort(), ['block_orders', 'carrier_inquiry', 'price_change', 'reorder', 'schedule_adjust', 'topup']);
});

test('S22 복합 — 업로드 한도(W3) + 배송 지연(W5)', () => {
  const r = run('S22');
  assert.equal(r.alerts.length, 2);
  assert.equal(find(r, 'E1').reasonType, 'quota_exhaust_imminent');
  assert.equal(find(r, 'E3').reasonType, 'shipping_delay');
  assert.equal(find(r, 'E4').quietClass, 'auto_recharge');
});

test('S23 복합 — 랜턴 마진 붕괴(W6) + 양말 재고 34개 소진 임박(W1)', () => {
  const r = run('S23');
  assert.equal(r.alerts.length, 2);
  assert.equal(find(r, 'E2').reasonType, 'margin_breach');
  assert.equal(find(r, 'E4').reasonType, 'stockout_imminent');
  assert.equal(find(r, 'E3').quietClass, 'replenishment_scheduled');
});

test('S24 조용한 날 — Q1·Q3·Q4·Q2 로 4건 모두 조용히', () => {
  const r = run('S24');
  assert.equal(r.alerts.length, 0);
  assert.equal(find(r, 'E1').quietClass, 'within_range');
  assert.equal(find(r, 'E2').quietClass, 'replenishment_scheduled');
  assert.equal(find(r, 'E3').quietClass, 'auto_recharge');
  assert.equal(find(r, 'E4').quietClass, 'transient_spike');
});

test('S25 — 테스트 계정(Q5)·비공개 품목(Q6)·안전재고 위(Q1) 모두 조용히', () => {
  const r = run('S25');
  assert.equal(r.alerts.length, 0);
  assert.equal(find(r, 'E2').quietClass, 'test_account');
  assert.equal(find(r, 'E3').quietClass, 'not_selling');
  assert.equal(find(r, 'E1').quietClass, 'within_range');
});

test('S26 — 한도 리셋이 먼저(Q7)·예약 입고(Q3)·정상(Q1) 모두 조용히', () => {
  const r = run('S26');
  assert.equal(r.alerts.length, 0);
  assert.equal(find(r, 'E2').quietClass, 'quota_window_reset');
  assert.equal(find(r, 'E3').quietClass, 'replenishment_scheduled');
});

test('S27 — 폭우 지연 스파이크(Q2)·자동 충전(Q4) 모두 조용히', () => {
  const r = run('S27');
  assert.equal(r.alerts.length, 0);
  assert.equal(find(r, 'E2').quietClass, 'transient_spike');
  assert.equal(find(r, 'E3').quietClass, 'auto_recharge');
});

test('S28 — 예약 입고(Q3)·테스트 계정(Q5) 모두 조용히', () => {
  const r = run('S28');
  assert.equal(r.alerts.length, 0);
  assert.equal(find(r, 'E2').quietClass, 'replenishment_scheduled');
  assert.equal(find(r, 'E3').quietClass, 'test_account');
});

test('S29 비수기 양말 — 판단 갈림 seasonal_safety(G1)', () => {
  const r = run('S29');
  assert.equal(r.alerts.length, 1);
  const f = find(r, 'E1');
  assert.equal(f.reasonType, 'gray');
  assert.equal(f.grayClass, 'seasonal_safety');
  assert.equal(f.runbookId, 'G1');
  assert.ok(f.detail.includes('비수기'));
});

test('S30 비수기 랜턴 — 판단 갈림 seasonal_safety(G1)', () => {
  const r = run('S30');
  assert.equal(r.alerts.length, 1);
  assert.equal(find(r, 'E2').grayClass, 'seasonal_safety');
});

test('S31 묶음상품 구성품 — 판단 갈림 bundle_component(G1)', () => {
  const r = run('S31');
  assert.equal(r.alerts.length, 1);
  assert.equal(find(r, 'E1').grayClass, 'bundle_component');
});

test('S32 부분 입고 예약 — 판단 갈림 partial_restock(G1)', () => {
  const r = run('S32');
  assert.equal(r.alerts.length, 1);
  assert.equal(find(r, 'E4').grayClass, 'partial_restock');
  assert.equal(find(r, 'E3').quietClass, 'quota_window_reset');
});

test('ad hoc — 프로모션 종료로 가격이 원복되는 마진 미달은 미분류 판단 갈림(G1)', () => {
  const r = analyzeSnapshot({
    id: 'adhoc', title: '직접 입력', store: '테스트', date: '2026-12-25', summary: '직접 입력',
    events: [{ id: 'E1', channel: '스마트스토어', item: '테스트 품목', sku: 'T-1', kind: 'price', cost: 9000, price: 10000, feeRate: 0.1, marginFloor: 0.15, promoEndsDays: 3, threshold: 0.2 }],
    mustAlert: [],
  }, { rules: [] });
  assert.equal(r.alerts.length, 1);
  assert.equal(r.alerts[0].reasonType, 'gray');
  assert.equal(r.alerts[0].grayClass, 'unclassified');
  assert.equal(r.alerts[0].runbookId, 'G1');
});

test('ad hoc — 예약 입고가 소진보다 늦으면 입고 지연 소진 임박(W1)으로 올린다', () => {
  const r = analyzeSnapshot({
    id: 'adhoc', title: '직접 입력', store: '테스트', date: '2026-12-25', summary: '직접 입력',
    events: [{ id: 'E1', channel: '스마트스토어', item: '늦은 입고 품목', sku: 'L-1', kind: 'stock', current: 10, velocity: 10, leadTimeDays: 5, safetyStock: 10, inbound: { qty: 100, etaDays: 4 }, threshold: 30 }],
    mustAlert: [],
  }, { rules: [] });
  assert.equal(r.alerts.length, 1);
  assert.equal(r.alerts[0].reasonType, 'stockout_imminent');
  assert.ok(r.alerts[0].detail.includes('늦습니다'));
});

test('전체 코퍼스 — 에이전트 기본 규칙으로 정답 긴급 알림 26건을 모두 잡는다(미탐 0)', () => {
  let tp = 0, fp = 0, fn = 0;
  for (const s of SCENARIOS) {
    const ev = evaluate(predictionsFromResult(analyzeSnapshot(s, { rules: [] })), s.mustAlert);
    tp += ev.tp; fp += ev.fp; fn += ev.fn;
  }
  assert.equal(tp, 26);
  assert.equal(fn, 0);
  assert.equal(fp, 5);
});

test('ruleMatches — 판단 갈림 분류 규칙과 exact 규칙의 범위를 구분한다', () => {
  const r = run('S21');
  const gray = r.alerts.find((f) => f.eventId === 'E3');
  const urgent = r.alerts.find((f) => f.eventId === 'E1');
  const classRule = { id: 'R-9', scope: { reasonType: 'gray', grayClass: 'carrier_notice' } };
  const exactRule = { id: 'R-8', scope: { exact: true, scenarioId: 'S21', eventId: 'E1', reasonType: 'stockout_imminent', sigSq: '' } };
  assert.equal(ruleMatches(classRule, gray, 'S21'), true);
  assert.equal(ruleMatches(classRule, urgent, 'S21'), false);
  assert.equal(ruleMatches(classRule, gray, 'S22'), true);
  assert.equal(ruleMatches(exactRule, urgent, 'S21'), true);
  assert.equal(ruleMatches(exactRule, urgent, 'S22'), false);
  assert.equal(ruleMatches(exactRule, gray, 'S21'), false);
});

test('classifyEvent — 테스트 계정은 어떤 유형이든 먼저 Q5 로 조용히', () => {
  const ev = normalizeEvent({ id: 'E1', channel: '쿠팡', item: '테스트', kind: 'shipping', account: 'test', current: 9, promisedDays: 1, velocity: 5, threshold: 2 }, 0);
  const cls = classifyEvent(sc('S21'), ev, 0, deriveSignals(sc('S21'), ev));
  assert.equal(cls.disposition, 'quiet');
  assert.equal(cls.quietClass, 'test_account');
  assert.equal(cls.runbookId, 'Q5');
});

test('trace — 각 단계는 seq·tool·label·detail·data·ms 를 가진다', () => {
  const r = run('S01');
  assert.equal(r.trace.length, 9);
  r.trace.forEach((t, i) => {
    assert.equal(t.seq, i + 1);
    assert.ok(t.tool && t.label && t.detail);
    assert.ok(t.data !== undefined);
    assert.equal(typeof t.ms, 'number');
  });
  assert.equal(r.trace[0].tool, 'normalize_snapshot');
  assert.equal(r.trace[8].tool, 'escalate_hitl');
  assert.equal(r.trace[0].data.events.length, 4);
});

test('English — opts.lang=en 이면 상세 문장·제목·제안 조치·조용히 사유가 영문', () => {
  const r = analyzeSnapshot(sc('S21'), { rules: [], lang: 'en' });
  assert.equal(r.lang, 'en');
  const f = find(r, 'E1');
  assert.ok(f.title.includes('stockout imminent'));
  assert.ok(f.detail.includes('runs out in 1.5d'));
  assert.ok(f.proposal.actionLabel.includes('Reorder'));
  assert.ok(f.proposal.after.includes('Approve reorder of 65'));
  assert.equal(f.itemLabel, 'Mini humidifier 500ml');
  assert.ok(find(r, 'E4').quietReason.includes('safe range'));
  assert.ok(r.title.includes('Smart Store daily check'));
});

test('English — 판단 갈림 제목·설명도 영문이고 판정은 한국어 결과와 같다', () => {
  const ko = analyzeSnapshot(sc('S21'), { rules: [] });
  const en = analyzeSnapshot(sc('S21'), { rules: [], lang: 'en' });
  assert.equal(en.summary.alerts, ko.summary.alerts);
  assert.equal(en.summary.gray, ko.summary.gray);
  assert.ok(find(en, 'E3').title.includes('Carrier delay notice'));
  assert.ok(find(en, 'E3').detail.includes('carrier notice'));
  assert.ok(find(en, 'E3').proposal.actionLabel.includes('carrier notice'));
});

test('English — 학습 규칙 reasonTextEn 이 조용히 사유에 쓰인다', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  assert.equal(learned.activeRules[0].reasonTextEn, 'Do not alert on the off-season safety-stock floor');
  const r = analyzeSnapshot(sc('S29'), { rules: learned.activeRules, lang: 'en' });
  assert.ok(find(r, 'E1').quietReason.includes('Learned rule R-1'));
});
