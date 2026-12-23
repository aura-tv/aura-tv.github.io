"""Construit les pages légales du site (public/*.html) à partir des textes validés de l'appli.

Source : G:/sublimetv/docs/legal/*.md (conditions du 13 novembre 2026, confidentialité du 23 décembre 2026).
Seule l'adresse de contact est remplacée par contact@mrdigitalsolutions.fr.
Usage : python outils/pages-legales.py
"""
import html
import os
import re

SOURCE = 'G:/sublimetv/docs/legal'
SORTIE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
CONTACT = 'contact@mrdigitalsolutions.fr'

PAGES = [
    ('conditions-fr.md', 'conditions.html', 'fr', 'conditions-en.html', 'English version'),
    ('confidentialite-fr.md', 'confidentialite.html', 'fr', 'privacy.html', 'English version'),
    ('conditions-en.md', 'conditions-en.html', 'en', 'conditions.html', 'Version française'),
    ('confidentialite-en.md', 'privacy.html', 'en', 'confidentialite.html', 'Version française'),
]

MODELE = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#05070d">
<link rel="icon" type="image/png" href="img/logo-160.png">
<style>
@font-face {{ font-family: "Bricolage"; font-weight: 600 800; font-display: swap; src: url(fonts/bricolage-latin.woff2) format("woff2-variations"); }}
@font-face {{ font-family: "Instrument"; font-weight: 400 700; font-display: swap; src: url(fonts/instrument-latin.woff2) format("woff2-variations"); }}
:root {{ color-scheme: dark; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; background: radial-gradient(70% 40% at 80% 0%, rgba(34,211,245,.12), transparent 70%), #05070d; color: #c9d3e3; font: 400 17px/1.7 "Instrument", system-ui, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }}
.cadre {{ width: min(820px, 100% - 40px); margin: 0 auto; padding: 32px 0 80px; }}
.haut {{ display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 48px; }}
.marque {{ display: flex; align-items: center; gap: 10px; color: #fff; text-decoration: none; font: 800 19px "Bricolage", system-ui, sans-serif; letter-spacing: .04em; }}
.marque img {{ width: 44px; height: auto; }}
.marque b {{ background: linear-gradient(100deg, #22d3f5, #2d7ff0); -webkit-background-clip: text; background-clip: text; color: transparent; }}
.haut nav {{ display: flex; gap: 10px; flex-wrap: wrap; }}
.haut nav a {{ color: #e9f1fc; text-decoration: none; font-weight: 600; font-size: 15px; padding: 9px 16px; border-radius: 999px; border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.04); }}
.haut nav a:hover {{ background: rgba(255,255,255,.1); }}
h1 {{ font: 800 clamp(32px, 5vw, 48px)/1.08 "Bricolage", system-ui, sans-serif; letter-spacing: -.03em; color: #fff; margin: 0 0 10px; text-wrap: balance; }}
.version {{ color: #8fa0b8; margin: 0 0 40px; }}
h2 {{ font: 700 22px/1.25 "Bricolage", system-ui, sans-serif; letter-spacing: -.015em; color: #fff; margin: 40px 0 12px; }}
p {{ margin: 0 0 14px; text-wrap: pretty; }}
a {{ color: #7fe3fa; }}
:focus-visible {{ outline: 2.5px solid #22d3f5; outline-offset: 3px; border-radius: 6px; }}
footer {{ margin-top: 56px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,.1); color: #8fa0b8; font-size: 15px; }}
</style>
</head>
<body>
<div class="cadre">
  <header class="haut">
    <a class="marque" href="./"><img src="img/logo-160.webp" alt="" width="44" height="31">AURA <b>TV</b></a>
    <nav><a href="{autre}">{autre_nom}</a><a href="./">{retour}</a></nav>
  </header>
  <main>
{corps}
  </main>
  <footer>© 2026 AURA TV · MR Digital Solutions · <a href="mailto:{contact}">{contact}</a></footer>
</div>
</body>
</html>
"""


def construire(md, lang):
    lignes = md.replace('\r', '').split('\n')
    titre, morceaux, para, premier = '', [], [], True

    def vider():
        if para:
            morceaux.append('    <p>' + html.escape(' '.join(para), quote=False) + '</p>')
            para.clear()

    for l in lignes:
        if l.startswith('# '):
            vider(); titre = l[2:].strip()
            morceaux.append('    <h1>' + html.escape(titre, quote=False) + '</h1>')
        elif l.startswith('## '):
            vider(); morceaux.append('    <h2>' + html.escape(l[3:].strip(), quote=False) + '</h2>')
        elif not l.strip():
            vider()
        else:
            para.append(l.strip())
    vider()
    # la première ligne après le titre (version du document) est mise en valeur discrètement
    for i, m in enumerate(morceaux):
        if m.startswith('    <p>'):
            morceaux[i] = m.replace('<p>', '<p class="version">', 1)
            break
    corps = '\n'.join(morceaux)
    corps = re.sub(re.escape(CONTACT), f'<a href="mailto:{CONTACT}">{CONTACT}</a>', corps)
    return titre, corps


for src, dest, lang, autre, autre_nom in PAGES:
    texte = open(os.path.join(SOURCE, src), encoding='utf-8').read()
    texte = texte.replace('mrdigitalsolutions.pro@gmail.com', CONTACT)
    titre, corps = construire(texte, lang)
    page = MODELE.format(lang=lang, titre=html.escape(titre), corps=corps, autre=autre, autre_nom=autre_nom,
                         retour='Retour au site' if lang == 'fr' else 'Back to the site', contact=CONTACT)
    open(os.path.join(SORTIE, dest), 'w', encoding='utf-8', newline='\n').write(page)
    print(dest, len(page), 'octets')
