# aiget-landing — 원페이지 + 30초 데모 1차 산출물

`aiget`(아이게트)의 **회사 웹사이트 한 장**과 **30초 세로 데모 영상 설계·산출물**이다. stitch-skills(`google-labs-code/stitch-skills`, Apache-2.0)의 `design-md` → `react-components` → `remotion` 파이프라인을 기준으로 만들되, **Stitch MCP 키 없이 지금 이 환경에서 끝낼 수 있는 부분**과 **키가 있어야 하는 부분**을 나눠 두었다(§4).

- 만든 날: 2026-12-05
- 정본 의존: `plans/상품정의_4시간세션_월리테이너_2026-12-05.md`(가격·SLA·취소), `plans/쓰레드_공유5건_분석_및_액션아이템_2026-12-05.md`(A1)
- 실명·개인정보 0건. 표시가는 모두 VAT 포함 총액.

## 1. 파일

| 경로 | 무엇 |
|---|---|
| `index.html` | 원페이지 본체. 외부 의존 0(웹폰트·CDN·프레임워크 없음). 1120px 컨테이너, 900/860/760/520/420px 브레이크포인트 |
| `DESIGN.md` | 디자인 시스템 기준서(색·서체·컴포넌트·간격·모션·접근성) — stitch `design-md` 형식 |
| `SITE.md` | IA·문안 전문·CTA 링크 목록·재사용 지도 |
| `DOMAIN_MIGRATION_aiget.io.md` | 커스텀 도메인 `aiget.io` 전환 준비 — 바뀐 값·전환 순서·검증·되돌리기 |
| `assets/og.png` | 공유 카드 이미지 1200×630 (PIL 생성) |
| `demo/storyboard_30s.md` | 30초 데모 스토리보드·스크립트·플랫폼별 사양·촬영 방법 |
| `demo/animatic.webm` | 스토리보드를 그대로 옮긴 1080×1920 / 30초 애니매틱(무음). 컷 길이·자막 위치·리듬 검증용 |
| `demo/build_animatic.py` | 애니매틱을 다시 만드는 스크립트(문구·컷 수정 후 재생성) |
| `demo/remotion/` | Remotion 합성 스캐폴드 — Mac에서 Stitch 스크린샷으로 실제 렌더할 때 쓰는 파일 |

## 2. 미리보기

```bash
cd projects/aiget-landing
python3 -m http.server 8765      # http://127.0.0.1:8765/
```

`index.html`은 파일을 더블클릭해도 그대로 열린다(외부 요청 없음). 검증은 headless Chromium이 이 환경에 없어 **렌더 스크린샷을 만들지 못했다**. 대신 HTML 구조 파싱(태그 균형·앵커·외부 참조 0)·CSS 값·문안 규칙을 스크립트로 확인했다(§5).

## 3. 배포 (GitHub Pages)

```bash
# @Gros19 계정으로
mkdir aiget-landing && cp -r projects/aiget-landing/* aiget-landing/
cd aiget-landing && git init && git add . && git commit -m "aiget landing: one-pager + design system"
gh repo create aiget-landing --public --source=. --push
gh api -X POST repos/Gros19/aiget-landing/pages -f source[branch]=main -f source[path]=/
# 결과 URL: https://gros19.github.io/aiget-landing/
```

> **배포 완료 (2026-12-05)**: 공개 저장소 `Gros19/aiget-landing`, Pages `main` / `(root)`, 라이브 <https://gros19.github.io/aiget-landing/>. 아래 명령은 재현·이전용으로 남긴다.
>
> **커스텀 도메인 `aiget.io` 전환 완료 (2026-12-12 07:0x KST)**: Cloudflare 등록 도메인의 A 레코드 4개·`www` CNAME 응답을 확인한 뒤 머지·배포했다. 라이브는 **<https://aiget.io/>**, `gros19.github.io/aiget-landing/`은 새 주소로 301, Pages 인증서 `approved`·Enforce HTTPS 켬. `og:url`·`og:image`·`canonical`을 새 도메인으로 바꾸고 `CNAME`·`robots.txt`·`sitemap.xml`을 추가했다. 실행 기록·검증·되돌리기·**남은 게이트(이메일 주소 교체)**는 **`DOMAIN_MIGRATION_aiget.io.md`**.
>
> 실제 서비스 도메인을 쓰려면: ⑴ 도메인 구입(`aiget.kr` 등, 연 1~3만 원) ⑵ 저장소에 `CNAME` 파일 추가 ⑶ DNS에 `CNAME → gros19.github.io` ⑷ Pages 설정에서 custom domain + Enforce HTTPS. **이때 같은 도메인의 메일(`hello@aiget.kr`)을 만들어 Footer·FAQ 주소를 바꿔야** AWS Activate Founders의 "신청서 이메일 도메인 = 회사 웹사이트 도메인" 조건을 만족한다.
>
> ⚠️ **AWS 조건 주의**: `gros19.github.io/aiget-landing` 같은 GitHub Pages 기본 주소는 "동작하는 회사 웹사이트"로 인정될 가능성이 낮고, 무엇보다 `gmail.com` 주소와 도메인이 어긋나 **도메인 불일치로 거절된 한국 사례가 확인된 그 사유**에 그대로 걸린다. A5(Activate Founders $1,000)를 실제로 신청하려면 커스텀 도메인 + 동일 도메인 메일이 먼저다.

## 4. Stitch 키가 필요한 부분 / 지금 되는 부분

