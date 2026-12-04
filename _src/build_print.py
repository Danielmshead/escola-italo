# Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
# Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE.
"""Gera os PDFs/PNGs de exemplo dos Modelos da Escola (papel timbrado e certificado).

Uso: python3 _src/build.py && python3 -m http.server 18431 (na raiz) e depois
     python3 _src/build_print.py http://127.0.0.1:18431/
Requer Playwright + Chrome. Os arquivos saem em assets/modelos/.
"""
import sys, pathlib
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:18431/"
OUT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "modelos"
OUT.mkdir(parents=True, exist_ok=True)
JOBS = [("doc-a4", "papel-timbrado-exemplo", "210mm", "297mm"),
        ("doc-cert", "certificado-exemplo", "297mm", "210mm")]

CSS = """
@page{margin:0}
html,body{margin:0!important;padding:0!important;background:#fff!important}
body>*:not(#print-root){display:none!important}
#print-root{width:%(w)s;height:%(h)s}
#print-root .doc{width:%(w)s!important;max-width:none!important;height:%(h)s!important;box-shadow:none!important;border-radius:0!important;aspect-ratio:auto!important}
"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for cls, name, w, h in JOBS:
        pg = b.new_page(viewport={"width": 1400, "height": 1000}, device_scale_factor=2, bypass_csp=True)  # só nesta ferramenta local
        pg.goto(BASE + "portal/modelos/", wait_until="networkidle")
        pg.evaluate("""(cls)=>{const d=document.querySelector('.doc.'+cls).cloneNode(true);
            d.querySelectorAll('img').forEach(i=>i.loading='eager');
            const r=document.createElement('div');r.id='print-root';r.appendChild(d);document.body.appendChild(r);}""", cls)
        pg.add_style_tag(content=CSS % {"w": w, "h": h})
        pg.wait_for_timeout(500)
        pg.emulate_media(media="screen")
        pg.pdf(path=str(OUT / f"{name}.pdf"), width=w, height=h, print_background=True,
               margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        pg.locator("#print-root .doc").screenshot(path=str(OUT / f"{name}.png"))
        pg.close()
        print("ok", name)
    b.close()
