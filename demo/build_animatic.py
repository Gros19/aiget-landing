#!/usr/bin/env python3
"""aiget 30초 세로 애니매틱(무음) 생성기.

스토리보드(demo/storyboard_30s.md)의 컷 길이·문구를 그대로 옮긴 검증용 영상.
1080x1920 / 24fps / 30.0초 / VP9 WebM.
문구나 컷을 바꾸면 이 파일만 고치고 다시 실행한다:
    python3 demo/build_animatic.py
"""
import math
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 24
DUR = 30.0
OUT = Path(__file__).resolve().parent / "animatic.webm"

KR = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"
MONO = "/usr/share/fonts/pickle-hwp/NotoSansMonoCJKkr-Regular.otf"
INK = (14, 17, 22)
PAPER = (250, 249, 246)
GREEN = (11, 122, 91)
MINT = (143, 216, 190)
MUTED = (150, 162, 156)
LINE = (44, 50, 48)


def font(size, mono=False):
    return ImageFont.truetype(MONO if mono else KR, size)


def bold_text(d, xy, text, f, fill, width=2, anchor=None):
    d.text(xy, text, font=f, fill=fill, stroke_width=width, stroke_fill=fill,
           anchor=anchor, align="left", spacing=18)


def ease_out(t):
    return 1 - (1 - max(0.0, min(1.0, t))) ** 3


