// 가게지기 — 1인 스토어·채널 운영 점검 에이전트 핵심 (브라우저·Node 공용, 의존성 0)
// 하루 점검 스냅샷(스토어·채널 관측 이벤트 4건)을 받아
// ① 실제로 조치·보충·차단이 필요한 임계 이벤트(재고 소진 임박 · 초과 판매 · 한도 소진 · 크레딧 소진 · 배송 지연 · 마진 붕괴)
// ② 조용히 통과시킬 변동(정상 범위 · 일시 스파이크 · 예약 입고 · 자동 충전 · 테스트 계정 · 판매 중지 · 한도 리셋이 먼저)
// ③ 판단이 갈리는 건(비수기 안전재고 · 묶음상품 구성품 · 부분 입고 · 택배사 지연 공지)
// 을 가르고, 상태 머신 파이프라인의 판단 과정을 trace 로 남긴다.
// 알림에는 제안 조치(발주·충전·가격 변경 등)와 확인 방법을 붙이지만, 실행은 사람 승인(HITL) 뒤에만 한다.
// 자동 발주·자동 가격 변경·자동 판매 중지는 하지 않는다.

import { nfc, squeeze, loc, d1, won } from './text.js';
import {
  REASON_LABELS, QUIET_LABELS, GRAY_LABELS, GRAY_REASONS, QUIET_REASONS,
} from './lexicon.js';

export const VERSION = '1.0.0';

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const round = (x) => Math.round(x * 100) / 100;
const round1 = (x) => Math.round(x * 10) / 10;
const round3 = (x) => Math.round(x * 1000) / 1000;

// ───────────────────────────── 상태 머신 ─────────────────────────────
// 관측 이벤트 하나가 거치는 상태 전이. 파이프라인은 이 표에 있는 전이만 허용한다.

export const STATE_MACHINE = {
  initial: 'ingested',
  states: ['ingested', 'normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', 'alert_pending', 'closed', 'approved', 'rejected'],
  transitions: {
    ingested: ['normalized'],
    normalized: ['parsed'],
    parsed: ['matched'],
    matched: ['signalized'],
    signalized: ['scored'],
    scored: ['triaged'],
    triaged: ['policy_checked'],
    policy_checked: ['alert_pending', 'closed'],
    alert_pending: ['approved', 'rejected'],
    closed: [],
    approved: [],
    rejected: [],
  },
};

function walkStates(steps) {
  let cur = STATE_MACHINE.initial;
  const path = [cur];
  for (const next of steps) {
    const allowed = STATE_MACHINE.transitions[cur] || [];
    if (!allowed.includes(next)) throw new Error(`invalid state transition ${cur} → ${next}`);
    cur = next;
    path.push(cur);
  }
  return path;
}

// ───────────────────────────── 런북 규칙표 ─────────────────────────────

export const RUNBOOK = [
  { id: 'Q1', kind: 'quiet', quietClass: 'within_range', name: '정상 범위 내 변동', when: '재고·한도·크레딧·마진이 안전 범위 안이고 소진 예정이 없음' },
  { id: 'Q2', kind: 'quiet', quietClass: 'transient_spike', name: '일시 스파이크 (하루 변동)', when: '하루짜리 일시 스파이크로 표시된 변동 — 평소 추세로 돌아옴' },
  { id: 'Q3', kind: 'quiet', quietClass: 'replenishment_scheduled', name: '예약 입고가 소진 전 도착', when: '예약된 입고가 재고 소진 전에 도착함' },
  { id: 'Q4', kind: 'quiet', quietClass: 'auto_recharge', name: '자동 충전·한도 상향 예정', when: '자동 충전·한도 상향이 잔액·한도 소진 전에 예약되어 있음' },
  { id: 'Q5', kind: 'quiet', quietClass: 'test_account', name: '테스트 계정 변동', when: '테스트 계정의 관측치라 실제 고객·매출과 무관함' },
  { id: 'Q6', kind: 'quiet', quietClass: 'not_selling', name: '판매 중지·비공개 품목', when: '판매 중지·비공개 상태라 재고 변동이 매출로 이어지지 않음' },
  { id: 'Q7', kind: 'quiet', quietClass: 'quota_window_reset', name: '한도 리셋이 소진보다 먼저', when: '한도 리셋 시점이 소진 예상보다 먼저 도래함' },
  { id: 'W1', kind: 'alert', reasonType: 'stockout_imminent', name: '재고 소진 임박', when: '재고가 리드타임 수요 + 안전재고를 버티지 못하고, 입고 예약도 없음' },
  { id: 'W2', kind: 'alert', reasonType: 'oversell', name: '재고 초과 판매·품절 후 주문', when: '재고가 0 이하인데 주문·판매가 이어짐' },
  { id: 'W3', kind: 'alert', reasonType: 'quota_exhaust_imminent', name: '업로드·호출 한도 소진 임박', when: '현재 소모 속도로 리셋 전에 한도가 바닥남' },
  { id: 'W4', kind: 'alert', reasonType: 'credit_runway', name: 'API 크레딧 소진 임박', when: '현재 소모 속도로 다음 충전일 전에 크레딧이 바닥남' },
  { id: 'W5', kind: 'alert', reasonType: 'shipping_delay', name: '배송 지연 임계 초과', when: '평균 배송 지연이 약속 배송일의 1.5배를 넘음' },
  { id: 'W6', kind: 'alert', reasonType: 'margin_breach', name: '마진 붕괴·가격 조정 필요', when: '원가·수수료 변동으로 마진이 품목 기준선 아래로 내려감' },
  { id: 'G1', kind: 'gray', reasonType: 'gray', name: '판단 갈림', when: '비수기 안전재고·묶음 구성품·부분 입고·택배사 공지 — 사람이 정함' },
];

const ALERT_RUNBOOK = {
  stockout_imminent: 'W1', oversell: 'W2', quota_exhaust_imminent: 'W3',
  credit_runway: 'W4', shipping_delay: 'W5', margin_breach: 'W6',
};

