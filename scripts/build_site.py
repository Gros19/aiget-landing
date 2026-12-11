#!/usr/bin/env python3
"""aiget.io 정적 사이트 빌드 — Cloudflare Workers(Static Assets) 배포용 dist/ 생성.

원본은 저장소 루트에 하나씩만 둔다.
  index.html          국문 메인      → dist/index.html, dist/kr/index.html
  products/index.html 영문 제품 페이지 → dist/products/index.html, dist/en/index.html

생성 사본에서만 바꾸는 것:
  - canonical·og:url을 해당 경로로
  - 상대경로(./)를 절대경로(/)로 (하위 경로에서도 링크가 살아 있게)
  - hreflang 대체 링크(ko·en·x-default)

사용: python3 scripts/build_site.py   (저장소 = projects/aiget-landing)
"""
from __future__ import annotations

import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"

# dist로 그대로 복사할 것 (공개 자산)
COPY = ["404.html", "assets", "static", "products", "leadmagnet", "audio", "robots.txt", "sitemap.xml"]

HREFLANG = (
    '<link rel="alternate" hreflang="ko" href="https://aiget.io/kr/">\n'
    '<link rel="alternate" hreflang="en" href="https://aiget.io/en/">\n'
    '<link rel="alternate" hreflang="x-default" href="https://aiget.io/">\n'
)


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8")


def write(p: Path, text: str) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")


def add_hreflang(html: str) -> str:
    if 'hreflang="ko"' in html:
        return html
    return html.replace("</head>", HREFLANG + "</head>", 1)


def absolutize(html: str) -> str:
    """하위 경로(/kr/, /en/)에서도 동작하도록 상대경로를 루트 기준으로."""
    return html.replace('href="./', 'href="/').replace('src="./', 'src="/')


def main() -> int:
    ko = read(ROOT / "index.html")
    en = read(ROOT / "products/index.html")

    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()

    # 그대로 복사
    for item in COPY:
        src = ROOT / item
        dst = DIST / item
        if src.is_dir():
            shutil.copytree(src, dst)
        else:
            shutil.copy2(src, dst)

    # 국문 루트
    write(DIST / "index.html", add_hreflang(ko))

    # 국문 /kr/ 사본
    ko_kr = ko.replace(
        '<link rel="canonical" href="https://aiget.io/">',
        '<link rel="canonical" href="https://aiget.io/kr/">',
    ).replace(
        '<meta property="og:url" content="https://aiget.io/">',
        '<meta property="og:url" content="https://aiget.io/kr/">',
    )
    if 'href="https://aiget.io/kr/"' not in ko_kr:
        print("경고: /kr/ canonical 치환이 적용되지 않았습니다", file=sys.stderr)
    write(DIST / "kr/index.html", add_hreflang(absolutize(ko_kr)))

    # 영문 /en/ 사본
    en_en = en.replace(
        '<link rel="canonical" href="https://aiget.io/products/">',
        '<link rel="canonical" href="https://aiget.io/en/">',
    ).replace(
        '<meta property="og:url" content="https://aiget.io/products/">',
        '<meta property="og:url" content="https://aiget.io/en/">',
    )
    if 'href="https://aiget.io/en/"' not in en_en:
        print("경고: /en/ canonical 치환이 적용되지 않았습니다", file=sys.stderr)
    write(DIST / "en/index.html", add_hreflang(absolutize(en_en)))

    files = sorted(p.relative_to(DIST).as_posix() for p in DIST.rglob("*") if p.is_file())
    print(f"dist/ 준비 완료 — {len(files)}개 파일")
    for f in files:
        print("  ", f)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