def background():
    img = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 90):
        for y in range(0, H, 90):
            d.ellipse([x, y, x + 2, y + 2], fill=(26, 31, 29))
    # 오른쪽 위 은은한 신호색
    glow = Image.new("RGB", (W, H), INK)
    gd = ImageDraw.Draw(glow)
    for r in range(700, 0, -10):
        a = int(38 * (1 - r / 700))
        gd.ellipse([W - 120 - r, -160 - r, W - 120 + r, -160 + r],
                   fill=(INK[0] + 2, INK[1] + a, INK[2] + a // 2))
    return Image.blend(img, glow, 0.55), d


BASE, BASE_D = background()


def chrome(d, idx, total, progress):
    d.text((76, 96), "AIGET", font=font(34, True), fill=MINT)
    d.text((W - 76, 96), f"{idx:02d}/{total:02d}", font=font(30, True),
           fill=MUTED, anchor="ra")
    d.rectangle([0, 0, W, 8], fill=(24, 28, 31))
    d.rectangle([0, 0, int(W * progress), 8], fill=GREEN)


# ---------- 컷별 그리기 ----------

def shot1(img, d, t, progress):
    chrome(d, 1, 6, progress)
    a = ease_out(t / 0.35)
    d.text((80, 600), "AIGET · AI 업무 자동화 스튜디오", font=font(32, True), fill=MINT)
    y = 690 - int(24 * (1 - a))
    bold_text(d, (76, y), "견적서 대신", font(150), PAPER)
    bold_text(d, (76, y + 190), "4시간.", font(160), MINT)
    if t > 0.35:
        a2 = ease_out((t - 0.35) / 0.35)
        d.text((80, y + 470), "반복 업무 하나를", font=font(58), fill=(214, 222, 218))
        d.text((80, y + 552), "작동하는 상태까지 끝냅니다.",
               font=font(58), fill=(214, 222, 218))
    return img


def shot2(img, d, t, progress):
    chrome(d, 2, 6, progress)
    d.text((80, 520), "문제", font=font(34, True), fill=MUTED)
    bold_text(d, (76, 596), "정하는 데 한 달,", font(104), PAPER)
    bold_text(d, (76, 736), "확인에 또 한 달.", font(104), PAPER)
    steps = ["견적서", "대기", "결과 확인", "수정 요청", "재견적"]
    y0 = 990
    for i, s in enumerate(steps):
        if t < 0.15 + i * 0.11:
            break
        a = ease_out((t - (0.15 + i * 0.11)) / 0.18)
        x = 80 + int(18 * (1 - a))
        d.rounded_rectangle([x, y0 + i * 130, x + 330, y0 + i * 130 + 92],
                            radius=14, outline=LINE, width=2)
        d.text((x + 34, y0 + i * 130 + 26), s, font=font(44), fill=(206, 214, 210))
        if i < len(steps) - 1:
            d.text((x + 360, y0 + i * 130 + 22), "↓", font=font(44, True), fill=GREEN)
    return img


def shot3(img, d, t, progress):
    chrome(d, 3, 6, progress)
    d.text((80, 470), "4시간 세션", font=font(34, True), fill=MINT)
    bold_text(d, (76, 540), "240분은 이렇게 씁니다.", font(92), PAPER)
    rows = [("0:00", "목표 화면 1개와 완료 기준을 글로 확정"),
            ("0:30", "화면 공유로 구현 · 20〜30분 단위로 반영"),
            ("3:00", "고객 데이터로 1회 실제 실행"),
            ("3:45", "인수인계 3종 · 고객이 직접 실행")]
    y0 = 800
    for i, (tm, tx) in enumerate(rows):
        if t < 0.08 + i * 0.17:
            break
        a = ease_out((t - (0.08 + i * 0.17)) / 0.2)
        y = y0 + i * 240 + int(20 * (1 - a))
        d.text((80, y), tm, font=font(46, True), fill=GREEN)
        d.text((250, y - 6), tx, font=font(46), fill=(226, 232, 229))
        d.line([(80, y + 96), (W - 80, y + 96)], fill=LINE, width=2)
    return img


def shot4(img, d, t, progress):
    chrome(d, 4, 6, progress)
    d.text((80, 500), "남는 것", font=font(34, True), fill=MUTED)
    bold_text(d, (76, 576), "끝나면", font(112), PAPER)
    bold_text(d, (76, 722), "3종이 남습니다.", font(112), MINT)
    items = [("01", "접속되는 주소", "고객 계정으로 1회 작동"),
             ("02", "비공개 코드 저장소", "코드를 저희가 쥐고 있지 않습니다"),
             ("03", "「이어서 고치는 법」 1장", "AI에게 물을 프롬프트 3개 포함")]
    y0 = 1090
    for i, (n, title, sub) in enumerate(items):
        if t < 0.2 + i * 0.16:
            break
        a = ease_out((t - (0.2 + i * 0.16)) / 0.22)
        y = y0 + i * 210 + int(26 * (1 - a))
        d.text((80, y), n, font=font(34, True), fill=GREEN)
        d.text((170, y - 10), title, font=font(49), fill=PAPER)
        d.text((170, y + 70), sub, font=font(34), fill=MUTED)
    return img


def shot5(img, d, t, progress):
    chrome(d, 5, 6, progress)
    d.text((80, 470), "가격", font=font(34, True), fill=MUTED)
    bold_text(d, (76, 540), "39만 원", font(196), PAPER)
    d.text((80, 790), "VAT 포함 · 4시간 세션", font=font(52), fill=MINT)
    d.line([(80, 900), (W - 80, 900)], fill=LINE, width=2)
    d.text((80, 960), "월 33만 원", font=font(80), fill=(214, 222, 218))
    d.text((80, 1070), "운영 점검 리테이너 · VAT 포함", font=font(42), fill=MUTED)
    d.text((80, 1220), "사전 30분 진단은 무료입니다.", font=font(46), fill=(206, 214, 210))
    d.text((80, 1290), "4시간에 안 되는 일이면 세션을 팔지 않습니다.", font=font(36), fill=MUTED)
    return img


def shot6(img, d, t, progress):
    chrome(d, 6, 6, progress)
    bold_text(d, (76, 690), "무료 30분", font(134), PAPER)
    bold_text(d, (76, 850), "진단부터.", font(134), MINT)
    d.text((80, 1090), "반복 업무 하나를 적어 보내주세요.", font=font(48), fill=(214, 222, 218))
    d.text((80, 1165), "24시간 안에 회신합니다.", font=font(48), fill=(214, 222, 218))
    d.rectangle([80, 1300, 660, 1444], outline=GREEN, width=3)
    d.text((120, 1342), "aiget0924@gmail.com", font=font(40, True), fill=MINT)
    d.text((80, 1520), "프로필 링크 → 무료 진단 폼", font=font(36), fill=MUTED)
    return img


SHOTS = [(0.0, 4.0, shot1), (4.0, 9.0, shot2), (9.0, 15.0, shot3),
         (15.0, 21.0, shot4), (21.0, 27.0, shot5), (27.0, 30.0, shot6)]


def frame_at(sec):
    img = BASE.copy()
    d = ImageDraw.Draw(img)
    progress = sec / DUR
    for start, end, fn in SHOTS:
        if start <= sec < end:
            fn(img, d, (sec - start) / (end - start), progress)
            break
    else:
        SHOTS[-1][2](img, d, 1.0, progress)
    # 컷 전환 페이드(0.12초) — 검게 덮었다 걷는다
    for start, end, _ in SHOTS:
        if start < sec < start + 0.16 and start > 0:
            k = (sec - start) / 0.16
            veil = Image.new("RGB", (W, H), INK)
            img = Image.blend(veil, img, k)
            break
    return img


def main():
    ff = shutil.which("ffmpeg") or "/workspace/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux"
    proc = subprocess.Popen(
        [ff, "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "pipe:0",
         "-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p", "-b:v", "1400k",
         "-deadline", "realtime", "-cpu-used", "8", "-row-mt", "1", str(OUT)],
        stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    total = int(DUR * FPS)
    for i in range(total):
        img = frame_at(i / FPS)
        try:
            img.save(proc.stdin, "JPEG", quality=88)
        except BrokenPipeError:
            break
    try:
        proc.stdin.close()
    except BrokenPipeError:
        pass
    err = proc.stderr.read().decode("utf-8", "replace")
    code = proc.wait()
    print("ffmpeg exit", code)
    if code != 0:
        print(err[-1500:])
    else:
        print("wrote", OUT, round(OUT.stat().st_size / 1024 / 1024, 2), "MB")


if __name__ == "__main__":
    main()