| 단계 | stitch-skills 스킬 | 지금 이 환경 | Stitch MCP 키·Mac 필요 |
|---|---|---|---|
| 디자인 기준서 | `design-md` | ✅ `DESIGN.md` 직접 작성(같은 형식) | 키 있으면 Stitch 화면에서 `extract-design-md`로 역추출·대조 |
| 화면 생성 | `generate-design`, `enhance-prompt` | ❌ | ✅ 키 필요(무료 400 크레딧/일, 한국 09:00 리셋) |
| 반응형 코드 | `react-components`, `shadcn-ui` | ✅ 정적 HTML/CSS/JS로 직접 구현(빌드 0) | 키 있으면 Stitch HTML→React+Vite 변환, `npm run validate` |
| 데모 영상 | `remotion` | ✅ 스토리보드 + 애니매틱(`.webm`) + Remotion 스캐폴드 | ✅ 실제 렌더는 Node+Remotion — **Mac**에서 `npm i && npx remotion render` |
| 여러 페이지 확장 | `stitch-loop`, `site-md` | 보류(원페이지로 충분) | 키 필요 |

**결론**: 이번 산출물은 Stitch 없이도 **배포 가능한 완성본**이다. Stitch 키는 "다른 시안을 더 뽑아 비교"하는 용도로만 필요하고, 없어도 목적(포트폴리오·AWS 요건·쇼츠 링크)은 달성된다.

## 5. 검증한 것 / 못 한 것

- ✅ HTML 태그 균형, 내부 앵커 7개 전부 유효, `{{ }}` 미치환 0, 외부 리소스 요청 0
- ✅ 문안 규칙: 실명 0, "보장/무조건/최고" 0, 가격 3곳 모두 `VAT 포함`, 세금계산서 문구 1곳 고정
- ✅ 폼 URL 7곳 동일, `mailto:` 1곳
- ✅ 애니매틱: 1080×1920 / 30.0초 / VP9 WebM 생성 확인
- ❌ **렌더 스크린샷 없음** — 이 환경의 Chromium은 `libnspr4`가 없어 실행되지 않고, 브라우저 도구는 loopback 주소를 막는다. 첫 배포 후 실제 화면을 한 번 눈으로 확인해야 한다(모바일 390px 포함).
- ⚠️ 애니매틱은 **무음·모션 최소** 버전이다. 실제 촬영본(§`demo/storyboard_30s.md`)과 컷 길이·자막 위치를 맞춰 두었으므로, 촬영 후 같은 자리에 얹으면 된다.

## 6. 바꿀 때 손댈 곳

| 바꾸는 것 | 파일 |
|---|---|
| 가격·SLA·취소 규정 | `plans/상품정의_…2026-12-05.md`(정본) → `index.html` 표·가격 카드 → `SITE.md` §4 |
| 폼 주소 | `index.html` 7곳 일괄, `SITE.md` §5 |
| 색·서체 | `index.html` `:root` + `DESIGN.md` §2·§3 (같은 날 함께) |
| 데모 컷 문구 | `demo/build_animatic.py` → 재실행, `demo/storyboard_30s.md` 동시 수정 |

## 3-1. 배포 — Cloudflare Workers (Static Assets) · 2026-12-12 이관

GitHub Pages 대신 **Cloudflare Workers(Static Assets, Free 플랜)** 가 `aiget.io`를 서빙한다.
국문/영문을 한 벌의 원본으로 나눠 쓰기 위해 Worker(`src/index.js`)가 경로만 매핑한다.

| 경로 | 응답 | 원본 |
|---|---|---|
| `/` | 국문 메인 | `index.html` |
| `/kr`, `/kr/` | 국문 메인 (canonical `/kr/`) | `index.html` → 빌드 시 `dist/kr/index.html` |
| `/en`, `/en/` | 영문 제품 페이지 (canonical `/en/`) | `products/index.html` → 빌드 시 `dist/en/index.html` |
| `/products/` | 영문 제품 페이지 (기존 링크 유지) | `products/index.html` |
| `/leadmagnet/` | B2B 리드마그넷 HTML + PDF | `leadmagnet/` |
| `www.aiget.io` | 301 → `aiget.io` | Worker |

```bash
cd projects/aiget-landing
python3 scripts/build_site.py            # dist/ 생성(원본 1벌 + /kr·/en 사본 + 404)
npx wrangler deploy                      # wrangler.jsonc: aiget.io, www.aiget.io 커스텀 도메인
```

- 빌드 산출물 `dist/`는 커밋하지 않는다(`.gitignore`).
- 커밋되는 파일: `src/index.js`, `wrangler.jsonc`, `scripts/build_site.py`, `package.json`, `404.html`.
- Worker 이름 `aiget-site` · 계정 `aiget0924@gmail.com` · Free 플랜.
- DNS: apex A 레코드(GitHub Pages 4개)·`www` CNAME은 삭제했고, 커스텀 도메인이 레코드와 인증서를 자동 관리한다.
- `redirect`용 별도 Worker는 `projects/aiget-redirect/`(`r.aiget.io`).
- `CNAME` 파일을 삭제하고 푸시하자 GitHub Pages가 커스텀 도메인을 놓았다(`cname: null`). 저장소는 `https://gros19.github.io/aiget-landing/`에서 200으로 남아 있어 롤백 경로가 된다(Settings는 이 연결 권한으로 쓸 수 없지만 손댈 필요가 없어졌다).
