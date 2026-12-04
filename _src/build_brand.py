# Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
# Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE.
"""Makes the favicon, touch icon and Open Graph image from the school's logo (assets/img/logo.svg).
Needs Playwright + Chrome (optional: the generated files are committed).  Run from the repo root:
  python3 _src/build_brand.py"""
import os, re
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
logo = open(os.path.join(ROOT, "assets/img/logo.svg"), encoding="utf8").read()
inner = re.sub(r"^<svg[^>]*>|</svg>\s*$", "", logo.strip())
fav = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 159 135"><rect x="-14" y="-14" width="159" height="135" rx="30" fill="#fff"/>%s</svg>' % inner
open(os.path.join(ROOT, "assets/img/favicon.svg"), "w", encoding="utf8").write(fav)
og = """<html><body style="margin:0;width:1200px;height:630px;display:flex;font-family:'Segoe UI',system-ui,sans-serif;background:#fbf8f1;overflow:hidden">
<div style="width:760px;padding:70px 60px;display:flex;flex-direction:column;justify-content:center;gap:22px">
<div style="display:flex;align-items:center;gap:22px"><div style="background:#fff;border-radius:26px;padding:14px;box-shadow:0 10px 30px -14px #0a5"><img src="logo.svg" width="96" height="78"></div>
<div style="font-size:34px;font-weight:800;color:#07713f">Escola Ítalo</div></div>
<div style="font-size:70px;line-height:1.05;font-weight:800;color:#1d2a24;letter-spacing:-1px">Educação <span style="color:#07713f">para a vida</span></div>
<div style="font-size:30px;color:#52615a">Educação Infantil e Ensino Fundamental em Londrina</div>
<div style="display:inline-block;align-self:flex-start;background:#b92a30;color:#fff;font-weight:800;font-size:26px;border-radius:999px;padding:12px 28px;margin-top:6px">Matrículas 2027</div></div>
<div style="flex:1;position:relative;background:#e7f5ee"><img src="file://%s" style="position:absolute;inset:0;width:100%%;height:100%%;object-fit:cover;border-radius:260px 0 0 260px"></div>
<div style="position:absolute;left:0;right:0;bottom:0;background:#14352a;color:#e9f6ef;font-size:20px;padding:8px 24px;text-align:center">Protótipo de demonstração – proposta de modernização digital</div>
</body></html>""" % os.path.join(ROOT, "assets/img/mesao.webp")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=[])
    tmp = os.path.join(ROOT, "assets/img/_og.html"); open(tmp, "w", encoding="utf8").write(og)
    pg = b.new_page(viewport={"width": 1200, "height": 630}); pg.goto("file://" + tmp); pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(ROOT, "assets/img/og.jpg"), type="jpeg", quality=82)
    pg = b.new_page(viewport={"width": 180, "height": 180})
    tmp2 = os.path.join(ROOT, "assets/img/_touch.html")
    open(tmp2, "w").write('<body style="margin:0;background:#fff;display:grid;place-items:center;width:180px;height:180px"><img src="logo.svg" width="140" height="114"></body>')
    pg.goto("file://" + tmp2); pg.screenshot(path=os.path.join(ROOT, "assets/img/apple-touch-icon.png"))
    os.remove(tmp); os.remove(tmp2)
    b.close()
print("wrote favicon.svg, og.jpg, apple-touch-icon.png")
