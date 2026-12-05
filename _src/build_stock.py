# Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
# Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE.
"""Baixa as fotos de banco gratuito listadas em data/stock.json (CDN oficial do Unsplash) e grava WebP otimizados em
assets/img/s/.  Também gera IMAGES.md com origem e licença de cada foto.  Rodar da raiz:  python3 _src/build_stock.py"""
import os, json, subprocess
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
CACHE = os.path.join(HERE, ".cache", "stock"); OUT = os.path.join(ROOT, "assets", "img", "s")
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
data = json.load(open(os.path.join(HERE, "data", "stock.json"), encoding="utf8"))
sizes, rows = {}, []
for p in data["photos"]:
    url = "https://images.unsplash.com/photo-%s" % p["id"]
    src = os.path.join(CACHE, p["id"] + ".jpg")
    if not os.path.exists(src):
        subprocess.run(["curl", "-sfL", "-o", src, url + "?w=1800&q=85&fm=jpg"], check=True)
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    meta = {}
    for suf, w in (("", p["w"]), ("-sm", 640)):
        t = im.copy(); t.thumbnail((w, w * 2), Image.LANCZOS)
        t.save(os.path.join(OUT, p["name"] + suf + ".webp"), "WEBP", quality=72, method=6)
        meta["w" + suf.replace("-", "")] = t.width; meta["h" + suf.replace("-", "")] = t.height
    sizes[p["name"]] = dict(meta, alt=p["alt"])
    rows.append("| `assets/img/s/%s.webp` | %s | %s | Unsplash License |" % (p["name"], p["alt"], url))
json.dump(sizes, open(os.path.join(HERE, "data", "stock-sizes.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
open(os.path.join(ROOT, "IMAGES.md"), "w", encoding="utf8").write(
    "# Imagens usadas no modelo de demonstração\n\n"
    "Nenhuma foto da Escola Ítalo é usada neste modelo. Da escola, só o logotipo (`assets/img/logo.svg`), usado com o fim de apresentar a proposta.\n\n"
    "Todas as fotos abaixo vêm do Unsplash e foram baixadas da CDN oficial (`images.unsplash.com`). "
    "Licença Unsplash (https://unsplash.com/license): uso gratuito, inclusive comercial, sem necessidade de permissão nem de atribuição. "
    "Não é permitido revender as fotos sem modificação nem montar um serviço concorrente com elas. "
    "Fotos com pessoas não devem sugerir endosso; aqui são ilustrativas.\n\n"
    "| Arquivo | Descrição | Origem (CDN Unsplash) | Licença |\n|---|---|---|---|\n" + "\n".join(rows) + "\n\n"
    "Ilustrações, gradientes e ícones são originais deste projeto.\n")
print("stock:", len(rows), "fotos")