const ALERT_HIGH = new Set(['stockout_imminent', 'oversell', 'quota_exhaust_imminent', 'credit_runway', 'shipping_delay']);
const ALERT_TYPES = new Set(['stockout_imminent', 'oversell', 'quota_exhaust_imminent', 'credit_runway', 'shipping_delay', 'margin_breach']);

// ───────────────────────────── 정규화 ─────────────────────────────

export function normalizeEvent(ev, i) {
  const src = ev || {};
  const inbound = src.inbound && typeof src.inbound === 'object'
    ? { qty: Number(src.inbound.qty) || 0, etaDays: Number(src.inbound.etaDays) || 0, partial: src.inbound.partial === true }
    : null;
  const autoRecharge = src.autoRecharge && typeof src.autoRecharge === 'object'
    ? { amount: Number(src.autoRecharge.amount) || 0, etaDays: Number(src.autoRecharge.etaDays) || 0 }
    : null;
  return {
    id: src.id || `E${i + 1}`,
    channel: nfc(src.channel || ''),
    item: nfc(src.item || ''),
    sku: nfc(src.sku || ''),
    kind: src.kind || 'stock',
    account: src.account === 'test' ? 'test' : 'live',
    status: src.status === 'paused' || src.status === 'hidden' ? src.status : 'active',
    current: Number(src.current) || 0,
    unit: nfc(src.unit || (src.kind === 'credit' ? '원' : src.kind === 'shipping' ? '일' : src.kind === 'quota' ? '회' : '개')),
    velocity: Number(src.velocity) || 0,
    baselineVelocity: Number(src.baselineVelocity) || 0,
    threshold: src.threshold == null ? null : Number(src.threshold),
    leadTimeDays: Number(src.leadTimeDays) || 0,
    safetyStock: Number(src.safetyStock) || 0,
    inbound,
    windowDays: Number(src.windowDays) || 0,
    autoRecharge,
    promisedDays: Number(src.promisedDays) || 0,
    spike: src.spike === true,
    bundle: src.bundle === true,
    season: src.season === 'off' ? 'off' : 'peak',
    carrierNoticeOnly: src.carrierNoticeOnly === true,
    cost: Number(src.cost) || 0,
    price: Number(src.price) || 0,
    feeRate: src.feeRate == null ? 0 : Number(src.feeRate),
    marginFloor: src.marginFloor == null ? 0.15 : Number(src.marginFloor),
    costFrom: src.costFrom == null ? null : Number(src.costFrom),
    costTo: src.costTo == null ? null : Number(src.costTo),
    promoEndsDays: src.promoEndsDays == null ? null : Number(src.promoEndsDays),
    backorders: Number(src.backorders) || 0,
    note: nfc(src.note || ''),
  };
}

// ───────────────────────────── 파생 수치 ─────────────────────────────

export function marginOf(ev) {
  if (!ev || !ev.price) return 0;
  return (ev.price * (1 - ev.feeRate) - ev.cost) / ev.price;
}

export function requiredStock(ev) {
  return ev.velocity * ev.leadTimeDays + ev.safetyStock;
}

export function daysToExhaust(ev) {
  if (!ev || !(ev.velocity > 0)) return Infinity;
  return ev.current / ev.velocity;
}

// ───────────────────────────── 신호 추출 ─────────────────────────────
// 관측 이벤트 하나에서 소진·한도·크레딧·지연·마진 신호를 계산한다.

export function deriveSignals(sc, event) {
  const e = event;
  const s = {
    kind: e.kind, account: e.account, status: e.status, spike: e.spike, bundle: e.bundle, season: e.season,
  };
  if (e.kind === 'stock') {
    s.daysCover = daysToExhaust(e);
    s.required = requiredStock(e);
    s.shortfall = Math.max(0, s.required - e.current);
    s.inboundEta = e.inbound ? e.inbound.etaDays : null;
    s.inboundCovered = !!(e.inbound && e.inbound.etaDays <= s.daysCover);
    s.shortBelowRequired = e.current < s.required;
    s.outOfStock = e.current <= 0 && e.velocity > 0;
  } else if (e.kind === 'quota' || e.kind === 'credit') {
    s.daysToExhaust = daysToExhaust(e);
    s.windowDays = e.windowDays;
    s.exhaustBeforeReset = s.daysToExhaust <= e.windowDays;
    s.autoRechargeCovered = !!(e.autoRecharge && e.autoRecharge.etaDays <= s.daysToExhaust);
    s.autoRechargeEta = e.autoRecharge ? e.autoRecharge.etaDays : null;
  } else if (e.kind === 'shipping') {
    s.delayDays = e.current;
    s.promisedDays = e.promisedDays;
    s.delayThreshold = e.promisedDays * 1.5;
    s.delayBreach = e.current > s.delayThreshold;
    s.carrierNoticeOnly = e.carrierNoticeOnly;
  } else if (e.kind === 'price') {
    s.margin = marginOf(e);
    s.marginFloor = e.marginFloor;
    s.marginBreach = s.margin < e.marginFloor;
    s.promoEndsDays = e.promoEndsDays;
  }
  return s;
}

// ───────────────────────────── 이벤트 분류 ─────────────────────────────

/**
 * 이벤트 하나를 런북(Q1..Q7 → W1..W6 → G1)에 태워 disposition·분류·설명을 정한다.
 * @returns {{disposition:'quiet'|'alert', reasonType:string|null, quietClass:string|null, grayClass:string|null, runbookId:string, confidence:string|null, detail:string, title:string}}
 */
