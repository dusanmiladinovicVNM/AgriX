"""Gradi repliku AgriX Desktop ljuske (frmOtkupUI) za sajt.

Raspored, boje i natpisi su iz otkupapp-pwa: modOtkupUI (C_* boje i *_H mere),
modUiScreens (meni), modPoruke (natpisi kolona, kartica, cipova i radnji) i
snimaka ekrana pravog programa. Podaci su IZMISLJENI i isti kao na ekranima
telefona (tools/app-caps): ista otkupna mesta, kooperanti i brojevi.

Svaki ekran je ceo prozor 1600x900 (.axd). Izlaz:
  app-r/desk.html          interaktivan prikaz za -r strane (meni menja ekran)
  video-desktop-r.html     blok <!-- desk:views --> ... <!-- /desk:views -->

Elementi sa data-h="ime" su kuke za video: stranica videa im dodeljuje
vreme (data-at, data-type, data-count...) pre pokretanja motora. Na
statickom prikazu ([data-old], .axd-pop, .axd-toast) se ne vide.

Upotreba (iz root-a AgriX repoa):
    python tools/desk_screens.py
"""
import html
import re

OUT = 'app-r/desk.html'
PAGES = ['video-desktop-r.html']
VER = '2'
DATUM = '14.07.2026'
FONTS = ('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap')


def e(s):
    return html.escape(str(s), quote=True)


# ── ikonice (tanka linija, kao Segoe MDL2 u programu) ───────────────────
P = {
    'note': '<rect x="4" y="3" width="13" height="18" rx="1"/><path d="M7.5 8h6M7.5 11.5h6M7.5 15h3.5"/><path d="m15 17 5-5 1.6 1.6-5 5H15z"/>',
    'library': '<path d="M4 4v16M8 4v16M12 5l4 15M17 4.5l3.5 15"/>',
    'undo': '<path d="M9 7 4.5 11 9 15"/><path d="M5 11h9a5 5 0 0 1 0 10h-3"/>',
    'refresh': '<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19.5 3.5V8H15"/>',
    'leaf': '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>',
    'card': '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M3 10h18M6.5 14.5h4"/>',
    'pdf': '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M8.5 16v-4h1.3a1.2 1.2 0 0 1 0 2.4H8.5"/>',
    'list': '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
    'calc': '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 7h8M8.5 11.5h.1M12 11.5h.1M15.5 11.5h.1M8.5 15h.1M12 15h.1M15.5 15v3"/>',
    'area': '<path d="M3 20h18"/><path d="M4 17l4.5-6 4 3.5L20 6v11z"/>',
    'report': '<path d="M6 3h12v18H6z"/><path d="M9 16v-3M12 16V9M15 16v-5"/>',
    'link': '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    'save': '<path d="M4 4h13l3 3v13H4z"/><path d="M8 4v5h7V4M7.5 20v-6h9v6"/>',
    'print': '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="1"/><path d="M7 14h10v7H7z"/>',
    'filter': '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
    'search': '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
    'expand': '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',
    'sync': '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    'savelocal': '<path d="M12 3v11M8 10.5l4 4 4-4"/><path d="M5 17v3h14v-3"/>',
    'openwin': '<path d="M14 4h6v6M20 4l-8 8"/><path d="M18 14v6H4V6h6"/>',
    'gear': '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5"/>',
    'cloud': '<path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18Z"/>',
    'check': '<path d="m4.5 12.5 4.5 4.5 10.5-10.5"/>',
    'copy': '<rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V4H4v12h4"/>',
    'back': '<path d="M10 5 3 12l7 7M3 12h18"/>',
    'people': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.8 3.2-5.5 6.5-5.5s5.7 1.7 6.5 5.5"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>',
    'tag': '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
    'package': '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
    'admin': '<rect x="3" y="4" width="13" height="10" rx="1"/><path d="M7 18h5"/><circle cx="17.5" cy="16.5" r="3.5"/><path d="m16.2 16.6 1 1 1.9-2"/>',
    'x': '<path d="m6 6 12 12M18 6 6 18"/>',
}


def ic(name):
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>' % P[name])


def h(name):
    return ' data-h="%s"' % name if name else ''


# ── vrednosti ───────────────────────────────────────────────────────────
class Swap:
    """Vrednost koja se u videu menja: stara pa nova (staticki: nova)."""

    def __init__(self, old, new):
        self.old, self.new = old, new


def val(v, hook=None):
    if isinstance(v, Swap):
        return ('<span class="axd-sw"><span class="axd-v" data-old%s>%s</span>'
                '<span class="axd-v"%s>%s</span></span>' % (
                    h(hook and hook + '-a'), e(v.old), h(hook and hook + '-b'), e(v.new)))
    return '<span class="axd-v"%s>%s</span>' % (h(hook), e(v))


def field(label, v='', kind='txt', unit='', hook=None, off=False, flex=1, pop=None, hit=None,
          copy=False, cls=''):
    """Polje ljuske: natpis iznad, okvir 28pt, jedinica desno (kg, kom)."""
    c = ['axd-in']
    if kind == 'cmb':
        c.append('is-cmb')
    if kind == 'num':
        c.append('is-num')
    if unit:
        c.append('has-u')
    if copy:
        c.append('has-copy')
    inner = '' if off else val(v, hook)
    if copy:
        inner += '<span class="axd-copy"%s>%s</span>' % (h(hook and hook + '-copy'), ic('copy'))
    if unit:
        inner += '<i>%s</i>' % e(unit)
    popup = ''
    if pop:
        popup = '<div class="axd-pop"%s>%s</div>' % (h(hook and hook + '-pop'), ''.join(
            '<div%s>%s</div>' % (' class="is-hit"' if p == hit else '', e(p)) for p in pop))
    return ('<div class="axd-f%s%s" style="flex:%s"><label>%s</label>'
            '<div class="%s"%s>%s</div>%s</div>' % (
                ' is-off' if off else '', (' ' + cls) if cls else '', flex, e(label),
                ' '.join(c), h(hook and hook + '-box'), inner, popup))


def group(title, rows, kbd=''):
    out = '<div class="axd-g">%s%s</div>' % (e(title), '<kbd>%s</kbd>' % kbd if kbd else '')
    for r in rows:
        out += '<div class="axd-row">%s</div>' % ''.join(r)
    return out


def cena_field(price, hook=None):
    return ('<div class="axd-f" style="flex:1"><label>KLASA I CENA RSD/KG</label>'
            '<div class="axd-cena"><span class="axd-seg is-on">I</span><span class="axd-seg">II</span>'
            '<div class="axd-in is-num"%s>%s</div><div class="axd-in is-off">II</div></div></div>'
            % (h(hook and hook + '-box'), val(price, hook)))


