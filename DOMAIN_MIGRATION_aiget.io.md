# aiget.io 커스텀 도메인 전환 준비 (2026-12-12)

전환 **완료 (2026-12-12 07:0x KST)** — DNS가 살아난 것을 확인한 뒤 같은 날 머지·배포했다. 이 문서는 실행 기록과 남은 게이트(이메일 주소 교체·색인)를 남긴다.

## 1. 지금 상태 (실측 2026-12-12 06:40 KST)

| 항목 | 값 | 근거 |
|---|---|---|
| 등록 | Cloudflare, Inc · 등록 2026-12-11T21:24:32Z(= 12-12 06:24 KST) · 만료 2027-12-11 | .io RDAP `rdap.identitydigital.services/rdap/domain/aiget.io` |
| 상태 | `client transfer prohibited`, `add period` | 위 RDAP |
| 네임서버 | `nicole.ns.cloudflare.com`, `ajay.ns.cloudflare.com` (레지스트리 등록 2026-12-11T21:30:04Z) | 위 RDAP |
| DNS (06:40) | NXDOMAIN → **06:5x 위임 전파**, **07:0x A 레코드 4개·`www` CNAME 응답 확인** | Cloudflare·Google DoH |
| DNS 현재값 | `aiget.io` A = `185.199.108.153`·`.109.`·`.110.`·`.111.` (TTL 300, **프록시 안 됨**) · `www` CNAME → `gros19.github.io` · `MX` = `route1~3.mx.cloudflare.net`(Email Routing) · SPF TXT 존재 | DoH 실측 |
| Pages | `cname: aiget.io` · 인증서 **approved**(`aiget.io`, `www.aiget.io` · 만료 2027-03-12) · `https_enforced: true` | `gh api repos/Gros19/aiget-landing/pages` |
| 라이브 | `https://aiget.io/`·`/leadmagnet/`·`/products/`·`/leadmagnet/…pdf`·`/assets/og.png`·`/sitemap.xml`·`/robots.txt` **전부 200** · `gros19.github.io/aiget-landing/…` → **301 → https://aiget.io/…** | curl 2026-12-12 07:1x |

(06:40 시점의 기록) DNS가 응답하기 전에는 CNAME 푸시·Pages 커스텀 도메인 설정을 하지 않았다 — 먼저 푸시하면 Pages가 `gros19.github.io/aiget-landing/` 요청을 `aiget.io`로 리다이렉트해 기존 HTTPS 접속이 끊긴다. **07:0x A·`www` 응답을 확인한 뒤 실행했고, 실행 기록은 §7.**

## 2. 코드 점검 결과 — 경로

| 점검 | 결과 |
|---|---|
| 내부 링크 상대경로 | ✅ 전부 상대경로다. `index.html` → `./leadmagnet/`, `leadmagnet/index.html` → `../`·`./aiget_rag_checklist_2026-12-12.pdf`, `products/index.html` → 외부 링크만. **루트 도메인(`/`)과 하위경로(`/aiget-landing/`) 양쪽에서 동작**하므로 도메인 전환으로 깨지는 링크는 0건 |
| 절대경로 하드코딩 | 2곳뿐 — `index.html`의 `og:url`·`og:image`(아래에서 수정) |
| CSS·JS | 인라인. 외부 CDN·워크폰트 요청 0건(아이콘은 data URI) |
| PDF·이미지 | 상대경로(`./assets/og.png`·`./…pdf`) → 도메인과 무관 |

## 3. 이 브랜치에서 바꾼 것

| 파일 | before | after | 이유 |
|---|---|---|---|
| `index.html` | `og:url` = `https://gros19.github.io/aiget-landing/` | `https://aiget.io/` | 공유 카드·검색이 정식 주소를 가리키게 |
| `index.html` | `og:image` = `…github.io/aiget-landing/assets/og.png` | `https://aiget.io/assets/og.png` | 미리보기 이미지 절대 URL(크롤러는 상대경로를 못 쓴다) |
| `index.html` | canonical 없음 | `<link rel="canonical" href="https://aiget.io/">` | github.io·aiget.io 중복 색인 방지 |
| `leadmagnet/index.html` | `og:url` = `…github.io/aiget-landing/leadmagnet/`, canonical 없음 | `https://aiget.io/leadmagnet/` + canonical | 동일 |
| `products/index.html` | og 태그·canonical 없음 | `og:type`·`og:url`·`og:title`·canonical 추가 | 동일 |
| `CNAME` (신규) | — | `aiget.io` | Pages 커스텀 도메인 표식 |
| `robots.txt` (신규) | — | 전체 허용 + `Sitemap: https://aiget.io/sitemap.xml` | 도메인 확정 후 색인 경로 |
| `sitemap.xml` (신규) | — | `/`·`/leadmagnet/`·`/products/` 3개 URL | 동일 |
| `README.md` | 배포 절차가 github.io 기준 | aiget.io 기준으로 갱신 | 문서 정합 |

