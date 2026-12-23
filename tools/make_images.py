"""가상 국수 사진(JPEG)을 직접 그려서 만든다. 실행: python tools/make_images.py (Pillow, 맑은 고딕 필요)"""
from pathlib import Path
import math
import random
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "images"
SIZE = 1080


def font(px):
    return ImageFont.truetype("C:/Windows/Fonts/malgunbd.ttf", px)


def table():
    img = Image.new("RGB", (SIZE, SIZE), (176, 124, 78))
    d = ImageDraw.Draw(img)
    for y in range(0, SIZE, 135):
        d.rectangle([0, y, SIZE, y + 6], fill=(138, 94, 58))
    # 창에서 드는 햇살
    light = Image.new("L", (SIZE, SIZE), 0)
    ImageDraw.Draw(light).polygon([(560, 0), (900, 0), (420, SIZE), (80, SIZE)], fill=55)
    img.paste((255, 236, 190), (0, 0), light)
    return img


def bowl(d, cx, cy, r, kind, seed):
    rnd = random.Random(seed)

    def disc(x, y, rad, color):
        d.ellipse([x - rad, y - rad, x + rad, y + rad], fill=color)

    disc(cx + 14, cy + 20, r, (110, 74, 46))
    disc(cx, cy, r, (245, 242, 234))
    disc(cx, cy, r * 0.88, (64, 98, 140))
    disc(cx, cy, r * 0.83, (228, 190, 112) if kind == "warm" else (236, 232, 222))
    noodle = (252, 240, 205) if kind == "warm" else (222, 92, 54)
    for _ in range(150):
        a, q = rnd.random() * math.tau, rnd.random() ** 0.5 * r * 0.5
        x, y, s = cx + math.cos(a) * q, cy + math.sin(a) * q, r * (0.1 + rnd.random() * 0.14)
        start = rnd.randrange(360)
        d.arc([x - s, y - s, x + s, y + s], start, start + 200, fill=noodle, width=max(3, int(r * 0.022)))
    colors = [(78, 140, 62), (245, 205, 60), (232, 120, 40)] if kind == "warm" else [(78, 140, 62), (120, 170, 80), (176, 36, 30)]
    for i, color in enumerate(colors):
        for _ in range(12):
            x = cx + math.cos(i * 2.1 + 0.4) * r * 0.32 + rnd.uniform(-1, 1) * r * 0.13
            y = cy + math.sin(i * 2.1 + 0.4) * r * 0.32 + rnd.uniform(-1, 1) * r * 0.13
            disc(x, y, r * 0.035, color)
    if kind == "cold":  # 삶은 달걀 반쪽
        disc(cx, cy, r * 0.17, (252, 250, 242))
        disc(cx, cy, r * 0.085, (244, 180, 40))
    for off in (0, 34):
        d.line([cx + r * 0.55 + off, cy - r * 1.02, cx + r * 0.98 + off, cy + r * 0.55], fill=(92, 56, 34), width=14)


def save(name, number, caption, bowls, badge):
    img = table()
    d = ImageDraw.Draw(img)
    for spec in bowls:
        bowl(d, *spec)
    d.rounded_rectangle([40, 40, 500, 300], radius=36, fill=badge)
    d.text((270, 164), number, font=font(180), fill="white", anchor="mm")
    d.rounded_rectangle([40, 930, 1040, 1040], radius=28, fill=(255, 255, 255))
    d.text((540, 984), caption + " · 가상 예시", font=font(46), fill=(40, 30, 20), anchor="mm")
    img.save(OUT / name, "JPEG", quality=85, optimize=True)


OUT.mkdir(exist_ok=True)
save("single-1.jpg", "1/1", "한 장 후보: 두 가지 국수",
     [(320, 660, 235, "warm", 1), (770, 500, 235, "cold", 2)], (40, 40, 40))
save("triple-1.jpg", "1/3", "첫 번째: 잔치국수", [(540, 610, 300, "warm", 3)], (190, 40, 40))
save("triple-2.jpg", "2/3", "두 번째: 비빔국수", [(540, 610, 300, "cold", 4)], (30, 120, 60))
save("triple-3.jpg", "3/3", "세 번째: 창가의 두 그릇",
     [(310, 620, 230, "warm", 5), (760, 620, 230, "cold", 6)], (30, 70, 170))