# ── okvir prozora ───────────────────────────────────────────────────────
NAV_MAIN = [
    ('OPERACIJE', [('dok', 'Unos dokumenata', 'note', '7'), ('palete', 'Palete', 'library', ''),
                   ('storno', 'Storno', 'undo', ''), ('oporavak', 'Oporavak', 'refresh', ''),
                   ('agro', 'Agrohemija', 'leaf', '')]),
    ('FINANSIJE', [('fakt', 'Fakturisanje', 'card', ''), ('uvoz', 'Uvoz izvoda', 'pdf', '6'),
                   ('nalozi', 'Platni nalozi', 'list', '12'), ('doplata', 'Doplata kooperantima', 'calc', ''),
                   ('analiza', 'Analiza poslovanja', 'area', '')]),
    ('ANALITIKA', [('izv', 'Izveštaji', 'report', ''), ('sled', 'Sledljivost', 'link', '')]),
]
NAV_MAT = [
    ('ŠIFARNICI', [('mpart', 'Partneri', 'people', ''), ('mcen', 'Proizvodi i cene', 'tag', ''),
                   ('mamb', 'Ambalaža i pakovanje', 'package', '')]),
    ('SISTEM', [('mkor', 'Korisnici', 'user', ''), ('mpod', 'Podešavanja', 'gear', ''),
                ('madm', 'Administracija', 'admin', '')]),
]
# meni -> ekran u interaktivnom prikazu (ostale stavke ne menjaju ekran)
GO = {'dok': 'f1', 'fakt': 'fakt', 'uvoz': 'uvoz', 'nalozi': 'nalozi', 'izv': 'izv', 'sled': 'sled',
      'mcen': 'mcen', 'mpod': 'mpod'}


def sidebar(nav, sel):
    out = '<nav class="axd-side">'
    for g, items in nav:
        out += '<div class="axd-grp">%s</div>' % e(g)
        for key, cap, ico, badge in items:
            go = GO.get(key)
            out += '<div class="axd-nav%s"%s%s>%s<span>%s</span>%s</div>' % (
                ' is-sel' if key == sel else '', ' data-go="%s"' % go if go else '',
                h('nav-' + key), ic(ico), e(cap), '<em>%s</em>' % badge if badge else '')
    out += ('<div class="axd-prof"><div class="axd-prof__u"><span class="axd-prof__a">%s</span>'
            '<div><div class="axd-prof__n">Marija</div><div class="axd-prof__s">smena 1</div></div></div>'
            '<div class="axd-prof__v"><span>Sezona 2026</span><b>v3.4.0</b></div></div></nav>' % ic('user'))
    return out


def header(mat):
    gold = ('<span class="axd-hb axd-hb--gold" data-go="f1"%s>%s<span>Nazad na rad</span></span>' % (h('hdr-back'), ic('back'))
            if mat else
            '<span class="axd-hb axd-hb--gold" data-go="mcen"%s>%s<span>Matični podaci</span></span>' % (h('hdr-mat'), ic('gear')))
    return ('<div class="axd-tb">AgriX OtkupApp - Otkup i prodaja<span class="axd-tb__x">%s</span></div>'
            '<header class="axd-hdr"><div class="axd-brand"><b>AX</b><span>OtkupApp</span></div>'
            '<div class="axd-st"><i></i>Online · Sezona 2026</div>'
            '<div class="axd-saved"%s>✓ Sve izmene sačuvane</div>'
            '<span class="axd-hb">%s<span>Otvori Excel</span></span>'
            '<span class="axd-hb">%s<span>Snimi radnu svesku</span></span>%s'
            '<span class="axd-hx">✕</span></header>' % (
                '✕', h('hdr-saved'), ic('openwin'), ic('savelocal'), gold))


def kpis(items, cls=''):
    out = '<div class="axd-kpis%s">' % ((' ' + cls) if cls else '')
    for it in items:
        k, v, s = it[0], it[1], it[2]
        color = it[3] if len(it) > 3 else ''
        hk = it[4] if len(it) > 4 else None
        out += ('<div class="axd-kpi"%s><div class="axd-kpi__k">%s</div>'
                '<div class="axd-kpi__v"><span%s>%s</span></div><div class="axd-kpi__s"%s>%s</div></div>' % (
                    ' style="--c:%s"' % color if color else '', e(k), h(hk), v,
                    h(hk and hk + '-s'), s))
    return out + '</div>'


def title(icon, t, sub, badge='', right='%s · smena 1' % DATUM, hook=None):
    return ('<div class="axd-title"><span class="axd-title__ic">%s</span><div>'
            '<div class="axd-title__t"%s>%s%s</div><div class="axd-title__s">%s</div></div>'
            '<div class="axd-title__d">%s</div></div>' % (
                ic(icon), h(hook), t, '<small>%s</small>' % badge if badge else '', e(sub), e(right)))


def statusbar():
    return ('<div class="axd-stb">smena 1<span class="ok"><i></i>Svi sistemi operativni</span>'
            '<span class="h">Pomoć F9</span></div>')


def window(view, sel, center, kp='', ttl='', right='', mat=False):
    nav = NAV_MAT if mat else NAV_MAIN
    return ('<div class="axd axd-view" data-view="%s"%s>%s<div class="axd-body">%s'
            '<div class="axd-main">%s%s<div class="axd-cols"><div class="axd-center">%s</div>%s</div>'
            '</div></div>%s</div>' % (
                view, h('view-' + view), header(mat), sidebar(nav, sel), kp, ttl, center, right, statusbar()))


# ── lista ───────────────────────────────────────────────────────────────
def grid(cols, rows, hook=None):
    """cols: (natpis, sirina px ili 0, klasa celije); rows: lista (celije, opcije)."""
    out = '<div class="axd-gridwrap"><table class="axd-grid"%s><colgroup>%s</colgroup><thead><tr>%s</tr></thead><tbody>' % (
        h(hook), ''.join('<col%s>' % (' style="width:%dpx"' % w if w else '') for _, w, _ in cols),
        ''.join('<th%s>%s</th>' % (' class="r"' if 'r' in c.split() else '', t) for t, _, c in cols))
    for r in rows:
        cells, opt = (r if isinstance(r, tuple) else (r, {}))
        cls = opt.get('cls', '')
        out += '<tr%s%s>' % (' class="%s"' % cls if cls else '', h(opt.get('h')))
        for (t, w, c), v in zip(cols, cells):
            out += '<td%s>%s</td>' % (' class="%s"' % c if c else '', v)
        out += '</tr>'
    return out + '</tbody></table></div>'


