"""Gradi ekrane telefona sajta iz snimaka prave AgriX Mobile aplikacije.

Snimak (tools/app-caps/<ime>.json) je vidljivi DOM aplikacije pokrenute
lokalno nad IZMISLJENIM sifarnicima, bez mreze: skripte i skrivene grane su
izbacene, vrednosti polja su upisane u atribute. Stil je css/pwa-app.css
(pravi CSS aplikacije, tools/pwa_css.py), pa ekran izgleda kao program jer
JESTE njegov markup i njegov stil.

Izlaz:
  app-r/<ime>.html   samostalan ekran 380x800 (iframe na -r stranama)
  <strana>.html      blok izmedju <!-- app:<ime> --> i <!-- /app:<ime> -->
                     dobija sveze markup tog snimka (video)

Upotreba (iz root-a AgriX repoa):
    python tools/app_screens.py
"""
import glob
import html
import json
import os
import re

CAPS = 'tools/app-caps'
OUT = 'app-r'
PAGES = ['video-mobile-r.html']
FONTS = ('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600'
         '&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap')
VER = '3'

# Aplikacija pise datum otkupnog lista kroz toLocaleDateString('sr-RS'), koji
# daje cirilicu, dok je sve ostalo latinica. Na sajtu se prikazuje latinicom.
MESECI = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust',
          'septembar', 'oktobar', 'novembar', 'decembar']
MESECI_CIR = ['јануар', 'фебруар', 'март', 'април', 'мај', 'јун', 'јул', 'август',
              'септембар', 'октобар', 'новембар', 'децембар']


# Isti snimak, drugi polozaj skrola: ime -> (snimak, scrollTop .pwa).
VARIJANTE = {
    'otkup-koop': ('otkup-puna', 380),
    'otkup-roba': ('otkup-puna', 780),
}

# Prozor koji se u aplikaciji pomera sam (ne cela strana): ime -> (id, scrollTop).
# Otkupni list je duzi od ekrana, a potpis kooperanta je na dnu.
UNUTRA = {
    'otkup-potpis': ('otkupniListModal', 9999),
}


def load(path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)


def body_html(cap, img_prefix):
    h = cap['html']
    h = re.sub(r'<!--.*?-->', '', h, flags=re.S)
    for cir, lat in zip(MESECI_CIR, MESECI):
        h = re.sub(r'(\d+\. )%s( \d{4})' % cir, r'\g<1>%s\g<2>' % lat, h)
    h = re.sub(r'\n\s*\n+', '\n', h)
    h = re.sub(r'(src|href)="(\./)?img/', lambda m: '%s="%simg/' % (m.group(1), img_prefix), h)
    return h.strip()


def device(cap, img_prefix, extra_cls=''):
    body = body_html(cap, img_prefix)
    if cap['name'] in UNUTRA:
        el, top = UNUTRA[cap['name']]
        mark = 'id="%s"' % el
        if body.count(mark) != 1:
            raise SystemExit('%s: nema jednog %s' % (cap['name'], mark))
        body = body.replace(mark, '%s data-inner-scroll="%d"' % (mark, top))
    attrs = dict(cap.get('body') or {})
    cls = ('pwa ' + attrs.pop('class', '')).strip()
    a = ''.join(' %s="%s"' % (k, html.escape(v, quote=True)) for k, v in attrs.items())
    scroll = cap.get('scroll', cap.get('scrollY', 0))
    return ('<div class="pwa-dev%s" data-app="%s"><div class="%s"%s data-scroll="%d">\n%s\n</div></div>'
            % ((' ' + extra_cls) if extra_cls else '', cap['name'], cls, a, scroll, body))


def page(cap):
    return ('<!DOCTYPE html>\n<html lang="sr-Latn">\n<head>\n<meta charset="UTF-8">\n'
            '<meta name="viewport" content="width=380">\n<meta name="robots" content="noindex, nofollow">\n'
            '<title>AgriX Mobile</title>\n'
            '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
            '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
            '<link href="%s" rel="stylesheet">\n'
            '<link rel="stylesheet" href="../css/pwa-app.css?v=%s">\n'
            '<link rel="stylesheet" href="../css/pwa-screen.css?v=%s">\n'
            '</head>\n<body class="pwa-host">\n%s\n'
            '<script src="../js/pwa-screen.js?v=%s"></script>\n</body>\n</html>\n'
            % (FONTS, VER, VER, device(cap, '../'), VER))


def main():
    caps = {}
    for p in sorted(glob.glob(os.path.join(CAPS, '*.json'))):
        c = load(p)
        caps[c['name']] = c
    for name, (base, scroll) in VARIJANTE.items():
        c = dict(caps[base], name=name, scroll=scroll)
        caps[name] = c
    os.makedirs(OUT, exist_ok=True)
    for name, c in caps.items():
        with open(os.path.join(OUT, name + '.html'), 'w', encoding='utf-8', newline='\n') as fh:
            fh.write(page(c))
    for pg in PAGES:
        if not os.path.exists(pg):
            continue
        with open(pg, encoding='utf-8') as fh:
            src = fh.read()

        def put(m):
            name, extra = m.group(1), (m.group(2) or '').strip()
            if name not in caps:
                raise SystemExit('%s: nema snimka %s' % (pg, name))
            return '<!-- app:%s%s -->\n%s\n<!-- /app:%s -->' % (
                name, (' ' + extra) if extra else '', device(caps[name], '', extra), name)
        new = re.sub(r'<!-- app:([\w-]+)((?: [\w-]+)*) -->.*?<!-- /app:\1 -->', put, src, flags=re.S)
        if new != src:
            with open(pg, 'w', encoding='utf-8', newline='\n') as fh:
                fh.write(new)
    print('ekrana:', len(caps), '->', OUT + '/')


if __name__ == '__main__':
    main()
