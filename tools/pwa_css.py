"""Pravi css/pwa-app.css: pravi CSS AgriX Mobile aplikacije, ogranicen na .pwa.

Sajt prikazuje ekrane telefona (video, slike na -r stranama) sa ISTIM stilom
koji koristi aplikacija, pa izgled prati program po konstrukciji, a ne po
proceni. Izvor je src/styles/ repoa otkupapp-pwa (grana main).

Svako pravilo dobija prefiks `.pwa `; :root, html i body postaju `.pwa`, pa
nista ne curi u stil sajta. Jedinice vh postaju udeo visine telefona
(--pvh = 1% visine ekrana telefona), jer prikaz nije ceo prozor.
@media po sirini se resava unapred za ekran telefona (PHONE_W): uslov koji
vazi se razmota, a koji ne vazi se brise -- telefon u videu i na strani ne sme
da dobije raspored za siroki ekran samo zato sto je prozor sajta sirok.
@keyframes dobijaju prefiks pwa-, da se ne sudare sa animacijama sajta.

Upotreba (iz root-a AgriX repoa):
    python tools/pwa_css.py ../otkupapp-pwa [ref]
"""
import re
import subprocess
import sys

FILES = ['base', 'layout', 'components', 'components_v2', 'features-otkup',
         'features-vozac', 'features-management', 'features-kooperant']
SCOPE = '.pwa'
PHONE_W = 380

RE_WIDTH = re.compile(r'\(\s*(min|max)-width\s*:\s*(\d+)px\s*\)')
RE_MEDIA_WORDS = re.compile(r'\b(only|screen|all|and)\b')
RE_KEYFRAMES_HEAD = re.compile(r'(keyframes\s+)([\w-]+)')
RE_KEYFRAMES_NAME = re.compile(r'@(?:-webkit-)?keyframes\s+([\w-]+)')
RE_ANIMATION = re.compile(r'(animation(?:-name)?\s*:)([^;}]*)')
RE_VH = re.compile(r'(\d*\.?\d+)\s*(dvh|svh|lvh|vh)\b')


def strip_comments(css):
    return re.sub(r'/\*.*?\*/', '', css, flags=re.S)


def split_top(sel):
    """Deli listu selektora po zarezima van zagrada."""
    out, depth, cur = [], 0, ''
    for ch in sel:
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ',' and depth == 0:
            out.append(cur)
            cur = ''
        else:
            cur += ch
    out.append(cur)
    return [s.strip() for s in out if s.strip()]


def scope_one(s):
    m = re.match(r'^(:root|html|body)\b', s)
    if m:
        rest = s[m.end():]
        rest = re.sub(r'^\s+body\b', '', rest)     # "html body ..." -> ".pwa ..."
        return SCOPE + rest
    return SCOPE + ' ' + s


def media_ok(q):
    """True/False za upite samo po sirini (za PHONE_W), None kad nije takav."""
    res = []
    for p in (x.strip() for x in q.split(',')):
        conds = RE_WIDTH.findall(p)
        rest = RE_MEDIA_WORDS.sub('', RE_WIDTH.sub('', p)).strip()
        if rest or not conds:
            return None
        res.append(all((PHONE_W >= int(v)) if k == 'min' else (PHONE_W <= int(v)) for k, v in conds))
    return any(res)


def scope_block(css):
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            break
        head = css[i:j].strip()
        depth, k = 1, j + 1                         # kraj bloka, uz ugnjezdene zagrade
        while k < n and depth:
            if css[k] == '{':
                depth += 1
            elif css[k] == '}':
                depth -= 1
            k += 1
        body = css[j + 1:k - 1]
        if head.startswith('@'):
            name = head.split()[0].lower()
            if name == '@media':
                ok = media_ok(head[6:])
                if ok is True:
                    out.append(scope_block(body))
                elif ok is None:
                    out.append(head + '{' + scope_block(body) + '}')
            elif name in ('@supports', '@container', '@layer'):
                out.append(head + '{' + scope_block(body) + '}')
            elif name == '@font-face':
                pass
            elif name.endswith('keyframes'):
                out.append(RE_KEYFRAMES_HEAD.sub(lambda m: m.group(1) + 'pwa-' + m.group(2), head)
                           + '{' + body.strip() + '}')
            else:
                out.append(head + '{' + body.strip() + '}')
        elif head:
            sel = ','.join(scope_one(s) for s in split_top(head))
            out.append(sel + '{' + body.strip() + '}')
        i = k
    return '\n'.join(out)


def keyframe_refs(css, names):
    pats = [(re.compile(r'(?<![\w-])' + re.escape(n) + r'(?![\w-])'), 'pwa-' + n)
            for n in sorted(names, key=len, reverse=True)]

    def fix(m):
        val = m.group(2)
        for rx, new in pats:
            val = rx.sub(new, val)
        return m.group(1) + val
    return RE_ANIMATION.sub(fix, css)


def vh(css):
    return RE_VH.sub(lambda m: 'calc(var(--pvh,8px)*%s)' % m.group(1), css)


def main():
    repo = sys.argv[1] if len(sys.argv) > 1 else '../otkupapp-pwa'
    ref = sys.argv[2] if len(sys.argv) > 2 else 'origin/main'
    sha = subprocess.check_output(['git', '-C', repo, 'rev-parse', '--short', ref], text=True).strip()
    parts, names = [], set()
    for f in FILES:
        src = subprocess.check_output(['git', '-C', repo, 'show', '%s:src/styles/%s.css' % (ref, f)],
                                      text=True, encoding='utf-8')
        src = strip_comments(src)
        names.update(RE_KEYFRAMES_NAME.findall(src))
        parts.append('/* ---- %s.css ---- */\n' % f + scope_block(vh(src)))
    head = ('/* GENERISANO -- ne menjati rucno. tools/pwa_css.py iz otkupapp-pwa %s\n'
            '   (src/styles: %s). Pravila su ogranicena na .pwa. */\n' % (sha, ', '.join(FILES)))
    with open('css/pwa-app.css', 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(head + keyframe_refs('\n'.join(parts), names) + '\n')
    print('css/pwa-app.css iz', sha, '- keyframes:', len(names))


if __name__ == '__main__':
    main()