def listblock(t, tabs, on, chips, acts, cols, rows, foot, srch='Pretraži broj, partnera, zbirnu…', gh=None, srch_h=None):
    tb = ''.join('<span class="axd-tab%s">%s</span>' % (' is-on' if x == on else '', e(x)) for x in tabs)
    ch = ''
    for c in chips:
        name, st = (c if isinstance(c, tuple) else (c, ''))
        ch += '<span class="axd-chip%s">%s</span>' % ((' ' + st) if st else '', name)
    ac = ''
    for a in acts:
        name, st, hk = (a + (None,) * (3 - len(a))) if isinstance(a, tuple) else (a, 'dis', None)
        ac += '<span class="axd-btn axd-btn--%s"%s>%s</span>' % (st, h(hk), e(name))
    return ('<div class="axd-list"><div class="axd-list__h"><div class="axd-list__t">%s</div>'
            '<div class="axd-tabs">%s</div><span class="axd-srch">%s%s</span>'
            '<span class="axd-filt">%s<span>Filteri</span></span><span class="axd-exp">%s</span></div>'
            '<div class="axd-chips">%s<div class="axd-acts">%s</div></div>%s'
            '<div class="axd-foot">%s</div></div>' % (
                e(t), tb, ic('search'),
                val(srch_h[1], srch_h[0]) if srch_h else '<span>%s</span>' % e(srch),
                ic('filter'), ic('expand'), ch, ac, grid(cols, rows, gh), foot))


def foot(n, total=''):
    return ('Prikazano 1–%d od %d<span class="c">%s</span><span class="pg">1</span>' % (n, n, total))


def toast(text, hook):
    return '<div class="axd-toast"%s>%s%s</div>' % (h(hook), ic('check'), e(text))


def pill(t, kind=''):
    return '<span class="axd-pill%s">%s</span>' % (' axd-pill--' + kind if kind else '', e(t))


# ── desni panel dokumenata ──────────────────────────────────────────────
DOCS = [('f1', 'Otkupni list', 'otkupi od kooperanata', 'F1'), ('f2', 'Otpremnica', 'izlazi sa otkupnog mesta', 'F2'),
        ('f3', 'Zbirna otpremnica', 'otpremnice čekaju zbirnu', 'F3'), ('f4', 'Prijemnice', 'ulazi kupaca danas', 'F4'),
        ('f5', 'Isplate', 'gotovina i izvodi, ka kooperantu i OM', 'F5'), ('f6', 'Kupci - uplate', 'gotovina i izvodi, od kupca', 'F6'),
        ('f7', 'Reversi ambalaže', 'izdato i vraćeno, u komadima', 'F7')]
LAST = [('11:42', 'm', '1/140726-20', '186 kg', 'Mobilni'), ('11:31', '', '2/140726-7', '164 kg', 'Desktop'),
        ('11:05', 'm', '1/140726-19', '77 kg', 'Mobilni'), ('10:48', 'm', '1/140726-18', '132 kg', 'Mobilni')]


def right_panel(sel, seg='Sve', extra_last=None, hook=None):
    out = '<aside class="axd-right"><div class="axd-rh">DOKUMENTI</div>'
    for key, t, s, f in DOCS:
        go = key if key in ('f1', 'f2', 'f3') else ''
        out += '<div class="axd-doc%s"%s%s><b>%s</b><small>%s</small><i>%s</i></div>' % (
            ' is-on' if key == sel else '', ' data-go="%s"' % go if go else '', h('doc-' + key), e(t), e(s), f)
    out += '<div class="axd-rh" style="margin-top:20px">POSLEDNJI UNOSI</div><div class="axd-rseg">%s</div>' % ''.join(
        '<span class="%s">%s</span>' % ('is-on' if x == seg else '', x) for x in ('Sve', 'Desktop', 'Mobilni'))
    rows = [r for r in LAST if seg == 'Sve' or r[4] == seg]
    if extra_last:
        out += '<div class="axd-last"%s>%s</div>' % (h(extra_last[0]), extra_last[1])
    for t, m, n, kg, _ in rows[:2 if extra_last else 3]:
        out += '<div class="axd-last">%s<i class="%s"></i>%s<em>%s</em></div>' % (t, m, n, kg)
    out += ('<div class="axd-sync"><div class="axd-rh">SINHRONIZACIJA</div><p>%s Sinhronizovano u 12:08</p>'
            '<small>Automatska: na 5 min</small><span class="axd-btn axd-btn--soft"%s>%s<span>Sinhronizuj</span></span></div></aside>'
            % (ic('check'), h(hook), ic('sync')))
    return out


# ── ekrani ──────────────────────────────────────────────────────────────
OTK_COLS = [('BROJ', 104, 'nb'), ('DATUM ▾', 62, 'd'), ('PARTNER', 0, 'p'), ('VRSTA', 70, ''), ('SORTA', 72, ''),
            ('KLASA', 46, ''), ('KG', 54, 'nb r'), ('KOL. AMB.', 66, 'n r'), ('TIP AMBALAŽE', 118, ''),
            ('VREDNOST', 92, 'nb r'), ('PLAĆENO', 82, 'rust'), ('STATUS', 76, '')]


def otk_row(br, partner, kg, amb, cena, status='Poslato', kind=''):
    return [br, '14.07.', e(partner), 'Malina', 'Vilamet', 'I', '{:,}'.format(kg).replace(',', '.'), str(amb),
            'Plastična gajbica', ('{:,.2f}'.format(kg * cena)).replace(',', 'X').replace('.', ',').replace('X', '.'),
            'Neplaćeno', pill(status, kind)]


