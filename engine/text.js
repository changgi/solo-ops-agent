// 가게지기 — 텍스트 도구 (브라우저·Node 공용, 의존성 0)
// 정규화 · 비교용 형태 · 잘라내기 · HTML 이스케이프 · 위치 표기

export function nfc(s) {
  return (s == null ? '' : String(s)).normalize('NFC');
}

const PUNCT_SQUEEZE = /[\s\u00a0\u3000]+|[「」『』"'“”‘’()\[\]{}<>《》〈〉·•,，、;；:：.!?。！？…~\-–—_/\\|@]/g;

/** 공백·문장부호를 걷어낸 비교용 형태 (품목명·식별자 비교에 쓴다) */
export function squeeze(s) {
  return nfc(s).toLowerCase().replace(PUNCT_SQUEEZE, '');
}

export function clip(s, n = 100) {
  const t = nfc(s).replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

export function tokenize(s) {
  return nfc(s).toLowerCase().match(/[가-힣a-z0-9_./@-]+/g) || [];
}

/** 위치 — "스마트스토어 · HUM-500" */
export function loc(channel, sku) {
  return `${channel || ''}${sku ? ` · ${sku}` : ''}`;
}

export function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** 소수 첫째 자리까지 (1.5일 · 3.4%) */
export function d1(x) {
  if (!Number.isFinite(x)) return '∞';
  return String(Math.round(x * 10) / 10);
}

/** 원화 표기 — 15900 → "15,900원" */
export function won(n) {
  const v = Math.round(Number(n) || 0);
  return v.toLocaleString('en-US') + '원';
}