`leadmagnet/index.html`은 손으로 고치지 않고 생성기(`drafts/lead_magnet_b2b_2026-12-12/build.py`)를 고쳐 재빌드했다(`SITE = "https://aiget.io"`). 재빌드 결과가 이 브랜치 파일과 **문자 단위로 동일**함을 확인했다.

## 4. 전환 순서 (DNS 살아난 뒤, 위에서부터)

1. **DNS 응답 확인** — `aiget.io` A 레코드 4개(`185.199.108.153`·`.109.`·`.110.`·`.111.`)와 `www` CNAME(`gros19.github.io`)이 공개 리졸버에서 실제로 응답하는지 확인한다.
   ```bash
   curl -s -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=aiget.io&type=A'
   ```
   `Status:0` + 위 4개 IP가 나오기 전에는 다음 단계로 가지 않는다.
2. **CNAME 푸시(머지)**
   ```bash
   cd projects/aiget-landing
   git push origin feat/aiget-io-domain
   git checkout main && git merge --ff-only feat/aiget-io-domain && git push origin main
   ```
3. **Pages 커스텀 도메인 + HTTPS** (DNS 확인 직후)
   > ⚠️ **Cloudflare 프록시(주황 구름)를 끄고 DNS only(회색 구름)로 둔다.** A 레코드 4개와 `www` CNAME이 프록시되면 GitHub가 Let's Encrypt 인증서를 발급하지 못해 `Enforce HTTPS`가 비활성으로 남는다("Unavailable for your site…"). SSL/TLS 모드를 `Flexible`로 두고 `Enforce HTTPS`를 켜면 무한 리다이렉트가 난다 → `Full` 이상 + GitHub 인증서 조합이 맞다. 출처: Cloudflare Community(GitHub 지원 답변 인용) https://community.cloudflare.com/t/github-pages-require-disabling-cfs-http-proxy/147401 · Cloudflare SSL 리다이렉트 문제 https://developers.cloudflare.com/ssl/troubleshooting/too-many-redirects/
   ```bash
   gh api -X PUT repos/Gros19/aiget-landing/pages -f cname=aiget.io
   gh api -X PUT repos/Gros19/aiget-landing/pages -F https_enforced=true
   ```
4. **검증** — `https://aiget.io/`·`/leadmagnet/`·`/leadmagnet/aiget_rag_checklist_2026-12-12.pdf`·`/products/`가 200이고, `https://gros19.github.io/aiget-landing/`은 `aiget.io`로 301 되는지 확인. `og:url`·`canonical`이 새 도메인을 가리키는지도 HTML로 확인.
5. **공유 카드 갱신** — X·쓰레드·크몽 프로필의 링크를 `https://aiget.io/`로 교체(플랫폼별로 캐시가 남으므로 카드 미리보기가 옛 도메인으로 보이면 각 플랫폼 카드 갱신 요청).
6. **이메일 주소 교체(별도 게이트)** — Cloudflare Email Routing에서 `hello@`·`dev@`·`kr@`·`audio@aiget.io`가 **실제 수신되는 것을 확인한 뒤** 아래 3곳을 바꾼다. 확인 전에 바꾸면 연락처가 죽는다.
   - `index.html` 푸터 `<a href="mailto:aiget0924@gmail.com">aiget0924@gmail.com</a>`
   - `products/index.html` 2곳(`mailto:` 링크 + `Email …` 문장)
   - `SITE.md` §4 문안(있다면 동일 표기)
   이 교체는 **AWS Activate Founders의 "신청 이메일 도메인 = 웹사이트 도메인" 조건**을 만족시키는 단계이기도 하다(README §3 주의 참고).
7. **색인(선택)** — Search Console에 `aiget.io` 속성 추가 → `sitemap.xml` 제출. Cloudflare Web Analytics 스니펫은 별도 작업에서 주입.

## 5. 되돌리기

- Pages 커스텀 도메인을 지우면(`gh api -X DELETE repos/Gros19/aiget-landing/pages`는 Pages 자체를 끄므로 쓰지 않는다) — 대신 `gh api -X PUT repos/Gros19/aiget-landing/pages -f cname=""`로 도메인만 해제하고, 저장소의 `CNAME` 파일을 삭제 커밋한다.
- 코드 값은 `git revert <커밋>` 한 번으로 원복된다(og:url·og:image·canonical·CNAME·robots·sitemap).

## 6. 하지 않은 것과 이유

| 하지 않은 것 | 이유 |
|---|---|
| `CNAME` 푸시 · main 머지 | DNS가 NXDOMAIN → 푸시하면 기존 `gros19.github.io/aiget-landing/` HTTPS가 끊긴다 |
| Pages 커스텀 도메인 설정 | 위와 같음. API로 설정하면 Pages가 즉시 새 도메인 기준으로 리다이렉트한다 |
| 푸터 이메일 `hello@aiget.io` 교체 | Email Routing 수신 확인 전이라 연락처가 죽을 위험 |
| Search Console·Web Analytics 등록 | 계정 로그인·속성 소유 확인이 필요한 별도 작업 |