export function classifyEvent(sc, event, index, sig) {
  const e = event;
  const s = sig || deriveSignals(sc, e);
  const A = (reasonType, runbookId, detail, title) => ({
    disposition: 'alert', reasonType, quietClass: null, grayClass: null, runbookId, confidence: 'high', detail, title: title || e.item,
  });
  const G = (grayClass, detail) => ({
    disposition: 'alert', reasonType: 'gray', quietClass: null, grayClass, runbookId: 'G1', confidence: 'low', detail,
    title: `${e.item} — ${GRAY_LABELS[grayClass] || grayClass}`,
  });
  const Q = (quietClass, runbookId, detail) => ({
    disposition: 'quiet', reasonType: null, quietClass, grayClass: null, runbookId, confidence: null, detail, title: e.item,
  });
  const where = `${e.channel} · ${e.sku}`;

  // 1) 테스트 계정 변동
  if (e.account === 'test') {
    return Q('test_account', 'Q5', `${where} 테스트 계정의 관측치입니다 — 실제 고객·매출에 영향이 없어 고치지 않습니다`);
  }

  // 2) 판매 중지·비공개 품목
  if (e.status !== 'active') {
    return Q('not_selling', 'Q6', `${where} ${e.status === 'paused' ? '판매 일시중지' : '비공개'} 품목입니다 — 재고 변동이 매출로 이어지지 않습니다`);
  }

  // 3) 재고 (stock)
  if (e.kind === 'stock') {
    if (s.outOfStock) {
      return A('oversell', 'W2',
        `${where} ${e.item} 재고가 ${e.current}개(품절)인데 오늘도 ${e.velocity}건 주문이 들어왔습니다 — 품절 표시·추가 주문 차단이 필요합니다`,
        `${e.item} — 재고 초과 판매·품절 후 주문 (${where})`);
    }
    if (e.spike) {
      return Q('transient_spike', 'Q2', `${where} ${e.item} 하루짜리 일시 스파이크입니다 — 평소 추세로 돌아올 변동이라 지켜봅니다`);
    }
    if (s.shortBelowRequired) {
      if (e.inbound && s.inboundCovered) {
        return Q('replenishment_scheduled', 'Q3',
          `${where} ${e.item} 예약 입고 ${e.inbound.qty}개가 ${e.inbound.etaDays}일 뒤 도착 — ${d1(s.daysCover)}일 뒤 소진 예정이라 소진 전에 들어옵니다`);
      }
      if (e.inbound && e.inbound.partial) {
        return G('partial_restock',
          `${where} ${e.item} 재고 ${e.current}개 · ${d1(s.daysCover)}일 뒤 소진 · 부분 입고 ${e.inbound.qty}개가 ${e.inbound.etaDays}일 뒤 도착합니다 — 남은 부족분 발주 여부를 사람이 정합니다`);
      }
      if (e.inbound) {
        return A('stockout_imminent', 'W1',
          `${where} ${e.item} 재고 ${e.current}개 · ${d1(s.daysCover)}일 뒤 소진 — 예약 입고 ${e.inbound.qty}개는 ${e.inbound.etaDays}일 뒤 도착해 소진 시점보다 늦습니다`,
          `${e.item} — 재고 소진 임박 · 입고 지연 (${where})`);
      }
      if (e.bundle) {
        return G('bundle_component',
          `${where} ${e.item} 재고 ${e.current}개 · ${d1(s.daysCover)}일 뒤 소진 · 묶음상품 구성품입니다 — 세트 판매 비중을 보고 사람이 발주 여부를 정합니다`);
      }
      if (e.season === 'off') {
        return G('seasonal_safety',
          `${where} ${e.item} 재고 ${e.current}개가 비수기 기준(리드타임 ${e.leadTimeDays}일 + 안전재고 ${e.safetyStock}개 = ${s.required}개)에 ${s.shortfall}개 모자랍니다 — 지금 발주할지 기준을 조정할지 사람이 정합니다`);
      }
      return A('stockout_imminent', 'W1',
        `${where} ${e.item} 재고 ${e.current}개 · 하루 ${e.velocity}개 판매면 ${d1(s.daysCover)}일 뒤 소진 — 리드타임 ${e.leadTimeDays}일 + 안전재고 ${e.safetyStock}개를 버티려면 ${s.required}개가 필요합니다`,
        `${e.item} — 재고 소진 임박 (${where})`);
    }
    return Q('within_range', 'Q1', `${where} ${e.item} 재고 ${e.current}개가 안전 범위(필요 ${s.required}개) 안입니다 — 지금 할 일이 없습니다`);
  }

  // 4) 업로드·호출 한도 (quota)
  if (e.kind === 'quota') {
    if (s.autoRechargeCovered) {
      return Q('auto_recharge', 'Q4',
        `${where} ${e.item} 한도 상향이 ${e.autoRecharge.etaDays}일 뒤 예약되어 있습니다 — 소진 예상 ${d1(s.daysToExhaust)}일보다 먼저라 지금 조치할 필요가 없습니다`);
    }
    if (s.exhaustBeforeReset) {
      return A('quota_exhaust_imminent', 'W3',
        `${where} ${e.item} 잔여 ${e.current}${e.unit} · 하루 ${e.velocity}${e.unit} 소모면 ${d1(s.daysToExhaust)}일 뒤 바닥인데 리셋까지 ${e.windowDays}일이 남았습니다`,
        `${e.item} — 업로드·호출 한도 소진 임박 (${where})`);
    }
    return Q('quota_window_reset', 'Q7',
      `${where} ${e.item} 잔여 ${e.current}${e.unit}가 ${d1(s.daysToExhaust)}일 뒤 바닥이지만 리셋이 ${e.windowDays}일 뒤 먼저 옵니다`);
  }

  // 5) API 크레딧 (credit)
  if (e.kind === 'credit') {
    if (s.autoRechargeCovered) {
      return Q('auto_recharge', 'Q4',
        `${where} ${e.item} 자동 충전이 ${e.autoRecharge.etaDays}일 뒤 예약되어 있습니다 — 소진 예상 ${d1(s.daysToExhaust)}일보다 먼저라 지금 충전할 필요가 없습니다`);
    }
    if (s.exhaustBeforeReset) {
      return A('credit_runway', 'W4',
        `${where} ${e.item} 잔여 ${won(e.current)} · 하루 ${won(e.velocity)} 소모면 ${d1(s.daysToExhaust)}일 뒤 바닥인데 다음 충전일까지 ${e.windowDays}일이 남았습니다`,
        `${e.item} — API 크레딧 소진 임박 (${where})`);
    }
    return Q('within_range', 'Q1', `${where} ${e.item} 잔여 ${won(e.current)}가 다음 충전일까지 충분합니다`);
  }

  // 6) 배송 지연 (shipping)
  if (e.kind === 'shipping') {
    if (e.carrierNoticeOnly) {
      return G('carrier_notice',
        `${where} ${e.item} 평균 지연 ${d1(e.current)}일(약속 ${e.promisedDays}일)은 택배사 지연 공지 때문이고 자체 출고는 정상입니다 — 고객 안내를 할지 지켜볼지 사람이 정합니다`);
    }
    if (e.spike) {
      return Q('transient_spike', 'Q2', `${where} ${e.item} 하루짜리 지연 스파이크입니다 — 내일 평소 추세로 돌아올 변동이라 지켜봅니다`);
    }
    if (s.delayBreach) {
      return A('shipping_delay', 'W5',
        `${where} ${e.item} 평균 배송 지연 ${d1(e.current)}일 (약속 ${e.promisedDays}일의 ${d1(e.current / e.promisedDays)}배) · 지연 주문 ${e.velocity}건`,
        `${e.item} — 배송 지연 임계 초과 (${where})`);
    }
    return Q('within_range', 'Q1', `${where} ${e.item} 평균 지연 ${d1(e.current)}일이 약속 ${e.promisedDays}일 범위 안입니다`);
  }

  // 7) 가격·마진 (price)
  if (e.kind === 'price') {
    if (s.marginBreach) {
      if (e.promoEndsDays != null) {
        return G('unclassified',
          `${where} ${e.item} 마진 ${d1(s.margin * 100)}%가 기준 ${d1(e.marginFloor * 100)}% 아래지만 ${e.promoEndsDays}일 뒤 프로모션이 끝나 가격이 원복됩니다 — 사람이 확인합니다`);
      }
      return A('margin_breach', 'W6',
        `${where} ${e.item} 원가 ${e.costFrom != null ? won(e.costFrom) : won(e.cost)} → ${won(e.cost)} · 판매가 ${won(e.price)} · 수수료 ${d1(e.feeRate * 100)}% → 마진 ${d1(s.margin * 100)}% (기준 ${d1(e.marginFloor * 100)}%)`,
        `${e.item} — 마진 붕괴·가격 조정 필요 (${where})`);
    }
    return Q('within_range', 'Q1', `${where} ${e.item} 마진 ${d1(s.margin * 100)}%가 기준 ${d1(e.marginFloor * 100)}% 위입니다`);
  }

  return Q('within_range', 'Q1', `${where} ${e.item} — 판단할 신호가 없습니다`);
}

