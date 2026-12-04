# Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
# Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE.
"""Builds the static pages for the Escola Ítalo demo site (pt-BR).
Run from the repo root:  python3 _src/build.py
Templates live in _src/templates/, content in _src/data/*.json.  Never hand-edit the generated index.html files."""
import os, re, json, shutil, hashlib, urllib.parse
from jinja2 import Environment, FileSystemLoader

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT_DIR = os.path.dirname(HERE)
DATA = os.path.join(HERE, "data")
load = lambda n: json.load(open(os.path.join(DATA, n), encoding="utf8"))
S, A, FAQ = load("site.json"), load("activities.json"), load("faq.json")
P, SZ = load("photos.json"), load("photo-sizes.json")
BASE = S["base_url"]
PH = {p["id"]: p["alt"] for p in P["photos"]}
ACT_ALT = {
    "musica": "Educadora sentada no chão com crianças em uma atividade de música",
    "bale": "Turma de balé em fila, de collant rosa, em sala com piso emborrachado",
    "judo": "Duas crianças de kimono em um tatame, em aula de judô",
    "futebol": "Crianças jogando futebol em um gramado, com uniforme verde",
    "ingles": "Bandeira dos Estados Unidos, representando as aulas de inglês",
    "italiano": "Bandeira da Itália, representando as aulas de italiano",
}
env = Environment(loader=FileSystemLoader(os.path.join(HERE, "templates")), autoescape=False, keep_trailing_newline=True)
ICONS = open(os.path.join(HERE, "partials", "icons.svg"), encoding="utf8").read()
q = urllib.parse.quote
WA_TEXT = q("Olá! Vim pelo site e gostaria de mais informações.")
WA_VISIT = q("Olá! Gostaria de agendar uma visita na Escola Ítalo.")

# (template, output dir, ACTIVE nav key, <title>, meta description)
PAGES = [
    ("home.html", "", "home", "Educação Infantil e Ensino Fundamental em Londrina",
     "Escola de Educação Infantil e Ensino Fundamental em Londrina (PR), com proposta pedagógica inspirada na Rede Salesiana, valores cristãos e inglês e italiano desde cedo."),
    ("ensino.html", "ensino/", "ensino", "Níveis de ensino",
     "Educação Infantil (1 a 6 anos) e Ensino Fundamental (6 a 11 anos) na Escola Ítalo, com metodologia ativa, valores cristãos e atendimento em meio período, estendido ou integral."),
    ("atividades.html", "atividades/", "atividades", "Línguas e atividades",
     "Inglês e italiano desde cedo, música, balé, judô e futebol, em parceria com profissionais especializados."),
    ("estrutura.html", "estrutura/", "estrutura", "Estrutura e fotos",
     "Conheça a rotina, a alimentação, os horários e momentos do dia a dia na Escola Ítalo, em Londrina."),
    ("matriculas.html", "matriculas/", "matriculas", "Matrículas 2027",
     "Passo a passo da matrícula 2027, perguntas frequentes e formulário de pré-matrícula da Escola Ítalo."),
    ("ajuda.html", "ajuda/", "ajuda", "Central de dúvidas",
     "Perguntas frequentes da Escola Ítalo organizadas por assunto e por etapa de ensino, com pesquisa."),
    ("contato.html", "contato/", "contato", "Fale conosco",
     "Telefone, WhatsApp, e-mail e formulário de contato da Escola Ítalo. Agende uma visita."),
    ("area-dos-pais.html", "area-dos-pais/", "pais", "Área dos pais",
     "Comunicados, agenda, fotos e boletos em um só lugar, com acesso individual: a futura área dos pais da Escola Ítalo."),
    ("portal.html", "portal/", "portal", "Portal da escola",
     "Demonstração do portal da Escola Ítalo: Central de Comunicação com Instagram, Acervo seguro, Modelos da Escola e Painel da equipe."),
    ("portal-comunicacao.html", "portal/comunicacao/", "comunicacao", "Central de Comunicação",
     "Demonstração: agendar e publicar no Instagram com modelos da escola, e Acervo seguro com cópia de tudo no servidor da escola."),
    ("portal-modelos.html", "portal/modelos/", "modelos", "Modelos da Escola",
     "Demonstração: papel timbrado, apresentações, certificados, comunicados aos pais e modelos para WhatsApp, e-mail e Instagram."),
    ("portal-painel.html", "portal/painel/", "painel", "Painel da equipe",
     "Demonstração: como a equipe da escola edita textos, fotos e avisos do site sem precisar de programador."),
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
css = open(os.path.join(HERE, "css", "style.css"), encoding="utf8").read()
open(os.path.join(ROOT_DIR, "assets/css/style.css"), "w", encoding="utf8").write("/*! Copyright (c) 2026 Daniel Matias da Silva. Todos os direitos reservados. Ver LICENSE. */\n" + minify_css(css))
for f in ("app.js", "init.js"):
    shutil.copy(os.path.join(HERE, "js", f), os.path.join(ROOT_DIR, "assets/js", f))
VER = hashlib.md5((css + open(os.path.join(HERE, "js", "app.js"), encoding="utf8").read()).encode()).hexdigest()[:8]

def render(tpl, out, active, title, desc, root):
    ctx = dict(S=S, A=A, FAQ=FAQ, SZ=SZ, PH=PH, ACT_ALT=ACT_ALT, PHOTOS=P["photos"], ICONS=ICONS, BASE=BASE,
               ROOT=root, PATH=out, ACTIVE=active, title=title, desc=desc, ldjson=ldjson(), WA_TEXT=WA_TEXT, WA_VISIT=WA_VISIT, VER=VER, MAP_SRC=MAP_SRC,
               HERO_PRELOAD="passeio" if tpl == "home.html" else "")
    html = env.get_template(tpl).render(**ctx)
    path = os.path.join(ROOT_DIR, out, "index.html") if tpl != "404.html" else os.path.join(ROOT_DIR, "404.html")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w", encoding="utf8").write(html)
    print("wrote", os.path.relpath(path, ROOT_DIR))

for tpl, out, active, title, desc in PAGES:
    render(tpl, out, active, title, desc, "../" * out.count("/"))
# GitHub Pages serves 404.html from any path, so it needs absolute asset links
render("404.html", "404.html", "", "Página não encontrada", "Página não encontrada neste protótipo.", BASE)

# Demo site: keep it out of search results (pages also carry <meta name="robots" content="noindex">)
open(os.path.join(ROOT_DIR, "robots.txt"), "w").write("User-agent: *\nAllow: /\n")
open(os.path.join(ROOT_DIR, ".nojekyll"), "w").write("")
print("wrote robots.txt")
