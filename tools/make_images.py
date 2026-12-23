"""가상 도시락 사진(JPEG)을 직접 그려서 만든다. 실행: python tools/make_images.py (Pillow, 맑은 고딕 필요)"""
from pathlib import Path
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


def box(d, cx, cy, w, seed):
    """칸이 나뉜 도시락 하나. w는 가로 길이."""
    rnd = random.Random(seed)
    h = w * 0.72
    x0, y0 = cx - w / 2, cy - h / 2

    def cell(fx0, fy0, fx1, fy1, color):
        area = [x0 + w * fx0, y0 + h * fy0, x0 + w * fx1, y0 + h * fy1]
        d.rounded_rectangle(area, radius=w * 0.03, fill=color)
        return area

    def scatter(area, colors, count, size):
        ax0, ay0, ax1, ay1 = area
        for _ in range(count):
            x = rnd.uniform(ax0 + size, ax1 - size)
            y = rnd.uniform(ay0 + size, ay1 - size)
            d.ellipse([x - size, y - size, x + size, y + size], fill=rnd.choice(colors))

    d.rounded_rectangle([x0 + 14, y0 + 20, x0 + w + 14, y0 + h + 20], radius=w * 0.06, fill=(110, 74, 46))
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=w * 0.06, fill=(48, 36, 32))
    rice = cell(0.04, 0.05, 0.52, 0.95, (248, 246, 238))
    scatter(rice, [(228, 224, 212)], 130, w * 0.008)
    scatter(rice, [(40, 40, 40)], 14, w * 0.006)
    scatter(cell(0.55, 0.05, 0.96, 0.34, (236, 226, 206)), [(245, 205, 60), (250, 220, 90)], 14, w * 0.035)
    scatter(cell(0.55, 0.37, 0.96, 0.66, (236, 226, 206)), [(150, 72, 40), (176, 90, 48)], 18, w * 0.03)
    scatter(cell(0.55, 0.69, 0.96, 0.95, (236, 226, 206)), [(78, 140, 62), (200, 50, 36), (232, 120, 40)], 40, w * 0.018)


def save(name, number, caption, boxes, badge):
    img = table()
    d = ImageDraw.Draw(img)
    for spec in boxes:
        box(d, *spec)
    d.rounded_rectangle([40, 40, 500, 300], radius=36, fill=badge)
    d.text((270, 164), number, font=font(180), fill="white", anchor="mm")
    d.rounded_rectangle([40, 930, 1040, 1040], radius=28, fill=(255, 255, 255))
    d.text((540, 984), caption + " · 가상 예시", font=font(46), fill=(40, 30, 20), anchor="mm")
    img.save(OUT / name, "JPEG", quality=85, optimize=True)


OUT.mkdir(exist_ok=True)
save("single-1.jpg", "1/1", "한 장 후보: 단체 도시락",
     [(300, 700, 440, 1), (780, 500, 440, 2)], (40, 40, 40))
save("triple-1.jpg", "1/3", "첫 번째: 회의용 도시락", [(540, 620, 720, 3)], (190, 40, 40))
save("triple-2.jpg", "2/3", "두 번째: 야유회 도시락", [(540, 620, 720, 4)], (30, 120, 60))
save("triple-3.jpg", "3/3", "세 번째: 케이터링 상차림",
     [(300, 500, 420, 5), (780, 500, 420, 6), (540, 760, 420, 7)], (30, 70, 170))
