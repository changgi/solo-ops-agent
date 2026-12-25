import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baselineAnalyze, baselineFlagEvent } from '../engine/baseline.js';
import { SCENARIOS } from '../data/scenarios.js';
import { evaluate, predictionsFromBaseline } from '../engine/evaluate.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const ids = (b) => b.flags.map((f) => f.eventId).sort();

test('baselineFlagEvent — 유형별 고정 임계선: 재고 < 30 · 한도 < 30 · 크레딧 < 20,000 · 지연 > 2일 · 마진 < 20%', () => {
  assert.ok(baselineFlagEvent({ kind: 'stock', current: 29, threshold: 30 }));
  assert.equal(baselineFlagEvent({ kind: 'stock', current: 30, threshold: 30 }), null);
  assert.ok(baselineFlagEvent({ kind: 'quota', current: 25, threshold: 30 }));
  assert.ok(baselineFlagEvent({ kind: 'credit', current: 15000, threshold: 20000 }));
  assert.ok(baselineFlagEvent({ kind: 'shipping', current: 2.4, threshold: 2 }));
  assert.equal(baselineFlagEvent({ kind: 'shipping', current: 1.9, threshold: 2 }), null);
  assert.ok(baselineFlagEvent({ kind: 'price', cost: 9000, price: 10000, feeRate: 0, threshold: 0.2 }));
  assert.equal(baselineFlagEvent({ kind: 'price', cost: 7000, price: 10900, feeRate: 0.12, threshold: 0.2 }), null);
});

test('S01 — 재고 29개·예약 입고·판매 중지까지 문맥 없이 모두 경고하고 정답은 잡는다', () => {
  const b = baselineAnalyze(sc('S01'));
  assert.deepEqual(ids(b), ['E1', 'E2', 'E3', 'E4']);
  const ev = evaluate(predictionsFromBaseline(b), sc('S01').mustAlert);
  assert.equal(ev.tp, 1);
  assert.equal(ev.fp, 3);
});

test('S02 — 고정 임계선 위의 진짜 소진 임박(랜턴 48개)을 놓친다(미탐)', () => {
  const b = baselineAnalyze(sc('S02'));
  assert.equal(b.flags.length, 0);
  const ev = evaluate(predictionsFromBaseline(b), sc('S02').mustAlert);
  assert.equal(ev.fn, 1);
  assert.equal(ev.tp, 0);
});

test('S03 — 스파이크 지연과 예약 입고는 경고, 무드등 소진 임박(35개)은 놓친다', () => {
  const b = baselineAnalyze(sc('S03'));
  assert.deepEqual(ids(b), ['E1', 'E2']);
  const ev = evaluate(predictionsFromBaseline(b), sc('S03').mustAlert);
  assert.equal(ev.fn, 1);
  assert.equal(ev.fp, 2);
});

test('S21 복합 — 긴급 2건은 잡고 택배사 공지(2.6일)는 오탐으로 올린다', () => {
  const b = baselineAnalyze(sc('S21'));
  assert.deepEqual(ids(b), ['E1', 'E2', 'E3']);
  const ev = evaluate(predictionsFromBaseline(b), sc('S21').mustAlert);
  assert.equal(ev.tp, 2);
  assert.equal(ev.fp, 1);
});

test('S13 — OpenAI 크레딧 36,000원(고정 임계 20,000원 위)을 놓친다(미탐)', () => {
  const b = baselineAnalyze(sc('S13'));
  assert.deepEqual(ids(b), ['E2', 'E4']);
  const ev = evaluate(predictionsFromBaseline(b), sc('S13').mustAlert);
  assert.equal(ev.fn, 1);
  assert.equal(ev.fp, 2);
});

test('S15 — 익일배송 지연 1.9일(고정 임계 2일 아래)을 놓친다(미탐)', () => {
  const b = baselineAnalyze(sc('S15'));
  assert.equal(b.flags.some((f) => f.eventId === 'E2'), false);
  const ev = evaluate(predictionsFromBaseline(b), sc('S15').mustAlert);
  assert.equal(ev.fn, 1);
});

test('S19 — 양말 세트 마진 23.8%(고정 임계 20% 위)를 놓친다(미탐)', () => {
  const b = baselineAnalyze(sc('S19'));
  assert.deepEqual(ids(b), ['E3', 'E4']);
  const ev = evaluate(predictionsFromBaseline(b), sc('S19').mustAlert);
  assert.equal(ev.fn, 1);
  assert.equal(ev.fp, 2);
});

test('S24 조용한 날 — 예약 입고·자동 충전·지연 스파이크 3건을 오탐으로 올린다', () => {
  const b = baselineAnalyze(sc('S24'));
  assert.deepEqual(ids(b), ['E2', 'E3', 'E4']);
  const ev = evaluate(predictionsFromBaseline(b), sc('S24').mustAlert);
  assert.equal(ev.tp, 0);
  assert.equal(ev.fp, 3);
});

test('S25 — 테스트 계정·비공개 품목·28개 재고 3건을 오탐으로 올린다', () => {
  const b = baselineAnalyze(sc('S25'));
  assert.deepEqual(ids(b), ['E2', 'E3', 'E4']);
  const ev = evaluate(predictionsFromBaseline(b), sc('S25').mustAlert);
  assert.equal(ev.fp, 3);
});

test('S29 비수기 — 판단 갈림(양말 22개)과 자동 충전을 오탐으로 올린다', () => {
  const b = baselineAnalyze(sc('S29'));
  assert.deepEqual(ids(b), ['E1', 'E3']);
});

test('S32 부분 입고 — 지연 스파이크·한도·부분 입고 3건을 오탐으로 올린다', () => {
  const b = baselineAnalyze(sc('S32'));
  assert.deepEqual(ids(b), ['E2', 'E3', 'E4']);
});

test('Baseline 지연은 숫자로 재고 0 이상이다', () => {
  const b = baselineAnalyze(sc('S21'));
  assert.equal(typeof b.latencyMs, 'number');
  assert.ok(b.latencyMs >= 0);
});

test('전체 코퍼스 — Baseline 은 TP 17 · FP 60 · FN 9 (정밀도 0.221 · 재현율 0.654)', () => {
  let tp = 0, fp = 0, fn = 0;
  for (const s of SCENARIOS) {
    const ev = evaluate(predictionsFromBaseline(baselineAnalyze(s)), s.mustAlert);
    tp += ev.tp; fp += ev.fp; fn += ev.fn;
  }
  assert.equal(tp, 17);
  assert.equal(fp, 60);
  assert.equal(fn, 9);
  const precision = tp / (tp + fp);
  const recall = tp / (tp + fn);
  assert.equal(Math.round(precision * 1000) / 1000, 0.221);
  assert.equal(Math.round(recall * 1000) / 1000, 0.654);
});
