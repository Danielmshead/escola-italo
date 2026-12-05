# Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
# Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE.
"""Builds the static pages for the Escola Ítalo demo site (pt-BR).
Run from the repo root:  python3 _src/build.py
Templates live in _src/templates/, content in _src/data/*.json.  Never hand-edit the generated index.html files."""
import os, re, json, shutil, hashlib, urllib.parse, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import i18n_build as I18N
from jinja2 import Environment, FileSystemLoader

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT_DIR = os.path.dirname(HERE)
DATA = os.path.join(HERE, "data")
load = lambda n: json.load(open(os.path.join(DATA, n), encoding="utf8"))
S, A, FAQ = load("site.json"), load("activities.json"), load("faq.json")
SZ = load("stock-sizes.json")
BASE = S["base_url"]
env = Environment(loader=FileSystemLoader(os.path.join(HERE, "templates")), autoescape=False, keep_trailing_newline=True)
ICONS = open(os.path.join(HERE, "partials", "icons.svg"), encoding="utf8").read()
q = urllib.parse.quote
WA_TEXT = q("Olá! Vim pelo site e gostaria de mais informações.")
WA_VISIT = q("Olá! Gostaria de agendar uma visita na Escola Ítalo.")

# (template, output dir, ACTIVE nav key, <title>, meta description)
PAGES = [
    ("home.html", "", "home", "Educação Infantil e Ensino Fundamental em Londrina",
     "Escola de Educação Infantil e Ensino Fundamental em Londrina (PR), com valores cristãos, metodologia ativa e inglês e italiano desde cedo."),
    ("ensino.html", "ensino/", "ensino", "Etapas de ensino",
     "Educação Infantil (1 a 6 anos) e Ensino Fundamental (6 a 11 anos) na Escola Ítalo, em meio período, estendido ou integral."),
    ("atividades.html", "atividades/", "atividades", "Línguas e atividades",
     "Inglês e italiano desde cedo, música, balé, judô e futebol."),
    ("matriculas.html", "matriculas/", "matriculas", "Matrículas 2027",
     "Passo a passo da matrícula 2027, dúvidas frequentes e pré-matrícula online da Escola Ítalo."),
    ("ajuda.html", "ajuda/", "ajuda", "Central de dúvidas",
     "Perguntas frequentes da Escola Ítalo, com busca e filtro por assunto."),
    ("contato.html", "contato/", "contato", "Fale com a escola",
     "Telefone, WhatsApp, e-mail e agendamento de visita da Escola Ítalo."),
    ("entrar.html", "entrar/", "entrar", "Entrar no portal",
     "Portal da Escola Ítalo (demonstração): acesso das famílias e da equipe da escola."),
    ("app.html", "app/", "app", "Portal",
     "Portal da Escola Ítalo (demonstração com dados de exemplo)."),
]

def ldjson():
    return json.dumps({
        "@context": "https://schema.org", "@type": "School", "name": S["name"],
        "description": "Educação Infantil e Ensino Fundamental em Londrina (PR).",
        "url": BASE, "telephone": S["phone_tel"], "email": S["email"],
        "address": {"@type": "PostalAddress", "streetAddress": "R. Dep. Fernando Ferrari, 506", "addressLocality": "Londrina",
                    "addressRegion": "PR", "postalCode": "86062-030", "addressCountry": "BR"},
        "geo": {"@type": "GeoCoordinates", "latitude": S["geo"]["lat"], "longitude": S["geo"]["lon"]},
        "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "07:00", "closes": "18:30"}],
    }, ensure_ascii=False, indent=1)

GEO = S["geo"]
MAP_SRC = ("https://www.openstreetmap.org/export/embed.html?bbox=%s%%2C%s%%2C%s%%2C%s&amp;layer=mapnik&amp;marker=%s%%2C%s" %
           (GEO["lon"] - 0.004, GEO["lat"] - 0.0025, GEO["lon"] + 0.004, GEO["lat"] + 0.0025, GEO["lat"], GEO["lon"]))

# ---- assets: minify CSS, copy JS (sources live in _src/css and _src/js)
def minify_css(t):
    t = re.sub(r"/\*.*?\*/", "", t, flags=re.S)
    t = re.sub(r"\s+", " ", t)
    t = re.sub(r"\s*([{};,>])\s*", r"\1", t)
    t = re.sub(r":\s+", ":", t).replace(";}", "}")
    return t.strip()
for d in ("css", "js"):
    os.makedirs(os.path.join(ROOT_DIR, "assets", d), exist_ok=True)
