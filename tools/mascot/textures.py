"""Recolours the Rocketbox avatar textures and writes them as WebP.

Usage: python tools/mascot/textures.py <folder with the .tga files>   (needs numpy and Pillow)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SOURCE = Path(sys.argv[1])
OUTPUT = Path(__file__).resolve().parents[2] / "public" / "mascot"
SIZE = 2048
UNIT = SIZE / 1000  # coordinates below are on a 1000 x 1000 grid
LIME = np.array([200, 255, 46]) / 255
# Brand mark on the chest, also embossed in the normal map
LOGO = [(516, 503), (566, 491), (566, 506), (518, 520)]
SKIN_TINT = np.array([0.74, 0.66, 0.62])


def load(name):
    return np.asarray(Image.open(SOURCE / f"m022_{name}.tga").convert("RGB"), dtype=np.float32) / 255


def save(pixels, name, size=1024, quality=86):
    image = Image.fromarray((np.clip(pixels, 0, 1) * 255).astype(np.uint8))
    image.resize((size, size), Image.LANCZOS).save(OUTPUT / f"{name}.webp", quality=quality, method=6)


def mask(*polygons, blur=0):
    image = Image.new("L", (SIZE, SIZE))
    draw = ImageDraw.Draw(image)
    for polygon in polygons:
        draw.polygon([(x * UNIT, y * UNIT) for x, y in polygon], fill=255)
    return np.asarray(image.filter(ImageFilter.GaussianBlur(blur * UNIT)), dtype=np.float32)[..., None] / 255


def box(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def mix(a, b, amount):
    return a * (1 - amount) + b * amount


def body():
    image = load("body_color")
    r, g, b = np.moveaxis(image, -1, 0)
    light = image.max(-1, keepdims=True)
    jacket = mask(box(326, 0, 674, 800), box(0, 432, 308, 845), box(692, 432, 1000, 845), box(300, 800, 700, 1000))
    shoes = mask(box(212, 860, 385, 1000), box(612, 860, 785, 1000))
    hands = mask(box(0, 832, 236, 1000), box(764, 832, 1000, 1000))

    band = np.array([0.075, 0.078, 0.08])
    logo = mask(LOGO, blur=1.5) * (b < g * 1.6)[..., None]
    image = mix(image, band, logo)
    light = image.max(-1, keepdims=True)
    r, g, b = np.moveaxis(image, -1, 0)

    blue = (((b - r) > 0.03) & (b > g * 1.25) & (b > r * 1.5))[..., None] * jacket
    grey = ((light[..., 0] > 0.42) & (np.ptp(image, axis=-1) < 0.1))[..., None] * jacket
    zipper = mask(box(488, 420, 504, 800))
    out = mix(image, light * np.array([0.36, 0.37, 0.41]) + 0.02, blue)
    out = mix(out, light * np.array([0.5, 0.51, 0.55]), grey * (1 - zipper))

    # The thin stripe between the two dark chest bands becomes the accent colour.
    dark = light[..., 0] < 0.24
    stripe = np.zeros((SIZE, SIZE), dtype=np.uint8)
    for x in range(int(400 * UNIT), int(588 * UNIT)):
        rows = np.arange(int(484 * UNIT), int(560 * UNIT))
        is_blue = blue[rows, x, 0] > 0.5
        first_dark = np.argmax(dark[rows, x] & ~is_blue)
        after = np.flatnonzero(is_blue[first_dark:])
        if not len(after) or 488 * UNIT < x < 504 * UNIT:
            continue
        run = first_dark + after
        run = run[run < run[0] + 16 * UNIT]
        stripe[rows[run], x] = 255
    # Blurring and re-sharpening evens out the edge, which was found column by column.
    soft = np.asarray(Image.fromarray(stripe).filter(ImageFilter.GaussianBlur(5)), dtype=np.float32)[..., None] / 255
    out = mix(out, LIME * 0.95, np.clip((soft - 0.4) * 5, 0, 1))

    white = (light > 0.35) & (np.ptp(image, axis=-1, keepdims=True) < 0.2)
    out = mix(out, light * LIME * 1.08, shoes * white * (1 - blue))
    out = mix(out, image * SKIN_TINT, hands)
    save(out, "body")


def head():
    image = load("head_color")
    r, _, b = np.moveaxis(image, -1, 0)
    # Leaves the eyeball, teeth and hair as they are.
    skin = mask(box(0, 100, 1000, 575), [(0, 570), (1000, 570), (1000, 640), (700, 700), (290, 700), (0, 590)])
    warm = np.clip((r - b - 0.04) / 0.12, 0, 1)[..., None]
    out = mix(image, image * SKIN_TINT, skin * warm)

    # The model only has a goatee: fill in the jaw to make a short full beard.
    left = [(292, 372), (326, 374), (338, 425), (385, 448), (432, 440), (440, 560), (360, 545), (300, 480)]
    right = [(1000 - x, y) for x, y in left]
    lip = [(425, 402), (455, 376), (500, 380), (545, 376), (575, 402), (560, 408), (500, 392), (440, 408)]
    noise = np.random.default_rng(7).integers(0, 256, (SIZE, SIZE), dtype=np.uint8)
    hairs = np.asarray(Image.fromarray(noise).filter(ImageFilter.BoxBlur(1)), dtype=np.float32)[..., None] / 48 - 2.65
    beard = np.clip(mask(left, right, blur=9) * 0.8 + mask(lip, blur=3) * 0.35 + hairs * 0.16 * mask(left, right, blur=9), 0, 0.92)
    out = mix(out, out * 0.2 + np.array([0.02, 0.015, 0.012]), beard)
    save(out, "head")


body()
head()
save(mix(load("body_normal"), np.array([0.5, 0.5, 1.0]), mask(LOGO, blur=2)), "body-normal", quality=80)
save(load("head_normal"), "head-normal", quality=80)
for file in sorted(OUTPUT.glob("*.webp")):
    print(file.name, file.stat().st_size // 1024, "KB")
