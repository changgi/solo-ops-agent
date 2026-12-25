import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRuleCandidate, validateCandidate, learnFromEpisodes, nextRuleId } from '../engine/policy.js';
import { analyzeSnapshot, ruleMatches } from '../engine/triage.js';
import { SCENARIOS, LEARNING_EPISODES } from '../data/scenarios.js';
import { evaluate, predictionsFromResult } from '../engine/evaluate.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const fpOf = (rules) => SCENARIOS.reduce((a, s) => a + evaluate(predictionsFromResult(analyzeSnapshot(s, { rules })), s.mustAlert).fp, 0);
const fnOf = (rules) => SCENARIOS.reduce((a, s) => a + evaluate(predictionsFromResult(analyzeSnapshot(s, { rules })), s.mustAlert).fn, 0);

test('nextRuleId — 기존 번호 다음으로', () => {
  assert.equal(nextRuleId([]), 'R-1');
  assert.equal(nextRuleId([{ id: 'R-1' }, { id: 'R-3' }]), 'R-4');
});

test('buildRuleCandidate — off_season_ok 는 "비수기 안전재고" 분류 전체 규칙으로', () => {
  const res = analyzeSnapshot(sc('S29'), { rules: [] });
  const f = res.alerts.find((x) => x.eventId === 'E1');
  const rule = buildRuleCandidate(f, 'off_season_ok', '비수기 안전재고 기준은 알리지 않음', 'S29', []);
  assert.equal(rule.scope.reasonType, 'gray');
  assert.equal(rule.scope.grayClass, 'seasonal_safety');
  assert.equal(rule.scope.exact, undefined);
  assert.equal(rule.effect, 'quiet');
  assert.equal(rule.status, 'pending');
  assert.equal(rule.fromFinding.eventId, 'E1');
});

test('buildRuleCandidate — bundle_ok 는 "묶음상품 구성품" 분류 규칙으로', () => {
  const res = analyzeSnapshot(sc('S31'), { rules: [] });
  const f = res.alerts.find((x) => x.eventId === 'E1');
  const rule = buildRuleCandidate(f, 'bundle_ok', '', 'S31', []);
  assert.equal(rule.scope.grayClass, 'bundle_component');
});

test('buildRuleCandidate — partial_ok 는 "부분 입고 예약" 분류 규칙으로', () => {
  const res = analyzeSnapshot(sc('S32'), { rules: [] });
  const f = res.alerts.find((x) => x.eventId === 'E4');
  const rule = buildRuleCandidate(f, 'partial_ok', '', 'S32', []);
  assert.equal(rule.scope.grayClass, 'partial_restock');
});

test('buildRuleCandidate — carrier_notice_ok 는 "택배사 지연 공지" 분류 규칙으로', () => {
  const res = analyzeSnapshot(sc('S21'), { rules: [] });
  const f = res.alerts.find((x) => x.eventId === 'E3');
  const rule = buildRuleCandidate(f, 'carrier_notice_ok', '', 'S21', []);
  assert.equal(rule.scope.reasonType, 'gray');
  assert.equal(rule.scope.grayClass, 'carrier_notice');
});

test('buildRuleCandidate — this_only 는 그 시나리오·그 이벤트 한 건에만 (sigSq 포함)', () => {
  const res = analyzeSnapshot(sc('S21'), { rules: [] });
  const e1 = res.alerts.find((x) => x.eventId === 'E1');
  const e2 = res.alerts.find((x) => x.eventId === 'E2');
  const rule = buildRuleCandidate(e1, 'this_only', '', 'S21', []);
  assert.equal(rule.scope.exact, true);
  assert.equal(rule.scope.scenarioId, 'S21');
  assert.equal(rule.scope.eventId, 'E1');
  assert.ok(rule.scope.sigSq.length > 0);
  assert.equal(ruleMatches(rule, e1, 'S21'), true);
  assert.equal(ruleMatches(rule, e2, 'S21'), false);
  assert.equal(ruleMatches(rule, e1, 'S22'), false);
});

