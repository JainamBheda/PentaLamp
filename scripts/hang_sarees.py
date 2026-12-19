"""Turns photographs of real fabric into the sarees hanging on the rail.

1. flatten(): cuts flat pieces out of each photo and lays them out as a saree: body, side borders, pallu.
2. drape():   folds that cloth like a curtain, then lights it.
3. strip():   a length of the same cloth lying flat, for the band under a weave's name.

Run:  python scripts/hang_sarees.py            writes public/drapes/
      python scripts/hang_sarees.py --flat DIR  writes the flat cloths only, to check the cuts
Needs: pip install numpy opencv-python pillow certifi
"""

import argparse
import ssl
import urllib.request
from pathlib import Path

import certifi
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).parent.parent
CACHE = ROOT / ".photo-cache" / "fabric"
OUT = ROOT / "public" / "drapes"

UNSPLASH = "https://images.unsplash.com/photo-{}?w=3000&q=90&fm=jpg"
PEXELS = "https://images.pexels.com/photos/{0}/pexels-photo-{0}.jpeg?auto=compress&cs=tinysrgb&w=3000"
CLEVELAND = "https://openaccess-cdn.clevelandart.org/{0}/{0}_print.jpg"

SOURCES = {
    "zari": UNSPLASH.format("1588140686379-1b76a52103dc"),
    "green-brocade": UNSPLASH.format("1698657169427-a24d79024f14"),
    "silver-brocade": UNSPLASH.format("1698657169582-64ec02a333f7"),
    "checks": PEXELS.format("39070874"),
    "foil-chiffon": PEXELS.format("13849008"),
    "leaf-print": PEXELS.format("39866198"),
    "gujarat-sari": CLEVELAND.format("1916.1206"),
    "aurangabad-pallu": CLEVELAND.format("1925.670"),
    "benares-brocade": CLEVELAND.format("1925.708"),
    "flower-brocade": CLEVELAND.format("1962.126"),
    "muslin": CLEVELAND.format("1925.673.a"),
}

# All lengths below are in units. One unit is one CSS pixel on a desktop screen.
CLOTH_WIDTH = 200
CLOTH_LENGTH = 480
DETAIL = 4  # Pixels per unit in the flat cloth.


def load(name):
    path = CACHE / f"{name}.jpg"
    if not path.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        request = urllib.request.Request(SOURCES[name], headers={"User-Agent": "Mozilla/5.0"})
        context = ssl.create_default_context(cafile=certifi.where())
        path.write_bytes(urllib.request.urlopen(request, timeout=90, context=context).read())
    return cv2.imread(str(path)).astype(np.float32) / 255


def piece(photo, corners, at, repeat=1, mirror=True, hue=None, saturation=1.0, light=1.0, even=0.0):
    """One flat rectangle of cloth.

    corners: where it sits in the photo, as fractions: top left, top right, bottom right, bottom left.
    at:      where it goes on the saree, in units: x, y, width, height.
    repeat:  how many times it is laid end to end, flipping each time so the joins match.
    even:    0 to 1, how much of the photo's own light and shadow to remove.
    """
    return dict(photo=photo, corners=corners, at=at, repeat=repeat, mirror=mirror, hue=hue, saturation=saturation, light=light, even=even)


