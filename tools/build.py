#!/usr/bin/env python3
"""src/ -> dist/（上传仓库用）+ dist-single/第1章讲题_1.1-1.5.html（离线单文件）"""
import os, re, shutil, base64, mimetypes, subprocess
H = os.path.dirname(os.path.abspath(__file__))
SRC, DIST, SINGLE = H + '/src', H + '/dist', H + '/dist-single'
subprocess.run(['python3', H + '/gen_questions.py'], check=True)
subprocess.run(['python3', H + '/mkfont.py'], check=True, cwd=H)
if os.path.exists(DIST): shutil.rmtree(DIST)
shutil.copytree(SRC, DIST)
open(DIST + '/.nojekyll', 'w').close()
import hashlib
_ih = open(DIST + '/index.html', encoding='utf-8').read()
def _v(m):
    f = m.group(2); h = hashlib.md5(open(SRC + '/' + f, 'rb').read()).hexdigest()[:8]
    return m.group(1) + f + '?v=' + h + '"'
_ih = re.sub(r'((?:src|href)=")((?:js|vendor)/[^"?]+|style\.css)"', _v, _ih)
open(DIST + '/index.html', 'w', encoding='utf-8').write(_ih)
_q = _ih.replace('<title>第一章 1.1–1.5 · Invitations to Linguistics · 小组讲题</title>', '<title>第一章 1.1–1.5 · 题目讲解</title>').replace('<script src="js/data.js', '<script>window.TALK_MODE="q";</script><script src="js/data.js', 1)
open(DIST + '/questions.html', 'w', encoding='utf-8').write(_q)
shutil.copy(H + '/README.md', DIST + '/README.md')
# single file
def datauri(path):
    mt = mimetypes.guess_type(path)[0] or ('font/woff2' if path.endswith('woff2') else 'application/octet-stream')
    if path.endswith('.webp'): mt = 'image/webp'
    return 'data:%s;base64,%s' % (mt, base64.b64encode(open(path, 'rb').read()).decode())
html = open(SRC + '/index.html', encoding='utf-8').read()
css = open(SRC + '/style.css', encoding='utf-8').read()
css = re.sub(r'url\((assets/[^)]+)\)', lambda m: 'url(%s)' % datauri(SRC + '/' + m.group(1)), css)
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
def inl_js(m):
    return '<script>' + open(SRC + '/' + m.group(1), encoding='utf-8').read().replace('</script', '<\\/script') + '</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inl_js, html)
# plates are set from JS: embed a map
plates = {f[6:-5]: datauri(SRC + '/assets/img/' + f) for f in os.listdir(SRC + '/assets/img') if f.startswith('plate-')}
import json
html = html.replace('<script>(function () {', '<script>window.PLATE_DATA=' + json.dumps(plates) + ';</script><script>(function () {', 1)
os.makedirs(SINGLE, exist_ok=True)
out = SINGLE + '/第1章讲题_1.1-1.5_双屏遥控.html'
open(out, 'w', encoding='utf-8').write(html)
open(SINGLE + '/第1章_只有题目_1.1-1.5_双屏遥控.html', 'w', encoding='utf-8').write(html.replace('<script>', '<script>window.TALK_MODE="q";</script><script>', 1))
fh = open(SRC + '/functions.html', encoding='utf-8').read()
fh = re.sub(r'url\((assets/[^)]+)\)', lambda m: 'url(%s)' % datauri(SRC + '/' + m.group(1)), fh)
open(SINGLE + '/第1章_语言功能三栏对照.html', 'w', encoding='utf-8').write(fh)
print('dist ok; single', os.path.getsize(out) // 1024, 'KB')
