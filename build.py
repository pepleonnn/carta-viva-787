#!/usr/bin/env python3
"""
Genera la web estàtica de 7vuit7 en català (arrel) i castellà (/es/).

  python3 build.py            -> carpeta dist/ llesta per pujar a GitHub Pages

Plantilles a src/pages/*.html. Dins el text:
  [[text en català||texto en castellano]]   tria l'idioma
  {R}    camí relatiu a l'arrel del lloc (per a assets/ i carta/)
  {L}    camí relatiu a l'arrel de l'idioma actual
  {ALT}  la mateixa pàgina en l'altre idioma
  {LANG} ca o es
  {> header} / {> footer}   inclou un parcial de src/partials/
Capçalera de cada plantilla (primeres línies, fins a una línia buida):
  path: matadepera/
  title: [[...||...]]
  desc: [[...||...]]
  nav: matadepera
"""
import re, shutil, pathlib, json
try:
    import minify_html
except ImportError:
    minify_html = None

DOMAIN = "https://www.787matadepera.cat"   # canvia-ho quan es decideixi el domini definitiu
import os as _os
DOMAIN = _os.environ.get("DOMAIN", DOMAIN).rstrip("/")   # DOMAIN=... per a una demo en un altre domini
BASE = _os.environ.get("BASE", "/")                      # BASE=/carpeta/ si es publica dins d'una carpeta (GitHub Pages)
DEMO = _os.environ.get("DEMO") == "1"                    # DEMO=1: cap pàgina s'indexa a Google
ROOT = pathlib.Path(__file__).parent
import os, datetime
TODAY = datetime.date.today().isoformat()
PREVIEW = os.environ.get("PREVIEW") == "1"   # vista prèvia a Claude: enllaços amb index.html explícit
SRC, DIST = ROOT / "src", ROOT / ("dist-preview" if PREVIEW else "dist")
LANGS = {"ca": "", "es": "es/"}

def pick(text, lang):
    i = 0 if lang == "ca" else 1
    return re.sub(r"\[\[(.*?)\|\|(.*?)\]\]", lambda m: m.group(i + 1), text, flags=re.S)

def rel(depth):
    return "../" * depth if depth else "./"

import subprocess
_carta_cache = {}
def carta_html(lang, R):
    key = (lang, R)
    if key not in _carta_cache:
        js = ("global.window={};require('./static/assets/data/menu.js');require('./static/assets/data/menu-en.js');"
              "const C=require('./static/assets/carta-render.js');"
              f"process.stdout.write(JSON.stringify([C.render(window.MENU,window.ALLERGENS,'{lang}',{{root:'{R}'}}),C.nav(window.MENU,'{lang}')]))")
        out = subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout
        _carta_cache[key] = json.loads(out)
    return _carta_cache[key]

PHOTOS = {"exterior": ([640, 1200, 1920], 3 / 4), "entrada": ([640, 1200, 1920], 3 / 4),
          "arros": ([640, 1200, 1920], 3 / 4), "llar": ([640, 1200, 1800], 4 / 3)}
# imatges de referència (Unsplash, llicència lliure): s'han de substituir per fotos pròpies del restaurant
for _n in ("brasa", "foc", "platets", "classics", "postres", "grups", "sala", "raco"):
    PHOTOS["ref-" + _n] = ([640], 853 / 640)
for _n in ("g-msala","g-tsala","g-brasa","g-arros","g-platets","g-postres"):
    PHOTOS[_n] = ([640, 1200], 4 / 3)
PHOTOS["g-grups"] = ([640, 1200], 2272 / 1817)
PHOTOS["g-brasah"] = ([640, 1200, 1920], 9 / 16)
def photo(m):
    """{ph:nom|sizes|alt|hero}  ->  <picture> responsiu (WebP + JPEG de reserva)"""
    name, sizes, alt, *mode = m.group(1).split("|")
    ws, r = PHOTOS[name]
    hero = bool(mode and mode[0] == "hero")
    dw = 1200 if 1200 in ws else ws[-1]
    ss = lambda ext: ", ".join(f"{{R}}assets/photos/{name}-{w}.{ext} {w}w" for w in ws)
    attrs = 'fetchpriority="high" decoding="async"' if hero else 'loading="lazy" decoding="async"'
    return (f'<picture><source type="image/webp" srcset="{ss("webp")}" sizes="{sizes}">'
            f'<img src="{{R}}assets/photos/{name}-{dw}.jpg" srcset="{ss("jpg")}" sizes="{sizes}" alt="{alt}" width="{dw}" height="{round(dw * r)}" {attrs}></picture>')
