"""Split the shop logo into its five petals so the UI can light them one at a time.

    python scripts/cut_logo.py "<logo.png>"

Writes src/assets/lamp/{core,petal-1..5}.webp (same canvas, so they stack) plus the favicons.
Petals are numbered clockwise from the top left.
"""
import math
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LAMP = ROOT / "src" / "assets" / "lamp"
PUBLIC = ROOT / "public"
PAD, SIZE = 8, 448

logo = Image.open(sys.argv[1]).convert("RGBA")
pixels = np.array(logo)
ys, xs = np.where(pixels[..., 3] > 10)
side = max(xs.max() - xs.min(), ys.max() - ys.min()) + PAD * 2
left = (xs.max() + xs.min() - side) // 2
top = (ys.max() + ys.min() - side) // 2
pixels = np.array(logo.crop((left, top, left + side, top + side)))

saturation = cv2.cvtColor(pixels[..., :3], cv2.COLOR_RGB2HSV)[..., 1]
coloured = ((saturation > 90) & (pixels[..., 3] > 128)).astype("uint8")
count, labels, stats, centres = cv2.connectedComponentsWithStats(coloured)
petals = [i for i in range(1, count) if stats[i][4] > 5000]
assert len(petals) == 5, f"expected five petals, found {len(petals)}"


def clockwise_from_top_left(i):
    dx, dy = centres[i][0] - side / 2, centres[i][1] - side / 2
    return (math.degrees(math.atan2(dy, dx)) + 180 - 10) % 360


petals.sort(key=clockwise_from_top_left)


def save(mask, name):
    layer = pixels.copy()
    soft = cv2.GaussianBlur(mask.astype("float32"), (0, 0), 0.8)
    layer[..., 3] = (layer[..., 3] * np.clip(soft, 0, 1)).astype("uint8")
    Image.fromarray(layer).resize((SIZE, SIZE), Image.LANCZOS).save(LAMP / f"{name}.webp", quality=88, method=6)


LAMP.mkdir(parents=True, exist_ok=True)
for number, petal in enumerate(petals, 1):
    save(cv2.dilate((labels == petal).astype("uint8"), np.ones((3, 3))), f"petal-{number}")
save(1 - cv2.dilate(coloured, np.ones((3, 3))), "core")

whole = Image.fromarray(pixels)
whole.resize((64, 64), Image.LANCZOS).save(PUBLIC / "favicon.png")
touch = Image.new("RGBA", (180, 180), (23, 9, 12, 255))
touch.alpha_composite(whole.resize((148, 148), Image.LANCZOS), (16, 16))
touch.convert("RGB").save(PUBLIC / "apple-touch-icon.png")
