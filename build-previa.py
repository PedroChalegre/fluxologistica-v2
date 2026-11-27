#!/usr/bin/env python3
"""Gera fluxo-previa.html: versão autocontida (CSS, JS, fontes e imagens embutidos)
para abrir em qualquer lugar sem servidor (inclusive em visualizadores com sandbox)."""
import base64, mimetypes, os, re

ROOT = os.path.dirname(os.path.abspath(__file__))
html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
css  = open(os.path.join(ROOT, 'css/styles.css'), encoding='utf-8').read()
css_v2 = open(os.path.join(ROOT, 'css/v2.css'), encoding='utf-8').read()
js   = open(os.path.join(ROOT, 'js/main.js'), encoding='utf-8').read()
js_v2 = open(os.path.join(ROOT, 'js/v2.js'), encoding='utf-8').read()
js_municipios = open(os.path.join(ROOT, 'js/municipios.js'), encoding='utf-8').read()

def data_uri(path):
    mime = mimetypes.guess_type(path)[0] or 'application/octet-stream'
    with open(path, 'rb') as f:
        return f'data:{mime};base64,' + base64.b64encode(f.read()).decode()

# 1) fontes -> data URI (apenas subset latin, suficiente para pt-BR)
def repl_font(m):
    rel, url = m.group(1), m.group(2)
    if 'latin-ext' in url:
        return ''  # remove blocos latin-ext
    p = os.path.normpath(os.path.join(ROOT, 'css', url))
    if not os.path.exists(p):
        return ''
    block = m.group(0)
    return block.replace(url, data_uri(p)), 
# reescreve removendo blocos latin-ext antes de embutir
parts = re.split(r'(/\* [^*]+ \*/\s*@font-face \{[^}]*\})', css)
novo_css = []
for part in parts:
    if '@font-face' in part:
        if 'latin-ext' in part:
            continue
        url = re.search(r'url\(([^)]+)\)', part).group(1)
        p = os.path.normpath(os.path.join(ROOT, 'css', url))
        part = part.replace(url, data_uri(p))
    novo_css.append(part)
css_inline = ''.join(novo_css) + '\n' + css_v2
js = js_municipios + '\n' + js + '\n' + js_v2

# 2) imagens -> data URI (maior variante webp disponível até 1200px; logo e ícones em png)
def biggest_variant(base):
    cands = [f for f in os.listdir(os.path.join(ROOT, 'assets/img'))
             if f.startswith(base + '-') and f.endswith('.webp')]
    def w(f):
        m = re.search(r'-(\d+)\.webp$', f)
        return int(m.group(1)) if m else 0
    best = max([c for c in cands if w(c) <= 1200], key=w, default=None)
    return best or (sorted(cands, key=w)[-1] if cands else None)

def repl_picture(m):
    bloco = m.group(0)
    img = re.search(r'<img[^>]*>', bloco).group(0)
    src = re.search(r'src="assets/img/([\w\-.]+)"', img).group(1)
    base = re.sub(r'-\d+\.(jpg|png|webp)$', '', src)
    var = biggest_variant(base)
    target = f'assets/img/{var}' if var else f'assets/img/{src}'
    novo = re.sub(r'\s(srcset|sizes)="[^"]*"', '', img)
    novo = novo.replace(f'assets/img/{src}', data_uri(os.path.join(ROOT, target)))
    return novo

# --- imagens em <picture>: escolhe a variante mais adequada à visualização embutida ---
# (preview roda em telas grandes; 1200px padrão deixa o hero serrilhado, então
#  a hero recebe uma versão maior e as demais mantêm o limite de 1200px)
HERO_MAX = 1920

def repl_picture_hero(m):
    bloco = m.group(0)
    img = re.search(r'<img[^>]*>', bloco).group(0)
    src = re.search(r'src="assets/img/([\w\-.]+)"', img).group(1)
    base = re.sub(r'-\d+\.(jpg|png|webp)$', '', src)
    cands = [f for f in os.listdir(os.path.join(ROOT, 'assets/img'))
             if f.startswith(base + '-') and f.endswith('.webp')]
    def w(f):
        mm = re.search(r'-(\d+)\.webp$', f)
        return int(mm.group(1)) if mm else 0
    best = max([c for c in cands if w(c) <= HERO_MAX], key=w, default=None)
    novo = re.sub(r'\s(srcset|sizes)="[^"]*"', '', img)
    novo = novo.replace(f'assets/img/{src}', data_uri(os.path.join(ROOT, 'assets/img', best)))
    return novo

# primeiro a hero (a que contém 'hero-truck'), depois as demais
html = re.sub(r'<picture>(?:(?!</picture>).)*hero-truck(?:(?!</picture>).)*</picture>',
              repl_picture_hero, html, flags=re.S)
html = re.sub(r'<picture>.*?</picture>', repl_picture, html, flags=re.S)

# imgs fora de <picture> (logo, favicon no HTML)
for m in set(re.findall(r'src="(assets/img/(?!hero-video)[\w\-.]+)"', html)):
    html = html.replace(m, data_uri(os.path.join(ROOT, m)))

# vídeo do hero -> data URI (a prévia usa a variante 720p em todas as telas)
video_data = data_uri(os.path.join(ROOT, 'assets/img/hero-video-720.mp4'))
html = re.sub(
    r'(?:<source src="assets/img/hero-video[^"]+"[^>]*>\s*)+',
    lambda m: '<source src="' + video_data + '" type="video/mp4">',
    html
)
# poster do vídeo
for m in set(re.findall(r'poster="(assets/img/hero-video[^"]+)"', html)):
    html = html.replace(m, data_uri(os.path.join(ROOT, m)))

# 3) CSS + JS inline
html = re.sub(r'<link rel="stylesheet" href="css/styles\.css(?:\?[^\"]*)?">',
              lambda m: '<style>\n' + css_inline + '\n</style>', html)
html = re.sub(r'<script src="js/main\.js(?:\?[^"]*)?" defer></script>',
              lambda m: '<script>\n' + js + '\n</script>', html)
html = re.sub(r'<script src="js/municipios\.js(?:\?[^"]*)?" defer></script>\n?', '', html)
html = re.sub(r'<link rel="stylesheet" href="css/v2\.css(?:\?[^"]*)?">\n?', '', html)
html = re.sub(r'<script src="js/v2\.js(?:\?[^"]*)?" defer></script>\n?', '', html)
# remove preloads (não fazem sentido com data URI)
html = re.sub(r'<link rel="preload"[^>]*>\n?', '', html)
html = re.sub(r'<link rel="icon"[^>]*>\n?', '', html)
html = re.sub(r'<link rel="apple-touch-icon"[^>]*>\n?', '', html)

open(os.path.join(ROOT, 'fluxo-previa.html'), 'w', encoding='utf-8').write(html)
print('fluxo-previa.html:', round(len(html)/1024/1024, 2), 'MB')
