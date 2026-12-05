# Design System: AIGET — 원페이지 랜딩

**Project**: aiget-landing (stitch-skills `design-md` 형식으로 작성)
**Source of truth**: 이 파일의 값이 `index.html`의 `:root` 변수와 1:1로 대응한다. 색·간격·서체를 바꿀 때는 두 곳을 같은 날 함께 고친다.
**Stitch 프로젝트 ID**: 아직 없음(Stitch MCP 키 미발급). 키가 생기면 이 파일을 Stitch 프롬프트의 기준서로 넣고, 생성된 화면을 `extract-design-md`로 다시 이 파일과 대조한다.

## 1. Visual Theme & Atmosphere

AIGET은 **"돌아가는 것을 파는" 1인 스튜디오**다. 그래서 화면도 데모가 아니라 계기판처럼 보여야 한다. 분위기는 **조용한 실무실(quiet workshop)** — 따뜻한 종이색 바탕 위에 잉크색 활자와 단 하나의 신호색(딥 에메랄드)만 쓴다. 장식은 없고, 모든 요소가 "무엇을 얼마에, 언제까지"를 말한다. AI 서비스 랜딩에서 흔한 보라색 그라디언트·유리 카드·과장된 3D는 쓰지 않는다. 그런 화면은 실적을 대신하려는 신호로 읽히고, AIGET의 주장은 반대로 **한계를 먼저 적는 것**이기 때문이다.

**Key Characteristics**
- 종이 같은 따뜻한 오프화이트 바탕 + 잉크 블랙 활자
- 강조는 한 색(딥 에메랄드)만. 링크·수치·성공 신호에만 쓴다
- 1px 헤어라인 테두리가 만드는 격자. 그림자는 최소한만
- 숫자·라벨은 모노스페이스, 본문은 산세리프. 표(table)를 두려워하지 않는다
- 다크 패널은 히어로의 타임라인 카드와 마지막 CTA 두 곳에만. 화면의 리듬을 만드는 장치
- "안 됩니다"를 적는 경고 박스(앰버 톤)를 상품 소개 안에 둔다

## 2. Color Palette & Roles

### Foundation
- **Paper Warm Off-White** (`#FAF9F6`) — 페이지 바탕. 순백보다 눈이 편하고 인쇄물 같은 신뢰를 준다.
- **Surface Pure White** (`#FFFFFF`) — 카드·가격표 표면. 바탕과 1px 테두리로만 구분한다.
- **Ink Near-Black** (`#14161A`) — 제목·본문 기본 활자, 다크 패널 바탕, 기본 CTA 버튼.
- **Ink Secondary** (`#3C424B`) — 본문 보조 문단.
- **Muted Gray** (`#6B7280`) — 라벨, 캡션, 각주, 모노 라벨.

### Accent & Interaction
- **AIGET Signal Green** (`#0B7A5B`) — 이 시스템의 유일한 강조색. 링크, 수치 강조, 체크 표시, 보조 CTA, 히어로 하이라이트 밑줄에 쓴다. "자동화가 돌아가는 상태"를 뜻한다.
- **Signal Deep** (`#075844`) — Signal Green의 hover/active. 링크 hover에도 쓴다.
- **Signal Wash** (`#E8F3EE`) — 강조 배경(태그 칩, 히어로 하이라이트 밑줄, 상품 1 섹션 배경 그라디언트 시작).

### Functional
- **Caution Amber** (`#9A5B00`) on **Caution Wash** (`#FBF1E2`) — "4시간에 안 하는 것" 같은 한계 고지. 경고지만 위협적이지 않게.
- **Hairline** (`#E3DFD6`) — 카드·표·구분선. **Hairline Soft** (`#EFECE5`) — 표 내부 행 구분.
- 대비 검사: `#6B7280` on `#FAF9F6` = 4.9:1 (본문 보조 통과), `#0B7A5B` on `#FAF9F6` = 5.3:1 (링크 통과), `#FFFFFF` on `#14161A` = 17.9:1.

## 3. Typography Rules

**Family**
- 본문·제목: `Pretendard` 우선, 없으면 `-apple-system → Apple SD Gothic Neo → Noto Sans KR → Malgun Gothic → system-ui`. **웹폰트를 불러오지 않는다**(로딩 0, 오프라인·GitHub Pages 안전).
- 숫자·라벨·모노: `ui-monospace → SFMono-Regular → JetBrains Mono → Menlo → Consolas`.

**Scale (clamp 기반, 360px~1440px)**
| 역할 | 크기 | 굵기 | 자간 |
|---|---|---|---|
| H1 | `clamp(2.1rem, 5.2vw, 3.6rem)` | 800 | -0.035em |
| H2 | `clamp(1.5rem, 3.2vw, 2.2rem)` | 800 | -0.035em |
| H3 | `1.12rem` (카드) / `0.98rem` (플로우) | 800 / 700 | -0.02em |
| 본문 | `17px` / line-height `1.72` | 400 | -0.01em |
| 보조 | `0.88–0.95rem` | 400 | 0 |
| 모노 라벨 | `0.74–0.78rem`, 대문자 | 600 | 0.08–0.14em |
| 가격 | `2.1rem` | 800 | -0.04em |

