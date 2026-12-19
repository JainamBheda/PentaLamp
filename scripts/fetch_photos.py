"""Download the catalogue photos and cut them into the crops the shop uses.

    python scripts/fetch_photos.py [cache-folder]

Reads scripts/photos.json, writes public/sarees/<product>-<a|b>-<width>.webp.
Originals are kept in the cache folder so re-cropping does not re-download.
"""
import io
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "sarees"
CACHE = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / ".photo-cache"
WIDTHS = (420, 840)


def source_url(source: str) -> str:
    site, photo_id = source.split(":")
    if site == "pexels":
        return f"https://images.pexels.com/photos/{photo_id}/pexels-photo-{photo_id}.jpeg?cs=srgb&fm=jpg&w=2800"
    return f"https://images.unsplash.com/photo-{photo_id}?fm=jpg&q=90&w=2800"


def download(source: str) -> None:
    target = CACHE / (source.replace(":", "-") + ".jpg")
    if target.exists():
        return
    request = urllib.request.Request(source_url(source), headers={"User-Agent": "Mozilla/5.0 (compatible; SareeCatalogueDemo/1.0)"})
    data = urllib.request.urlopen(request, timeout=90).read()
    Image.open(io.BytesIO(data)).verify()
    target.write_bytes(data)


def crop(job) -> int:
    product, slot, (source, x, y, w) = job
    photo = Image.open(CACHE / (source.replace(":", "-") + ".jpg")).convert("RGB")
    width = photo.width
    left, top = x * width, y * width
    right, bottom = left + w * width, top + w * width * 4 / 3
    # Nudge the box back inside the photo if rounding pushed it over an edge.
    shift = max(0, bottom - photo.height)
    top, bottom = max(0, top - shift), min(photo.height, bottom)
    cut = photo.crop((round(left), round(top), round(right), round(bottom)))
    size = 0
    for target_width in WIDTHS:
        file = OUT / f"{product}-{slot}-{target_width}.webp"
        cut.resize((target_width, target_width * 4 // 3), Image.LANCZOS).save(file, quality=76, method=6)
        size += file.stat().st_size
    return size


def main() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    photos = {k: v for k, v in json.loads((ROOT / "scripts" / "photos.json").read_text()).items() if not k.startswith("_")}
    sources = {crop_[0] for product in photos.values() for crop_ in product.values()}
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(download, sources))
        sizes = list(pool.map(crop, [(p, slot, c) for p, crops in photos.items() for slot, c in crops.items()]))
    print(f"{len(photos)} products, {len(sources)} photos, {sum(sizes) / 1e6:.1f} MB written")


if __name__ == "__main__":
    main()