HDR = "/*! Copyright (c) 2026 Daniel Matias da Silva. Todos os direitos reservados. Ver LICENSE. */\n"
CSS = {}
for f in ("site.css", "app.css"):
    CSS[f] = open(os.path.join(HERE, "css", f), encoding="utf8").read()
    open(os.path.join(ROOT_DIR, "assets/css", f), "w", encoding="utf8").write(HDR + minify_css(CSS[f]))
if os.path.exists(os.path.join(ROOT_DIR, "assets/css/style.css")): os.remove(os.path.join(ROOT_DIR, "assets/css/style.css"))
JS = ("init.js", "i18n.js", "site.js", "portal-data.js", "portal.js", "entrar.js", "season-data.js", "season.js")
for f in JS:
    shutil.copy(os.path.join(HERE, "js", f), os.path.join(ROOT_DIR, "assets/js", f))
VER = hashlib.md5(("".join(CSS.values()) + "".join(open(os.path.join(HERE, "js", f), encoding="utf8").read() for f in JS)).encode()).hexdigest()[:8]

PUBLIC = {"home.html", "ensino.html", "atividades.html", "matriculas.html", "ajuda.html", "contato.html"}
HTML_LANG = {"pt": "pt-BR", "en": "en", "it": "it"}
OG_LOCALE = {"pt": "pt_BR", "en": "en_US", "it": "it_IT"}

def render(tpl, out, active, title, desc, root, lang="pt"):
    public = tpl in PUBLIC
    pre = "" if lang == "pt" else lang + "/"
    aroot = root if lang == "pt" else "../" * (out.count("/") + 1)   # raiz dos assets
    if public:
        alt = {l: (aroot + ("" if l == "pt" else l + "/") + out) or "./" for l in ("pt", "en", "it")}
    else:
        alt = {l: "#" for l in ("pt", "en", "it")}
    ctx = dict(S=S, A=A, FAQ=FAQ, SZ=SZ, ICONS=ICONS, BASE=BASE, APP=(tpl == "app.html"),
               ROOT=aroot, LROOT=aroot + pre, PATH=out, LPATH=pre + out, ACTIVE=active, title=title, desc=desc, ldjson=ldjson(),
               WA_TEXT=WA_TEXT, WA_VISIT=WA_VISIT, VER=VER, MAP_SRC=MAP_SRC,
               HERO_PRELOAD="hero" if tpl == "home.html" else "",
               LANG=lang, HTML_LANG=HTML_LANG[lang], OG_LOCALE=OG_LOCALE[lang], ALT=alt,
               HREFLANG=public, I18N_MODE="static" if (public or tpl == "404.html") else "dynamic")
    html = env.get_template(tpl).render(**ctx)
    if lang != "pt": html = I18N.translate_html(html, lang)
    path = os.path.join(ROOT_DIR, pre, out, "index.html") if tpl != "404.html" else os.path.join(ROOT_DIR, "404.html")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w", encoding="utf8").write(html)
    print("wrote", os.path.relpath(path, ROOT_DIR))

for tpl, out, active, title, desc in PAGES:
    render(tpl, out, active, title, desc, "../" * out.count("/"))
    if tpl in PUBLIC:
        for l in I18N.LANGS: render(tpl, out, active, title, desc, "", l)
# GitHub Pages serves 404.html from any path, so it needs absolute asset links
render("404.html", "404.html", "", "Página não encontrada", "Página não encontrada neste protótipo.", BASE)

# dicionários do navegador (portal e textos criados por JavaScript)
for l in I18N.LANGS:
    open(os.path.join(ROOT_DIR, "assets/js", "i18n-%s.js" % l), "w", encoding="utf8").write(
        "/*! Copyright (c) 2026 Daniel Matias da Silva. Todos os direitos reservados. Ver LICENSE. Gerado por _src/build.py. */\n" + I18N.js_dict(l))
if I18N.MISSING:
    open(os.path.join(HERE, ".i18n-missing.txt"), "w", encoding="utf8").write("\n".join(sorted(I18N.MISSING)))
    print("i18n: %d textos sem tradução nas páginas públicas (veja _src/.i18n-missing.txt)" % len(I18N.MISSING))
# Demo site: keep it out of search results (pages also carry <meta name="robots" content="noindex">)
open(os.path.join(ROOT_DIR, "robots.txt"), "w").write("User-agent: *\nAllow: /\n")
open(os.path.join(ROOT_DIR, ".nojekyll"), "w").write("")
print("wrote robots.txt")
