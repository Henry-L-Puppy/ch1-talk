#!/usr/bin/env python3
"""questions.md (Part B) -> src/js/questions.js"""
import re, json, sys, os
here = os.path.dirname(os.path.abspath(__file__))
md = open(os.path.join(here, 'questions.md'), encoding='utf-8').read()
part = md.split('# PART B', 1)[1]
blocks = re.split(r'\n### ', part)[1:]
TYPES = {'TF': 'True or False', 'MCQ': 'Multiple Choice', 'BF': 'Blank Filling', 'TE': 'Term Explanation', 'ESSAY': 'Essay Question'}

def inl(s):
    s = re.sub(r'"([^"]*)"', '\u201c\\1\u201d', s)
    s = s.replace("'", '\u2019')
    s = s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'\*(.+?)\*', r'<i>\1</i>', s)
    return s

out = {}
order = []
for b in blocks:
    lines = b.strip('\n').split('\n')
    m = re.match(r'(\d+) · (\w+) \[(\w+)\] · (.+)', lines[0])
    if not m:
        continue
    n, qid, src, sec = m.groups()
    typ = re.match(r'[A-Z]+', qid).group(0)
    q = dict(n=int(n), id=qid, type=typ, typeName=TYPES[typ], num=qid[len(typ):], src=src, sec=sec,
             stem='', dlg=[], opts=[], answer='', alist=[], expl='')
    cur = None
    for ln in lines[1:]:
        if not ln.strip() or ln.startswith('---'):
            continue
        mm = re.match(r'\*\*(Statement|Question|Term|Answer|Explanation):\*\*\s*(.*)', ln)
        if mm:
            key, val = mm.groups()
            cur = key
            if key in ('Statement', 'Question', 'Term'):
                q['stem'] = inl(val); q['stemKind'] = key
            elif key == 'Answer':
                q['answer'] = inl(val)
            else:
                q['expl'] = inl(val)
            continue
        if re.match(r'^A\.\s', ln):
            q['opts'] = [inl(x.strip()) for x in re.split(r'\s+(?=[B-D]\.\s)', ln)]
            q['opts'] = [re.sub(r'^[A-D]\.\s*', '', o) for o in q['opts']]
            continue
        if ln.startswith('— '):
            q['dlg'].append(inl(ln)); continue
        if ln.startswith('- ') and cur == 'Answer':
            q['alist'].append(inl(ln[2:])); continue
        if cur == 'Explanation':
            q['expl'] += ' ' + inl(ln)
        elif cur == 'Answer':
            q['answer'] += ' ' + inl(ln)
    out[qid] = q
    order.append(qid)

zx = json.load(open(os.path.join(here, 'explain_zh.json'), encoding='utf-8'))
for k, q in out.items():
    q['zx'] = zx.get(k, '')
js = '/* 由 gen_questions.py 从 questions.md 生成，请改 md 后重新生成 */\nwindow.QUESTIONS = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\nwindow.QORDER = ' + json.dumps(order) + ';\n'
open(os.path.join(here, 'src/js/questions.js'), 'w', encoding='utf-8').write(js)
print(len(out), 'questions:', ' '.join(order))