def f1():
    kp = kpis([('Danas otkupljeno', '<span%s>2.116</span> kg' % h('k1'), '<span%s>10</span> dokumenata danas' % h('k1-n'), '#1A5E2A'),
               ('OM saldo', '94.200 RSD', 'u korist otkupnog mesta', '#A0522D'),
               ('Bez otpremnice', '<span%s>4</span>' % h('k3'), 'blokova čeka otpremnicu', '#C8891B'),
               ('Nacrti otpremnica', '0', 'još nisu izdati', '#C8A84B')])
    t = title('note', 'Otkupni list', 'Otkup robe od kooperanta na otkupnom mestu', 'F1')
    otp = ('<div class="axd-otp"><b>AKTIVNA OTPREMNICA</b><span>Nema izabrane otpremnice — izaberi je u listi Otpremnice</span></div>')
    koops = ['Vesna Đorđević (KOOP-0251)', 'Ljiljana Popović (KOOP-0233)', 'Nebojša Lazić (KOOP-0247)', 'Rade Mitić (KOOP-0260)']
    form = '<div class="axd-form">' + group('OSNOVNI PODACI', [[
        field('VRSTA', 'Malina', 'cmb', flex=1),
        field('SORTA', 'Vilamet', 'cmb', flex=1.15),
        field('OTKUPNO MESTO', 'OM Zapad', 'cmb', flex=1.15),
        field('VOZAČ', 'Nenad Stanković', 'cmb', flex=1),
        field('KOOPERANT', 'Vesna Đorđević', 'cmb', hook='f1-koop', flex=1.7, pop=koops, hit=koops[0]),
    ]], 'Ctrl+K') + group('DOKUMENT', [[
        field('DATUM', DATUM),
        field('BROJ OTKUPNOG LISTA', '2/140726-8', hook='f1-broj'),
        field('BROJ ZBIRNE', '', 'cmb'),
        field('PARCELA', '312/2 — Malina', 'cmb', hook='f1-par', pop=['312/2 — Malina', '318 — Kupina'], hit='312/2 — Malina'),
    ]]) + group('ROBA I CENA', [[
        field('KOLIČINA I KLASA', '148', 'num', 'kg', hook='f1-kg'),
        field('KOLIČINA II KLASA', '', 'num', 'kg', off=True),
        cena_field('410', 'f1-cena'),
    ]]) + group('AMBALAŽA', [[
        field('KOL. AMBALAŽE', '50', 'num', 'kom', hook='f1-amb'),
        field('TIP AMBALAŽE', 'Plastična gajbica', 'cmb'),
        field('IZDATA AMBALAŽA', '50', 'num', 'kom', hook='f1-izd', copy=True),
    ]]) + '</div>'
    act = ('<div class="axd-act"><div class="axd-val">VREDNOST<b%s>60.680,00</b>RSD</div>'
           '<span class="axd-btn axd-btn--pri" style="margin-left:auto;width:262px"%s>%s<span>Sačuvaj otkupni list</span></span>'
           '<span class="axd-btn" style="width:176px">%s<span>Sačuvaj i štampaj</span></span>'
           '<span class="axd-btn axd-btn--txt" style="width:110px;justify-content:center">Otkaži</span></div>' % (
               h('f1-vred'), h('f1-save'), ic('save'), ic('print')))
    rows = [(otk_row('2/140726-8', 'Vesna Đorđević', 148, 50, 410, 'Sačuvan', 'sav'), {'cls': 'is-new', 'h': 'f1-new'}),
            otk_row('1/140726-20', 'Milan Petrović', 186, 62, 420),
            otk_row('1/140726-19', 'Goran Milić', 77, 26, 420),
            otk_row('2/140726-7', 'Ljiljana Popović', 164, 55, 410),
            otk_row('1/140726-18', 'Ivana Stanković', 132, 44, 420)]
    lst = listblock('Postojeći otkupni listovi', ['Svi listovi', 'Otpremnice', 'Blokovi otpremnice', 'Bez otpremnice', 'Kooperanti'],
                    'Svi listovi', [('Danas', 'is-on'), 'Ova nedelja', 'Sve', 'Bez zbirne 4', ('Otkazane 0', 'is-warn')],
                    ['Tok', 'Ispravi', 'Storniraj', 'Štampaj list'], OTK_COLS, rows,
                    foot(10, '<span>Ukupno <b>2.116</b> kg</span><span>Vrednost <b>882.360,00</b> RSD</span>'))
    center = otp + form + act + lst + toast('Otkupni list 2/140726-8 je sačuvan', 'f1-toast')
    return window('f1', 'dok', center, kp, t,
                  right_panel('f1', extra_last=('f1-last', '12:10<i></i>2/140726-8<em>148 kg</em>'), hook='f1-sync'))


def f2():
    kp = kpis([('Bez zbirne', '2', 'izdatih otpremnica', '#1A5E2A'), ('Nacrti otpremnica', '0', 'još nisu izdati', '#C8A84B'),
               ('Nacrti zbirnih', '0', 'još nisu izdati', '#C8891B')])
    t = title('note', 'Otpremnica', 'Evidencija izlaza robe iz otkupnog mesta', 'F2')
    otp = ('<div class="axd-otp"><b>AKTIVNA OTPREMNICA</b><span>1/140726-5 · OM Brdo · Nenad Stanković · 1.104 kg · izdata na telefonu</span></div>')
    form = '<div class="axd-form">' + group('OSNOVNI PODACI', [[
        field('VRSTA', 'Malina', 'cmb'), field('SORTA', 'Vilamet', 'cmb', flex=1.15),
        field('OTKUPNO MESTO', 'OM Brdo', 'cmb', flex=1.15), field('VOZAČ', 'Nenad Stanković', 'cmb'),
        field('KUPAC', 'Hladnjača Sever', 'cmb', flex=1.7)]], 'Ctrl+K') + group('DOKUMENT', [[
            field('DATUM', DATUM), field('BROJ OTPREMNICE', '1/140726-5'), field('BROJ ZBIRNE', '3/140726-3', 'cmb')]]) + '</div>'
    act = ('<div class="axd-act"><div class="axd-val">KOLIČINA<b>1.104</b>kg</div>'
           '<span class="axd-btn axd-btn--pri" style="margin-left:auto;width:262px">%s<span>Sačuvaj otpremnicu</span></span>'
           '<span class="axd-btn" style="width:176px">%s<span>Sačuvaj i štampaj</span></span>'
           '<span class="axd-btn axd-btn--txt" style="width:110px;justify-content:center">Otkaži</span></div>' % (ic('save'), ic('print')))
    cols = [('BROJ', 110, 'nb'), ('DATUM ▾', 62, 'd'), ('PARTNER', 0, 'p'), ('VRSTA', 70, ''), ('SORTA', 72, ''),
            ('KLASA', 46, ''), ('KG', 64, 'nb r'), ('KOL. AMB.', 70, 'n r'), ('TIP AMBALAŽE', 118, ''), ('IZVOR', 84, ''), ('STATUS', 76, '')]
    rows = [(['1/140726-5', '14.07.', 'OM Brdo', 'Malina', 'Vilamet', 'I', '1.104', '368', 'Plastična gajbica', pill('Mobilni', 'mob'), pill('Poslato')], {'h': 'f2-r1'}),
            (['2/140726-3', '14.07.', 'OM Zapad', 'Malina', 'Vilamet', 'I', '812', '271', 'Plastična gajbica', pill('Desktop', 'sav'), pill('Poslato')], {'h': 'f2-r2'}),
            ['1/130726-4', '13.07.', 'OM Brdo', 'Malina', 'Vilamet', 'I', '1.318', '440', 'Plastična gajbica', pill('Mobilni', 'mob'), pill('U zbirnoj', 'ok')]]
    lst = listblock('Postojeće otpremnice', ['Svi listovi', 'Zbirne', 'U sastavu', 'Bez zbirne'], 'Svi listovi',
                    [('Danas', 'is-on'), 'Ova nedelja', 'Sve', 'Bez zbirne 2', ('Otkazane 0', 'is-warn')], ['Tok'], cols, rows,
                    foot(3, '<span>Ukupno <b>3.234</b> kg</span>'))
    return window('f2', 'dok', otp + form + act + lst, kp, t, right_panel('f2', 'Mobilni'))