test('validateCandidate — off_season_ok: 오탐 2건 감소(S29·S30), 미탐 0건 → 통과', () => {
  const res = analyzeSnapshot(sc('S29'), { rules: [] });
  const f = res.alerts.find((x) => x.eventId === 'E1');
  const rule = buildRuleCandidate(f, 'off_season_ok', '', 'S29', []);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, true);
  assert.equal(v.fpBefore, 5);
  assert.equal(v.fpAfter, 3);
  assert.equal(v.misses, 0);
  assert.equal(v.cases, 32);
  assert.equal(v.missList.length, 0);
});

test('validateCandidate — bundle_ok 는 오탐을 3→2 로 줄인다(S31)', () => {
  const res = analyzeSnapshot(sc('S31'), { rules: [] });
  const f = res.alerts.find((x) => x.eventId === 'E1');
  const rule = buildRuleCandidate(f, 'bundle_ok', '', 'S31', []);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, true);
  assert.equal(v.fpBefore, 5);
  assert.equal(v.fpAfter, 4);
  assert.equal(v.misses, 0);
});

test('validateCandidate — partial_ok 는 오탐을 5→4 로 줄인다(S32)', () => {
  const res = analyzeSnapshot(sc('S32'), { rules: [] });
  const f = res.alerts.find((x) => x.eventId === 'E4');
  const rule = buildRuleCandidate(f, 'partial_ok', '', 'S32', []);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, true);
  assert.equal(v.fpBefore, 5);
  assert.equal(v.fpAfter, 4);
  assert.equal(v.misses, 0);
});

test('validateCandidate — S13 E3 을 넘기려는 거절은 미탐 1건으로 차단된다', () => {
  const res = analyzeSnapshot(sc('S13'), { rules: [] });
  const f = res.alerts.find((x) => x.eventId === 'E3');
  const rule = buildRuleCandidate(f, 'this_only', '', 'S13', []);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, false);
  assert.equal(v.misses, 1);
  assert.equal(v.missList.length, 1);
  assert.equal(v.missList[0].scenarioId, 'S13');
  assert.equal(v.missList[0].type, 'credit_runway');
  assert.ok(v.reason.includes('차단'));
});

test('learnFromEpisodes — 스크립트 에피소드 4건: 3건 활성(R-1·R-2·R-3) · 1건 차단(R-4)', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  assert.deepEqual(learned.activeRules.map((r) => r.id), ['R-1', 'R-2', 'R-3']);
  assert.equal(learned.log.length, 4);
  assert.equal(learned.log[0].accepted, true);
  assert.equal(learned.log[0].validation.fpBefore, 5);
  assert.equal(learned.log[0].validation.fpAfter, 3);
  assert.equal(learned.log[1].validation.fpAfter, 2);
  assert.equal(learned.log[2].validation.fpAfter, 1);
  assert.equal(learned.log[3].accepted, false);
  assert.equal(learned.log[3].rule.id, 'R-4');
  assert.equal(learned.log[3].rule.status, 'blocked');
  assert.equal(learned.log[3].validation.misses, 1);
});

test('학습 규칙 후 — 전체 오탐 5→1, 미탐 0 유지', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  assert.equal(fpOf([]), 5);
  assert.equal(fnOf([]), 0);
  assert.equal(fpOf(learned.activeRules), 1);
  assert.equal(fnOf(learned.activeRules), 0);
});

test('차단된 규칙은 판단에 쓰지 않는다 — activeRules 에 없으면 S13 E3 은 그대로 알림', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  const res = analyzeSnapshot(sc('S13'), { rules: learned.activeRules });
  assert.equal(res.alerts.length, 1);
  assert.equal(res.alerts[0].eventId, 'E3');
  assert.equal(res.alerts[0].disposition, 'alert');
});