## 7. 전환 실행 기록 (2026-12-12)

| 시각(KST) | 한 일 | 확인 |
|---|---|---|
| 06:24 | 도메인 등록(RDAP) | NS `nicole`·`ajay` |
| 06:40 | 상태 점검 | A/NS/MX **NXDOMAIN** → CNAME 보류 |
| 06:5x | 위임 전파 | NS 응답 · MX(Email Routing)·SPF 응답 |
| 07:0x | apex A 4개 + `www` CNAME 응답 확인 | 프록시 아님(185.199.x) |
| 07:0x | `feat/aiget-io-domain` 푸시 → main FF 머지·푸시 (`c17a005`) | Pages가 `CNAME`을 읽어 커스텀 도메인 자동 설정 |
| 07:0x | 인증서 상태 확인 | `approved`, 도메인 `aiget.io`·`www.aiget.io`, 만료 2027-03-12 |
| 07:1x | **Enforce HTTPS 체크**(저장소 Settings → Pages, API는 권한 없음 `403 Resource not accessible by integration`) | `https_enforced: true` |
| 07:1x~07:3x | 라이브 검증 · `http://` 301 확인 | 아래 표 |

| URL | 결과 |
|---|---|
| `https://aiget.io/` | 200 · 34,170B · `og:url`=`https://aiget.io/` · `canonical`=`https://aiget.io/` |
| `https://aiget.io/leadmagnet/` | 200 · 22,244B |
| `https://aiget.io/products/` | 200 · 9,264B |
| `https://aiget.io/leadmagnet/aiget_rag_checklist_2026-12-12.pdf` | 200 · 212,100B · `application/pdf` |
| `https://aiget.io/assets/og.png` | 200 · 70,670B |
| `https://aiget.io/sitemap.xml` · `/robots.txt` | 200 |
| `https://www.aiget.io/` | 301 → `https://aiget.io/` |
| `https://gros19.github.io/aiget-landing/leadmagnet/` | 301 → `https://aiget.io/leadmagnet/` |
| `https://gros19.github.io/aiget-landing/`(루트) | 301 → `http://aiget.io/` → 301 → `https://aiget.io/` 200 (2홉) — 첫 홉이 http인 것은 GitHub가 캐시한 옛 `html_url` 값이며 최종 도착은 https |

`http://aiget.io/`는 Enforce HTTPS 직후 캐시 때문에 잠시 200이었고, **07:3x에 301 → `https://aiget.io/` 확인 완료**(`/products/`도 동일).

## 8. Cloudflare Workers 이관 (2026-12-12 07:2x KST)

GitHub Pages → **Cloudflare Workers(Static Assets)**. 같은 날 07:0x에 Pages로 붙였던 커스텀 도메인을 Worker로 옮겼다.

| 항목 | 이관 전 | 이관 후 |
|---|---|---|
| 서빙 | GitHub Pages(`main` 루트) | Worker `aiget-site` (`projects/aiget-landing/src/index.js` + `dist/`) |
| DNS apex | A 4개 → `185.199.108~111.153` (DNS only) | 커스텀 도메인이 자동 생성·관리 |
| `www` | CNAME → `gros19.github.io` | 커스텀 도메인 + Worker가 301 → `https://aiget.io` |
| HTTPS | Pages Let's Encrypt + Enforce HTTPS | Cloudflare 엣지 인증서 + `Always Use HTTPS` 켬 |
| 경로 | `/`·`/products/`·`/leadmagnet/` | 위 + `/kr`(국문)·`/en`(영문), 404 페이지 |

- **언어 라우팅**: 국문 원본 `index.html` 1벌, 영문 원본 `products/index.html` 1벌만 두고 `scripts/build_site.py`가 `dist/kr/index.html`·`dist/en/index.html`을 만든다(상대경로 → 절대경로, canonical·og:url 치환, hreflang 삽입). Worker는 `/kr`·`/en`을 그 디렉터리로 넘긴다.
- **이메일 게이트 해제**: 06:45 실수신 테스트로 `hello@aiget.io` 전달을 확인했으므로 §4-6의 `mailto:` 3곳을 `hello@aiget.io`로 교체했다(`index.html` 2곳, `products/index.html` 2곳 — 링크 문구 포함).
- **되돌리기**: `wrangler.jsonc`의 `routes`를 비우고 배포하면 workers.dev/커스텀 도메인 없이 남고, Git에서 이전 커밋으로 되돌린 뒤 Pages DNS(A 4개 + `www` CNAME)를 다시 만들고 Pages 설정을 쓰면 이관 전 상태로 돌아간다.
- Pages 설정은 이 GitHub 연결 권한으로 변경할 수 없다(403 `Resource not accessible by integration`). 저장소 `CNAME` 파일은 삭제했다.
