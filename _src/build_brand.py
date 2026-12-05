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
FONT = os.path.join(ROOT, "assets/fonts/jakarta.woff2")
og = """<html><head><style>@font-face{font-family:J;src:url(file://%s) format('woff2');font-weight:200 800}
body{margin:0;width:1200px;height:630px;display:flex;font-family:J,system-ui,sans-serif;background:#07140f;color:#eafff4;overflow:hidden;position:relative}
body:before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.09) 1.3px,transparent 1.3px);background-size:24px 24px}
.l{position:relative;width:700px;padding:64px 60px;display:flex;flex-direction:column;justify-content:center;gap:24px}
.b{display:flex;align-items:center;gap:18px}.lg{background:#fff;border-radius:22px;padding:12px;display:flex}
.n{font-size:34px;font-weight:800}.t{font-size:72px;line-height:1.02;font-weight:800;letter-spacing:-2px}.t span{color:#5be3a0}
.s{font-size:28px;color:#a9c7b8}.p{align-self:flex-start;background:#d93a3f;color:#fff;font-weight:800;font-size:24px;border-radius:999px;padding:10px 24px}
.r{flex:1;position:relative;padding:48px 48px 48px 0}.r img{width:100%%;height:100%%;object-fit:cover;border-radius:36px;box-shadow:0 30px 80px -30px #000}
.bar{position:absolute;left:0;right:0;top:0;height:6px;background:linear-gradient(90deg,#d93a3f 33%%,#12a05c 33%% 66%%,#e8b84a 66%%)}
.f{position:absolute;left:60px;bottom:22px;font-size:17px;color:#7f9c8e}</style></head><body><div class="bar"></div>
<div class="l"><div class="b"><div class="lg"><img src="logo.svg" width="76" height="62"></div><div class="n">Escola Ítalo</div></div>
<div class="t">Educação <span>para a vida</span></div><div class="s">Educação Infantil e Ensino Fundamental em Londrina</div>
<div class="p">Matrículas 2027</div></div><div class="r"><img src="file://%s"></div>
<div class="f">Modelo de demonstração por Daniel Matias · foto: Unsplash</div></body></html>""" % (FONT, os.path.join(ROOT, "assets/img/s/hero.webp"))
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
