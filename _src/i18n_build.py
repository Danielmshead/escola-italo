# Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
# Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE.
"""Traduções PT -> EN/IT. Fonte: _src/i18n/strings-*.txt ("pt || en || it") e _src/i18n/patterns.json.
Usado pelo build para gerar as páginas públicas em /en/ e /it/ e os dicionários do navegador (assets/js/i18n-*.js)."""
import os, re, json, html as H
HERE = os.path.dirname(os.path.abspath(__file__))
LANGS = ("en", "it")
MONTHS = {"en": dict(jan="Jan", fev="Feb", mar="Mar", abr="Apr", mai="May", jun="Jun", jul="Jul", ago="Aug", set="Sep", out="Oct", nov="Nov", dez="Dec"),
          "it": dict(jan="gen", fev="feb", mar="mar", abr="apr", mai="mag", jun="giu", jul="lug", ago="ago", set="set", out="ott", nov="nov", dez="dic")}

def load():
    D = {l: {} for l in LANGS}
    for f in sorted(os.listdir(os.path.join(HERE, "i18n"))):
        if not f.endswith(".txt"): continue
        for n, line in enumerate(open(os.path.join(HERE, "i18n", f), encoding="utf8"), 1):
            line = line.rstrip("\n")
            if not line.strip() or line.startswith("#"): continue
            parts = [p.strip() for p in line.split(" || ")]
            if len(parts) != 3: raise SystemExit("i18n: %s:%d precisa de 3 colunas" % (f, n))
            for l, v in zip(LANGS, parts[1:]): D[l][parts[0]] = v
    P = json.load(open(os.path.join(HERE, "i18n", "patterns.json"), encoding="utf8"))
    return D, P

D, P = load()
PC = [(re.compile(p[0]), p[1], p[2]) for p in P]
MISSING = set()

def tr(s, l):
    if not s: return s
    d = D[l]
    if s in d: return d[s]
    m = re.match(r"^(\d{1,2}) de (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)(, (\d\d:\d\d))?$", s)
    if m:
        mo = MONTHS[l][m.group(2)]; day = str(int(m.group(1)))
        return (mo + " " + day if l == "en" else day + " " + mo) + (", " + m.group(4) if m.group(4) else "")
    for rx, en, it in PC:
        m = rx.match(s)
        if m:
            rep = en if l == "en" else it
            return re.sub(r"\$(\d)", lambda k: tr(m.group(int(k.group(1))) or "", l), rep)
    if s.startswith("· "): return "· " + tr(s[2:], l)
    if s.endswith(" ·"): return tr(s[:-2], l) + " ·"
    if " · " in s: return " · ".join(tr(x, l) for x in s.split(" · "))
    if re.search(r"[A-Za-zÀ-ú]{3}", s): MISSING.add(s)
    return s

def tr_keep(raw, l):
    t = re.sub(r"\s+", " ", raw).strip()
    if not t: return raw
    o = tr(t, l)
    if o == t: return raw
    return (" " if raw[:1].isspace() else "") + o + (" " if raw[-1:].isspace() else "")

ATTR_RX = re.compile(r'\s(aria-label|placeholder|title|alt|data-l|content)="([^"]*)"')
def translate_html(doc, l):
    """Traduz nós de texto e atributos visíveis de uma página pronta (fora de script/style/svg)."""
    out, skip = [], 0
    for tok in re.split(r"(<!--.*?-->|<[^>]+>)", doc, flags=re.S):
        if tok.startswith("<!--"): out.append(tok); continue
        if tok.startswith("<"):
            low = tok.lower()
            m = re.match(r"</?\s*([a-z0-9-]+)", low)
            name = m.group(1) if m else ""
            if name in ("script", "style", "svg", "code"):
                if low.startswith("</"): skip = max(0, skip - 1)
                elif not low.endswith("/>"): skip += 1
                out.append(tok); continue
            if not skip and not low.startswith("</") and not low.startswith("<!"):
                def fix(mm):
                    a, v = mm.group(1), mm.group(2)
                    if a == "content" and not re.search(r'(name="description"|property="og:(title|description|site_name)")', tok): return mm.group(0)
                    nv = tr_keep(H.unescape(v), l).strip()
                    return ' %s="%s"' % (a, H.escape(nv, quote=True)) if nv != H.unescape(v).strip() else mm.group(0)
                tok = ATTR_RX.sub(fix, tok)
            out.append(tok)
        else:
            if skip or not tok.strip(): out.append(tok); continue
            raw = H.unescape(tok)
            nv = tr_keep(raw, l)
            out.append(tok if nv == raw else H.escape(nv, quote=False))
    return "".join(out)

def js_dict(l):
    return "window.ItaloI18nDict=" + json.dumps({"lang": l, "d": D[l], "m": MONTHS[l], "p": [[p[0], p[1] if l == "en" else p[2]] for p in P]},
                                                ensure_ascii=False, separators=(",", ":")) + ";if(window.ItaloI18nReady)window.ItaloI18nReady();\n"