def preload(m):
    name, sizes = m.group(1).split("|")
    ws, _ = PHOTOS[name]
    ss = ", ".join(f"{{R}}assets/photos/{name}-{w}.webp {w}w" for w in ws)
    return f'<link rel="preload" as="image" type="image/webp" imagesrcset="{ss}" imagesizes="{sizes}" fetchpriority="high">'

CONTENT = ROOT / "content"
def _eur(v):
    return (f"{v:.2f}".replace(".", ",") if v != int(v) else str(int(v))) + " €"
def z_carta(venue, lang):
    data = json.loads((CONTENT / f"carta-{venue}.json").read_text())
    out = []
    for i, s in enumerate(data["sections"], 1):
        rows = []
        for it in s["items"]:
            unit = f'<small>/ {it["unit"][lang]}</small>' if it.get("unit") else ""
            extra = f'<small class="x">{it["extra"][lang]}</small>' if it.get("extra") else ""
            rows.append(f'<div class="z-d"><span>{it[lang]}{extra}</span><b>{_eur(it["price"])}{unit}</b></div>')
        note = f'<p class="z-cs-n">{s["note"][lang]}</p>' if s.get("note") else ""
        out.append(f'<section class="z-cs zw" id="{s["id"]}"><h2><i>{i:02d}</i>{s["name"][lang]}</h2><div>{note}{"".join(rows)}</div></section>')
    return "".join(out)
def z_cnav(venue, lang):
    data = json.loads((CONTENT / f"carta-{venue}.json").read_text())
    return "".join(f'<a href="#{s["id"]}">{s["name"][lang]}</a>' for s in data["sections"])
def z_menu(mid, lang):
    m = next(x for x in json.loads((CONTENT / "menus.json").read_text()) if x["id"] == mid)
    blocks = "".join(f'<div class="z-mu-b"><h3>{b["name"][lang]}</h3><ul>{"".join("<li>" + i[lang] + "</li>" for i in b["items"])}</ul></div>' for b in m["blocks"])
    day = f'<p class="z-mu-d">{m["day"][lang]}</p>' if m.get("day") else ""
    pp = {"ca": "per persona", "es": "por persona"}[lang]
    cta = {"ca": "Reservar aquest menú", "es": "Reservar este menú"}[lang]
    return (f'<article class="z-mu zw"><h2>{m["name"][lang]}</h2>{day}{blocks}'
            f'<div class="z-mu-p"><b>{_eur(m["price"])}<small>{pp}</small></b><p>{m["incl"][lang]}</p>'
            f'<a class="z-b" href="{{L}}reservar/">{cta}</a></div></article>')
def z_render(m, lang):
    return {"CARTA7": z_carta, "CNAV7": z_cnav, "MENU": z_menu}[m.group(1)](m.group(2), lang)

