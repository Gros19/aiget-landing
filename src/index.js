/**
 * aiget.io — Cloudflare Worker (Workers Free, Static Assets)
 *
 * 왜 Worker를 두는가:
 *   국문은 루트(`/`), 영문은 `/en/`으로 나누되 원본 HTML은 각각 하나만 유지한다.
 *   `scripts/build_site.sh`가 `dist/kr/index.html`·`dist/en/index.html`을 만들고,
 *   이 Worker가 `/kr`·`/en`을 그 파일로 연결한다. 정적 자산은 `env.ASSETS`가 서빙한다.
 *
 * 경로:
 *   /                → dist/index.html        (국문 메인)
 *   /kr, /kr/        → dist/kr/index.html     (국문 메인, canonical /kr/)
 *   /en, /en/        → dist/en/index.html     (영문 제품 페이지, canonical /en/)
 *   /products/       → dist/products/index.html (기존 링크 유지, canonical /en/)
 *   /leadmagnet/     → dist/leadmagnet/…       (B2B 리드마그넷 HTML + PDF)
 *   그 밖의 경로      → 정적 자산 그대로
 */

const LANG_ENTRY = {
  '/kr': '/kr/',
  '/kr/': '/kr/',
  '/en': '/en/',
  '/en/': '/en/',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // www.aiget.io는 대표 주소로 보낸다(중복 색인 방지).
    if (url.hostname === 'www.aiget.io') {
      const apex = new URL(url);
      apex.hostname = 'aiget.io';
      return Response.redirect(apex.toString(), 301);
    }

    // /en/index.html 처럼 파일명으로 직접 들어온 경우도 정식 경로로 모은다.
    if (url.pathname === '/kr/index.html' || url.pathname === '/en/index.html') {
      const dir = url.pathname.startsWith('/kr') ? '/kr/' : '/en/';
      const clean = new URL(url);
      clean.pathname = dir;
      return Response.redirect(clean.toString(), 301);
    }

    const entry = LANG_ENTRY[url.pathname];
    if (entry) {
      const asset = new URL(url);
      asset.pathname = entry;
      return env.ASSETS.fetch(new Request(asset.toString(), request));
    }

    return env.ASSETS.fetch(request);
  },
};