def cut(spec):
    image = load(spec["photo"])
    height, width = image.shape[:2]
    x, y, w, h = (round(value * DETAIL) for value in spec["at"])
    tile = round(h / spec["repeat"])
    source = np.float32(spec["corners"]) * [width, height]
    target = np.float32([[0, 0], [w, 0], [w, tile], [0, tile]])
    # Shrinking a photo a lot makes zari sparkle into noise, so blur it first by the amount it will shrink.
    shrink = np.linalg.norm(source[1] - source[0]) / w
    if shrink > 1.3:
        image = cv2.GaussianBlur(image, (0, 0), 0.42 * shrink)
    flat = cv2.warpPerspective(image, cv2.getPerspectiveTransform(source.astype(np.float32), target), (w, tile), flags=cv2.INTER_CUBIC)
    flat = np.clip(flat, 0, 1)

    if spec["even"]:
        grey = cv2.cvtColor(flat, cv2.COLOR_BGR2GRAY)
        glow = cv2.GaussianBlur(grey, (0, 0), w * 0.09) + 1e-3
        flat *= ((glow.mean() / glow) ** spec["even"])[..., None]
    hsv = cv2.cvtColor(np.clip(flat, 0, 1), cv2.COLOR_BGR2HSV)
    if spec["hue"] is not None:
        hsv[..., 0] = spec["hue"]
    hsv[..., 1] = np.clip(hsv[..., 1] * spec["saturation"], 0, 1)
    hsv[..., 2] = np.clip(hsv[..., 2] * spec["light"], 0, 1)
    flat = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)

    tiles = [flat[::-1] if spec["mirror"] and index % 2 else flat for index in range(int(np.ceil(spec["repeat"])))]
    return (x, y, w, h), np.concatenate(tiles)[:h]


def flatten(pieces):
    cloth = np.zeros((CLOTH_LENGTH * DETAIL, CLOTH_WIDTH * DETAIL, 3), np.float32)
    for spec in pieces:
        (x, y, w, h), flat = cut(spec)
        region = cloth[y : y + h, x : x + w]
        region[:] = flat[: region.shape[0], : region.shape[1]]
    return cloth


def both_sides(photo, corners, width, length, **look):
    """The same border down the left and right edges. The right one is a mirror image."""
    a, b, c, d = corners
    return [
        piece(photo, [a, b, c, d], [0, 0, width, length], **look),
        piece(photo, [b, a, d, c], [CLOTH_WIDTH - width, 0, width, length], **look),
    ]


