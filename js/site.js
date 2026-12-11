/* AgriX sajt — ponašanje stranica (navigacija, pojava pri skrolu,
   prekidači ekrana u crtežima proizvoda, upitna forma, pregled dokumenata).
   Ikonice: js/agrix-icons.js je kopija iz otkupapp-pwa/src/js/ui/agrix-icons.js;
   ovde se dodaju samo ikonice koje PWA nema, a sajtu trebaju. */
(function () {
  'use strict';

  var EXTRA = {
    monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9 12 4l9 5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    'wifi-off': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M8.5 16.5a5 5 0 0 1 7 0M5 12.6a10 10 0 0 1 4.2-2.4M14.8 10.2A10 10 0 0 1 19 12.6M2 9a15 15 0 0 1 4.4-2.7M12 5a15 15 0 0 1 10 4"/><circle cx="12" cy="20" r=".8" fill="currentColor"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.5-4.6L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.6L20 16"/><path d="M20 20v-4h-4"/></svg>',
    trace: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M7 6h10M6 8l5 8.3M18 8l-5 8.3"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.6a3.2 3.2 0 0 1 0 6.2M18 14.3A6 6 0 0 1 21 20"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
    update: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17.5v.01"/></svg>'
  };
  var base = window.AgriXIcons || {};
  var merged = {};
  Object.keys(base).forEach(function (k) { merged[k] = base[k]; });
  Object.keys(EXTRA).forEach(function (k) { if (!merged[k]) merged[k] = EXTRA[k]; });
  window.AgriXIcons = Object.freeze(merged);

  /* navigacija */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  if (toggle && links) {
    var close = function () { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('click', function (e) { if (nav && !nav.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* pojava pri skrolu */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* desktop crtež: klik na stavku sidebara menja ekran */
  document.querySelectorAll('[data-dw]').forEach(function (dw) {
    var navs = dw.querySelectorAll('[data-go]');
    var panes = dw.querySelectorAll('[data-pane]');
    var screen = dw.querySelector('[data-screen-name]');
    navs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-go');
        navs.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
        panes.forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-pane') === id); });
        if (screen) screen.textContent = btn.textContent.trim();
      });
    });
  });

  /* uloge: tabovi + ekran telefona */
  document.querySelectorAll('[data-roles]').forEach(function (root) {
    var tabs = root.querySelectorAll('[role="tab"]');
    var select = function (tab, focus) {
      var id = tab.getAttribute('data-role');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      root.querySelectorAll('.role-panel').forEach(function (p) { p.hidden = p.getAttribute('data-role') !== id; });
      root.querySelectorAll('[data-screen]').forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-screen') === id); });
      if (focus) tab.focus();
      if (history.replaceState && root.hasAttribute('data-roles-hash')) history.replaceState(null, '', '#' + id);
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    if (root.hasAttribute('data-roles-hash') && location.hash) {
      var wanted = root.querySelector('[role="tab"][data-role="' + location.hash.slice(1) + '"]');
      if (wanted) select(wanted, false);
    }
  });

  /* skaliranje crteža: [data-fit="širina"] skalira svoje dete na širinu okvira
     (desktop prozor 880 px, ekran telefona 380 px). Visinu okvira desktopa
     računamo iz skalirane visine; telefon je drži kroz aspect-ratio. */
  var fitBox = function (box) {
    var w = parseFloat(box.getAttribute('data-fit')) || 1;
    var s = box.clientWidth / w;
    if (!s) return;
    Array.prototype.forEach.call(box.children, function (c) {
      c.style.transform = 'scale(' + s + ')';
      c.style.transformOrigin = '0 0';
    });
    if (box.classList.contains('dw-fit') && box.firstElementChild) {
      box.style.height = (box.firstElementChild.offsetHeight * s) + 'px';
    }
  };
  var fits = document.querySelectorAll('[data-fit]');
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function (entries) { entries.forEach(function (e) { fitBox(e.target); }); });
    fits.forEach(function (b) { ro.observe(b); });
  } else {
    var fitAll = function () { fits.forEach(fitBox); };
    window.addEventListener('resize', fitAll);
    fitAll();
  }

  /* "Zatražite ponudu" / "Zakažite demonstraciju" unapred bira cilj u formi */
  document.querySelectorAll('[data-cilj]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.getElementById('cilj');
      if (sel) sel.value = a.getAttribute('data-cilj');
    });
  });

  /* upitne forme [data-upit]: upit ide na server sajta (_gas/kontakt-forma.gs),
     koji ga upise u tabelu i posalje na office@agrix.rs. Dok adresa servera
     nije upisana, ili kad server ne odgovori, posetilac dobija pripremljen
     email. Imena polja su kljucevi koje server ocekuje (ime, firma, email,
     telefon, mesto, tip, stanice, roba, softver, interes, poruka, vrsta);
     "website" je skriveno polje za botove. */
  var KONTAKT_URL = '';
  var KONTAKT_MAIL = 'office@agrix.rs';
  var EMAIL_OK = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;

  function upitPolja(form) {
    var polja = [], vidjeno = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      var ime = el.name;
      if (!ime || ime === 'website' || vidjeno[ime] || el.type === 'submit') return;
      vidjeno[ime] = true;
      var natpis, vrednost;
      if (el.type === 'checkbox') {
        vrednost = Array.prototype.map.call(form.querySelectorAll('input[name="' + ime + '"]:checked'), function (c) { return c.value; }).join(', ');
        var grupa = el.closest('fieldset');
        natpis = grupa && grupa.querySelector('legend');
      } else {
        vrednost = (el.value || '').trim();
        natpis = el.id && form.querySelector('label[for="' + el.id + '"]');
      }
      polja.push({ ime: ime, natpis: natpis ? natpis.textContent.trim() : ime, vrednost: vrednost });
    });
    return polja;
  }

  function upitMejl(polja, vrsta) {
    var firma = '';
    var redovi = ['Želim: ' + vrsta, ''];
    polja.forEach(function (p) {
      if (p.ime === 'firma') firma = p.vrednost;
      if (p.ime !== 'vrsta' && p.vrednost) redovi.push(p.natpis + ': ' + p.vrednost);
    });
    return 'mailto:' + KONTAKT_MAIL +
      '?subject=' + encodeURIComponent('AgriX - ' + vrsta + (firma ? ' - ' + firma : '')) +
      '&body=' + encodeURIComponent(redovi.join('\n'));
  }

  document.querySelectorAll('form[data-upit]').forEach(function (form) {
    var okvir = form.parentNode;
    var potvrda = okvir.querySelector('[data-upit-ok]');
    var greska = okvir.querySelector('[data-upit-greska]');
    var dugme = form.querySelector('[type="submit"]');
    var natpisDugmeta = dugme.innerHTML;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nedostaje = Array.prototype.filter.call(form.querySelectorAll('[required]'), function (el) {
        var v = (el.value || '').trim();
        return !v || (el.type === 'email' && !EMAIL_OK.test(v));
      });
      nedostaje.forEach(function (el) { el.setAttribute('aria-invalid', 'true'); });
      if (nedostaje.length) { nedostaje[0].focus(); return; }

      var polja = upitPolja(form);
      var podaci = {};
      polja.forEach(function (p) { podaci[p.ime] = p.vrednost; });
      podaci.vrsta = podaci.vrsta || form.getAttribute('data-vrsta') || 'Upit';
      var mejl = upitMejl(polja, podaci.vrsta);
      if (!KONTAKT_URL) { window.location.href = mejl; return; }

      podaci.strana = location.pathname;
      podaci.website = form.elements.website ? form.elements.website.value : '';
      greska.hidden = true;
      dugme.disabled = true;
      dugme.textContent = 'Šaljem…';
      var prekid = window.AbortController ? new AbortController() : null;
      var rok = setTimeout(function () { if (prekid) prekid.abort(); }, 20000);
      // text/plain (podrazumevano za string) ne trazi CORS preflight
      fetch(KONTAKT_URL, { method: 'POST', body: JSON.stringify(podaci), signal: prekid ? prekid.signal : undefined })
        .then(function (r) { return r.json(); })
        .then(function (o) {
          if (!o || !o.ok) throw new Error((o && o.code) || 'odgovor');
          form.hidden = true;
          potvrda.hidden = false;
          potvrda.focus();
          if (window.gtag) window.gtag('event', 'generate_lead', { form_name: podaci.vrsta });
        })
        .catch(function () {
          greska.querySelector('[data-upit-mejl]').href = mejl;
          greska.hidden = false;
        })
        .then(function () {
          clearTimeout(rok);
          dugme.disabled = false;
          dugme.innerHTML = natpisDugmeta;
        });
    });
    form.addEventListener('input', function (e) { if (e.target.value) e.target.removeAttribute('aria-invalid'); });
  });

  /* video toka rada: okvir se ucitava tek na klik (bez tereta pri otvaranju strane) */
  document.querySelectorAll('[data-video]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.className = 'vid__iframe';
      f.src = btn.getAttribute('data-video');
      f.title = btn.getAttribute('data-title') || 'Video';
      f.setAttribute('allow', 'fullscreen');
      f.setAttribute('allowfullscreen', '');
      btn.parentNode.replaceChild(f, btn);
      f.addEventListener('load', function () { try { f.contentWindow.focus(); } catch (e) { /* drugi domen */ } });
    });
  });

  /* pregled dokumenta: linkovi [data-lb="grupa"] otvaraju veliku sliku preko
     celog ekrana, sa listanjem kroz grupu i zumom (dva prsta i dupli dodir na
     telefonu, klik i tockic na racunaru). Velika slika se ucitava tek kad se
     otvori; bez JS-a link vodi pravo na sliku. */
  (function () {
    var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lb]'));
    if (!links.length) return;
    var IC = window.AgriXIcons || {};
    var chev = function (d) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
    };
    var root = document.createElement('div');
    root.className = 'lb';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'lbTitle');
    root.innerHTML =
      '<div class="lb__bar"><div class="lb__meta"><span class="lb__count"></span>' +
      '<h2 class="lb__title" id="lbTitle"></h2><p class="lb__cap"></p><p class="lb__legend" hidden></p></div>' +
      '<button type="button" class="lb__btn lb__close" aria-label="Zatvori">' + (IC.x || '&times;') + '</button></div>' +
      '<div class="lb__stage"><span class="lb__spin" aria-hidden="true"></span><img class="lb__img" alt="" draggable="false" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><div class="lb__marks" aria-hidden="true"></div></div>' +
      '<button type="button" class="lb__btn lb__nav lb__prev" aria-label="Prethodni dokument">' + chev('M15 5l-7 7 7 7') + '</button>' +
      '<button type="button" class="lb__btn lb__nav lb__next" aria-label="Sledeći dokument">' + chev('M9 5l7 7-7 7') + '</button>' +
      '<p class="lb__foot"></p>';
    document.body.appendChild(root);

    var q = function (c) { return root.querySelector(c); };
    var stage = q('.lb__stage'), img = q('.lb__img');
    var marks = q('.lb__marks'), legend = q('.lb__legend');
    /* oznake brojeva: link nosi data-lb-mark="kljuc:x,y,w,h|..." (delovi slike),
       a #lbOznake na strani daje za kljuc [broj, opis, boja] za legendu */
    var OZ = {};
    try { var ozEl = document.getElementById('lbOznake'); if (ozEl) OZ = JSON.parse(ozEl.textContent); } catch (e) { OZ = {}; }
    var bClose = q('.lb__close'), bPrev = q('.lb__prev'), bNext = q('.lb__next');
    var narrow = window.matchMedia('(max-width: 760px)');
    var coarse = window.matchMedia('(pointer: coarse)');
    var group = [], idx = 0, opener = null, pushed = false;
    var W = 0, H = 0, w0 = 0, h0 = 0, s = 1, x = 0, y = 0;

    var sMax = function () { return Math.max(3, (img.naturalWidth / (w0 || 1)) * 1.5); };
    var clamp = function () {
      var sw = w0 * s, sh = h0 * s;
      x = sw <= W ? (W - sw) / 2 : Math.min(0, Math.max(W - sw, x));
      y = sh <= H ? (H - sh) / 2 : Math.min(0, Math.max(H - sh, y));
    };
    var apply = function (anim) {
      img.style.transition = anim ? 'transform .25s ease, opacity .2s' : 'opacity .2s';
      img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
      marks.style.transition = img.style.transition;
      marks.style.transform = img.style.transform;
      root.classList.toggle('is-zoom', s > 1.01);
    };
    var layout = function (keep) {
      W = stage.clientWidth; H = stage.clientHeight;
      if (!img.naturalWidth) return;
      var px = narrow.matches ? 0 : 84, py = narrow.matches ? 0 : 6;
      var r = Math.min((W - 2 * px) / img.naturalWidth, (H - 2 * py) / img.naturalHeight, 1);
      w0 = img.naturalWidth * r; h0 = img.naturalHeight * r;
      img.style.width = w0 + 'px'; img.style.height = h0 + 'px';
      marks.style.width = w0 + 'px'; marks.style.height = h0 + 'px';
      if (!keep) s = 1;
      clamp(); apply(false);
    };
    var zoomAt = function (ns, px, py, anim) {
      ns = Math.max(1, Math.min(sMax(), ns));
      var qx = (px - x) / s, qy = (py - y) / s;
      s = ns; x = px - qx * s; y = py - qy * s;
      clamp(); apply(anim);
    };
    var toggleZoom = function (px, py) {
      if (s > 1.01) { s = 1; clamp(); apply(true); }
      else zoomAt(Math.max(2, img.naturalWidth / w0), px, py, true);
    };

    var preload = function (j) {
      var a = group[(j + group.length) % group.length];
      if (a) { var im = new Image(); im.src = a.getAttribute('href'); }
    };
    var show = function (i) {
      idx = (i + group.length) % group.length;
      var a = group[idx], src = a.getAttribute('href');
      var title = a.getAttribute('data-lb-title') || '';
      q('.lb__count').textContent = (idx + 1) + ' / ' + group.length;
      q('.lb__title').textContent = title;
      q('.lb__cap').textContent = a.getAttribute('data-lb-cap') || '';
      img.alt = title ? 'Primer: ' + title : '';
      var seen = [];
      marks.innerHTML = '';
      (a.getAttribute('data-lb-mark') || '').split('|').forEach(function (m) {
        var p = m.split(':'), v = p.length === 2 ? p[1].split(',').map(Number) : [];
        if (v.length !== 4) return;
        var el = document.createElement('span');
        el.className = 'lb__mark';
        el.style.left = v[0] * 100 + '%'; el.style.top = v[1] * 100 + '%';
        el.style.width = v[2] * 100 + '%'; el.style.height = v[3] * 100 + '%';
        if (OZ[p[0]]) el.style.setProperty('--c', OZ[p[0]][2]);
        marks.appendChild(el);
        if (seen.indexOf(p[0]) < 0) seen.push(p[0]);
      });
      legend.innerHTML = '';
      seen.forEach(function (k) {
        var o = OZ[k];
        if (!o) return;
        var c = document.createElement('span'), b = document.createElement('b');
        c.className = 'lb__chip';
        c.style.setProperty('--c', o[2]);
        b.textContent = o[0];
        c.appendChild(b);
        c.appendChild(document.createTextNode(' ' + o[1]));
        legend.appendChild(c);
      });
      legend.hidden = !legend.firstChild;
      var done = function () {
        if (img.getAttribute('src') !== src) return;
        layout(false);
        img.style.opacity = '1';
        marks.style.opacity = '1';
        root.classList.remove('is-loading');
        if (group.length > 1) { preload(idx + 1); preload(idx - 1); }
      };
      root.classList.add('is-loading');
      img.style.opacity = '0';
      marks.style.opacity = '0';
      img.onload = done;
      img.src = src;
      if (img.complete && img.naturalWidth) done();
    };
    var go = function (d) { if (group.length > 1) show(idx + d); };

    var open = function (a) {
      var name = a.getAttribute('data-lb');
      group = links.filter(function (l) { return l.getAttribute('data-lb') === name; });
      opener = a;
      var many = group.length > 1;
      bPrev.hidden = !many; bNext.hidden = !many;
      q('.lb__foot').textContent = 'Primer iz programa, izmišljena firma i podaci · ' +
        (coarse.matches ? 'dva prsta uvećavaju' + (many ? ', prevuci za sledeći' : '')
                        : 'klik uvećava' + (many ? ', strelice listaju' : '') + ', Esc zatvara');
      root.hidden = false;
      document.documentElement.classList.add('lb-open');
      window.requestAnimationFrame(function () { root.classList.add('is-on'); });
      show(group.indexOf(a));
      bClose.focus();
      if (!pushed && window.history && history.pushState) {
        try { history.pushState({ agrixLb: 1 }, ''); pushed = true; } catch (e) { /* bez istorije */ }
      }
    };
    var close = function (fromHistory) {
      if (root.hidden) return;
      root.classList.remove('is-on', 'is-zoom', 'is-loading');
      root.hidden = true;
      document.documentElement.classList.remove('lb-open');
      img.onload = null;
      if (opener && opener.focus) opener.focus({ preventScroll: true });
      if (pushed && !fromHistory) { pushed = false; history.back(); }
    };
    window.addEventListener('popstate', function () { if (!root.hidden) { pushed = false; close(true); } });

    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open(a);
      });
    });
    bClose.addEventListener('click', function () { close(false); });
    bPrev.addEventListener('click', function () { go(-1); });
    bNext.addEventListener('click', function () { go(1); });
    window.addEventListener('resize', function () { if (!root.hidden) layout(true); });

    document.addEventListener('keydown', function (e) {
      if (root.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === '+' || e.key === '=') zoomAt(s * 1.5, W / 2, H / 2, true);
      else if (e.key === '-') zoomAt(s / 1.5, W / 2, H / 2, true);
      else if (e.key === 'Tab') {
        var f = [bClose, bPrev, bNext].filter(function (b) { return !b.hidden; });
        var at = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });

    /* dodir i mis: jedan pokazivac pomera (ili lista kad nije uvecano),
       dva pokazivaca zumiraju oko sredine prstiju */
    var pts = {}, g = null, lastTap = 0, lastX = 0, lastY = 0;
    var at = function (e) { var r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    var list = function () { return Object.keys(pts).map(function (k) { return pts[k]; }); };
    var dist = function (a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)) || 1; };
    var begin = function () {
      var p = list();
      if (p.length >= 2) {
        g = { pinch: true, d: dist(p[0], p[1]), s: s, mx: (p[0].x + p[1].x) / 2, my: (p[0].y + p[1].y) / 2, x: x, y: y };
      } else if (p.length === 1) {
        g = { pinch: false, px: p[0].x, py: p[0].y, x: x, y: y, moved: false, swipe: 0 };
      } else g = null;
    };
    var onImage = function (px, py) {
      return px >= x && px <= x + w0 * s && py >= y && py <= y + h0 * s;
    };
    var tap = function (px, py, type) {
      if (type === 'mouse') {
        if (s <= 1.01 && !onImage(px, py)) close(false);
        else toggleZoom(px, py);
        return;
      }
      var now = Date.now();
      if (now - lastTap < 320 && Math.abs(px - lastX) < 30 && Math.abs(py - lastY) < 30) { toggleZoom(px, py); lastTap = 0; }
      else { lastTap = now; lastX = px; lastY = py; }
    };
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* stari pregledac */ }
      pts[e.pointerId] = at(e);
      begin();
    });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId] || !g) return;
      pts[e.pointerId] = at(e);
      var p = list();
      if (g.pinch && p.length >= 2) {
        var ns = Math.max(1, Math.min(sMax(), g.s * dist(p[0], p[1]) / g.d));
        var mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
        var qx = (g.mx - g.x) / g.s, qy = (g.my - g.y) / g.s;
        s = ns; x = mx - qx * s; y = my - qy * s;
        clamp(); apply(false);
      } else if (!g.pinch && p.length === 1) {
        var dx = p[0].x - g.px, dy = p[0].y - g.py;
        if (Math.abs(dx) + Math.abs(dy) > 6) g.moved = true;
        if (s > 1.01) { x = g.x + dx; y = g.y + dy; clamp(); apply(false); }
        else if (group.length > 1 && e.pointerType !== 'mouse') {
          g.swipe = dx;
          img.style.transition = 'none';
          img.style.transform = 'translate(' + (x + dx) + 'px,' + y + 'px)';
        }
      }
    });
    var end = function (e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId];
      var left = list().length;
      if (g && !g.pinch && left === 0) {
        if (!g.moved && e.type === 'pointerup') tap(g.px, g.py, e.pointerType);
        else if (s <= 1.01 && g.swipe) {
          if (g.swipe < -60) go(1);
          else if (g.swipe > 60) go(-1);
          else { clamp(); apply(true); }
        }
      }
      if (left === 0) g = null; else begin();
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      var p = at(e);
      if (e.ctrlKey) zoomAt(s * Math.exp(-e.deltaY * 0.01), p.x, p.y, false);
      else if (s > 1.01) { x -= e.deltaX; y -= e.deltaY; clamp(); apply(false); }
      else if (e.deltaY < 0) zoomAt(s * 1.6, p.x, p.y, true);
    }, { passive: false });
  })();

  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