export function priorityOf(sc, event, sig, cls) {
  const reasons = [];
  let level = 'low';
  if (cls.disposition === 'alert' && cls.reasonType !== 'gray') {
    level = ALERT_HIGH.has(cls.reasonType) ? 'high' : 'medium';
    reasons.push(`${REASON_LABELS[cls.reasonType] || cls.reasonType} — ${cls.confidence === 'high' ? '지금 조치 필요' : '확인 필요'}`);
  } else if (cls.reasonType === 'gray') {
    reasons.push(GRAY_LABELS[cls.grayClass] || cls.grayClass);
  } else {
    reasons.push(QUIET_LABELS[cls.quietClass] || cls.quietClass);
  }
  return { level, reasons };
}

// ───────────────────────────── 제안 조치 (승인하면 실행 목록에 담김) ─────────────────────────────

/** 승인하면 실행할 제안 조치 — 자동 발주·가격 변경·판매 중지는 하지 않는다 */
export function buildProposal(f, sc) {
  const e = f.evidence.event;
  const s = f.evidence.signals;
  if (!e) return null;
  if (f.reasonType === 'gray') {
    const gray = {
      carrier_notice: {
        action: 'review_carrier', label: '사람 확인 — 택배사 공지',
        before: `평균 지연 ${d1(e.current)}일 · 약속 ${e.promisedDays}일 · 자체 출고 정상`,
        after: '고객 안내를 보낼지 지켜볼지 사람이 정합니다',
        note: '택배사 지연 공지만 있고 자체 출고는 정상입니다',
        verify: '택배사 공지 해제 시점 · 자체 출고 지연 0건 확인',
      },
      seasonal_safety: {
        action: 'review_season', label: '사람 확인 — 비수기 안전재고',
        before: `재고 ${e.current}개 · 비수기 · 리드타임 ${e.leadTimeDays}일 + 안전재고 ${e.safetyStock}개 = ${s.required}개`,
        after: `지금 발주 ${s.shortfall}개 또는 비수기 기준 유지 — 사람이 결정`,
        note: '비수기에는 안전재고 기준을 낮춰 운영하기도 합니다',
        verify: '지난 비수기 판매 추이 · 다음 달 발주 일정 확인',
      },
      bundle_component: {
        action: 'review_bundle', label: '사람 확인 — 묶음상품 구성품',
        before: `구성품 재고 ${e.current}개 · 하루 ${e.velocity}개 판매 · 묶음상품 포함`,
        after: '세트 판매 비중 확인 후 발주 여부 결정 — 사람이 확인',
        note: '단독 판매 비중이 낮은 묶음상품 구성품입니다',
        verify: '묶음상품 판매 계획 · 구성품 단독 판매 비중 확인',
      },
      partial_restock: {
        action: 'review_partial', label: '사람 확인 — 부분 입고',
        before: `재고 ${e.current}개 · 부분 입고 ${e.inbound ? e.inbound.qty : 0}개가 ${e.inbound ? e.inbound.etaDays : 0}일 뒤 도착`,
        after: `남은 부족분 ${Math.max(0, s.shortfall - (e.inbound ? e.inbound.qty : 0))}개 추가 발주 여부 — 사람이 결정`,
        note: '일부만 먼저 들어오는 부분 입고가 예약되어 있습니다',
        verify: '공급처 잔여 수량 · 부분 입고 후 소진 예상일 확인',
      },
    }[f.grayClass];
    const g = gray || {
      action: 'review', label: '사람 확인', before: e.note || e.item, after: '사람이 확인합니다', note: '', verify: '원본 관측치 확인',
    };
    return {
      action: g.action, actionLabel: g.label, before: g.before, after: g.after, changed: true,
      note: g.note, verify: g.verify, tentative: true,
    };
  }
  if (f.reasonType === 'stockout_imminent') {
    const qty = Math.ceil(s.shortfall / 5) * 5;
    const late = e.inbound ? ` · 예약 입고는 ${e.inbound.etaDays}일 뒤 도착해 늦음` : '';
    return {
      action: 'reorder', actionLabel: '발주·재보충 승인 요청',
      before: `재고 ${e.current}개 · 하루 ${e.velocity}개 판매 · ${d1(s.daysCover)}일 뒤 소진${late}`,
      after: `발주 ${qty}개 승인 → 리드타임 ${e.leadTimeDays}일 뒤 입고 (도착 시 ${e.current + qty}개)`,
      changed: true,
      note: `리드타임 수요 ${e.velocity * e.leadTimeDays}개 + 안전재고 ${e.safetyStock}개 − 현재 ${e.current}개 = ${s.shortfall}개 (5개 단위 올림 ${qty}개)`,
      verify: '발주 승인 후 공급처 발주서·입고 예정일을 확인',
      tentative: false,
    };
  }
  if (f.reasonType === 'oversell') {
    return {
      action: 'block_orders', actionLabel: '품절 표시·추가 주문 차단 승인 요청',
      before: `재고 ${e.current}개 · 오늘 주문 ${e.velocity}건${e.backorders ? ` · 미이행 ${e.backorders}건` : ''}`,
      after: '판매 일시중지 + 품절 표시 · 미이행 주문 고객 안내',
      changed: true,
      note: '재고가 0 이하인데 주문이 계속 들어오고 있습니다',
      verify: '스토어 판매 상태·주문 취소 처리·고객 안내 발송 확인',
      tentative: false,
    };
  }
  if (f.reasonType === 'quota_exhaust_imminent') {
    return {
      action: 'schedule_adjust', actionLabel: '업로드·호출 일정 조정 승인 요청',
      before: `잔여 ${e.current}${e.unit} · 하루 ${e.velocity}${e.unit} · 리셋까지 ${e.windowDays}일`,
      after: `리셋까지 ${Math.floor(s.daysToExhaust)}일분만 쓰도록 예약분 조정 또는 한도 상향(플랜) 승인`,
      changed: true,
      note: `리셋 전까지 ${Math.ceil(e.velocity * e.windowDays - e.current)}${e.unit} 부족`,
      verify: '예약 업로드·호출 목록과 한도 리셋 시각 확인',
      tentative: false,
    };
  }
  if (f.reasonType === 'credit_runway') {
    const need = Math.max(10000, Math.ceil((e.velocity * e.windowDays - e.current) / 10000) * 10000);
    return {
      action: 'topup', actionLabel: '크레딧 충전·자동 충전 승인 요청',
      before: `잔여 ${won(e.current)} · 하루 ${won(e.velocity)} · ${d1(s.daysToExhaust)}일 뒤 소진`,
      after: `자동 충전 등록 또는 ${won(need)} 충전 승인 — 다음 충전일까지 ${e.windowDays}일`,
      changed: true,
      note: `다음 충전일까지 ${won(e.velocity * e.windowDays)} 필요 · 현재 잔여 ${won(e.current)}`,
      verify: '충전 승인 후 잔액·자동 충전 설정 확인',
      tentative: false,
    };
  }
  if (f.reasonType === 'shipping_delay') {
    return {
      action: 'carrier_inquiry', actionLabel: '택배사 문의·고객 안내 승인 요청',
      before: `평균 지연 ${d1(e.current)}일 (약속 ${e.promisedDays}일) · 지연 주문 ${e.velocity}건`,
      after: '택배사 지연 문의 접수 + 지연 주문 고객에게 새 배송 예정일 안내 발송',
      changed: true,
      note: `약속 배송일의 ${d1(e.current / e.promisedDays)}배 지연`,
      verify: '택배사 회신·고객 안내 발송·지연 주문 해소 확인',
      tentative: false,
    };
  }
  if (f.reasonType === 'margin_breach') {
    const target = e.marginFloor + 0.05;
    const raw = e.cost / Math.max(0.05, 1 - e.feeRate - target);
    const newPrice = Math.ceil(raw / 100) * 100;
    const newMargin = (newPrice * (1 - e.feeRate) - e.cost) / newPrice;
    return {
      action: 'price_change', actionLabel: '판매가 변경 승인 요청',
      before: `판매가 ${won(e.price)} · 원가 ${won(e.cost)} · 수수료 ${d1(e.feeRate * 100)}% · 마진 ${d1(s.margin * 100)}%`,
      after: `판매가 ${won(e.price)} → ${won(newPrice)} 승인 → 마진 ${d1(newMargin * 100)}% (기준 ${d1(e.marginFloor * 100)}%)`,
      changed: true,
      note: `목표 마진 ${d1(target * 100)}%로 계산한 최소 인상가`,
      verify: '판매가 변경 후 마진 재계산·채널 반영 확인',
      tentative: false,
    };
  }
  return null;
}