def build():
    if DIST.exists(): shutil.rmtree(DIST)
    shutil.copytree(ROOT / "static", DIST)
    partials = {p.stem: p.read_text() for p in (SRC / "partials").glob("*.html")}
    pages = []
    for f in sorted((SRC / "pages").glob("*.html")):
        head, body = f.read_text().split("\n\n", 1)
        meta = {k.strip(): v.strip() for k, _, v in (l.partition(":") for l in head.strip().splitlines())}
        pages.append((meta, body))
    sitemap = []
    for meta, body in pages:
        paths = {"ca": meta.get("path", ""), "es": meta.get("path_es", meta.get("path", ""))}
        is404 = meta.get("file") == "404.html"
        for lang, pre in LANGS.items():
            if is404 and lang != "ca": continue
            path = paths[lang]
            out_rel = pre + path
            depth = out_rel.count("/")
            R = BASE if is404 else rel(depth)
            L = R + pre if pre else R
            other = "es" if lang == "ca" else "ca"
            ALT = R + LANGS[other] + paths[other] if (LANGS[other] + paths[other]) else R
            html = body
            for _ in range(2):
                html = re.sub(r"\{> (\w+)\}", lambda m: partials[m.group(1)], html)
            nav = meta.get("nav", "")
            html = html.replace(f'data-nav="{nav}"', 'aria-current="page"') if nav else html
            url = DOMAIN + "/" + out_rel
            if meta.get("redirect"):
                html = html.replace("{TO}", meta["redirect"])
            alt_url = {k: DOMAIN + "/" + v + paths[k] for k, v in LANGS.items()}
            seo = "\n".join([
                f'<link rel="canonical" href="{url}">',
                f'<link rel="alternate" hreflang="ca" href="{alt_url["ca"]}">',
                f'<link rel="alternate" hreflang="es" href="{alt_url["es"]}">',
                f'<link rel="alternate" hreflang="x-default" href="{alt_url["ca"]}">',
                f'<meta property="og:url" content="{url}">',
                f'<meta property="og:image" content="{DOMAIN}/assets/img/og.jpg">',
                f'<meta property="og:locale" content="{"ca_ES" if lang == "ca" else "es_ES"}">',
            ])
            for mk, mv in meta.items():
                html = html.replace("{m:" + mk + "}", mv)
            html = re.sub(r"\{m:\w+\}", "", html)
            html = (html.replace("{SEO}", seo)
                        .replace("{TITLE}", meta["title"]).replace("{DESC}", meta["desc"]))
            if meta.get("robots") or DEMO:
                html = html.replace("<title>", f'<meta name="robots" content="{meta.get("robots") or "noindex"}">\n<title>', 1)
            html = pick(html, lang)
            html = re.sub(r"\{(CARTA7|CNAV7|MENU):([\w-]+)\}", lambda m: z_render(m, lang), html)
            html = re.sub(r"\{ph:(.*?)\}", photo, html, flags=re.S)
            html = re.sub(r"\{preload:(.*?)\}", preload, html)
            if "{CARTA}" in html:
                ch, nv = carta_html(lang, R)
                html = html.replace("{CARTA}", ch).replace("{CNAV}", nv)
            SELF = R + out_rel if out_rel else R
            html = (html.replace("{SELF}", SELF).replace("{R}", R).replace("{L}", L).replace("{ALT}", ALT)
                        .replace("{LANG}", lang).replace("{DOMAIN}", DOMAIN))
            dest = DIST / "404.html" if is404 else DIST / out_rel / "index.html"
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(html)
            if meta.get("sitemap", "yes") == "yes" and not meta.get("robots"):
                sitemap.append(url)
    (DIST / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod></url>\n" for u in sitemap) + "</urlset>\n")
    (DIST / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {DOMAIN}/sitemap.xml\n")
    (DIST / ".nojekyll").write_text("")
    # CSS en línia: cap full d'estil bloquejant (la pàgina pinta amb la primera resposta)
    fonts_css = (DIST / "assets" / "fonts.css").read_text()
    def inline(html, prefix):
        def rep(m):
            href = m.group(1).split("?")[0]
            if href.endswith("fonts.css"):
                css = fonts_css.replace("url(fonts/", f"url({prefix}assets/fonts/")
            elif href.endswith(".css") and "/assets/" in "/" + href:
                css = ((DIST / href[len(BASE):]) if href.startswith(BASE) else (DIST / href.lstrip("/")) if href.startswith("/") else (DIST / html_dir / href)).resolve().read_text().replace("url(img/", f"url({prefix}assets/img/")
            else:
                css = (m.group(1) and (DIST / html_dir / href).resolve().read_text())
            return f"<style>{css}</style>"
        return re.sub(r'<link rel="stylesheet" href="([^"]+)">', rep, html)
    for f in list(DIST.rglob("index.html")) + [DIST / "404.html"]:
        if not f.exists(): continue
        html_dir = f.parent.relative_to(DIST)
        depth = len(html_dir.parts)
        prefix = BASE if f.name == "404.html" else ("../" * depth if depth else "./")
        f.write_text(inline(f.read_text(), prefix))
    if PREVIEW:
        def fixu(m):
            a, u = m.group(1), m.group(2)
            last = u.split("?")[0].split("#")[0].rstrip("/").split("/")[-1]
            if u.startswith(("http", "mailto", "tel", "#", "data:")) or "." in last and last not in ("", ".", ".."):
                return m.group(0)
            u = re.sub(r"^((?:\.\./|\./)*)([^?#]*?)/?(\?|#|$)", lambda k: k.group(1) + (k.group(2) + "/" if k.group(2) else "") + "index.html" + k.group(3), u, count=1)
            return f'{a}="{u}"'
        for f in DIST.rglob("*.html"):
            f.write_text(re.sub(r'(href|data-src|data-u-[a-z]+)="([^"]*)"', fixu, f.read_text()))
    if minify_html:   # web més lleugera: HTML, CSS i JS minificats
        for f in DIST.rglob("*"):
            if f.suffix in (".html", ".css", ".js"):
                src = f.read_text()
                if f.suffix == ".html":
                    out = minify_html.minify(src, minify_css=True, minify_js=True, keep_closing_tags=True, keep_html_and_head_opening_tags=True)
                elif f.suffix == ".css":
                    out = minify_html.minify(f"<style>{src}</style>", minify_css=True)[7:-8]
                else:
                    out = minify_html.minify(f"<script>{src}</script>", minify_js=True)[8:-9]
                f.write_text(out)
    print("ok:", len(sitemap), "urls")

if __name__ == "__main__":
    build()
