// 단순 고정 임계치 Baseline — "재고 30개 미만 · 한도 30회 미만 · 크레딧 20,000원 미만 · 지연 2일 초과 · 마진 20% 미만이면 경고"
// 흔한 첫 모니터링 봇이다. 문맥(테스트 계정 · 판매 중지 · 예약 입고 · 자동 충전 · 일시 스파이크 ·
// 한도 리셋 · 비수기 · 묶음상품 · 부분 입고 · 택배사 공지)을 가리지 못하고 고정선을 넘은 모든 이벤트를 경고로 올리며(오탐),
// 고정선은 넘지 않았지만 판매 속도·리드타임·마진 기준 때문에 실제로 위험한 이벤트는 놓친다(미탐).

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

function marginOf(ev) {
  if (!ev || !ev.price) return 0;
  return (ev.price * (1 - (ev.feeRate || 0)) - (ev.cost || 0)) / ev.price;
}

/** 이벤트 하나가 고정 임계선을 넘었는지 — 문맥은 보지 않는다 */
export function baselineFlagEvent(ev) {
  const threshold = ev.threshold;
  if (threshold == null) return null;
  if (ev.kind === 'stock') {
    if (ev.current < threshold) return { metric: '재고', value: `${ev.current}${ev.unit || '개'}`, rule: `재고 < ${threshold}개` };
  } else if (ev.kind === 'quota') {
    if (ev.current < threshold) return { metric: '잔여 한도', value: `${ev.current}${ev.unit || '회'}`, rule: `잔여 한도 < ${threshold}회` };
  } else if (ev.kind === 'credit') {
    if (ev.current < threshold) return { metric: '잔여 크레딧', value: `${ev.current}원`, rule: `잔여 크레딧 < ${threshold}원` };
  } else if (ev.kind === 'shipping') {
    if (ev.current > threshold) return { metric: '평균 지연', value: `${ev.current}일`, rule: `지연 > ${threshold}일` };
  } else if (ev.kind === 'price') {
    const m = marginOf(ev);
    if (m < threshold) return { metric: '마진', value: `${Math.round(m * 1000) / 10}%`, rule: `마진 < ${Math.round(threshold * 100)}%` };
  }
  return null;
}

export function baselineAnalyze(sc) {
  const t0 = now();
  const flags = [];
  for (const ev of (sc && sc.events) || []) {
    const hit = baselineFlagEvent(ev);
    if (!hit) continue;
    flags.push({
      eventId: ev.id,
      reason: 'fixed_threshold_crossed',
      text: `${ev.channel} ${ev.item} — ${hit.metric} ${hit.value} (${hit.rule})`,
    });
  }
  const t1 = now();
  return { flags, events: ((sc && sc.events) || []).length, latencyMs: Math.round((t1 - t0) * 100) / 100 };
}