**원칙**
- 숫자는 모노로 쓰지 않는다(가격·기간은 산세리프 볼드). 모노는 **라벨과 식별자**에만.
- 문단은 3줄을 넘기지 않는다. 넘으면 카드나 표로 쪼갠다.
- 강조는 굵기와 색 하나로만. 밑줄은 히어로의 핵심어에 한 번.

## 4. Component Stylings

### Buttons
- **Primary**: Ink 배경 + 흰 글자, `border-radius 12px`, padding `15px 26px`, 700. hover에서 1px 올라오고 순검정으로.
- **Signal**: Signal Green 배경 + 흰 글자. 가격 카드 안의 CTA에만.
- **Ghost**: 투명 배경 + Hairline 테두리. hover에서 실선 Ink + 흰 배경.
- **Nav pill**: Ink 배경, `border-radius 999px`, `10px 16px`, 0.9rem.
- 화살표는 `→` 문자를 모노로. 아이콘 폰트를 쓰지 않는다.

### Cards
- 흰 표면, 1px Hairline, `border-radius 14px`, padding `22px`.
- 그림자는 히어로 카드·가격 카드에만(`0 1px 2px …, 0 12px 32px -18px …`). 목록 카드는 그림자 없음.

### Price card
- `border-radius 22px`, padding `24px`, sticky(`top:88px`) — 스크롤해도 가격이 남는다. 900px 이하에서 sticky 해제, 상품 설명 아래로 내려간다.
- 구성: 모노 라벨 → 금액(작은 단위 설명이 아래 줄) → `—` 불릿 5~6개 → CTA(전폭) → 취소·조건 미세 문구 → 가격 사다리(점선 위).

### Tables
- 헤더는 모노 대문자 0.74rem, Muted. 행 구분은 Hairline Soft 1px만. 셀 padding `12px 10px`.
- 좁은 화면에서는 `.table-wrap`이 가로 스크롤(`-webkit-overflow-scrolling: touch`).

### Dark panel (hero timeline)
- Ink 바탕, `border-radius 22px`, 우하단에 Signal Green radial glow(장식은 여기 하나).
- 각 행: 모노 시각(`0:00`) + 설명. 행 사이 점선.

### Navigation
- Sticky, 반투명 Paper + blur. 높이 64px.
- 860px 이하에서 텍스트 메뉴를 숨기고 로고 + CTA만 남긴다. 햄버거를 만들지 않는다(원페이지라 메뉴 가치가 낮다).
- 모바일 하단 고정 바(`.mbar`)에 "월 점검" + "무료 진단" 2버튼. `env(safe-area-inset-bottom)` 반영.

### FAQ
- 네이티브 `<details>`. `summary`에서 기본 마커를 지우고 `+`/`–`를 모노로. 첫 항목만 `open`.

## 5. Layout & Spacing

- 컨테이너 `max-width: 1120px`, 좌우 padding `24px`.
- 섹션 상하 `clamp(48px, 7vw, 88px)`. 섹션 제목 줄은 `200px | 1fr` 2열(라벨 / 제목+설명), 760px 이하에서 1열.
- 간격 스케일: 4 · 8 · 12 · 16 · 22 · 34 · 48 · 88.
- Hero: `1.15fr | 0.85fr`(텍스트 / 타임라인 카드), 900px 이하 1열.
- Product: `1.25fr | 0.75fr`(설명 / 가격 카드), 900px 이하 1열.
- Breakpoints: 900 / 860 / 760 / 520 / 420.

## 6. Motion

- 진입: `.reveal` → opacity 0→1, translateY 14px→0, 500ms ease. `IntersectionObserver`, 1회만.
- hover: 버튼 translateY(-1px), 160ms.
- `prefers-reduced-motion: reduce`에서 모든 이동·전환 해제(즉시 표시).
- 자동 재생·패럴랙스·타이핑 효과 없음.

## 7. Accessibility

- 건너뛰기 링크, `:focus-visible` 3px Signal 아웃라인.
- 색만으로 정보를 전달하지 않는다(가격 사다리는 텍스트, 판정은 단어).
- `<table>`에 `caption`(모노), 각 표에 `scope="col"`.
- 본문 대비 4.5:1 이상, 터치 타깃 44px 이상(버튼 padding 15px).
- 스크린리더용 `aria-label`을 nav·aside에 부여.

## 8. Copy Rules (디자인에 붙는 규칙)

- 실명·고객사명·개인정보 0건. 브랜드 `aiget`/`아이게트`만.
- "무조건", "보장", "최고", "1위" 금지. 한계는 상품 소개 안에 먼저 적는다.
- 가격은 항상 **VAT 포함 총액**으로만 쓴다(`39만 원` 뒤 괄호로 `VAT 포함`).
- 세금계산서 문구는 한 문장 고정: `재개업(2027-01-04 이후)부터 아이게트 사업자로 발행 가능. 그 전 계약은 견적서·계약서 발행.`
- CTA는 "무료 30분 진단 신청" 하나로 통일. 두 번째 CTA는 정보 링크(보기·상담)까지만.
