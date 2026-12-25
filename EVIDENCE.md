# EVIDENCE — 가게지기 (solo-ops-agent) 실측 증빙

> 이 문서의 모든 숫자는 실제로 돌린 결과다. 실행 명령과 결과 파일 경로를 함께 적었다.
> 측정일: 2026-12-25 (Asia/Seoul)

## 1. 한눈에

| 항목 | 결과 | 증빙 |
| --- | --- | --- |
| 에이전트(학습 규칙 후) 정밀도 / 재현율 / F1 | **0.963 / 1.000 / 0.981** (TP 26 · FP 1 · FN 0 · 오알람률 3.7%) | `reports/benchmark.json` · [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md) |
| 에이전트 기본 규칙 | 0.839 / 1.000 / 0.912 (TP 26 · FP 5 · FN 0) | 〃 |
| 단순 Baseline (고정 임계치 룰) | 0.221 / 0.654 / 0.330 (TP 17 · FP 60 · FN 9 · 오알람률 77.9%) | 〃 |
| 코퍼스 | 시나리오 32개 · 관측 이벤트 128건 · 정답 긴급 알림 26건 · 조용히 통과 97건 · 판단 갈림 5건 | `data/scenarios.js` · `scripts/build_corpus.py` |
| 반복 | 7회 × 32개 = 224회/시스템 (총 672회) | `reports/benchmark.json` → `systems.*.perRun` |
| 지연 (시나리오 1건) | 학습 후 중앙 0.04ms · p95 0.15ms · 평균 0.056ms ± 0.050ms | `reports/benchmark.json` → `systems.agentLearned.latencyMs` |
| 거절 → 규칙 → 회귀시험 | 스크립트 4건: R-1·R-2·R-3 활성(오탐 5→1, 미탐 0) · R-4 차단(미탐 1) | `reports/benchmark.json` → `learning.episodes` |
| 화면 E2E | Chromium **47 / 47** 로컬 · **47 / 47** 라이브(GitHub Pages) | `docs/screenshots/e2e-results.json` · `e2e-results-live.json` |
| 단위 시험 | **87 / 87** (node:test, 4파일) | `npm test` |
| 문서 수치 대조 | **58 / 58** (어긋남 0) | `scripts/verify_doc_sync.py --gate` |
| `agentic-repo-standard` | lint **100.0 / 100** (RS-1~10 PASS) · run **PASS** (checks 7/7, 기동 **218ms** / 한도 1500) | `docs/verify-report.json` · `.verify/lint.json` |
| `slop_scan.py` | 파일 12 · **fail 0 · warn 0 · info 0** | `design-md/scripts/slop_scan.py check --path . --gate` |
| `audit_ui_craft.py` | **100.0 A+** · core 6/6 · extended 9/9 · gate failed 0 · warned 0 · strict pass · `--live`(mob_390_live·tap_44_live·en_switch_live) 모두 pass | `docs/ui-craft-local.json` · `docs/ui-craft-live.json` |

## 2. 재현 명령과 실제 출력

```bash
# Node 22 (PATH 예: /workspace/.tools/node/bin)
python3 scripts/build_corpus.py          # scenarios=32 events=128 mustAlert=26
node scripts/benchmark.mjs               # reports/benchmark.json · .js 갱신
node scripts/benchmark.mjs --gate --no-write
#   PASS  agentLearned recall == 1
#   PASS  agentLearned precision >= 0.95
#   PASS  agentLearned F1 > baseline F1 + 0.25
#   PASS  agentLearned F1 > agentBase F1 (학습 효과)
#   PASS  baseline has misses (baseline < agent)
#   PASS  learning: 3 accepted, 1 blocked
npm test                                 # tests 87 · pass 87 · fail 0
python3 scripts/verify_doc_sync.py --gate # 문서-수치 대조: 58/58 통과 · 어긋남 0
HOST=127.0.0.1 PORT=8787 node server/server.mjs &
python3 tests/e2e_ui.py --base http://127.0.0.1:8787 --json docs/screenshots/e2e-results.json --shots docs/screenshots
#   47/47 통과
```

### bench 마지막 실행 요약 (stdout 발췌)

```
benchmark repeat 7 — wrote reports/benchmark.json
PASS  agentLearned recall == 1
PASS  agentLearned precision >= 0.95
PASS  agentLearned F1 > baseline F1 + 0.25
PASS  agentLearned F1 > agentBase F1 (학습 효과)
PASS  baseline has misses (baseline < agent)
PASS  learning: 3 accepted, 1 blocked
```

### 벤치마크 핵심 표 (BENCHMARK_REPORT.md 와 같은 값)

