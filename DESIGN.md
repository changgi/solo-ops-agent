# solo-ops-agent — 디자인 규칙 (DESIGN.md)

> 화면의 색 · 글꼴 · 간격 · 컴포넌트를 이 문서의 토큰만으로 정한다. 토큰은 `app/styles.css` 의 `:root` 와 `:root[data-theme="light"]` 에 있다.
> 최종 갱신: 2026-12-25

## 색 (Color)

- 기본(다크)은 깊은 숲빛 검정 바탕 `--bg #0e1512` · `--surface #151f1a` · `--surface-2 #1c2a22`, 연한 청록백 글자 `--ink #e9f1ec`, 보조 글자 `--muted #8fa59a`, 헤어라인 `--line #26362c` · `--line-strong #3b5244`.
- 강조는 풀잎 초록 하나: `--accent #63c995` / 밝은 강조 글자 `--accent-ink #8fe0b3` / 어두운 강조 바탕 `--accent-soft #11301f`, 강조 위 글자 `--accent-contrast #081d14`.
- 상태색: 알림 `--alert #ff8f7e`(옅은 바탕 `--alert-soft #351b19`), 주의·판단 갈림 `--warn #e8b95a`(`--warn-soft #2c2612`), 통과·학습 후 `--ok #8fd3a5`(`--ok-soft #142b21`), 조용히 통과 `--quiet #9fb4c8`(`--quiet-soft #182630`).
- 제안 조치 Diff 색: 삭제 줄 `--del-bg #3a1d1b` · `--del-ink #ffa196`, 추가 줄 `--ins-bg #14302a` · `--ins-ink #8fe0cb`.
- 상단 바는 더 어두운 검정 `--header-bg #08110d` · 청백 글자 `--header-ink #eef6f1`.
- 라이트 테마(`:root[data-theme="light"]`)는 같은 역할의 토큰만 밝은 값으로 바꾼다 — 바탕 `--bg #f6f4ee`, 표면 `--surface #ffffff`, 글자 `--ink #1a2320`, 강조 `--accent #12805c`(강조 위 글자 흰색). 상단 바는 어두운 색을 유지한다. 그라데이션·번지는 그림자·유리 효과는 쓰지 않는다.

## 글꼴 (Font)

- 제목: `--serif` (Noto Serif KR → Nanum Myeongjo → Apple SD Gothic Neo → Georgia). 굵기 600, 자간 −0.01em, `word-break: keep-all`.
- 본문: `--sans` (Apple SD Gothic Neo → Malgun Gothic → Noto Sans KR → system). 15px / 줄 높이 1.6 / 굵기 400.
- 코드·도구 이름·이벤트 ID·SKU: `--mono` (ui-monospace 계열). 12–13px.
- 크기 단계: h1 `clamp(28px, 4.2vw, 46px)`, 화면 제목 34px, 섹션 20–24px, 본문 15px, 보조 13px, 라벨 12px. 굵기 800/900·자간 넓은 대문자·이탤릭은 쓰지 않는다.

## 간격 (Spacing)

- 4px 눈금: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 48 · 64px. 카드 안 여백 14–24px, 카드 사이 12–20px, 섹션 사이 28–32px.
- 본문 폭 최대 1240px, 좌우 여백 24px(640px 이하 16px). 960px 이하에서 두 단 → 한 단, 390px 에서 가로 넘침 0.
- 모서리: 작은 요소 8px, 카드 12px, 패널 16px. 알약(999px) 반지름은 쓰지 않는다.

## 컴포넌트 (Component)

- **버튼** `.btn` — 최소 높이 44px(작은 버튼 36px), 10px 모서리, 1px 헤어라인. 변형: `primary`(청백 — 제안 조치 승인), `accent`(초록 — 운영 점검 실행·거절 검증), `danger`(알림 글자), `ghost`. 호버는 색·테두리만 바뀐다(0.16s).
- **상단 기본 설정** `.prefs` — 44×44 이상 `EN/한국어` 언어 버튼과 `밝게/어둡게` 테마 버튼. 테마는 첫 페인트 전에 `data-theme` 로 정하고(인라인 부트), 고른 값은 localStorage 에만 저장한다.
- **패널** `.panel` — 표면 바탕 + 1px 헤어라인 + 16px 모서리, 안 여백 24px.
- **하루 점검 스냅샷** `.snapshot` — 스토어·날짜·채널 수 칩, 요약 문장, 관측 이벤트 4건 목록(채널 · 품목 · 유형 · SKU).
- **관측 이벤트 카드** `.line` — 번호(E1)·채널·SKU, 품목과 핵심 수치(재고·판매·리드타임 등), 문맥 메타(테스트 계정·판매 중지·메모), 판정 칩(알림 W1 / 조용히 통과 Q3 / 학습 규칙 R-1).
- **요약 띠** `.summary-bar` — 1px 간격의 셀 5개(분석한 이벤트·사람에게 묻는 알림·판단 갈림·조용히 통과·학습 규칙 적용), 숫자는 세리프 24px.
- **알림 카드** `.finding` — 왼쪽 4px 띠(알림·판단 갈림 주의·조용히 통과 회색), 배지 칩, 제목(세리프 17px), 설명, 관측·기준 대조 표 `.cmp`, 제안 조치 `.patch-box`(삭제 줄 빨강 `<span class="del">`, 추가 줄 초록 `<span class="add">`, 노트, 확인 방법), 승인/거절 버튼. 거절 상자는 사유 라디오 5개 + 메모 + 회귀시험 버튼.
- **회귀시험 결과** `.validation.pass|fail` — 규칙 번호·사유·오탐 전/후·미탐·차단 사유 목록.
- **재생 타임라인** `.tl-step` — 번호·도구 이름(모노)·설명·ms. 현재 단계는 초록 테두리와 옅은 바탕. 스테이지는 단계 데이터 JSON 을 보여 준다.
- **표** — 헤어라인만, 숫자 칸은 모노 오른쪽 정렬. 가장 좋은 행은 `--ok-soft` 바탕.
- 상태 칩 `.chip` — ok / warn / alert / quiet / neutral 5종. 8px 모서리, 12px 굵기 600.

## 접근성 (Accessibility)

- 본문 대비 4.5:1 이상(다크: `--ink` on `--surface` 약 14:1, `--muted` on `--surface` 약 6.5:1, `--accent-ink` on `--accent-soft` 약 8:1, `--accent-contrast` on `--accent` 약 8:1. 라이트: `--ink #1a2320` on `#ffffff` 약 15:1).
- 키보드 초점 표시 `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`, 본문 건너뛰기 링크, `aria-pressed`(시나리오 목록·테마 버튼), `aria-current`(내비게이션·재생 단계), `aria-live="polite"`(결과 영역).
- `<h1>` 은 화면에 하나(운영 점검), 나머지 화면 제목은 `<h2 class="h-lg">`. 모든 입력에 `aria-label` 또는 연결된 라벨.
- `prefers-reduced-motion: reduce` 에서 모든 전환·스크롤 애니메이션을 끈다. 터치 요소 `touch-action: manipulation`, 내비·버튼·테마·언어 버튼 최소 44px. 이미지 없음(alt 이슈 없음). `html, body { overflow-x: clip }`, `[hidden] { display: none !important }`.
