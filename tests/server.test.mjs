import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8899;
const BASE = `http://127.0.0.1:${PORT}`;
let child;

async function waitUp() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(BASE + '/api/health');
      if (r.ok) return;
    } catch { /* 아직 안 떴음 */ }
    await sleep(100);
  }
  throw new Error('server did not start');
}
const post = async (path, body) => {
  const r = await fetch(BASE + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
  return { status: r.status, body: await r.json() };
};
const alertId = async (scenarioId, eventId) => {
  const r = await post('/api/analyze', { scenarioId });
  const f = r.body.findings.find((x) => x.eventId === eventId);
  assert.ok(f, `finding for ${scenarioId} ${eventId}`);
  return f.id;
};

before(async () => {
  child = spawn(process.execPath, [join(ROOT, 'server', 'server.mjs')], { env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' }, stdio: 'ignore' });
  await waitUp();
  await post('/api/reset');
});
after(() => { if (child) child.kill(); });

test('GET /api/health — ok·버전·시나리오 32·활성 규칙 3', async () => {
  const r = await fetch(BASE + '/api/health');
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.ok, true);
  assert.equal(j.service, 'solo-ops-agent');
  assert.equal(j.version, '1.0.0');
  assert.equal(j.scenarios, 32);
  assert.equal(j.activeRules, 3);
});

test('정적 파일 — / · /app/app.js · /app/styles.css · /app/i18n.js · /reports/benchmark.js · /data/scenarios.js 200', async () => {
  for (const p of ['/', '/app/app.js', '/app/styles.css', '/app/i18n.js', '/reports/benchmark.js', '/data/scenarios.js']) {
    const r = await fetch(BASE + p);
    assert.equal(r.status, 200, p);
  }
});

test('경로 탈출 — 저장소 밖 경로는 403', async () => {
  const r = await fetch(BASE + '/..%2f..%2fetc%2fpasswd');
  assert.equal(r.status, 403);
});

test('GET /api/scenarios — 32개 운영 시나리오·이벤트 128건·정답 26건', async () => {
  const r = await fetch(BASE + '/api/scenarios');
  const j = await r.json();
  assert.equal(j.count, 32);
  assert.equal(j.scenarios.length, 32);
  const events = j.scenarios.reduce((a, s) => a + s.events.length, 0);
  const must = j.scenarios.reduce((a, s) => a + s.mustAlert.length, 0);
  assert.equal(events, 128);
  assert.equal(must, 26);
});

test('POST /api/analyze — 시나리오(S21 알림 3)와 ad hoc(이벤트 배열) 모두', async () => {
  const a = await post('/api/analyze', { scenarioId: 'S21' });
  assert.equal(a.status, 200);
  assert.equal(a.body.alerts.length, 3);
  assert.equal(a.body.trace.length, 9);
  const b = await post('/api/analyze', {
    events: [{ id: 'E1', channel: '스마트스토어', item: '직접 입력 품목', sku: 'X-1', kind: 'stock', current: 5, velocity: 10, leadTimeDays: 5, safetyStock: 10, threshold: 30 }],
  });
  assert.equal(b.status, 200);
  assert.equal(b.body.alerts.length, 1);
  assert.equal(b.body.alerts[0].reasonType, 'stockout_imminent');
});

test('POST /api/compare — 에이전트와 Baseline 점수를 함께 돌려준다', async () => {
  const r = await post('/api/compare', { scenarioId: 'S21' });
  assert.equal(r.status, 200);
  assert.equal(r.body.agent.score.tp, 2);
  assert.equal(r.body.agent.score.fp, 1);
  assert.equal(r.body.agent.score.fn, 0);
  assert.equal(r.body.baseline.score.tp, 2);
  assert.equal(r.body.baseline.score.fp, 1);
});

test('POST /api/decide approve — 제안 조치를 실행 목록에 담는다(자동 실행 없음)', async () => {
  const fid = await alertId('S21', 'E1');
  const r = await post('/api/decide', { scenarioId: 'S21', findingId: fid, decision: 'approve' });
  assert.equal(r.status, 200);
  assert.equal(r.body.decision, 'approve');
  assert.ok(r.body.message.includes('자동 실행 없음'));
});

test('POST /api/decide reject — S21 택배사 공지(carrier_notice_ok → R-5 활성), S13 E3(this_only → R-6 차단)', async () => {
  const fid1 = await alertId('S21', 'E3');
  const r1 = await post('/api/decide', { scenarioId: 'S21', findingId: fid1, decision: 'reject', reasonCode: 'carrier_notice_ok' });
  assert.equal(r1.status, 200);
  assert.equal(r1.body.rule.id, 'R-5');
  assert.equal(r1.body.rule.status, 'active');
  assert.equal(r1.body.validation.fpBefore, 1);
  assert.equal(r1.body.validation.fpAfter, 0);
  assert.equal(r1.body.validation.misses, 0);

  const fid2 = await alertId('S13', 'E3');
  const r2 = await post('/api/decide', { scenarioId: 'S13', findingId: fid2, decision: 'reject', reasonCode: 'this_only' });
  assert.equal(r2.status, 200);
  assert.equal(r2.body.rule.id, 'R-6');
  assert.equal(r2.body.rule.status, 'blocked');
  assert.equal(r2.body.validation.misses, 1);
  assert.ok(r2.body.message.includes('차단'));
});

test('GET /api/rules — 활성 4 · 차단 2 · 결정 기록 3', async () => {
  const r = await fetch(BASE + '/api/rules');
  const j = await r.json();
  assert.equal(j.active.length, 4);
  assert.equal(j.blocked.length, 2);
  assert.equal(j.decisions.length, 3);
  assert.deepEqual(j.active.map((x) => x.id), ['R-1', 'R-2', 'R-3', 'R-5']);
  assert.deepEqual(j.blocked.map((x) => x.id), ['R-4', 'R-6']);
});

test('POST /api/analyze 잘못된 입력 — 없는 시나리오 404 · 빈 본문 400', async () => {
  const r404 = await post('/api/analyze', { scenarioId: 'S99' });
  assert.equal(r404.status, 404);
  const r400 = await post('/api/analyze', {});
  assert.equal(r400.status, 400);
});

test('POST /api/reset — 학습 초기 상태로 복귀(활성 3 · 차단 1)', async () => {
  const r = await post('/api/reset');
  assert.equal(r.status, 200);
  assert.equal(r.body.activeRules, 3);
  assert.equal(r.body.blocked, 1);
  const h = await (await fetch(BASE + '/api/health')).json();
  assert.equal(h.activeRules, 3);
});

test('GET /api/benchmark — reports/benchmark.json 을 그대로 준다', async () => {
  const r = await fetch(BASE + '/api/benchmark');
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.corpus.scenarios, 32);
  assert.equal(j.systems.agentLearned.f1, 0.981);
});