| 시스템 | 정밀도 | 재현율 | F1 | TP | FP | FN | 오알람률 | 지연 중앙(ms) | p95(ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 단순 Baseline (고정 임계치 룰) | 0.221 | 0.654 | 0.330 | 17 | 60 | 9 | 77.9% | 0.00 | 0.01 |
| 에이전트 · 기본 규칙 | 0.839 | 1.000 | 0.912 | 26 | 5 | 0 | 16.1% | 0.04 | 0.08 |
| **에이전트 · 학습 규칙 후** | **0.963** | **1.000** | **0.981** | **26** | **1** | **0** | **3.7%** | **0.04** | **0.15** |

### 거절 → 규칙 → 회귀시험 (벤치마크 에피소드)

| 시나리오 | 이벤트 | 거절 사유 코드 | 판정 | 회귀시험 |
| --- | --- | --- | --- | --- |
| S29 | E1 | off_season_ok | 활성화 R-1 | 오탐 5 → 3 (−2) · 미탐 0 (S29·S30 비수기 안전재고 둘 다 내려감) |
| S31 | E1 | bundle_ok | 활성화 R-2 | 오탐 3 → 2 (−1) · 미탐 0 |
| S32 | E4 | partial_ok | 활성화 R-3 | 오탐 2 → 1 (−1) · 미탐 0 |
| S13 | E3 | this_only | **차단 R-4** | 오탐 1 → 1 (변화 없음) · **미탐 1** — OpenAI 크레딧 소진 임박을 놓침 |

## 3. 화면 E2E — 47개 검사 (Chromium 실브라우저)

`tests/e2e_ui.py` 가 실제 Chromium(390·1440px)으로 확인한 항목 요약:

- 첫 화면: 단일 h1 · 콘솔 오류 0 · 시나리오 32개 · 초기 학습 규칙 3건 활성 · 기본 S21 이벤트 4건 · 알림 3 + 조용히 통과 1
- 알림 카드: 재고 소진 임박 · 택배사 지연 공지(판단 갈림) · 제안 조치 3건 · 확인 방법 · 발주 65개 계산
- HITL 승인: S21 첫 알림 승인 → `승인한 제안 조치` 로 이동 · 승인 후 남은 알림 2건
- 거절 → 활성화: S21 택배사 지연 공지(`carrier_notice_ok`) → 회귀시험 오탐 1 → 0 · 미탐 0 → 규칙 R-5 활성 · 판단 갈림 0건
- 거절 → 차단: S13 OpenAI 크레딧(`this_only`) → 미탐 1 → 규칙 R-6 차단 · 차단 사유에 S13 OpenAI 표시
- 재생: 타임라인 9단계 · 6번째 `match_runbook` · 다음 `classify_event`
- 규칙: 활성 R-1·R-2·R-3·R-5 (4건) · 차단 R-4·R-6 (2건) · 스크립트 학습 기록 4건
- 벤치마크: F1 0.981 vs 0.330 · 비교표 3개 시스템
- 작동 방식: 카드 5개 · 파이프라인 9단계 + 읽는 법 5줄
- 반응형: 390px 가로 넘침 0 · 1440px 가로 넘침 0
- 테마: 기본 dark → light 전환(배경색 변경 확인) → dark 복귀
- 언어: `EN` → `html lang=en` · h1·내비·결과 라벨 영문 · `한국어` → h1 국문 복원
- 초기화: localStorage 삭제 후 학습 규칙 3건으로 복귀

결과 파일: `docs/screenshots/e2e-results.json` (passed 47 / total 47).

## 4. 스크린숏 (docs/screenshots/)

| 파일 | 내용 |
| --- | --- |
| `01-triage-desktop.png` | S21 운영 점검 — 알림 3 + 조용히 통과 1, 제안 조치 카드 |
| `02-hitl-approved.png` | 제안 조치 승인 후 승인 목록으로 이동 |
| `03-reject-reasons.png` | 거절 사유 라디오 5개 + 메모 |
| `04-rule-activated.png` | 택배사 공지 거절 → R-5 활성 (오탐 1→0 · 미탐 0) |
| `05-rule-blocked.png` | S13 거절 → R-6 차단 (미탐 1) |
| `06-replay.png` | 9단계 재생 타임라인 + 스테이지 |
| `07-rules.png` | 활성·차단 규칙, 학습 기록, 결정 기록 |
| `08-benchmark.png` | 세 시스템 비교표·막대·회차·시나리오별 FP/FN |
| `09-how.png` | 5대 구조·9단계 파이프라인·읽는 법 |
| `10-triage-390.png` | 390px 좁은 화면 |
| `11-triage-light.png` | 라이트 테마 |
| `12-triage-en.png` | English 화면(`?lang=en`) |
| `og-cover.png` | 공유 카드 1200×630 |

## 5. 표준·게이트

- `agentic-repo-standard` lint **100.0 / 100** — RS-1(제품 원칙)·RS-2(디자인)·RS-3(위협 모델)·RS-4/5/6(verify 스킬·레시피·수치 목표)·RS-7(자리표시자 0)·RS-8(주간 유지보수)·RS-9(AGENTS 연결)·RS-10(비밀 0) 전부 PASS. 결과: `.verify/lint.json` · `.verify/lint.md`.
- `agentic-repo-standard` run **PASS** — build 구문 검사 OK · 기동 218ms (한도 1500) · checks 7/7 (health-ok·index-200·app-js-200·scenarios-api·unit-tests·benchmark-gate·doc-sync). `ci_p90_minutes` 는 관문이 직접 재지 못해 N/A 로 남김. 결과: `docs/verify-report.json` · `docs/verify-report.md`.
- `slop_scan.py check --path . --gate` — 파일 12 · fail 0 · warn 0 · info 0 · PASS.
- `audit_ui_craft.py --url http://127.0.0.1:8787/ --gate` — 100.0 A+ · core 6/6 · extended 9/9 · gate checks(favicon·share_card·mobile_clip·hidden_rule·cdn_zero) 모두 pass · strict pass. 결과: `docs/ui-craft-local.json`.

## 6. 정직한 한계

- **언어 전환 범위**: `EN` 전환은 화면 문구·설명(`index.html` data-i18n + `app/i18n.js`), 시나리오 제목·요약(`titleEn`·`summaryEn`), 품목·채널명(`engine/lexicon.js` ITEM_EN·CHANNEL_EN), 엔진의 상세 문장·제안 조치·trace 라벨·설명(`opts.lang = 'en'`)까지 영문으로 바꾼다. 시나리오의 관측 메모(`note`)는 한국어 원문 메모라 영문 화면에서는 표시하지 않고, 사람이 입력한 거절 메모·결정 기록은 입력 그대로 남는다. `audit_ui_craft.py --live` 의 `en_switch_live` 실브라우저 검사 통과(첫 화면 한글 비율 0.837 → 0.006).
- **입력 범위**: 정규화된 하루 점검 스냅샷(관측 이벤트)을 입력으로 받는다. 스토어·채널 API에서 직접 수집하지 않고, 수요 예측·경쟁사 가격·계절성 모델도 쓰지 않는다.
- **코퍼스**: 스토어·채널·품목·수치는 모두 벤치마크용 예시 데이터다. 상대적 난이도(고정 임계치 룰이 틀리는 지점)를 드러내도록 설계했고, 실제 판매 데이터로 재측정하면 수치는 달라진다.
- **자동 실행 없음**: 승인은 실행 목록에 담기만 한다. 외부 채널(스토어·광고·택배사) 연동은 이 제품 범위 밖이다.
- **화면 E2E는 레시피 필수 아님**: Chromium 이 없는 CI 에서도 `run` 이 통과해야 하므로 E2E 는 로컬·라이브에서 따로 47/47 을 확인한다.
- **`ci_p90_minutes`**: 관문이 직접 잴 수 없어 N/A 로 남겼다(통과로 세지 않음).

## 7. 배포 · CI · 라이브 검증

- **저장소**: https://github.com/changgi/solo-ops-agent (public, MIT)
- **라이브**: https://changgi.github.io/solo-ops-agent/ — HTTP **200**, 16,779 B (GitHub Pages `main` / `/ (root)`)
- **커밋**: `2e28c00` v1.0.0 — 가게지기 solo-ops-agent (타산지석 8호)(52파일, 워크플로 제외) → `9700da5` Add CI workflow(`.github/workflows/ci.yml`, 64줄 — 로컬 사본 `ci/github-workflows/ci.yml` 과 같은 내용) → `ecec348` 라이브 E2E·ui-craft 실측 결과 추가 → `b8b8c7e` KO/EN 전체 전환 + 라이트 테마 대비·44px 터치 수정 → 실측 증빙 마무리 커밋
- **CI**: GitHub Actions `success` — run `51791029799` (`9700da5`, 잡 10초 · 전체 17초) · run **`51792909170`** (`b8b8c7e`, 잡 10초 · 전체 15초) · run `51793129097` (`f777f1a`, success) … https://github.com/changgi/solo-ops-agent/actions/runs/51792909170
- **Pages build**: run `51790904508` (`2e28c00`) · `51791026588` (`9700da5`) · `51791258374` (`ecec348`) · `51792907644` (`b8b8c7e`) 모두 success
- **라이브 E2E**: `python3 tests/e2e_ui.py --base https://changgi.github.io/solo-ops-agent --json docs/screenshots/e2e-results-live.json` → **47 / 47 통과** (테마·KO/EN 포함)
- **라이브 ui-craft**: `audit_ui_craft.py --url https://changgi.github.io/solo-ops-agent/ --live --gate --json docs/ui-craft-live.json` → **100.0 A+** · gate ok · mob_390_live pass(390px 넘침 0) · tap_44_live pass(44px 미만 0개) · en_switch_live pass(ko 0.837 → en 0.006) (`docs/ui-craft-live.json`)
- GitHub App 권한 제한(`403 createRepository`)으로 저장소 생성·Pages 활성화·워크플로 커밋은 메인 에이전트가 브라우저로 처리했다(만든 것은 빈 저장소, Pages 설정, 웹 편집기 워크플로 커밋 1건).