def f3():
    kp = kpis([('Nacrti zbirnih', '0', 'još nisu izdati', '#C8891B')])
    t = title('list', 'Zbirna otpremnica', 'Objedinjavanje izdatih otpremnica u jednu zbirnu', 'F3')
    form = '<div class="axd-form">' + group('OSNOVNI PODACI', [[
        field('VRSTA', 'Malina', 'cmb'), field('SORTA', 'Vilamet', 'cmb', flex=1.15),
        field('OTKUPNO MESTO', '', 'cmb', flex=1.15), field('VOZAČ', 'Nenad Stanković', 'cmb'),
        field('KUPAC', 'Hladnjača Sever', 'cmb', flex=1.7)]], 'Ctrl+K') + group('DOKUMENT', [[
            field('DATUM', DATUM), field('BROJ ZBIRNE', '3/140726-3'), field('HLADNJAČA', 'Hladnjača Sever', 'cmb'),
            field('POGON', 'Pogon 1')]]) + '</div>'
    act = ('<div class="axd-act"><div class="axd-val">KOLIČINA<b>1.916</b>kg</div>'
           '<span class="axd-btn axd-btn--pri" style="margin-left:auto;width:262px">%s<span>Sačuvaj zbirnu</span></span>'
           '<span class="axd-btn" style="width:176px">%s<span>Sačuvaj i štampaj</span></span>'
           '<span class="axd-btn axd-btn--txt" style="width:110px;justify-content:center">Otkaži</span></div>' % (ic('save'), ic('print')))
    cols = [('BROJ', 110, 'nb'), ('DATUM ▾', 62, 'd'), ('PARTNER', 0, 'p'), ('VRSTA', 70, ''), ('SORTA', 72, ''),
            ('KLASA', 46, ''), ('KG', 64, 'nb r'), ('KOL. AMB.', 70, 'n r'), ('OTPREMNICE', 150, 'n'), ('IZVOR', 84, ''), ('STATUS', 76, '')]
    rows = [(['3/140726-3', '14.07.', 'Hladnjača Sever', 'Malina', 'Vilamet', 'I', '1.916', '639', '1/140726-5, 2/140726-3', pill('Mobilni', 'mob'), pill('Sačuvana', 'sav')], {'h': 'f3-r1'}),
            ['3/130726-2', '13.07.', 'Hladnjača Sever', 'Malina', 'Vilamet', 'I', '2.410', '803', '1/130726-4, 2/130726-2', pill('Mobilni', 'mob'), pill('Primljena', 'ok')]]
    lst = listblock('Postojeće zbirne', ['Svi listovi'], 'Svi listovi', [('Danas', 'is-on'), 'Ova nedelja', 'Sve', ('Otkazane 0', 'is-warn')],
                    ['Tok'], cols, rows, foot(2, '<span>Ukupno <b>4.326</b> kg</span>'))
    return window('f3', 'dok', form + act + lst, kp, t, right_panel('f3', 'Mobilni'))


def fakt():
    kp = kpis([('Za fakturisanje', '3', 'prijemnice', '#1A5E2A'), ('U korpi', '<span%s>2</span>' % h('fk-korpa'), 'prijemnice', '#C8A84B'),
               ('Iznos korpe', '<span%s>1.347.080,00</span>' % h('fk-iznos'), 'RSD bez PDV', '#C8891B'),
               ('Neplaćeno', '1', 'otvorenih faktura', '#A0522D')])
    t = title('card', 'Fakturisanje', 'Prijemnice kupca u fakturu, naplata i elektronske fakture', hook=None)
    zone = '<div class="axd-form" style="padding-bottom:12px">' + group('FAKTURA', [[
        field('KUPAC', 'Hladnjača Sever', 'cmb', flex=1.6), field('DATUM FAKTURE', DATUM),
        field('BROJ FAKTURE', '12/2026', hook='fk-broj'), field('ROK PLAĆANJA', '13.08.2026')]]) + '</div>'
    act = ('<div class="axd-act" style="padding-top:0"><div class="axd-val">IZNOS<b%s>1.347.080,00</b>RSD</div>'
           '<span class="axd-btn axd-btn--pri" style="margin-left:auto;width:262px"%s>%s<span>Izradi fakturu</span></span>'
           '<span class="axd-btn" style="width:176px">%s<span>Štampaj</span></span>'
           '<span class="axd-btn axd-btn--txt" style="width:140px;justify-content:center">Isprazni korpu</span></div>' % (
               h('fk-vred'), h('fk-izradi'), ic('save'), ic('print')))
    cols = [('BROJ', 104, 'nb'), ('✓', 34, ''), ('BROJ ZBIRNE', 108, 'n'), ('DATUM ▾', 70, 'd'), ('KLASA', 50, ''),
            ('KOLIČINA', 90, 'nb r'), ('CENA', 80, 'n r'), ('VREDNOST', 120, 'nb r'), ('FAKTURA', 0, 'ok')]
    rows = [(['1/130726-4', '<span class="axd-chk is-on"%s></span>' % h('fk-c1'), '3/130726-2', '13.07.', 'I', '2.396 kg', '560,00', '1.341.760,00',
              '<span data-vo%s>12/2026</span>' % h('fk-f1')], {'h': 'fk-r1'}),
            (['1/130726-5', '<span class="axd-chk is-on"%s></span>' % h('fk-c2'), '3/130726-2', '13.07.', 'II', '14 kg', '380,00', '5.320,00',
              '<span data-vo%s>12/2026</span>' % h('fk-f2')], {'h': 'fk-r2'}),
            ['1/140726-1', '<span class="axd-chk"></span>', '3/140726-3', '14.07.', 'I', '1.902 kg', '560,00', '1.065.120,00', '']]
    lst = listblock('Prijemnice kupca', ['Sveža roba', 'Gotova roba', 'Utovari', 'Fakture', 'SEF'], 'Sveža roba',
                    [('Sve', 'is-on'), 'Hladnjača Sever'],
                    [('Dodaj u fakturu', 'soft', 'fk-dodaj'), ('Ukloni iz fakture', 'dis')], cols, rows,
                    foot(3, '<span>Ukupno <b>4.312</b> kg</span><span>Vrednost <b>2.412.200,00</b> RSD</span>'))
    return window('fakt', 'fakt', zone + act + lst + toast('Faktura 12/2026 je izrađena', 'fk-toast'), kp, t)


