css = open('src/style.css').read(); js = ''.join(open(f'src/{f}.js').read() + '\n' for f in ('a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10', 'a11', 'a12', 'a13', 'a14', 'a15', 'a16'))
import re
# Display's text size: every length in the styles over 3px is multiplied by --fs, so text, buttons, boxes and bars grow together; hairlines and outlines stay as they are.
scale = lambda m: m.group(0) if float(m.group(1)) <= 3 else f'calc({m.group(1)}px*var(--fs))'
css = re.sub(r'(?<![\w.#-])(\d*\.?\d+)px', scale, css)
js = re.sub(r'font-size:(\d+)px', r'font-size:calc(\1px*var(--fs))', js)
css += '''@font-face{font-family:"OpenDyslexic";font-weight:400;font-style:normal;font-display:swap;src:url(fonts/opendyslexic-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"OpenDyslexic";font-weight:700;font-style:normal;font-display:swap;src:url(fonts/opendyslexic-latin-700-normal.woff2) format("woff2")}
'''
import json
meta = json.dumps({**json.load(open('data/meta.json')), **json.load(open('data/extra.json')), **json.load(open('data/extra2.json')), **json.load(open('data/extra3.json')), **json.load(open('data/extra4.json')), **json.load(open('data/extra5.json')), **json.load(open('data/extra6.json')), **json.load(open('data/extra7.json')), **json.load(open('data/extra8.json')), **json.load(open('data/extra9.json'))}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
assert js.count("fetch('data/meta.json').then(r => r.json())") == 1
js = 'const META_INLINE = ' + meta + ';\n' + js.replace("fetch('data/meta.json').then(r => r.json())", 'Promise.resolve(META_INLINE)')
qr = open('src/qr.js').read().replace('</', '<\\/')
html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>Plant record: working test of the redesign</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Lexend:wght@400;700&family=Spectral:ital,wght@0,600;1,400&display=swap" rel="stylesheet">
<style>
{css}</style>
</head>
<body>
<div id="app"><p class="loading">Loading the test record…</p></div>
<dialog id="dlg"></dialog>
<div id="toast" role="status" aria-live="polite"></div>
<div id="test"></div>
<script>
{qr}</script>
<script>
{js}</script>
</body>
</html>
'''
open('index.html', 'w').write(html); print(len(html))
