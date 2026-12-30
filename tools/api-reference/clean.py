# Turns raw.json (Program.cs) into src/data/api-reference.json: drops the team's own notes from the comments
# (wiki and Figma numbers, dates, "proposal", "decided", names), then adds the texts of overrides.json.
# Usage: python clean.py raw.json overrides.json api-reference.json. Fails when a note is left.
import json, re, sys
raw, over, out = sys.argv[1:4]
T = json.load(open(raw, encoding='utf8'))
O = json.load(open(over, encoding='utf8'))
MON = r'(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d+'
NOTE = re.compile(r"\bwiki\b|\bproposals?\b|\bdecided\b|\bplaceholders?\b|" + MON + r"|\bNam\b|\bFigma\b|\bpage [A-D]\b|balance pass|Trait format|\bbrief\b|\bTODO\b|\bData spec\b|kit 1\.\d(?! (?:still|writes))|shape is a|stack every copy|many class gear per class", re.I)
KEEP = re.compile(r"kit 1\.[01]\b|of kit 1|first kit 1\.2|kit 1\.2 writes|early 1\.2")
def segs(inner):
    # Split a bracket at ", " and "; " outside quotes and links.
    parts, cur, q, d = [], '', False, 0
    i = 0
    while i < len(inner):
        c = inner[i]
        if c == '"': q = not q
        if c in '[(': d += 1
        if c in '])': d -= 1
        if not q and d == 0 and inner[i:i+2] in (', ', '; '):
            parts.append((cur, inner[i:i+2])); cur = ''; i += 2; continue
        cur += c; i += 1
    return parts + [(cur, '')]
def brackets(s):
    # Innermost brackets first is not needed: the notes are never nested.
    res, i = '', 0
    while i < len(s):
        if s[i] == '(':
            d, j = 1, i + 1
            while j < len(s) and d: d += (s[j] == '(') - (s[j] == ')'); j += 1
            inner = s[i+1:j-1]
            if NOTE.search(inner) and not KEEP.search(inner):
                kept = []
                for t, sep in segs(inner):
                    colon = re.match(r'(.*?): (.+)$', t)
                    if not NOTE.search(t): kept.append((t, sep))
                    elif colon and NOTE.search(colon[1]) and not NOTE.search(colon[2]): kept.append((colon[2], sep))
                body = ''.join(t + sep for t, sep in kept).strip(' ,;:')
                body = re.sub(r'^(?:was|names|widened|rows since|in the kit since)\b.*$', '', body)
                if body: res += '(' + body + ')'
                else: res = res.rstrip(' ')
            else: res += '(' + brackets(inner) + ')' if d == 0 else s[i:j]
            i = j
        else: res += s[i]; i += 1
    return res
def text(s, where):
    s = re.sub(r'\s*\[(?:Decided|Proposal|Open)\]', '', s)
    for a, b in O['replace']:
        if a in s: s = s.replace(a, b); used.add(a)
    s = brackets(s)
    s = re.sub(r'\s+([.,;:])(?=\s|$)', r'\1', s); s = re.sub(r'  +', ' ', s).strip()
    s = s.replace('extension point', 'way in').replace('Play test', 'Playtest')
    for part in re.split(r'(?<=[.;])\s', s):
        if NOTE.search(part) and not KEEP.search(part): left.append((where, part))
    return s
used, left = set(), []
def texts(l, w): return [x for x in (text(s, w) for s in l) if x and x != '*']
STD = {'Equals': 'True when both have the same values.', 'GetHashCode': 'A hash code from the values.', 'ToString': 'The value as text, for logs.', 'operator ==': 'True when both have the same values.', 'operator !=': 'True when the values differ.'}
types = []
for t in T:
    w = t['name']
    for k in ('summary', 'remarks'): t[k] = texts(t[k], w)
    for m in t['members']:
        mw = w + '.' + m['name']
        for k in ('summary', 'remarks', 'returns'): m[k] = texts(m[k], mw)
        for p in m['params']: p['text'] = texts(p['text'], mw)
        for x in m['exceptions']: x['text'] = texts(x['text'], mw)
        if not m['summary']:
            assert m['name'] in STD, mw
            m['summary'] = [STD[m['name']]]
        if m['kind'] == 'value':
            j = [re.search(r'\s*JSON: ([A-Za-z0-9_]+)\.?$', s) for s in m['summary']]
            if j and j[-1]: m['json'] = j[-1][1]; m['summary'][-1] = m['summary'][-1][:j[-1].start()].strip(); m['summary'] = [x for x in m['summary'] if x]
        for a, b in O['exampleFix']:
            if m.get('example'): m['example'] = m['example'].replace(a, b)
    del t['file']
    types.append(t)
by = {t['name']: t for t in types}
for name, o in O['types'].items():
    t = by[name]
    for k, v in o.items():
        if k == 'order': t['members'].sort(key=lambda m: v.index(m['name'])); continue
        if k != 'members': t[k] = v; continue
        for mn, mo in v.items():
            hit = [m for m in t['members'] if m['name'] == mn]
            assert hit, (name, mn)
            for m in hit:
                for k2, v2 in mo.items():
                    if k2 == 'params':
                        for p in m['params']: p['text'] = v2.get(p['name'], p['text'])
                    else: m[k2] = v2
for n, s in O['short'].items(): by[n]['short'] = s
# Nested types are shown on the page of the type they are in.
for t in [t for t in types if '.' in t['name']]:
    by[t['name'].split('.')[0]].setdefault('nested', []).append(t); types.remove(t)
for t in types:
    if 'short' not in t:
        plain = re.sub(r'\[\[[^|]*\|([^\]]*)\]\]', r'\1', t['summary'][0]).replace('`', '')
        t['short'] = re.split(r'(?<=[a-z0-9)"%…])\. (?=[A-Z])|: (?=[A-Z])', plain)[0].rstrip('.:') + '.'
# Empty lists and nulls are left out, to keep the file small.
def slim(o):
    if isinstance(o, list): return [slim(x) for x in o]
    if isinstance(o, dict): return {k: slim(v) for k, v in o.items() if v not in (None, [], '', False)}
    return o
doc = {'build': O['build'], 'assembly': 'RedMapleGS.TurnBased2DRPGKit', 'types': slim(types)}
json.dump(doc, open(out, 'w', encoding='utf8', newline='\n'), ensure_ascii=False, indent=1)
un = [a for a, _ in O['replace'] if a not in used]
print(len(types), 'types |', len(left), 'notes left |', len(un), 'unused rewrites')
for l in left: print('LEFT', *l)
for a in un: print('UNUSED', a)
sys.exit(1 if left or un else 0)
