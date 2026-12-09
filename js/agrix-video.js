/* =====================================================================
   AgriX video (-r) — vremenska osa nad DOM-om, bez biblioteka.

   Scena:   [data-vx-in="id1 id2"]  vidljivo dok traje bilo koja od scena
   Trenutak: [data-at="1.2"] [data-until="3"]  sekunde od pocetka najblize
            scene-roditelja; dobija .is-at u tom prozoru
   Brojac:  [data-count="od:do"] + data-at + data-dur (+ data-dec)
   Kucanje: [data-type="tekst"] + data-at + data-dur (polje: value; select:
            opcija sa tim tekstom kad kucanje zavrsi, do tada prva)
   Crtanje: <path data-draw> + data-at + data-dur (potpis)
   Akcije:  scene[i].acts = [{ at, tap: 'selektor' }]      (prst, telefon)
                            [{ at, move|click: 'selektor' }] (kursor, desktop)
   Kamera:  scene[i].cam = [{ at, x, y, z, d }]  — u trenutku at kadar je
            centriran na (x, y) elementa [data-vx-cam] (njegovi px), uvecan z
            puta; prelaz traje d sekundi pre toga. Bez kljuca: ceo element.
   Okviri:  <iframe data-vx-doc="ime"> — ekran iz snimka aplikacije. Selektor
            'ime>>sel' gadja element u njemu; vreme ide od scene okvira.
            AgxVideo.ready(root, fn) ceka da se svi okviri ucitaju.
   Skrol:   [data-vx-scroll="t:y t:y ..."]  scrollTop po kljucevima
   Brisanje: [data-vx-wipe] + data-at + data-dur  otkriva element s leva
   Klasa:   [data-vx-cls="ime"] uz data-at  — ta klasa umesto samo .is-at
   Kuke:    AgxVideo.hook(root, { 'ime' | 'selektor': { atribut: vrednost } })
            pre pokretanja — vreme za markup koji pravi generator. 'ime' je
            [data-h="ime"]; '+class' dodaje klasu, null brise atribut.

   Stanje se racuna iz vremena t, pa premotavanje uvek daje isti kadar.
   ===================================================================== */