def uvoz():
    kp = kpis([('Uplate', '1', 'stavka · 1.240.000,00', '#1A5E2A'), ('Isplate', '4', 'stavke · 356.240,00', '#A0522D'),
               ('Mapirano', '<span%s>4</span>' % h('bu-map'), 'od 5 stavki', '#C8A84B'),
               ('Otvoreno', '<span%s>1</span>' % h('bu-otv'), 'čeka proveru', '#C8891B')])
    t = title('pdf', 'Uvoz izvoda', 'Stavke izvoda u novac: automatsko i ručno mapiranje')
    zone = '<div class="axd-form" style="padding-bottom:12px">' + group('IZVOD', [[
        field('RAČUN', 'Tekući račun firme', 'cmb', flex=1.4), field('IZVOD', 'Izvod 42 · ' + DATUM),
        field('POČETNO STANJE', '2.118.400,00', 'num', 'RSD'), field('ZAVRŠNO STANJE', '3.002.160,00', 'num', 'RSD')]]) + '</div>'
    cols = [('IZVOD', 70, 'nb'), ('DATUM', 64, 'd'), ('PARTNER', 0, 'p'), ('POZIV NA BROJ', 126, 'n'), ('UPLATA', 116, 'nb r'),
            ('ISPLATA', 104, 'nb r'), ('STATUS', 96, ''), ('PREDLOG', 200, '')]

    def st(i, final):
        return ('<span class="axd-sw"><span class="axd-v" data-old%s>%s</span><span class="axd-v"%s>%s</span></span>' % (
            h('bu-s%d-a' % i), pill('Otvoreno', 'warn'), h('bu-s%d-b' % i), final))
    rows = [(['42', '14.07.', 'Hladnjača Sever', '97 12-2026', '1.240.000,00', '—', st(1, pill('Mapirano', 'ok')), 'Faktura 11/2026'], {'h': 'bu-r1'}),
            (['42', '14.07.', 'Milan Petrović', '97 0142-0726', '—', '120.000,00', st(2, pill('Mapirano', 'ok')), 'Isplata kooperantu'], {'h': 'bu-r2'}),
            (['42', '14.07.', 'Jelena Nikolić', '97 0087-0726', '—', '85.000,00', st(3, pill('Mapirano', 'ok')), 'Isplata kooperantu'], {'h': 'bu-r3'}),
            (['42', '14.07.', 'OM Zapad', '97 OM2-0726', '—', '150.000,00', st(4, pill('Mapirano', 'ok')), 'Avans otkupnom mestu'], {'h': 'bu-r4'}),
            (['42', '14.07.', 'Provizija banke', '', '—', '1.240,00', pill('Otvoreno', 'warn'), '<span style="color:#6E7A66">bez predloga · ručno</span>'], {'h': 'bu-r5'})]
    lst = listblock('Stavke izvoda za mapiranje', ['Stavke', 'Izvodi'], 'Stavke', [('Sve', 'is-on'), 'Otvorene 1', 'Mapirane 4'],
                    [('Automatski sve', 'pri', 'bu-auto'), ('Automatski red', ''), ('Ručno mapiraj', ''), ('Preskoči', '')], cols, rows,
                    foot(5, '<span>Uplate <b>1.240.000,00</b></span><span>Isplate <b>356.240,00</b></span>'))
    return window('uvoz', 'uvoz', zone + lst + toast('Mapirano 4 od 5 stavki · 1 čeka proveru', 'bu-toast'), kp, t)


def nalozi():
    kp = kpis([('Otvoreno RSD', '233.140,00', 'blokova: 4', '#A0522D'), ('U nalozima', '<span%s>3</span>' % h('bn-u'), 'za prenos', '#1A5E2A'),
               ('Bez računa', '1', 'kooperant bez tekućeg računa', '#C8891B'), ('Avans pool', '150.000,00', 'OM Zapad', '#C8A84B')])
    t = title('list', 'Platni nalozi', 'Otvoreni blokovi u naloge za prenos: CSV za e-banking i specifikacija')
    cols = [('BROJ', 104, 'nb'), ('✓', 34, ''), ('DATUM ▾', 64, 'd'), ('PARTNER', 0, 'p'), ('OM', 84, ''), ('UKUPNO', 100, 'n r'),
            ('ISPLAĆENO', 92, 'n r'), ('OTVORENO', 100, 'nb r'), ('ISPLATITI', 100, 'nb r'), ('RAČUN', 160, 'n')]

    def chk(i):
        return '<span class="axd-chk is-on"%s></span>' % h('bn-c%d' % i)
    rows = [(['1/140726-20', chk(1), '14.07.', 'Milan Petrović', 'OM Brdo', '78.120,00', '0,00', '78.120,00', '78.120,00', '160-5100000142-11'], {'h': 'bn-r1'}),
            (['1/140726-19', chk(2), '14.07.', 'Goran Milić', 'OM Brdo', '32.340,00', '0,00', '32.340,00', '32.340,00', '205-9010000094-36'], {'h': 'bn-r2'}),
            (['2/140726-7', chk(3), '14.07.', 'Ljiljana Popović', 'OM Zapad', '67.240,00', '0,00', '67.240,00', '67.240,00', '170-3300000233-52'], {'h': 'bn-r3'}),
            (['1/140726-18', '<span class="axd-chk"></span>', '14.07.', 'Ivana Stanković', 'OM Brdo', '55.440,00', '0,00', '55.440,00', '55.440,00',
              pill('bez računa', 'warn')], {})]
    lst = listblock('Otvoreni blokovi za isplatu', ['Za isplatu'], 'Za isplatu', [('Sve', 'is-on'), 'Sa računom 3', ('Bez računa 1', 'is-warn')],
                    [('U naloge', 'pri', 'bn-unalog'), ('Izbaci', ''), ('Iznos…', ''), ('Generiši naloge', 'gold', 'bn-gen'), ('PDF specifikacija', '')],
                    cols, rows, foot(4, '<span>Isplatiti <b>233.140,00</b> RSD</span>'))
    return window('nalozi', 'nalozi', lst + toast('Nalozi za e-banking: 3 · 177.700,00 RSD', 'bn-toast'), kp, t)


def sled():
    kp = kpis([('Otkupa', '7', 'otkupnih listova u lancu', '#1A5E2A'), ('Do prijema', '7', 'stigli do kupca', '#C8A84B'),
               ('Fakturisano', '7', 'faktura 12/2026', '#C8891B'), ('Veza nepoznata', '0', 'nema prekida lanca', '#A0522D')])
    t = title('link', 'Sledljivost <span style="font-size:15px;color:#6E7A66">— 1/140726-20</span>',
              'Tok robe po ID-u: otkupni list, otpremnica, zbirna, prijemnica, paleta, prerada, faktura')
    cols = [('NIVO', 50, 'n'), ('TIP DOK.', 130, ''), ('BROJ', 118, 'nb'), ('DATUM', 70, 'd'), ('STATUS', 100, ''), ('KLASA', 50, ''),
            ('KG', 80, 'nb r'), ('OZNAKA', 0, ''), ('KOOPERANT', 150, '')]
    rows = [(['1', 'Otkupni list', '1/140726-20', '14.07.', pill('Poslato'), 'I', '186', 'Parcela 1247/3 · Malina Vilamet', 'Milan Petrović'], {'h': 'sl-r1'}),
            (['2', 'Otpremnica', '1/140726-5', '14.07.', pill('U zbirnoj', 'ok'), 'I', '1.104', 'OM Brdo · Nenad Stanković · 7 blokova', ''], {'h': 'sl-r2'}),
            (['3', 'Zbirna', '3/140726-3', '14.07.', pill('Primljena', 'ok'), 'I', '1.916', 'Hladnjača Sever · 2 otpremnice', ''], {'h': 'sl-r3'}),
            (['4', 'Prijemnica', '1/140726-1', '14.07.', pill('Fakturisana', 'ok'), 'I', '1.902', 'Kalo 14 kg · prijem kupca', ''], {'h': 'sl-r4'}),
            (['5', 'Faktura', '12/2026', '14.07.', pill('Poslata SEF', 'ok'), '', '1.902', 'Hladnjača Sever · 1.065.120,00 RSD', ''], {'h': 'sl-r5'})]
    lst = listblock('Tok dokumenta', ['Lanac', 'Tok', 'Dokumenti', 'Parcele', 'Istorija'], 'Tok', [], [('Tok', ''), ('Lanac (PDF)', ''), ('Štampaj listu', '')],
                    cols, rows, foot(5), srch_h=('sl-srch', '1/140726-20'))
    return window('sled', 'sled', lst, kp, t)