# Photos taken sideways are turned by listing the corners in a different order.
SAREES = {
    "kanjivaram": [
        piece("green-brocade", [[0.62, 0.6], [0.82, 0.6], [0.82, 0.945], [0.62, 0.945]], [26, 0, 148, 340], repeat=2, light=1.15, even=0.6, saturation=1.2),
        *both_sides("zari", [[0.03, 0.555], [0.03, 0.365], [0.55, 0.355], [0.55, 0.53]], 26, 340, repeat=2, even=0.5, saturation=1.7),
        piece("zari", [[0.28, 0.7], [0.59, 0.69], [0.595, 0.9], [0.28, 0.91]], [0, 338, 200, 142], even=0.7, saturation=1.7),
    ],
    "bandhani": [
        piece("gujarat-sari", [[0.995, 0.5], [0.995, 0.04], [0.03, 0.045], [0.03, 0.5]], [0, 0, 200, 480], saturation=1.25, light=1.35),
    ],
    "kasavu": [
        piece("muslin", [[0.25, 0.2], [0.75, 0.2], [0.75, 0.85], [0.25, 0.85]], [0, 0, 200, 480], saturation=0.6, light=1.18, even=0.9),
        *both_sides("aurangabad-pallu", [[0.52, 0.22], [0.62, 0.22], [0.62, 0.7], [0.52, 0.7]], 20, 480, repeat=3, hue=39, saturation=1.9, light=1.5, even=0.4),
        piece("aurangabad-pallu", [[0.5, 0.22], [0.9, 0.22], [0.9, 0.6], [0.5, 0.6]], [0, 352, 200, 10], hue=39, saturation=1.9, light=1.5, even=0.4),
        piece("aurangabad-pallu", [[0.5, 0.22], [0.9, 0.22], [0.9, 0.6], [0.5, 0.6]], [0, 372, 200, 66], hue=39, saturation=1.9, light=1.5, even=0.4),
        piece("aurangabad-pallu", [[0.5, 0.22], [0.9, 0.22], [0.9, 0.6], [0.5, 0.6]], [0, 448, 200, 10], hue=39, saturation=1.9, light=1.5, even=0.4),
    ],
    "banarasi": [
        # The pattern repeats every 0.3 across and 0.86 down, so the two halves and every tile meet exactly.
        piece("benares-brocade", [[0.1, 0.075], [0.55, 0.075], [0.55, 0.935], [0.1, 0.935]], [0, 0, 100, 350], repeat=3.16, mirror=False, light=1.2, even=0.4),
        piece("benares-brocade", [[0.25, 0.075], [0.7, 0.075], [0.7, 0.935], [0.25, 0.935]], [100, 0, 100, 350], repeat=3.16, mirror=False, light=1.2, even=0.4),
        piece("silver-brocade", [[0.73, 0.66], [0.99, 0.64], [0.99, 0.83], [0.71, 0.85]], [0, 350, 200, 60], even=0.5),
        piece("silver-brocade", [[0.49, 0.53], [0.79, 0.215], [0.865, 0.26], [0.6, 0.66]], [0, 405, 200, 75], even=0.4),
    ],
    "cotton": [
        piece("checks", [[0.08, 0.38], [0.36, 0.28], [0.435, 0.43], [0.155, 0.53]], [0, 0, 200, 330], repeat=2.4, even=0.7),
        piece("checks", [[0.37, 0.575], [0.66, 0.665], [0.665, 0.995], [0.18, 0.955]], [0, 320, 200, 160], even=0.4),
    ],
    "paithani": [
        piece("flower-brocade", [[0.3, 0.04], [0.56, 0.04], [0.56, 0.95], [0.3, 0.95]], [18, 0, 164, 390], saturation=1.5, light=1.45),
        *both_sides("aurangabad-pallu", [[0.921, 0.12], [0.967, 0.12], [0.967, 0.8], [0.921, 0.8]], 18, 390, repeat=2.4, saturation=1.8, light=1.25),
        piece("aurangabad-pallu", [[0.04, 0.085], [0.965, 0.105], [0.97, 0.9], [0.032, 0.89]], [0, 386, 200, 94], saturation=1.8, light=1.25),
    ],
    "chiffon": [
        piece("foil-chiffon", [[0.72, 0.56], [0.905, 0.5], [0.935, 0.96], [0.72, 0.96]], [0, 0, 100, 480], repeat=2, saturation=1.15, even=0.6),
        piece("foil-chiffon", [[0.905, 0.5], [0.72, 0.56], [0.72, 0.96], [0.935, 0.96]], [100, 0, 100, 480], repeat=2, saturation=1.15, even=0.6),
    ],
    "blockprint": [
        piece("leaf-print", [[0.55, 0.735], [0.935, 0.695], [0.98, 0.83], [0.583, 0.9]], [0, 0, 200, 350], repeat=2.6, even=0.4),
        piece("leaf-print", [[0.16, 0.39], [0.7, 0.295], [0.82, 0.455], [0.32, 0.545]], [0, 350, 200, 70], even=0.4),
        piece("leaf-print", [[0.37, 0.575], [0.97, 0.45], [0.985, 0.605], [0.36, 0.665]], [0, 410, 200, 70], even=0.4),
    ],
}


# What ties the end of each saree, how it catches the light (silk shines, cotton does not),
# and how many more folds than heavy silk it falls into (thin cloth makes finer ones).
FINISH = {
    "kanjivaram": dict(tassel="#e8b43c", shine=0.5, folds=0),
    "bandhani": dict(tassel="#c22a4d", shine=0.4, folds=0),
    "kasavu": dict(tassel=None, shine=0.12, folds=1),
    "banarasi": dict(tassel="#8f1f3a", shine=0.45, folds=0),
    "cotton": dict(tassel="#b9c92e", shine=0.15, folds=1),
    "paithani": dict(tassel="#d9b25a", shine=0.5, folds=0),
    "chiffon": dict(tassel=None, shine=0.3, folds=3),
    "blockprint": dict(tassel="#1f8f86", shine=0.1, folds=1),
}

# How long each saree hangs, as a share of the longest. Keep in step with --fall in Rail.module.css.
FALL = dict(kanjivaram=1, bandhani=0.84, kasavu=0.94, banarasi=0.78, cotton=0.9, paithani=1, chiffon=0.82, blockprint=0.95)