(function () {
  'use strict';

  var W = 1600, H = 900;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function fmt(n, dec) {
    var s = (dec ? n.toFixed(dec) : String(Math.round(n))).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return s.join(',');
  }
  function mmss(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
  function num(el, name, def) { var v = el.getAttribute(name); return v === null || v === '' ? def : parseFloat(v); }

  /* Okviri (iframe) sa ekranima iz snimaka aplikacije. */
  var FRAME_CSS =
    '[data-at]:not(.vx-keep):not([data-count]):not([data-type]):not([data-vx-wipe]):not(.is-at),[data-until]:not(.vx-keep):not(.is-at){opacity:0!important;visibility:hidden!important}' +
    '.vx-gone:not(.is-at){display:none!important}.vx-hide{display:none!important}' +
    '.vx-hl.is-at{outline:3px solid rgba(200,168,75,.9)!important;outline-offset:3px;border-radius:12px}' +
    '.vx-focus.is-at{border-color:#5EA135!important;box-shadow:0 0 0 3px rgba(94,161,53,.3)!important}';
  function frames(root) { return [].slice.call(root.querySelectorAll('iframe[data-vx-doc]')); }
  function find(root, sel) {
    var m = /^([\w-]+)>>(.+)$/.exec(sel);
    if (m) {
      var f = root.querySelector('iframe[data-vx-doc="' + m[1] + '"]'), d = f && f.contentDocument;
      return d ? [].slice.call(d.querySelectorAll(m[2])) : [];
    }
    var out = [].slice.call(root.querySelectorAll(sel));
    frames(root).forEach(function (f) { if (f.contentDocument) out = out.concat([].slice.call(f.contentDocument.querySelectorAll(sel))); });
    return out;
  }
  function host(el) {
    var w = el.ownerDocument && el.ownerDocument.defaultView;
    return el.ownerDocument !== document && w && w.frameElement ? w.frameElement : null;
  }
  function setText(el, s) {
    if (el.tagName === 'SELECT') {
      var o = [].filter.call(el.options, function (x) { return x.text === s; })[0];
      el.selectedIndex = o ? o.index : 0;
    } else if (/^(INPUT|TEXTAREA)$/.test(el.tagName)) el.value = s;
    else el.textContent = s;
  }

  /* Deterministican "QR" (nije citljiv kod — samo izgled). */
  function paintQr(el) {
    var n = 25, seed = 0, txt = el.getAttribute('data-qr') || 'agrix', svg = '';
    for (var i = 0; i < txt.length; i++) seed = (seed * 31 + txt.charCodeAt(i)) >>> 0;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    function finder(x, y) {
      return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="currentColor"/>' +
        '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/>' +
        '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="currentColor"/>';
    }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rnd() > 0.52) svg += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    el.innerHTML = '<svg viewBox="-1 -1 ' + (n + 2) + ' ' + (n + 2) + '" shape-rendering="crispEdges" aria-hidden="true">' +
      '<rect x="-1" y="-1" width="' + (n + 2) + '" height="' + (n + 2) + '" fill="#fff"/><g fill="currentColor">' + svg + '</g>' +
      finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + '</svg>';
  }

  function Video(root, scenes) {
    var self = this;
    this.root = root;
    this.stage = root.querySelector('[data-vx-stage]');
    this.scenes = scenes;
    var t0 = 0, map = {};
    scenes.forEach(function (s) { s.start = t0; t0 += s.dur; s.end = t0; map[s.id] = s; });
    this.duration = t0;
    this.t = 0; this.playing = false; this.scale = 1;

    [].forEach.call(root.querySelectorAll('[data-qr]'), paintQr);
    frames(root).forEach(function (f) {
      var d = f.contentDocument;
      if (d && d.head && !d.getElementById('vx-frame-css')) {
        var st = d.createElement('style'); st.id = 'vx-frame-css'; st.textContent = FRAME_CSS; d.head.appendChild(st);
      }
    });
    function all(sel) { return find(root, sel); }

    function span(el) {
      var ids = el.getAttribute('data-vx-in').split(/\s+/), a = Infinity, b = -Infinity;
      ids.forEach(function (id) { var s = map[id]; if (s) { a = Math.min(a, s.start); b = Math.max(b, s.end); } });
      return { a: a, b: b };
    }
    this.nodes = [].map.call(root.querySelectorAll('[data-vx-in]'), function (el) {
      var s = span(el); return { el: el, a: s.a, b: s.b, on: null };
    });
    function base(el) {
      var p = el.closest('[data-vx-in]'), f;
      if (!p && (f = host(el))) p = f.closest('[data-vx-in]');
      return p ? span(p) : { a: 0, b: self.duration };
    }
    this.marks = [].map.call(root.querySelectorAll('[data-vx-mark]'), function (el) {
      var ids = el.getAttribute('data-vx-mark').split(/\s+/);
      return { el: el, ss: ids.map(function (id) { return map[id]; }).filter(Boolean), cls: el.getAttribute('data-vx-cls') || 'is-active', on: null };
    });
    this.ats = all('[data-at],[data-until]').map(function (el) {
      if (el.hasAttribute('data-count') || el.hasAttribute('data-type') || el.hasAttribute('data-draw') || el.hasAttribute('data-vx-wipe')) return null;
      var b = base(el);
      return { el: el, a: b.a + num(el, 'data-at', 0), b: el.hasAttribute('data-until') ? b.a + num(el, 'data-until', 0) : b.b, cls: el.getAttribute('data-vx-cls'), on: null };
    }).filter(Boolean);
    this.counts = all('[data-count]').map(function (el) {
      var b = base(el), p = el.getAttribute('data-count').split(':');
      return { el: el, a: b.a + num(el, 'data-at', 0), d: num(el, 'data-dur', 1), f: parseFloat(p[0]), to: parseFloat(p[1]), dec: num(el, 'data-dec', 0), last: null };
    });
    this.types = all('[data-type]').map(function (el) {
      var b = base(el);
      return { el: el, a: b.a + num(el, 'data-at', 0), d: num(el, 'data-dur', 0.6), s: el.getAttribute('data-type'), last: null };
    });
    this.draws = all('[data-draw]').map(function (el) {
      var b = base(el), len = el.getTotalLength ? el.getTotalLength() : 1000;
      el.style.strokeDasharray = len;
      return { el: el, a: b.a + num(el, 'data-at', 0), d: num(el, 'data-dur', 1), len: len };
    });
    this.scrolls = all('[data-vx-scroll]').map(function (el) {
      var k = el.getAttribute('data-vx-scroll').trim().split(/\s+/).map(function (p) {
        p = p.split(':'); return { t: parseFloat(p[0]), y: parseFloat(p[1]) };
      });
      return { el: el, a: base(el).a, k: k, last: null };
    });
    this.wipes = all('[data-vx-wipe]').map(function (el) {
      var b = base(el);
      return { el: el, a: b.a + num(el, 'data-at', 0), d: num(el, 'data-dur', 1), last: null };
    });
    this.all = all;

    /* akcije: prst (tap) i kursor (move/click) */
    this.taps = []; this.keys = [];
    scenes.forEach(function (s) {
      (s.acts || []).forEach(function (a) {
        var T = s.start + a.at;
        if (a.tap) {
          var dot = document.createElement('span');
          dot.className = 'vx-tap'; dot.setAttribute('aria-hidden', 'true');
          self.stage.appendChild(dot);
          self.taps.push({ T: T, sel: a.tap, dot: dot });
        }
        if (a.move || a.click) self.keys.push({ T: T, sel: a.move || a.click, click: !!a.click, scene: s });
      });
    });
    this.keys.sort(function (x, y) { return x.T - y.T; });
    this.cursor = root.querySelector('[data-vx-cursor]');

    this.cam = root.querySelector('[data-vx-cam]');
    this.camKeys = [];
    scenes.forEach(function (s) {
      (s.cam || []).forEach(function (c) {
        self.camKeys.push({ T: s.start + c.at, x: c.x, y: c.y, z: c.z || 1, d: c.d || 0.9 });
      });
    });
    this.camKeys.sort(function (x, y) { return x.T - y.T; });

    this.buildBar();
    this.fit();
    window.addEventListener('resize', function () { self.fit(); self.render(true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.render(true); });

    this.render(true);
    if (!reduce) this.play(); else this.seek(scenes.length > 1 ? scenes[1].start + 0.01 : 0);

    /* pauza kad video nije na ekranu ili je tab sakriven */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var vis = es[0].isIntersecting;
        if (!vis && self.playing) { self.autoPaused = true; self.pause(); }
        else if (vis && self.autoPaused) { self.autoPaused = false; self.play(); }
      }, { threshold: 0.25 }).observe(root);
    }
  }

  /* Uspravan raspored (900x1600) za uzan okvir, ako ga stranica podrzava. */
  Video.prototype.fit = function () {
    var r = this.root.getBoundingClientRect();
    var tall = this.root.hasAttribute('data-vx-tall') && r.height > r.width * 1.1;
    var w = tall ? H : W, h = tall ? W : H;
    this.root.classList.toggle('is-tall', tall);
    this.stage.style.width = w + 'px'; this.stage.style.height = h + 'px';
    var s = Math.min(r.width / w, r.height / h);
    this.scale = s;
    this.stage.style.transform = 'translate(' + ((r.width - w * s) / 2) + 'px,' + ((r.height - h * s) / 2) + 'px) scale(' + s + ')';
  };

  Video.prototype.pos = function (sel) {
    var el = typeof sel === 'string' ? this.all(sel)[0] : sel;
    if (!el) return null;
    var r = el.getBoundingClientRect(), st = this.stage.getBoundingClientRect(), f = host(el);
    if (!r.width && !r.height) return null;
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (f) { var fr = f.getBoundingClientRect(), k = fr.width / (f.offsetWidth || 1); x = fr.left + x * k; y = fr.top + y * k; }
    return { x: (x - st.left) / this.scale, y: (y - st.top) / this.scale };
  };

  Video.prototype.renderCam = function (t) {
    var c = this.cam;
    if (!c) return;
    var cw = c.offsetWidth, ch = c.offsetHeight, fw = c.parentNode.clientWidth, fh = c.parentNode.clientHeight;
    if (!cw || !fw) return;
    var k = this.camKeys, home = { x: cw / 2, y: ch / 2, z: 1 }, i = -1;
    while (i + 1 < k.length && k[i + 1].T <= t) i++;
    var from = i >= 0 ? k[i] : home, next = k[i + 1], p = from;
    if (next) {
      var q = ease(clamp((t - (next.T - next.d)) / next.d, 0, 1));
      if (q > 0) p = { x: from.x + (next.x - from.x) * q, y: from.y + (next.y - from.y) * q, z: from.z + (next.z - from.z) * q };
    }
    var S = Math.min(fw / cw, fh / ch) * p.z;
    function axis(f, len, v) { var full = len * S; return full <= f ? (f - full) / 2 : clamp(f / 2 - v * S, f - full, 0); }
    var tx = axis(fw, cw, p.x), ty = axis(fh, ch, p.y);
    var tr = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) scale(' + S.toFixed(4) + ')';
    if (tr !== this.lastCam) { this.lastCam = tr; c.style.transform = tr; }
  };

  Video.prototype.render = function (force) {
    var t = this.t, end = this.duration, i, n, on;
    this.renderCam(t);
    for (i = 0; i < this.nodes.length; i++) {
      n = this.nodes[i]; on = t >= n.a && (t < n.b || (n.b >= end && t >= end));
      if (on !== n.on || force) { n.on = on; n.el.classList.toggle('is-on', on); }
    }
    for (i = 0; i < this.marks.length; i++) {
      n = this.marks[i]; on = false;
      for (var j = 0; j < n.ss.length; j++) if (t >= n.ss[j].start && (t < n.ss[j].end || (n.ss[j].end >= end && t >= end))) on = true;
      if (on !== n.on || force) { n.on = on; n.el.classList.toggle(n.cls, on); }
    }
    for (i = 0; i < this.ats.length; i++) {
      n = this.ats[i]; on = t >= n.a && (t < n.b || (n.b >= end && t >= end));
      if (on !== n.on || force) { n.on = on; n.el.classList.toggle('is-at', on); if (n.cls) n.el.classList.toggle(n.cls, on); }
    }
    for (i = 0; i < this.counts.length; i++) {
      n = this.counts[i];
      var v = n.f + (n.to - n.f) * ease(clamp((t - n.a) / n.d, 0, 1)), txt = fmt(v, n.dec);
      if (txt !== n.last) { n.last = txt; setText(n.el, txt); }
    }
    for (i = 0; i < this.types.length; i++) {
      n = this.types[i];
      var p = clamp((t - n.a) / n.d, 0, 1), k = Math.round(n.s.length * p), s = n.s.slice(0, k);
      if (s !== n.last) { n.last = s; setText(n.el, s); }
      n.el.classList.toggle('is-typing', p > 0 && p < 1);
    }
    for (i = 0; i < this.draws.length; i++) {
      n = this.draws[i];
      n.el.style.strokeDashoffset = n.len * (1 - clamp((t - n.a) / n.d, 0, 1));
    }
    for (i = 0; i < this.scrolls.length; i++) {
      n = this.scrolls[i];
      var tt = t - n.a, ks = n.k, y = ks[0].y;
      for (var j2 = 1; j2 < ks.length; j2++) {
        if (tt >= ks[j2].t) { y = ks[j2].y; continue; }
        if (tt > ks[j2 - 1].t) y = ks[j2 - 1].y + (ks[j2].y - ks[j2 - 1].y) * ease((tt - ks[j2 - 1].t) / (ks[j2].t - ks[j2 - 1].t));
        break;
      }
      y = Math.round(y);
      if (y !== n.last || force) { n.last = y; n.el.scrollTop = y; }
    }
    for (i = 0; i < this.wipes.length; i++) {
      n = this.wipes[i];
      var cl = 'inset(0 ' + (100 - 100 * clamp((t - n.a) / n.d, 0, 1)).toFixed(1) + '% 0 0)';
      if (cl !== n.last) { n.last = cl; n.el.style.clipPath = cl; }
    }
    for (i = 0; i < this.taps.length; i++) {
      n = this.taps[i]; var q = (t - n.T) / 0.75;
      if (q >= 0 && q < 1) {
        var ps = this.pos(n.sel);
        if (ps) {
          n.dot.style.left = ps.x + 'px'; n.dot.style.top = ps.y + 'px';
          n.dot.style.opacity = q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85;
          n.dot.style.transform = 'translate(-50%,-50%) scale(' + (0.55 + q * 0.9) + ')';
          n.dot.style.display = 'block';
        }
      } else if (n.dot.style.display !== 'none') n.dot.style.display = 'none';
    }
    this.renderCursor(t);
    this.renderBar();
  };

  Video.prototype.renderCursor = function (t) {
    var c = this.cursor, k = this.keys;
    if (!c || !k.length) return;
    var scene = null;
    for (var j = 0; j < this.scenes.length; j++) if (t >= this.scenes[j].start && t < this.scenes[j].end) scene = this.scenes[j];
    var vis = !!(scene && scene.cursor);
    c.classList.toggle('is-on', vis);
    if (!vis) return;
    var i = -1;
    while (i + 1 < k.length && k[i + 1].T <= t) i++;
    var self = this;
    function kp(key) { var q = self.pos(key.sel); if (q) key.p = q; return q || key.p || null; }
    var next = k[i + 1], to = next ? kp(next) : null, from = i >= 0 ? kp(k[i]) : null, p;
    if (!from) from = to || { x: W * 0.62, y: H * 0.9 };
    if (next && to) {
      var prevT = i >= 0 ? k[i].T : scene.start, dur = Math.min(0.75, Math.max(0.2, next.T - prevT - 0.15));
      var q = clamp((t - (next.T - dur)) / dur, 0, 1);
      p = { x: from.x + (to.x - from.x) * ease(q), y: from.y + (to.y - from.y) * ease(q) };
    } else p = from;
    c.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
    c.classList.toggle('is-click', i >= 0 && k[i].click && t - k[i].T < 0.28);
  };

  Video.prototype.buildBar = function () {
    var self = this, bar = this.root.querySelector('[data-vx-bar]');
    if (!bar) return;
    var chapters = [];
    this.scenes.forEach(function (s) {
      var last = chapters[chapters.length - 1];
      var name = s.chapter || '';
      if (!last || last.name !== name) chapters.push({ name: name, a: s.start, b: s.end });
      else last.b = s.end;
    });
    bar.innerHTML =
      '<button type="button" class="vx-bar__btn" data-vx-play aria-label="Pusti"></button>' +
      '<div class="vx-bar__track" data-vx-track role="slider" tabindex="0" aria-label="Vreme u videu" aria-valuemin="0" aria-valuemax="' + Math.round(this.duration) + '">' +
        '<div class="vx-bar__chapters">' + chapters.map(function (c) {
          return '<span class="vx-bar__ch" style="flex:' + (c.b - c.a).toFixed(2) + '" data-vx-seek="' + c.a.toFixed(2) + '">' + (c.name ? '<i>' + c.name + '</i>' : '') + '</span>';
        }).join('') + '</div>' +
        '<div class="vx-bar__fill" data-vx-fill></div>' +
      '</div>' +
      '<span class="vx-bar__time" data-vx-time>0:00</span>' +
      (document.fullscreenEnabled ? '<button type="button" class="vx-bar__fs" data-vx-fs aria-label="Ceo ekran"></button>' : '');
    this.btn = bar.querySelector('[data-vx-play]');
    this.fill = bar.querySelector('[data-vx-fill]');
    this.time = bar.querySelector('[data-vx-time]');
    this.track = bar.querySelector('[data-vx-track]');

    this.btn.addEventListener('click', function () { self.toggle(); });
    var fs = bar.querySelector('[data-vx-fs]');
    if (fs) fs.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (self.root.requestFullscreen) self.root.requestFullscreen().catch(function () {});
    });
    var drag = false;
    function at(ev) {
      var r = self.track.getBoundingClientRect();
      self.seek(clamp((ev.clientX - r.left) / r.width, 0, 1) * self.duration);
    }
    this.track.addEventListener('pointerdown', function (ev) {
      drag = true; self.wasPlaying = self.playing; self.pause(); self.track.setPointerCapture(ev.pointerId); at(ev);
    });
    this.track.addEventListener('pointermove', function (ev) { if (drag) at(ev); });
    this.track.addEventListener('pointerup', function () { drag = false; if (self.wasPlaying) self.play(); });
    this.track.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight') { self.seek(self.t + 5); ev.preventDefault(); }
      if (ev.key === 'ArrowLeft') { self.seek(self.t - 5); ev.preventDefault(); }
      if (ev.key === 'Home') { self.seek(0); ev.preventDefault(); }
    });
    this.root.addEventListener('keydown', function (ev) {
      if ((ev.key === ' ' || ev.key === 'k') && ev.target === self.root) { self.toggle(); ev.preventDefault(); }
    });
    this.stage.addEventListener('click', function () { self.toggle(); });

    var idle;
    function wake() {
      self.root.classList.add('is-awake');
      clearTimeout(idle); idle = setTimeout(function () { self.root.classList.remove('is-awake'); }, 2200);
    }
    this.root.addEventListener('pointermove', wake);
    this.root.addEventListener('focusin', wake);
  };

  Video.prototype.renderBar = function () {
    if (!this.fill) return;
    this.fill.style.width = (100 * this.t / this.duration) + '%';
    var tx = mmss(this.t) + ' / ' + mmss(this.duration);
    if (tx !== this.lastTime) { this.lastTime = tx; this.time.textContent = tx; this.track.setAttribute('aria-valuenow', Math.round(this.t)); this.track.setAttribute('aria-valuetext', tx); }
    var ended = this.t >= this.duration;
    this.btn.className = 'vx-bar__btn ' + (this.playing ? 'is-pause' : ended ? 'is-replay' : 'is-play');
    this.btn.setAttribute('aria-label', this.playing ? 'Pauza' : ended ? 'Pogledaj ponovo' : 'Pusti');
    this.root.classList.toggle('is-paused', !this.playing);
  };

  Video.prototype.seek = function (t) { this.t = clamp(t, 0, this.duration); this.render(); };
  Video.prototype.toggle = function () { if (this.playing) this.pause(); else this.play(); };
  Video.prototype.pause = function () { this.playing = false; this.render(); };
  Video.prototype.play = function () {
    var self = this;
    if (this.t >= this.duration) this.t = 0;
    if (this.playing) return;
    this.playing = true;
    var last = performance.now();
    function frame(now) {
      if (!self.playing) return;
      self.t += Math.min(0.25, (now - last) / 1000); last = now;
      if (self.t >= self.duration) { self.t = self.duration; self.playing = false; }
      self.render();
      if (self.playing) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    this.render();
  };

  window.AgxVideo = function (root, scenes) { return new Video(root, scenes); };
  window.AgxVideo.ready = function (root, cb) {
    var fs = frames(root), left = fs.length;
    if (!left) { cb(); return; }
    fs.forEach(function (f) {
      var fired = false;
      function done() { if (fired) return; fired = true; if (--left === 0) cb(); }
      var d = f.contentDocument;
      if (d && d.readyState === 'complete' && d.URL !== 'about:blank') done(); else f.addEventListener('load', done);
    });
  };
  window.AgxVideo.hook = function (root, map) {
    Object.keys(map).forEach(function (key) {
      var sel = /^[\w-]+$/.test(key) ? '[data-h="' + key + '"]' : key, els = find(root, sel), at = map[key];
      if (!els.length && window.console) console.warn('vx hook: nema ' + key);
      els.forEach(function (el) {
        Object.keys(at).forEach(function (a) {
          if (a === '+class') at[a].split(/\s+/).forEach(function (c) { if (c) el.classList.add(c); });
          else if (at[a] === null) el.removeAttribute(a); else el.setAttribute(a, at[a]);
        });
      });
    });
  };
})();