def izv():
    kp = kpis([('Saldo (kraj perioda)', '188.200,00', 'RSD · u korist kooperanta', '#1A5E2A'), ('Kod otkupca', '0,00', 'gotovina na OM', '#C8A84B'),
               ('Saldo amb. (gajbe)', '−2', 'komada kod kooperanta', '#C8891B'), ('Agro (nerasp.)', '6.800,00', 'RSD', '#A0522D')])
    t = title('report', 'Izveštaji', 'Pregledi za knjigovođu, banku i vlasnika — po entitetu i periodu')
    zone = '<div class="axd-form" style="padding-bottom:12px">' + group('IZVEŠTAJ', [[
        field('TIP', 'Kooperant', 'cmb'), field('ENTITET', 'Milan Petrović (KOOP-0142)', 'cmb', flex=1.8),
        field('OD', '01.05.2026'), field('DO', DATUM)]]) + '</div>'
    cols = [('DATUM', 84, 'd'), ('DOKUMENT', 140, 'nb'), ('OPIS', 0, ''), ('ZADUŽENJE', 120, 'n r'), ('RAZDUŽENJE', 120, 'n r'), ('SALDO', 120, 'nb r')]
    rows = [['20.05.', 'AGR 1/200526-4', 'Agrohemija: folijarno đubrivo, 5 l', '6.800,00', '—', '−6.800,00'],
            ['25.06.', 'OTK 1/250626-11', 'Otkup Malina Vilamet, 168 kg', '—', '70.560,00', '63.760,00'],
            ['02.07.', 'OTK 1/020726-9', 'Otkup Malina Vilamet, 204 kg', '—', '85.680,00', '149.440,00'],
            ['05.07.', 'ISP 1/050726-2', 'Isplata na tekući račun', '120.000,00', '—', '29.440,00'],
            ['09.07.', 'OTK 1/090726-15', 'Otkup Malina Vilamet, 192 kg', '—', '80.640,00', '110.080,00'],
            (['14.07.', 'OTK 1/140726-20', 'Otkup Malina Vilamet, 186 kg', '—', '78.120,00', '188.200,00'], {'h': 'iz-last'})]
    lst = listblock('Kartica kooperanta', ['Kartica', 'Roba', 'Saldo', 'Ambalaža', 'Otk. listovi', 'Rang', 'Pros. cena'], 'Kartica', [],
                    [('PDF', ''), ('Excel', ''), ('Štampaj', '')], cols, rows,
                    foot(6, '<span>Zaduženje <b>126.800,00</b></span><span>Razduženje <b>315.000,00</b></span>'))
    return window('izv', 'izv', zone + lst, kp, t)


def mcen():
    kp = ('<div class="axd-kpis axd-kpis--ctx axd-kpis--bare">'
          '<div class="axd-kpi"><div class="axd-kpi__k">Cenovnik</div><div class="axd-kpi__v" style="font-family:var(--f-ui)">'
          '<span%s>6</span> zapisa</div><div class="axd-kpi__s">Prazna stanica = globalna cena. Cena važi od svog datuma do '
          'sledeće; istog dana posebna pobeđuje globalnu. Dvoklik = nova cena za istu robu.</div></div>'
          '<div class="axd-kpi"><div class="axd-kpi__k">Aktivnih</div><div class="axd-kpi__v"><span%s>6</span></div></div>'
          '<div class="axd-kpi"><div class="axd-kpi__k">Neaktivnih</div><div class="axd-kpi__v">0</div></div>'
          '<span class="axd-btn axd-btn--pri" style="align-self:center;width:174px;justify-content:center"%s>+ Nova stavka</span>'
          '</div>' % (h('mc-n'), h('mc-a'), h('mc-nova')))
    nov = ('<div class="axd-new" data-vo%s><div class="axd-g">NOV ZAPIS</div><div class="axd-row">%s%s%s%s</div>'
           '<div class="axd-row">%s%s<div class="axd-f" style="flex:2"></div></div>'
           '<div style="display:flex;gap:12px"><span class="axd-btn axd-btn--pri" style="width:160px;justify-content:center"%s>Sačuvaj</span>'
           '<span class="axd-btn axd-btn--soft" style="width:140px;justify-content:center">Odustani</span></div></div>' % (
               h('mc-form'),
               field('VRSTA VOĆA', 'Malina', 'cmb', hook='mc-vrsta'), field('SORTA VOĆA', 'Vilamet', 'cmb', hook='mc-sorta'),
               field('KLASA', 'I', 'cmb', hook='mc-klasa'), field('STANICA', 'OM Zapad', 'cmb', hook='mc-st',
                                                                 pop=['', 'OM Brdo', 'OM Zapad'], hit='OM Zapad'),
               field('DATUM', '01.07.2026', hook='mc-dat'), field('CENA', '410,00', 'num', hook='mc-cena'), h('mc-sacuvaj')))
    t = title('tag', 'Proizvodi i cene', 'Artikli, kulture, cenovnik i vrste gotovog proizvoda', right=DATUM + '.')
    cols = [('ID', 110, 'n'), ('DATUM ▾', 110, 'd'), ('VRSTA VOĆA', 150, ''), ('SORTA VOĆA', 0, ''), ('KLASA', 90, ''),
            ('STANICA', 160, ''), ('CENA', 130, 'nb r')]
    rows = [(['CEN-006', '01.07.2026', 'Malina', 'Vilamet', 'I', 'OM Zapad', '410,00'], {'cls': 'is-new', 'h': 'mc-new'}),
            ['CEN-005', '01.07.2026', 'Malina', 'Vilamet', 'I', '<span style="color:#6E7A66">globalna</span>', '420,00'],
            ['CEN-004', '01.07.2026', 'Malina', 'Vilamet', 'II', '<span style="color:#6E7A66">globalna</span>', '300,00'],
            ['CEN-003', '01.07.2026', 'Malina', 'Polka', 'I', '<span style="color:#6E7A66">globalna</span>', '400,00'],
            ['CEN-002', '20.06.2026', 'Kupina', 'Čačanska bestrna', 'I', '<span style="color:#6E7A66">globalna</span>', '180,00'],
            ['CEN-001', '10.06.2026', 'Višnja', 'Erdi botermo', 'I', '<span style="color:#6E7A66">globalna</span>', '140,00']]
    lst = listblock('Cenovnik', ['Artikli', 'Kulture', 'Cenovnik', 'Vrsta got. proizvoda'], 'Cenovnik', [],
                    ['Storniraj', 'Ispravi'], cols, rows, 'Prikazano 6<span class="c"></span><span class="pg">1</span>')
    return window('mcen', 'mcen', nov + lst + toast('Cena 410,00 za OM Zapad važi od 01.07.2026.', 'mc-toast'), kp, t, mat=True)