# Every saree is drawn gathered and opened out, for a tall desktop rail and for a short phone rail. Sizes are in units.
VIEWS = {
    "long": dict(gathered=96, opened=180, height=470, cloth=480, folds=5),
    "short": dict(gathered=80, opened=130, height=190, cloth=290, folds=4),
}
TASSEL = 16


def noise(random, height, width, down, across):
    """Soft random bumps, at most 1 high, `down` by `across` in size."""
    bumps = cv2.resize(random.standard_normal((max(2, round(height / down)), max(2, round(width / across)))).astype(np.float32), (width, height), interpolation=cv2.INTER_CUBIC)
    return bumps / np.abs(bumps).max()


def add_tassels(cloth, colour, random):
    """Adds see-through to the cloth, and bunches of thread below its end."""
    height, width = TASSEL * DETAIL, cloth.shape[1]
    opaque = np.dstack([cloth, np.ones(cloth.shape[:2], np.float32)])
    fringe = np.zeros((height, width, 4), np.float32)
    if colour:
        bunch = 8 * DETAIL
        down, across = np.mgrid[0:height, 0:width].astype(np.float32)
        down /= height
        from_centre = np.abs((across % bunch) / bunch - 0.5) * 2
        # A knot, then threads that spread as they hang.
        shape = np.where(down < 0.22, 0.62 - down, 0.2 + (down - 0.22) * 0.75)
        threads = noise(random, height, width, height, 2)
        bgr = np.array([int(colour[index : index + 2], 16) for index in (5, 3, 1)], np.float32) / 255
        fringe[..., :3] = bgr * (0.85 + 0.6 * threads[..., None])
        fringe[..., 3] = (from_centre < shape) & (down < 0.85 + 0.2 * threads) & ((down < 0.45) | (threads > -0.25))
    return np.concatenate([opaque, np.clip(fringe, 0, 1)])


