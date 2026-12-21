"""Genera assets/prizes/manifest.json, la lista de sw.js y CREDITS.md. Ejecutar: python tools/build_meta.py"""
import json, os, glob, io
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
keys = [os.path.basename(f)[:-5] for f in sorted(glob.glob('assets/prizes/*.webp'))]
json.dump({'prizes': keys, 'puzzle': os.path.exists('assets/games/puzzle.webp')}, open('assets/prizes/manifest.json', 'w'))
files = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'css/style.css', 'css/gift-reveal.css', 'vendor/gsap.min.js'] \
  + sorted(glob.glob('js/*.js') + glob.glob('js/games/*.js') + glob.glob('fonts/*.woff2') + glob.glob('assets/*.png') + glob.glob('assets/*.webp') + glob.glob('assets/prizes/*.webp') + glob.glob('assets/games/*.webp') + glob.glob('assets/intro/*.webp')) + ['assets/prizes/manifest.json']
files = [f.replace('\\', '/') for f in files]
sw = open('sw.template.js', encoding='utf-8').read().replace('/*FILES*/[]', json.dumps(files, indent=1))
import time
sw = sw.replace('__VERSION__', str(int(time.time())))
open('sw.js', 'w', encoding='utf-8').write(sw)
cred = ['# Créditos', '', 'Fotografías de producto con licencia libre (Wikimedia Commons, Pexels, Unsplash). Optimizadas a WebP.', '']
if os.path.exists('assets/credits.json'):
    for c in json.load(open('assets/credits.json', encoding='cp1252', errors='replace')):
        cred.append(f"- **{c.get('file')}** — {c.get('title','')} · {c.get('author','')} · {c.get('license','')} · {c.get('source_url','')}")
cred += ['', '## Código y recursos', '- GSAP (vendor/gsap.min.js) — GreenSock Standard License, uso gratuito.',
         '- Gift Reveal (animación del regalo en la ruleta): fancy-ui de RamaHerbin, MIT, vía 21st.dev.
- Fuentes: Bodoni Moda, Italiana y Outfit (SIL Open Font License) vía Google Fonts.',
         '- Música y efectos: generados en el navegador con WebAudio (sin archivos).',
         '- Ilustraciones vectoriales de respaldo: propias (js/art.js).']
open('CREDITS.md', 'w', encoding='utf-8').write('\n'.join(cred) + '\n')
print(len(files), 'archivos en caché;', len(keys), 'fotos')
