// 가게지기 — 어휘 사전 (알림 유형 · 조용히 통과 사유 · 판단 갈림 분류 · 거절 사유)
// "나설 때(알림)" 와 "조용히 있을 때(통과)" 를 가르는 근거가 되는 이름표.

/** 알림이 필요한 이유(알림 유형) — 실제로 조치·보충·차단이 필요한 긴급 신호 */
export const REASON_LABELS = {
  stockout_imminent: '재고 소진 임박',
  oversell: '재고 초과 판매·품절 후 주문',
  quota_exhaust_imminent: '업로드·호출 한도 소진 임박',
  credit_runway: 'API 크레딧 소진 임박',
  shipping_delay: '배송 지연 임계 초과',
  margin_breach: '마진 붕괴·가격 조정 필요',
  gray: '판단 갈림',
};

/** 조용히 통과시키는 이유 */
export const QUIET_LABELS = {
  within_range: '정상 범위 내 변동',
  transient_spike: '일시 스파이크 (하루 변동)',
  replenishment_scheduled: '예약 입고가 소진 전 도착',
  auto_recharge: '자동 충전·한도 상향 예정',
  test_account: '테스트 계정 변동',
  not_selling: '판매 중지·비공개 품목',
  quota_window_reset: '한도 리셋이 소진보다 먼저',
};

export const QUIET_REASONS = {
  within_range: '재고·한도·마진이 안전 범위 안입니다 — 지금 할 일이 없습니다',
  transient_spike: '하루짜리 일시 스파이크이고 평소 추세로 돌아올 변동입니다 — 지켜봅니다',
  replenishment_scheduled: '이미 예약된 입고가 소진 전에 도착합니다 — 지금 발주할 필요가 없습니다',
  auto_recharge: '자동 충전·한도 상향이 소진 전에 예약되어 있습니다 — 지금 충전할 필요가 없습니다',
  test_account: '테스트 계정의 관측치라 실제 고객·매출에 영향이 없습니다',
  not_selling: '판매 중지·비공개 품목이라 재고 변동이 매출로 이어지지 않습니다',
  quota_window_reset: '한도 리셋이 소진보다 먼저라 부족해지지 않습니다',
};

/** 판단이 갈리는 알림의 분류 */
export const GRAY_LABELS = {
  seasonal_safety: '비수기 안전재고 기준',
  bundle_component: '묶음상품 구성품 변동',
  partial_restock: '부분 입고 예약',
  carrier_notice: '택배사 지연 공지 (자체 출고 정상)',
  unclassified: '미분류 판단 갈림',
};

export const GRAY_REASONS = {
  seasonal_safety: '비수기에는 안전재고 기준을 낮춰 운영하기도 합니다 — 지금 발주할지 기준을 조정할지 사람이 정합니다.',
  bundle_component: '묶음상품 구성품이라 단독 판매 비중이 낮습니다 — 세트 판매 계획을 보고 사람이 발주 여부를 정합니다.',
  partial_restock: '일부만 먼저 들어오는 부분 입고가 예약되어 있습니다 — 남은 부족분을 지금 발주할지 사람이 정합니다.',
  carrier_notice: '택배사 지연 공지만 있고 자체 출고는 정상입니다 — 고객 안내를 할지 지켜볼지 사람이 정합니다.',
  unclassified: '명확한 런북 규칙에 걸리지 않았습니다 — 사람이 확인합니다.',
};

/** 거절 사유 — 사람이 고르는 이유와 그것이 만드는 규칙의 범위 */
export const REJECT_REASONS = [
  {
    code: 'off_season_ok', label: '비수기 안전재고 기준은 알리지 않음',
    hint: '비수기 안전재고 기준으로 모자라다고 올린 알림은 앞으로 조용히 통과시킵니다.',
    scope: { reasonType: 'gray', grayClass: 'seasonal_safety' },
  },
  {
    code: 'bundle_ok', label: '묶음상품 구성품 변동은 알리지 않음',
    hint: '묶음상품 구성품 재고 변동은 앞으로 조용히 통과시킵니다.',
    scope: { reasonType: 'gray', grayClass: 'bundle_component' },
  },
  {
    code: 'partial_ok', label: '부분 입고 예약은 알리지 않음',
    hint: '부분 입고가 예약된 품목의 부족 알림은 앞으로 조용히 통과시킵니다.',
    scope: { reasonType: 'gray', grayClass: 'partial_restock' },
  },
  {
    code: 'carrier_notice_ok', label: '택배사 지연 공지는 알리지 않음',
    hint: '자체 출고가 정상이고 택배사 공지만 있을 때는 앞으로 조용히 통과시킵니다.',
    scope: { reasonType: 'gray', grayClass: 'carrier_notice' },
  },
  {
    code: 'this_only', label: '이 알림만 넘어감',
    hint: '이 시나리오의 이 이벤트 한 건에만 적용합니다.',
    scope: { exact: true },
  },
];