def drape(cloth, width, view, fall, shine, folds, seed, openness):
    """Hangs the cloth in folds and lights it from the top left. Returns a picture with a see-through background."""
    random = np.random.default_rng(seed)
    rows, columns = round(view["height"] * fall * DETAIL), width * DETAIL
    start = cloth.shape[0] - (view["cloth"] * fall + TASSEL) * DETAIL
    across = np.linspace(0, 1, columns * 4, dtype=np.float32)
    folds += view["folds"]

    # Folds of uneven width, as a hand would gather them.
    steps = np.interp(across, np.linspace(0, 1, folds + 1), np.concatenate([[0], np.cumsum(random.uniform(0.7, 1.35, folds))]))
    turns = steps / steps[-1] * folds
    sizes = np.interp(across, np.linspace(0, 1, 9), random.uniform(0.75, 1.15, 9))
    # They wander a little on the way down, instead of hanging like pipes.
    wander = noise(random, rows, len(across), rows / 3, len(across) / 3) * 0.12
    creases = noise(random, rows, len(across), rows / 6, len(across) / 16)

    down = (np.arange(rows, dtype=np.float32) / rows)[:, None]
    angle = 2 * np.pi * (turns + wander)
    depth = sizes * (0.8 + 0.2 * down)
    # A fold is a bulge: it leans out to both sides at the front and tucks in at the back, behind its neighbours.
    bulge = (0.62 if openness else 1.25) / (2 * np.pi * folds)
    x = across + bulge * depth * np.sin(angle)
    z = depth * np.cos(angle)
    # Gathered at the rail, looser at the hem.
    x = 0.5 + (x - 0.5) * (0.93 + 0.07 * down)
    x = (x - x.min()) / (x.max() - x.min()) * (columns - 1)

    # Which way the cloth faces decides how much light it gets.
    steepness = 0.75 if openness else 1.15
    slope = np.gradient(z, axis=1) * steepness * columns / (folds * 2.6) + np.gradient(creases, axis=1) * columns * 0.08
    run = np.gradient(x, axis=1)
    length = np.hypot(slope, run) + 1e-6
    facing_side, facing_front = -slope / length, np.abs(run) / length
    light = 0.4 + 0.5 * facing_front - 0.3 * facing_side
    light *= 0.5 + 0.5 * np.clip((z / depth + 1) / 2, 0, 1) ** 0.7
    glint = np.clip(facing_front * 0.86 - facing_side * 0.5, 0, 1) ** 14

    # Over the rail: bright on top, then a shadow underneath where the cloth falls away.
    units = down * view["height"] * fall
    light = light * np.interp(units, [0, 3, 8, 14, 19, 45], [0.5, 1.0, 1.25, 0.75, 0.62, 1.0])
    light = light * np.interp(down, [0, 0.5, 1], [1.04, 1.0, 0.9])

    # Nearer folds hang lower, because we look at the rail from above the hem.
    scale = (cloth.shape[0] - start) / rows
    v = start + (np.arange(rows, dtype=np.float32)[:, None] - z * 3.2 * DETAIL * down**2 + 3.6 * DETAIL * down**2) * scale
    u = np.broadcast_to(across * (cloth.shape[1] - 1), x.shape)
    colour = cv2.remap(cloth, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)

    # The top edge is bumpy too: deep folds stand further off the rail.
    colour[..., 3] *= units > (1 - z) * 1.1
    # Pale cloth passes light from fold to fold, so its shadows stay soft.
    bright = colour[..., :3].max(axis=2, keepdims=True)
    light = light[..., None] + 0.36 * bright**2 * np.clip(1 - light[..., None], 0, 1)
    lit = colour[..., :3] ** (1 + 0.3 * np.clip(1 - light, 0, 1)) * light * 1.18 + glint[..., None] * shine * bright * (0.35 * colour[..., :3] + 0.4)
    picture = np.zeros((rows, columns, 4), np.float32)
    order = np.argsort(z, axis=1)
    for row in range(rows):
        # Paint from the back to the front, so near folds cover far ones.
        near = order[row][colour[row, order[row], 3] > 0.5]
        picture[row, np.round(x[row, near]).astype(int)] = np.column_stack([np.clip(lit[row, near], 0, 1), np.ones(len(near))])
    # Drawn at twice the size it is saved at, so the edges come out smooth.
    return cv2.resize(picture, (columns // 2, rows // 2), interpolation=cv2.INTER_AREA)


def strip(cloth):
    """The body turned on its side, so the borders run along the top and bottom. It repeats without a join."""
    body = np.rot90(cloth[: 310 * DETAIL])
    return cv2.resize(np.hstack([body, body[:, ::-1]]), None, fx=0.22, fy=0.22, interpolation=cv2.INTER_AREA)


def save(picture, path):
    alpha = picture[..., 3:]
    colour = np.where(alpha > 0, picture[..., :3] / np.maximum(alpha, 1e-6), 0)
    pixels = (np.dstack([colour[..., ::-1], alpha]) * 255).round().astype(np.uint8)
    Image.fromarray(pixels, "RGBA").save(path, quality=78, method=6)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("names", nargs="*", help="only these weaves")
    parser.add_argument("--flat", type=Path)
    options = parser.parse_args()
    for name in options.names or SAREES:
        cloth = flatten(SAREES[name])
        if options.flat:
            options.flat.mkdir(parents=True, exist_ok=True)
            cv2.imwrite(str(options.flat / f"{name}.png"), cloth * 255)
            continue
        OUT.mkdir(parents=True, exist_ok=True)
        finish, seed = FINISH[name], list(SAREES).index(name) + 3
        flat = (strip(cloth)[..., ::-1] * 255).round().astype(np.uint8)
        Image.fromarray(flat).save(OUT / f"{name}-flat.webp", quality=78, method=6)
        hanging = add_tassels(cloth, finish["tassel"], np.random.default_rng(seed))
        for size, view in VIEWS.items():
            for openness, state in enumerate(["gathered", "opened"]):
                picture = drape(hanging, view[state], view, FALL[name], finish["shine"], finish["folds"], seed, openness)
                save(picture, OUT / f"{name}-{size}-{state}.webp")
        print(name)


if __name__ == "__main__":
    main()
