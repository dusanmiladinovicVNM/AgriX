/* AgriX sajt — ponašanje stranica (navigacija, pojava pri skrolu,
   prekidači ekrana u crtežima proizvoda, upitna forma).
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

  /* upitna forma: otvara pripremljen email (bez backend-a) */
  var form = document.getElementById('leadForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var missing = ['ime', 'firma', 'email'].filter(function (id) { return !v(id); });
      if (missing.length) {
        var first = document.getElementById(missing[0]);
        if (first) { first.focus(); first.setAttribute('aria-invalid', 'true'); }
        return;
      }
      var interes = Array.prototype.map.call(form.querySelectorAll('input[name="interes"]:checked'), function (c) { return c.value; }).join(', ');
      var firma = v('firma');
      var cilj = v('cilj') || 'Demonstracija';
      var subject = encodeURIComponent('AgriX - ' + cilj + (firma ? ' - ' + firma : ''));
      var body = encodeURIComponent(
        'Želim: ' + cilj + '\n\n' +
        'Ime i prezime: ' + v('ime') + '\n' +
        'Firma: ' + firma + '\n' +
        'Email: ' + v('email') + '\n' +
        'Telefon: ' + v('telefon') + '\n\n' +
        'Tip firme: ' + (v('tip') || '-') + '\n' +
        'Broj otkupnih stanica: ' + (v('stanice') || '-') + '\n' +
        'Vrste robe: ' + (v('roba') || '-') + '\n' +
        'Postojeći softver: ' + (v('softver') || '-') + '\n' +
        'Zanima me: ' + (interes || '-') + '\n\n' +
        'Glavni problem danas:\n' + v('problem')
      );
      window.location.href = 'mailto:office@agrix.rs?subject=' + subject + '&body=' + body;
    });
    form.addEventListener('input', function (e) { if (e.target.value) e.target.removeAttribute('aria-invalid'); });
  }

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

  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
