# Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
# Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE.
"""Downloads the school's public photos listed in data/photos.json and writes optimized WebP files
to assets/img/.  Run from the repo root:  python3 _src/build_images.py
Needs Pillow.  Originals are cached in _src/.cache/ (git-ignored)."""
import os, json, urllib.parse, subprocess
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
CACHE = os.path.join(HERE, ".cache"); OUT = os.path.join(ROOT, "assets", "img")
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
data = json.load(open(os.path.join(HERE, "data", "photos.json"), encoding="utf8"))

def fetch(rel):
    url = data["base"] + urllib.parse.quote(rel, safe="/:")
    path = os.path.join(CACHE, rel.replace("/", "_").replace("plataforma__", ""))
    if not os.path.exists(path):
        # the school's CDN rejects Python's default client, so use curl
        subprocess.run(["curl", "-sfL", "-A", "Mozilla/5.0", "-o", path, url], check=True)
    return path

meta = {}
for p in data["photos"]:
    im = ImageOps.exif_transpose(Image.open(fetch(p["src"]))).convert("RGB")
    for name, w in (("", 900), ("-sm", 480)):
        t = im.copy(); t.thumbnail((w, w * 2))
        t.save(os.path.join(OUT, p["id"] + name + ".webp"), "WEBP", quality=74, method=6)
    big = im.copy(); big.thumbnail((900, 1800))
    t = im.copy(); t.thumbnail((480, 960))
    meta[p["id"]] = dict(w=big.width, h=big.height, wsm=t.width, hsm=t.height)
for a in data["activity_thumbs"]:
    im = Image.open(fetch(a["src"])).convert("RGB")
    im.save(os.path.join(OUT, "act-" + a["id"] + ".webp"), "WEBP", quality=80, method=6)
    meta["act-" + a["id"]] = dict(w=im.width, h=im.height)
json.dump(meta, open(os.path.join(HERE, "data", "photo-sizes.json"), "w"), indent=1)
print("wrote", len(meta), "image sets to assets/img/")