def mpod():
    tabs = ['Prodavac (firma)', 'Otkup / dokumenta', 'Štampa', 'Malina režim', 'Management / Klijent', 'SEF', 'Monitoring',
            'Sinhronizacija', 'Google', 'Banka / lokalno', 'Banka / nalozi', 'Napredno / Test']

    def f(label, v, kind='cmb', hook=None, pop=None, hit=None):
        return field(label, v, kind, hook=hook, pop=pop, hit=hit)
    left = [f('ROK ISPLATE (OTKUPNI LIST)', '30', 'txt'),
            f('PODRAZUMEVANA VRSTA VOĆA', Swap('', 'Malina'), hook='pd-vrsta', pop=['Malina', 'Kupina', 'Višnja'], hit='Malina'),
            f('PODRAZUMEVANA SORTA VOĆA', Swap('', 'Vilamet'), hook='pd-sorta', pop=['Vilamet', 'Polka', 'Miker'], hit='Vilamet'),
            f('PODRAZUMEVANI TIP PALETE', '', 'txt'),
            f('KUPAC UNOSI BRUTO TEŽINU (ODUZMI AMBALAŽU)', 'NO'),
            f('PALETIRANJE (IZRADA PALETNIH LISTOVA)', 'YES'),
            f('PANEL ZA BLOKOVE (OTKUP)', 'YES')]
    right = [f('FILTRIRAJ KOOPERANTE PO OTKUPNOM MESTU', 'YES'),
             f('AUTO-KREIRAJ KOOPERANTA IZ UNETOG IMENA', 'NO'),
             f('AUTOMATSKO GENERISANJE BROJEVA DOKUMENATA', 'YES'),
             f('POSTOJE KEŠ ISPLATE PROIZVOĐAČIMA', 'YES'),
             f('KLASIRANJE OTKUPA (PO KG ILI PROCENTUALNO)', 'PO KG'),
             f('PRAĆENJE PARCELA (UNOS PARCELE U OTKUPU)', Swap('NO', 'YES'), hook='pd-parc', pop=['YES', 'NO'], hit='YES'),
             f('KOMPLETNA VALIDACIJA UNOSA (OBAVEZNA POLJA PRE SNIMANJA)', 'YES')]
    body = ('<div class="axd-pod"><h3>Podešavanja</h3><div class="axd-pod__top">'
            '<span class="axd-btn axd-btn--pri" style="justify-content:center"%s>Sačuvaj</span>'
            '<span class="axd-btn">Nazad na listu</span></div><div class="axd-ptabs">%s</div>'
            '<div class="axd-f" style="margin-bottom:12px"><label>KLAUZULA (OTKUPNI LIST)</label>'
            '<div class="axd-in" style="height:44px;align-items:flex-start;padding-top:8px">Roba je preuzeta u stanju i količini navedenoj na otkupnom listu.</div></div>'
            '<div class="axd-pgrid"><div style="display:grid;gap:10px">%s</div><div style="display:grid;gap:10px">%s</div></div></div>' % (
                h('pd-save'), ''.join('<span class="%s">%s</span>' % ('is-on' if x == 'Otkup / dokumenta' else '', e(x)) for x in tabs),
                ''.join(left), ''.join(right)))
    return window('mpod', 'mpod', body + toast('Podešavanja su sačuvana', 'pd-toast'), mat=True)


VIEWS = [f1, f2, f3, fakt, uvoz, nalozi, sled, izv, mcen, mpod]


def views_html():
    return '\n'.join(v() for v in VIEWS)


def page():
    return ('<!DOCTYPE html>\n<html lang="sr-Latn">\n<head>\n<meta charset="UTF-8">\n'
            '<meta name="viewport" content="width=1600">\n<meta name="robots" content="noindex, nofollow">\n'
            '<title>AgriX Desktop</title>\n<link rel="preconnect" href="https://fonts.googleapis.com">\n'
            '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="%s" rel="stylesheet">\n'
            '<link rel="stylesheet" href="../css/agrix-desk.css?v=%s">\n<style>\n'
            'html,body{margin:0;background:#F7F4EE;overflow:hidden}\n'
            '.axd-static [data-old],.axd-static [data-vo],.axd-static .axd-pop,.axd-static .axd-toast{display:none}\n'
            '.axd-static [data-go]{cursor:pointer}\n</style>\n</head>\n<body class="axd-static">\n'
            '<div class="axd-stage" style="position:relative;width:1600px;height:900px">\n%s\n</div>\n'
            '<script>\n(function () {\n'
            "  var views = document.querySelectorAll('.axd-view');\n"
            "  function show(v) { views.forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-view') === v); }); }\n"
            "  var start = (location.hash || '').slice(1);\n"
            "  show(document.querySelector('.axd-view[data-view=\"' + start + '\"]') ? start : 'f1');\n"
            "  document.addEventListener('click', function (ev) {\n"
            "    var t = ev.target.closest('[data-go]'); if (t) show(t.getAttribute('data-go'));\n"
            '  });\n})();\n</script>\n</body>\n</html>\n' % (FONTS, VER, views_html()))


def main():
    with open(OUT, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(page())
    block = views_html()
    for pg in PAGES:
        try:
            with open(pg, encoding='utf-8') as fh:
                src = fh.read()
        except FileNotFoundError:
            continue
        new = re.sub(r'<!-- desk:views -->.*?<!-- /desk:views -->',
                     lambda m: '<!-- desk:views -->\n' + block + '\n<!-- /desk:views -->', src, flags=re.S)
        if new != src:
            with open(pg, 'w', encoding='utf-8', newline='\n') as fh:
                fh.write(new)
    print('ekrana:', len(VIEWS), '->', OUT)


if __name__ == '__main__':
    main()
