#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Custody 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (28, 92, 70)
AMBER = (125, 98, 8)
TRACK = (231, 226, 212)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Custody">\n'
    '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
    '<rect x="13" y="12" width="27" height="38" rx="3" fill="#f6f3e9"/>\n'
    '<rect x="18" y="19" width="17" height="3" rx="1.5" fill="#8a8f9c"/>\n'
    '<rect x="18" y="27" width="13" height="3" rx="1.5" fill="#8a8f9c"/>\n'
    '<circle cx="40" cy="34" r="8.4" fill="none" stroke="#a13f26" stroke-width="3"/>\n'
    '<circle cx="49" cy="44" r="8.4" fill="none" stroke="#a13f26" stroke-width="3"/>\n'
    '<path d="M34 52h9" stroke="#a13f26" stroke-width="3" stroke-linecap="round"/>\n'
    "</svg>\n"
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        d.rounded_rectangle([13 * s, 12 * s, 40 * s, 50 * s], radius=max(1, int(3 * s)), fill=(246, 243, 233))
        d.rectangle([18 * s, 19 * s, 35 * s, 22 * s], fill=(138, 143, 156))
        d.rectangle([18 * s, 27 * s, 31 * s, 30 * s], fill=(138, 143, 156))
        w = max(1, int(3 * s))
        d.ellipse([31.6 * s, 25.6 * s, 48.4 * s, 42.4 * s], outline=SIGNAL, width=w)
        d.ellipse([40.6 * s, 35.6 * s, 57.4 * s, 52.4 * s], outline=SIGNAL, width=w)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.rounded_rectangle([76, 63, 103, 100], radius=3, fill=(246, 243, 233))
    d.rectangle([81, 70, 98, 73], fill=(138, 143, 156))
    d.ellipse([93, 79, 110, 96], outline=SIGNAL, width=3)
    d.ellipse([101, 87, 118, 104], outline=SIGNAL, width=3)
    d.text((136, 50), "Custody", font=serif_b(40), fill=INK)
    d.text((138, 106), "기록물 인수인계 판정 · handover custody", font=sans(17), fill=MUT)

    d.text((64, 168), "이 인수인계는", font=serif_b(52), fill=INK)
    d.text((64, 234), "끊기지 않았는가", font=serif_b(52), fill=INK)
    d.text((64, 330), "연번·일시·인계와 인수의 연속·서명·장소·상태·봉인을", font=sans(22), fill=INK2)
    d.text((64, 366), "여덟 신호로 판정하고, 끊긴 사슬을 행 번호로 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 한빛기록관 2026년", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(247, 230, 224), outline=SIGNAL, width=2)
    d.text((794, 206), "F", font=serif_b(40), fill=SIGNAL)
    d.text((866, 196), "57.5", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.95, "ok"), (2, 0.93, "ok"), (3, 0.96, "ok"), (4, 0.96, "ok"),
            (5, 0.96, "ok"), (6, 0.92, "ok"), (7, 0.92, "ok"), (8, 0.83, "mid")]
    y = 288
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 13], radius=5, fill=TRACK)
        col = SIGNAL if kind == "bad" else AMBER if kind == "mid" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 13], radius=5, fill=col)
        y += 21
    d.text((770, 474), "서명 27/29 · 미종결 1 · 지적 13건", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/custody · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