// ───────────────────────────── 규칙 매칭 ─────────────────────────────

export function ruleMatches(rule, finding, scenarioId) {
  const s = rule.scope || {};
  if (s.scenarioId && s.scenarioId !== scenarioId) return false;
  if (s.reasonType && s.reasonType !== finding.reasonType) return false;
  if (s.grayClass && s.grayClass !== (finding.grayClass || null)) return false;
  if (s.eventId && s.eventId !== finding.eventId) return false;
  if (s.sigSq && squeeze(finding.item || '') !== s.sigSq) return false;
  return true;
}

// ───────────────────────────── 메인 ─────────────────────────────

export function analyzeSnapshot(input, opts = {}) {
  const started = now();
  const src = input || {};
  const id = src.id || 'adhoc';
  const title = src.title || '';
  const store = nfc(src.store || '');
  const date = nfc(src.date || '');
  const summary = nfc(src.summary || '');
  const rules = (opts.rules || []).filter((r) => r && r.status !== 'blocked');
  const trace = [];
  let seq = 0;
  const step = (tool, label, detail, data, ms) => {
    trace.push({ seq: ++seq, tool, label, detail, data, ms: round(ms || 0) });
  };

  // 1) 스토어·채널 상태 정규화
  const t = now();
  const events = (Array.isArray(src.events) ? src.events : []).map(normalizeEvent);
  const sc = { id, title, store, date, summary, events, mustAlert: src.mustAlert || [] };
  const channels = [...new Set(events.map((e) => e.channel))];
  const kindCount = {};
  events.forEach((e) => { kindCount[e.kind] = (kindCount[e.kind] || 0) + 1; });
  {
    step('normalize_snapshot', '스토어·채널 상태 정규화',
      `${store || '스토어'} · ${date || '오늘'} · 채널 ${channels.length}개(${channels.join(', ')}) · 관측 이벤트 ${events.length}건${summary ? ` — ${summary}` : ''}`,
      {
        store, date, channels, summary, kindCount,
        events: events.map((e) => ({ id: e.id, channel: e.channel, item: e.item, sku: e.sku, kind: e.kind, account: e.account, status: e.status })),
      }, now() - t);
  }

  // 2) 관측 이벤트 → 유형별 파싱
  {
    const t2 = now();
    const byType = {};
    events.forEach((e) => { byType[e.kind] = (byType[e.kind] || 0) + 1; });
    step('parse_events', '관측 이벤트 → 유형별 파싱',
      `이벤트 ${events.length}건 — ${Object.entries(byType).map(([k, v]) => `${kindLabel(k)} ${v}`).join(' · ') || '없음'}`,
      {
        events: events.map((e) => ({
          id: e.id, channel: e.channel, item: e.item, sku: e.sku, kind: e.kind,
          current: e.current, unit: e.unit, velocity: e.velocity, threshold: e.threshold,
          account: e.account, status: e.status, note: e.note,
        })),
        byType,
      }, now() - t2);
  }

  // 3) 관측 이벤트 ↔ 감시 대상·임계 규칙 매칭
  const signals = events.map((e) => deriveSignals(sc, e));
  {
    const t3 = now();
    const rows = events.map((e, i) => {
      const s = signals[i];
      return {
        eventId: e.id, channel: e.channel, item: e.item, kind: e.kind,
        signal: s.kind === 'stock' ? 'stock_cover' : s.kind === 'shipping' ? 'delay' : s.kind === 'price' ? 'margin' : 'burn',
        daysCover: s.kind === 'stock' ? (Number.isFinite(s.daysCover) ? round1(s.daysCover) : null) : undefined,
        daysToExhaust: s.kind === 'quota' || s.kind === 'credit' ? (Number.isFinite(s.daysToExhaust) ? round1(s.daysToExhaust) : null) : undefined,
        margin: s.kind === 'price' ? round3(s.margin) : undefined,
      };
    });
    const c = { stock: 0, quota: 0, credit: 0, shipping: 0, price: 0 };
    rows.forEach((r) => { c[r.kind] = (c[r.kind] || 0) + 1; });
    step('match_monitors', '관측 이벤트 ↔ 감시 대상·임계 규칙 매칭',
      `재고 감시 ${c.stock} · 업로드·호출 한도 ${c.quota} · API 크레딧 ${c.credit} · 배송 ${c.shipping} · 가격·마진 ${c.price} — 이벤트 ${events.length}건에 감시 규칙 적용`,
      { monitors: MONITORS, matched: rows }, now() - t3);
  }

  // 4) 재고·소진·한도·마진 신호 추출
  {
    const t4 = now();
    const count = (k) => signals.filter((s) => s[k]).length;
    const rows = events.map((e, i) => {
      const s = signals[i];
      return {
        eventId: e.id, channel: e.channel, item: e.item, kind: e.kind,
        threshold: e.threshold, current: e.current, velocity: e.velocity,
        shortBelowRequired: s.shortBelowRequired, shortfall: s.shortfall == null ? undefined : round1(s.shortfall),
        inboundCovered: s.inboundCovered, outOfStock: s.outOfStock,
        exhaustBeforeReset: s.exhaustBeforeReset, autoRechargeCovered: s.autoRechargeCovered,
        delayBreach: s.delayBreach, marginBreach: s.marginBreach,
        spike: e.spike, bundle: e.bundle, season: e.season, carrierNoticeOnly: e.carrierNoticeOnly,
        account: e.account, status: e.status,
        daysCover: s.daysCover == null ? undefined : (Number.isFinite(s.daysCover) ? round1(s.daysCover) : null),
        daysToExhaust: s.daysToExhaust == null ? undefined : (Number.isFinite(s.daysToExhaust) ? round1(s.daysToExhaust) : null),
        required: s.required == null ? undefined : round1(s.required),
        margin: s.margin == null ? undefined : round3(s.margin),
      };
    });
    step('extract_signals', '재고·소진·한도·마진 신호 추출',
      `소진 임박(리드타임+안전재고 미달) ${count('shortBelowRequired')} · 품절 후 주문 ${count('outOfStock')} · 리셋 전 소진 ${count('exhaustBeforeReset')} · 자동 충전 예정 ${count('autoRechargeCovered')} · 지연 임계 초과 ${count('delayBreach')} · 마진 기준 미달 ${count('marginBreach')} · 일시 스파이크 ${events.filter((e) => e.spike).length} · 테스트 계정 ${events.filter((e) => e.account === 'test').length} · 판매 중지 ${events.filter((e) => e.status !== 'active').length}`,
      { signals: rows }, now() - t4);
  }

  // 5) 영향 시점·심각도 평가
  {
    const t5 = now();
    const rows = events.map((e, i) => {
      const s = signals[i];
      let level = 'none';
      if (s.kind === 'stock' && s.outOfStock) level = 'high';
      else if (s.kind === 'stock' && s.shortBelowRequired) level = 'high';
      else if ((s.kind === 'quota' || s.kind === 'credit') && s.exhaustBeforeReset) level = 'high';
      else if (s.kind === 'shipping' && s.delayBreach) level = 'high';
      else if (s.kind === 'price' && s.marginBreach) level = 'medium';
      return {
        eventId: e.id, channel: e.channel, item: e.item, kind: e.kind, level,
        daysToImpact: s.kind === 'stock' ? (Number.isFinite(s.daysCover) ? round1(s.daysCover) : null)
          : (s.kind === 'quota' || s.kind === 'credit') ? (Number.isFinite(s.daysToExhaust) ? round1(s.daysToExhaust) : null) : null,
        reason: s.kind === 'stock' ? (s.outOfStock ? '재고 0 이하 · 주문 유입' : s.shortBelowRequired ? `리드타임+안전재고 ${round1(s.required)}개 필요 · 현재 ${e.current}개` : `안전 범위 (필요 ${round1(s.required)}개)`)
          : (s.kind === 'quota' || s.kind === 'credit') ? (s.exhaustBeforeReset ? `${round1(s.daysToExhaust)}일 뒤 소진 · 리셋 ${e.windowDays}일` : `리셋 ${e.windowDays}일이 먼저`)
            : s.kind === 'shipping' ? (s.delayBreach ? `지연 ${e.current}일 > 약속 ${e.promisedDays}일 × 1.5` : `약속 범위 안 (${e.current}일)`)
              : s.kind === 'price' ? (s.marginBreach ? `마진 ${round1(s.margin * 100)}% < 기준 ${round1(e.marginFloor * 100)}%` : `마진 ${round1(s.margin * 100)}% ≥ 기준`) : '-',
      };
    });
    const c = { high: 0, medium: 0, none: 0 };
    rows.forEach((r) => { c[r.level] = (c[r.level] || 0) + 1; });
    step('assess_risk', '영향 시점·심각도 평가',
      `긴급 ${c.high + c.medium}건 (높음 ${c.high} · 중간 ${c.medium}) · 영향 없음 ${c.none}건`,
      { levels: c, events: rows }, now() - t5);
  }

  // 6) 런북 매칭 → 7) Quiet vs Alert 분류
  const clsByEvent = events.map((e, i) => classifyEvent(sc, e, i, signals[i]));
  const findings = [];
  let findingSeq = 0;
  {
    const t6 = now();
    const hits = [];
    events.forEach((e, i) => {
      const cls = clsByEvent[i];
      const s = signals[i];
      const isAlert = cls.disposition === 'alert';
      const path = walkStates(['normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', isAlert ? 'alert_pending' : 'closed']);
      const pri = priorityOf(sc, e, s, cls);
      const f = {
        id: `F-${String(++findingSeq).padStart(2, '0')}`,
        eventId: e.id,
        channel: e.channel,
        item: e.item,
        sku: e.sku,
        kind: e.kind,
        reasonType: isAlert ? cls.reasonType : null,
        grayClass: isAlert && cls.reasonType === 'gray' ? cls.grayClass : null,
        quietClass: isAlert ? null : cls.quietClass,
        runbookId: cls.runbookId,
        disposition: cls.disposition,
        confidence: cls.confidence,
        hitl: isAlert,
        decision: isAlert ? 'pending' : null,
        ruleId: null,
        quietReason: isAlert ? null : (QUIET_REASONS[cls.quietClass] || cls.quietClass),
        title: cls.title,
        detail: cls.detail,
        quote: `${e.item} ${e.sku} @ ${e.channel}`,
        proposal: null,
        priority: pri,
        evidence: {
          store, date,
          event: {
            id: e.id, channel: e.channel, item: e.item, sku: e.sku, kind: e.kind, account: e.account, status: e.status,
            current: e.current, unit: e.unit, velocity: e.velocity, baselineVelocity: e.baselineVelocity, threshold: e.threshold,
            leadTimeDays: e.leadTimeDays, safetyStock: e.safetyStock, inbound: e.inbound,
            windowDays: e.windowDays, autoRecharge: e.autoRecharge, promisedDays: e.promisedDays,
            spike: e.spike, bundle: e.bundle, season: e.season, carrierNoticeOnly: e.carrierNoticeOnly,
            cost: e.cost, price: e.price, feeRate: e.feeRate, marginFloor: e.marginFloor,
            costFrom: e.costFrom, costTo: e.costTo, promoEndsDays: e.promoEndsDays, backorders: e.backorders, note: e.note,
          },
          signals: {
            daysCover: s.daysCover == null ? null : (Number.isFinite(s.daysCover) ? round1(s.daysCover) : null),
            required: s.required == null ? null : round1(s.required),
            shortfall: s.shortfall == null ? null : round1(s.shortfall),
            shortBelowRequired: !!s.shortBelowRequired,
            inboundCovered: !!s.inboundCovered,
            outOfStock: !!s.outOfStock,
            daysToExhaust: s.daysToExhaust == null ? null : (Number.isFinite(s.daysToExhaust) ? round1(s.daysToExhaust) : null),
            exhaustBeforeReset: !!s.exhaustBeforeReset,
            autoRechargeCovered: !!s.autoRechargeCovered,
            delayBreach: !!s.delayBreach,
            margin: s.margin == null ? null : round3(s.margin),
            marginBreach: !!s.marginBreach,
          },
        },
        states: path,
        state: path[path.length - 1],
      };
      if (isAlert) f.proposal = buildProposal(f, sc);
      findings.push(f);
      hits.push({ eventId: e.id, ruleId: cls.runbookId, disposition: cls.disposition, reasonType: f.reasonType, quietClass: f.quietClass, grayClass: f.grayClass });
    });
    const rc = {};
    hits.forEach((h) => { rc[h.ruleId] = (rc[h.ruleId] || 0) + 1; });
    step('match_runbook', '런북 규칙 매칭',
      `런북 ${RUNBOOK.length}종 중 ${Object.keys(rc).length}종 적중 — ${Object.entries(rc).map(([k, v]) => `${k} ${v}`).join(' · ') || '없음'}`,
      { hits, runbook: RUNBOOK.map((r) => ({ id: r.id, name: r.name, kind: r.kind })) }, now() - t6);
  }
  {
    const t7 = now();
    const alerts = findings.filter((f) => f.disposition === 'alert');
    const quies = findings.filter((f) => f.disposition === 'quiet');
    const byReason = {};
    alerts.forEach((f) => { byReason[f.reasonType] = (byReason[f.reasonType] || 0) + 1; });
    const byQuiet = {};
    quies.forEach((f) => { byQuiet[f.quietClass] = (byQuiet[f.quietClass] || 0) + 1; });
    step('classify_event', 'Quiet vs Alert 분류',
      `알림 후보 ${alerts.length}건(긴급 ${alerts.filter((f) => f.reasonType !== 'gray').length} · 판단 갈림 ${alerts.filter((f) => f.reasonType === 'gray').length}) · 조용히 통과 ${quies.length}건(${Object.entries(byQuiet).map(([k, v]) => `${QUIET_LABELS[k] || k} ${v}`).join(' · ') || '없음'})`,
      {
        alerts: alerts.map((f) => ({ id: f.id, eventId: f.eventId, channel: f.channel, item: f.item, reasonType: f.reasonType, grayClass: f.grayClass, runbookId: f.runbookId, where: loc(f.channel, f.sku) })),
        quiet: quies.map((f) => ({ id: f.id, eventId: f.eventId, item: f.item, quietClass: f.quietClass, runbookId: f.runbookId })),
        byReason, byQuiet,
      }, now() - t7);
  }

  // 8) 학습 규칙 적용
  {
    const t8 = now();
    const hits = [];
    for (const f of findings) {
      if (f.disposition !== 'alert') continue;
      for (const rule of rules) {
        if (!ruleMatches(rule, f, id)) continue;
        f.disposition = 'quiet';
        f.ruleId = rule.id;
        f.hitl = false;
        f.decision = null;
        f.confidence = null;
        f.quietReason = `학습 규칙 ${rule.id} — ${rule.reasonText}`;
        f.state = 'closed';
        f.states = walkStates(['normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', 'closed']);
        hits.push({ findingId: f.id, eventId: f.eventId, ruleId: rule.id, reason: rule.reasonText, item: f.item });
        break;
      }
    }
    const quietN = findings.filter((f) => f.disposition === 'quiet').length;
    step('apply_policy', '학습 규칙 적용',
      `활성 규칙 ${rules.length}건 중 적용 ${hits.length}건 — 조용히 ${quietN} · 남은 알림 ${findings.length - quietN}`,
      { activeRules: rules.map((r) => ({ id: r.id, reason: r.reasonText, scope: r.scope })), hits }, now() - t8);
  }

  // 9) HITL 승인 요청 — 제안 조치(발주·충전·가격 변경 등)를 붙여 사람에게
  const alerts = findings.filter((f) => f.disposition === 'alert');
  const quies = findings.filter((f) => f.disposition === 'quiet');
  {
    const t9 = now();
    const gray = alerts.filter((f) => f.reasonType === 'gray').length;
    const actionable = alerts.filter((f) => f.proposal && f.proposal.changed && !f.proposal.tentative).length;
    step('escalate_hitl', '사람 승인 요청(HITL)',
      alerts.length
        ? `제안 조치 승인 요청 ${alerts.length}건 (긴급 ${alerts.length - gray} · 판단 갈림 ${gray} · 실행 대기 ${actionable})`
        : '알림 없음 — 지금 조치할 것이 없는 하루',
      {
        pending: alerts.map((f) => ({
          id: f.id, eventId: f.eventId, channel: f.channel, item: f.item, title: f.title, reasonType: f.reasonType,
          confidence: f.confidence, where: loc(f.channel, f.sku), proposal: f.proposal,
        })),
        closed: quies.map((f) => ({ id: f.id, eventId: f.eventId, quietClass: f.quietClass, ruleId: f.ruleId || null })),
        approvalsApply: '자동 발주·자동 가격 변경·자동 판매 중지 없음 — 사람이 "승인"을 누른 항목만 실행 목록에 담긴다',
      }, now() - t9);
  }

  const totalMs = now() - started;
  return {
    version: VERSION,
    scenarioId: id,
    title,
    store,
    date,
    events,
    findings,
    alerts,
    quies,
    summary: {
      events: events.length,
      alerts: alerts.length,
      urgent: alerts.filter((f) => f.reasonType !== 'gray').length,
      gray: alerts.filter((f) => f.reasonType === 'gray').length,
      closed: quies.length,
      rulesApplied: findings.filter((f) => f.ruleId).length,
      actionable: alerts.filter((f) => f.proposal && f.proposal.changed && !f.proposal.tentative).length,
    },
    trace,
    latencyMs: round(totalMs),
  };
}

export function kindLabel(kind) {
  return { stock: '재고', quota: '업로드·호출 한도', credit: 'API 크레딧', shipping: '배송', price: '가격·마진' }[kind] || kind;
}

const MONITORS = [
  { id: 'M1', name: '재고 소진 감시', kind: 'stock', rule: '현재 재고 < 하루 판매량 × 리드타임 + 안전재고, 입고 예약 없음' },
  { id: 'M2', name: '한도 소진 감시', kind: 'quota', rule: '잔여 한도 ÷ 하루 소모 < 리셋까지 남은 일수' },
  { id: 'M3', name: '크레딧 소진 감시', kind: 'credit', rule: '잔여 크레딧 ÷ 하루 소모 < 다음 충전일까지 남은 일수' },
  { id: 'M4', name: '배송 지연 감시', kind: 'shipping', rule: '평균 배송 지연 > 약속 배송일 × 1.5' },
  { id: 'M5', name: '가격·마진 감시', kind: 'price', rule: '마진 < 품목 기준 마진' },
];

export { REASON_LABELS, QUIET_LABELS, GRAY_LABELS, GRAY_REASONS, ALERT_TYPES };
