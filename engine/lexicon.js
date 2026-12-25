// 가게지기 — 어휘 사전 (알림 유형 · 조용히 통과 사유 · 판단 갈림 분류 · 거절 사유)
// "나설 때(알림)" 와 "조용히 있어야 할 때(통과)" 를 가르는 근거가 되는 이름표. 한국어·English 두 벌.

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

export const REASON_LABELS_EN = {
  stockout_imminent: 'Stockout imminent',
  oversell: 'Oversell · orders after stockout',
  quota_exhaust_imminent: 'Upload / call quota imminent',
  credit_runway: 'API credit running out',
  shipping_delay: 'Shipping delay over threshold',
  margin_breach: 'Margin breach · price change needed',
  gray: 'Judgment call',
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

export const QUIET_LABELS_EN = {
  within_range: 'Within normal range',
  transient_spike: 'One-day transient spike',
  replenishment_scheduled: 'Scheduled inbound before stockout',
  auto_recharge: 'Auto-recharge / quota upgrade scheduled',
  test_account: 'Test account change',
  not_selling: 'Paused / hidden listing',
  quota_window_reset: 'Quota reset comes first',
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

export const QUIET_REASONS_EN = {
  within_range: 'Stock, quota and margin are inside the safe range — nothing to do now',
  transient_spike: 'A one-day spike expected to settle back to the usual pace — watching it',
  replenishment_scheduled: 'Scheduled inbound arrives before stock runs out — no reorder needed now',
  auto_recharge: 'Auto-recharge or quota upgrade is scheduled before exhaustion — no top-up needed now',
  test_account: 'A test account reading with no real customer or revenue impact',
  not_selling: 'A paused or hidden listing — stock movement does not turn into sales',
  quota_window_reset: 'The quota resets before it runs out, so it will not fall short',
};

/** 판단이 갈리는 알림의 분류 */
export const GRAY_LABELS = {
  seasonal_safety: '비수기 안전재고 기준',
  bundle_component: '묶음상품 구성품 변동',
  partial_restock: '부분 입고 예약',
  carrier_notice: '택배사 지연 공지 (자체 출고 정상)',
  unclassified: '미분류 판단 갈림',
};

export const GRAY_LABELS_EN = {
  seasonal_safety: 'Off-season safety stock',
  bundle_component: 'Bundle component change',
  partial_restock: 'Partial restock scheduled',
  carrier_notice: 'Carrier delay notice (own shipping normal)',
  unclassified: 'Unclassified judgment call',
};

export const GRAY_REASONS = {
  seasonal_safety: '비수기에는 안전재고 기준을 낮춰 운영하기도 합니다 — 지금 발주할지 기준을 조정할지 사람이 정합니다.',
  bundle_component: '묶음상품 구성품이라 단독 판매 비중이 낮습니다 — 세트 판매 계획을 보고 사람이 발주 여부를 정합니다.',
  partial_restock: '일부만 먼저 들어오는 부분 입고가 예약되어 있습니다 — 남은 부족분을 지금 발주할지 사람이 정합니다.',
  carrier_notice: '택배사 지연 공지만 있고 자체 출고는 정상입니다 — 고객 안내를 할지 지켜볼지 사람이 정합니다.',
  unclassified: '명확한 런북 규칙에 걸리지 않았습니다 — 사람이 확인합니다.',
};

export const GRAY_REASONS_EN = {
  seasonal_safety: 'Off-season operations often lower the safety-stock floor — a person decides whether to reorder now or adjust the floor.',
  bundle_component: 'A bundle component with a low standalone share — a person checks the set-sales plan before reordering.',
  partial_restock: 'A partial inbound is scheduled to arrive first — a person decides whether to reorder the rest now.',
  carrier_notice: 'A carrier delay notice only; our own shipping is normal — a person decides whether to notify customers or wait.',
  unclassified: 'No clear runbook rule applied — a person checks it.',
};

/** 거절 사유 — 사람이 고르는 이유와 그것이 만드는 규칙의 범위 */
export const REJECT_REASONS = [
  {
    code: 'off_season_ok', label: '비수기 안전재고 기준은 알리지 않음',
    labelEn: 'Do not alert on the off-season safety-stock floor',
    hint: '비수기 안전재고 기준으로 모자라다고 올린 알림은 앞으로 조용히 통과시킵니다.',
    hintEn: 'Alerts raised for falling short of the off-season safety-stock floor will be quietly passed.',
    scope: { reasonType: 'gray', grayClass: 'seasonal_safety' },
  },
  {
    code: 'bundle_ok', label: '묶음상품 구성품 변동은 알리지 않음',
    labelEn: 'Do not alert on bundle component changes',
    hint: '묶음상품 구성품 재고 변동은 앞으로 조용히 통과시킵니다.',
    hintEn: 'Stock changes on bundle components will be quietly passed.',
    scope: { reasonType: 'gray', grayClass: 'bundle_component' },
  },
  {
    code: 'partial_ok', label: '부분 입고 예약은 알리지 않음',
    labelEn: 'Do not alert on partial restock schedules',
    hint: '부분 입고가 예약된 품목의 부족 알림은 앞으로 조용히 통과시킵니다.',
    hintEn: 'Shortfall alerts on items with a scheduled partial inbound will be quietly passed.',
    scope: { reasonType: 'gray', grayClass: 'partial_restock' },
  },
  {
    code: 'carrier_notice_ok', label: '택배사 지연 공지는 알리지 않음',
    labelEn: 'Do not alert on carrier delay notices',
    hint: '자체 출고가 정상이고 택배사 공지만 있을 때는 앞으로 조용히 통과시킵니다.',
    hintEn: 'When our own shipping is normal and only a carrier notice exists, it will be quietly passed.',
    scope: { reasonType: 'gray', grayClass: 'carrier_notice' },
  },
  {
    code: 'this_only', label: '이 알림만 넘어감',
    labelEn: 'Skip this alert only',
    hint: '이 시나리오의 이 이벤트 한 건에만 적용합니다.',
    hintEn: 'Applies only to this event in this scenario.',
    scope: { exact: true },
  },
];

/** 품목·채널 이름의 English 표기 (화면 표시용) */
export const ITEM_EN = {
  '무선 미니 가습기 500ml': 'Mini humidifier 500ml',
  '캠핑 접이식 랜턴': 'Folding camping lantern',
  '도자기 머그컵 350ml': 'Ceramic mug 350ml',
  '극세사 담요 130x150': 'Microfiber blanket 130×150',
  '크리스마스 오너먼트 세트': 'Christmas ornament set',
  '스테인리스 텀블러 480ml': 'Stainless tumbler 480ml',
  '핸드메이드 캔들 120g': 'Handmade candle 120g',
  '실리콘 주방 매트': 'Silicone kitchen mat',
  '휴대용 미니 선풍기': 'Portable mini fan',
  '가죽 카드지갑': 'Leather card wallet',
  '린넨 에코백': 'Linen tote bag',
  '아로마 디퓨저 100ml': 'Aroma diffuser 100ml',
  '겨울 니트 장갑': 'Winter knit gloves',
  '접이식 우산': 'Folding umbrella',
  '무드등 3색': 'Mood lamp 3 colors',
  '보온 도시락통': 'Insulated lunch box',
  '반려동물 자동 급수기': 'Pet auto waterer',
  '캠핑 버너': 'Camping burner',
  '에코 스트로잉백 세트': 'Eco straw-bag set',
  '겨울 양말 5켤레': 'Winter socks (5 pairs)',
  'API 크레딧': 'API credit',
  '일일 업로드 한도': 'Daily upload quota',
  '업로드 한도': 'Upload quota',
  'API 호출 한도': 'API call quota',
  '상품 등록 한도': 'Listing quota',
  '노출 한도': 'Impression quota',
};

export const CHANNEL_EN = {
  '스마트스토어': 'Smart Store',
  '쿠팡': 'Coupang',
  '유튜브': 'YouTube',
  '인스타그램': 'Instagram',
  '네이버 검색광고': 'Naver Search Ads',
  'OpenAI API': 'OpenAI API',
  'Claude API': 'Claude API',
  'ElevenLabs': 'ElevenLabs',
  'CJ대한통운': 'CJ Logistics',
  '한진택배': 'Hanjin',
  '우체국택배': 'Korea Post',
};

export function itemName(item, en) {
  return en ? (ITEM_EN[item] || item) : item;
}

export function channelName(channel, en) {
  return en ? (CHANNEL_EN[channel] || channel) : channel;
}

export function labelOf(map, mapEn, key, en) {
  const m = en ? mapEn : map;
  return m[key] || key;
}
