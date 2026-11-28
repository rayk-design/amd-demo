/* ==========================================================================
   home.js — ana sayfa etkileşimleri (bağımlılıksız, file:// ile çalışır)
   1. Header: koyu girişin üzerinde saydam, girişten sonra dolu (.is-solid)
   2. Sondaj: kaydırmaya bağlı yer altı sahnesi (.sondaj.is-canli)
   3. Döngü: kesit aşamaları kaydırmaya bağlı; sekmeler klavye/tıklama ile
   4. Sayaçlar: [data-sayac] rakamları görünür olunca bir kez sayar
   Hareket azaltılmışsa ya da ekran çok alçaksa 2 ve 3 statik kalır
   (sondaj sıralı liste, döngü klasik sekme).
   WP: tema JS'i olarak ana sayfa şablonunda kuyruğa alınır.
   ========================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var updaters = [];
  var measurers = [];

  /* ---------- 1. Header ---------- */
  var header = document.querySelector('.site-header');
  var giris = document.querySelector('.giris');
  var hdrH = function () { return header ? header.offsetHeight : 0; };
  if (header && giris) {
    updaters.push(function () {
      var y = window.scrollY, son = giris.offsetTop + giris.offsetHeight - hdrH() - 8;
      header.classList.toggle('is-solid', y > son);
      header.classList.toggle('is-koyu', y > 24 && y <= son);
    });
  }

  /* ---------- 2. Sondaj ---------- */
  var sondaj = document.querySelector('.sondaj');
  if (sondaj && !reduce && window.innerHeight >= 520) {
    sondaj.classList.add('is-canli');
    var pist = sondaj.querySelector('.sondaj__pist');
    var sahne = sondaj.querySelector('.sondaj__sahne');
    var stack = sondaj.querySelector('.sondaj__katmanlar');
    var katmanlar = Array.prototype.slice.call(stack.querySelectorAll('.kt'));
    var matkap = sondaj.querySelector('.sondaj__matkap');
    var derinlik = sondaj.querySelector('[data-derinlik]');
    var adimlar = Array.prototype.slice.call(sondaj.querySelectorAll('.adim'));
    var cetvel = Array.prototype.slice.call(sondaj.querySelectorAll('.sondaj__cetvel li'));
    var zorla = null, sonKatman = null;
    var m = {};

    /* Cevher damarındaki altın pulları (dekoratif; damar yolu ile aynı dalga) */
    var pullar = sondaj.querySelector('.kt__pullar');
    if (pullar) {
      var seed = 7;
      var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      var merkez = function (x) { return 300 + 70 * Math.sin(x / 1440 * 2 * Math.PI * 1.15 + 0.6) + 25 * Math.sin(x / 1440 * 2 * Math.PI * 3.1); };
      var kalin = function (x) { return 70 + 30 * Math.sin(x / 1440 * 2 * Math.PI * 2.2 + 1); };
      var frag = document.createDocumentFragment();
      for (var i = 0; i < 110; i++) {
        var x = rnd() * 1440;
        var y = merkez(x) + (rnd() * 2 - 1) * kalin(x) * 0.85;
        var s = document.createElement('span');
        var size = 2 + Math.pow(rnd(), 2.2) * 7;
        if (size > 6) s.className = 'yildiz';
        s.style.left = (x / 14.4).toFixed(2) + '%';
        s.style.top = (y / 6).toFixed(2) + '%';
        s.style.setProperty('--s', size.toFixed(1) + 'px');
        s.style.setProperty('--d', (-rnd() * 2.6).toFixed(2) + 's');
        frag.appendChild(s);
      }
      pullar.appendChild(frag);
    }

    measurers.push(function () {
      m.vh = sahne.clientHeight;
      m.stackH = stack.offsetHeight;
      m.zemin = katmanlar[0].offsetHeight;
      m.tops = katmanlar.map(function (k) { return k.offsetTop; });
      m.pistTop = pist.getBoundingClientRect().top + window.scrollY;
      m.total = pist.offsetHeight - m.vh;
      m.ucY = (window.innerWidth < 861 ? 0.4 : 0.55) * m.vh;
      matkap.style.setProperty('--zemin', m.zemin + 'px');
    });

    var aktifEt = function (ad) {
      if (ad === sonKatman) return;
      sonKatman = ad;
      adimlar.forEach(function (a) { a.classList.toggle('is-aktif', a.dataset.katman === ad); });
      cetvel.forEach(function (l) { l.classList.toggle('is-aktif', l.dataset.katman === ad); });
    };

    updaters.push(function () {
      var y = window.scrollY;
      if (y < m.pistTop - window.innerHeight * 1.5 || y > m.pistTop + m.total + window.innerHeight) return;
      var p = clamp((y - m.pistTop) / m.total, 0, 1);
      // Başta ve sonda kısa bekleme: başlık okunsun, son kart dursun
      var q = clamp((p - 0.1) / 0.85, 0, 1);
      var ty = q * (m.stackH - m.vh);
      var ucStack = m.zemin + q * (m.stackH - m.vh + m.ucY - m.zemin);
      stack.style.transform = 'translate3d(0,' + (-ty).toFixed(1) + 'px,0)';
      matkap.style.setProperty('--boy', (ucStack - m.zemin).toFixed(1) + 'px');
      if (derinlik) derinlik.textContent = Math.round(q * 400).toLocaleString('tr-TR');
      var bak = ucStack - 0.08 * m.vh, ad = 'gok';
      for (var i = 0; i < katmanlar.length; i++) if (m.tops[i] <= bak) ad = katmanlar[i].dataset.katman;
      aktifEt(zorla || ad);
    });

    /* Klavye: gizli karttaki bağlantıya odaklanılırsa o kart gösterilir */
    adimlar.forEach(function (a) {
      a.addEventListener('focusin', function () { zorla = a.dataset.katman; sonKatman = null; aktifEt(zorla); });
      a.addEventListener('focusout', function () { zorla = null; sonKatman = null; run(); });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { sondaj.classList.toggle('is-gorunur', en[0].isIntersecting); }).observe(sondaj);
    } else { sondaj.classList.add('is-gorunur'); }
  }

  /* ---------- 3. Döngü (kesit) ---------- */
  var dongu = document.querySelector('.dongu');
  var root = document.querySelector('[data-dongu]');
  if (dongu && root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var svg = root.querySelector('svg');
    var groups = Array.prototype.slice.call(svg.querySelectorAll('[data-show]'));
    var stages = tabs.map(function (t) { return t.dataset.stage; });
    var gStages = groups.map(function (g) { return g.getAttribute('data-show').split(' ').map(function (s) { return stages.indexOf(s); }); });
    var current = -1;
    var canli = !reduce;
    var dPist = dongu.querySelector('.dongu__pist');
    var dSahne = dongu.querySelector('.dongu__sahne');
    var dm = {};

    var select = function (i, focus) {
      if (i !== current) {
        current = i;
        tabs.forEach(function (t, j) {
          var on = i === j;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
        svg.setAttribute('aria-label', tabs[i].dataset.alt || '');
        if (!canli) groups.forEach(function (g, k) { g.classList.toggle('is-off', gStages[k].indexOf(i) === -1); });
      }
      if (focus) tabs[i].focus();
    };

    /* Sürekli geçiş: x = 0..4 (aşama ekseni) */
    var w = function (s, x) {
      var c = s + 0.5, d = Math.abs(x - c);
      if ((s === 0 && x < c) || (s === 3 && x > c)) return 1;
      return clamp(1 - (d - 0.44) / 0.12, 0, 1);
    };
    var render = function (x) {
      groups.forEach(function (g, k) {
        var o = 0;
        gStages[k].forEach(function (s) { o = Math.max(o, w(s, x)); });
        g.style.opacity = o.toFixed(3);
        g.classList.remove('is-off');
      });
      svg.style.setProperty('--buyume', clamp((x - 2.75) / 0.7, 0.15, 1).toFixed(3));
      svg.style.setProperty('--kamyon', (clamp(x - 1, 0, 1) * 44 - 22).toFixed(1) + 'px');
      var stage = clamp(Math.floor(x), 0, 3);
      tabs.forEach(function (t, j) { t.style.setProperty('--dolum', clamp(x - j, 0, 1).toFixed(3)); });
      select(stage);
    };

    var segmentTop = function (i) { return dm.pistTop - hdrH() + ((i + 0.5) / 4) * dm.total; };
    var go = function (i, focus) {
      select(i, focus);
      if (canli) window.scrollTo({ top: segmentTop(i), behavior: reduce ? 'auto' : 'smooth' });
    };

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { go(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, to = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') to = (i + 1) % n;
        if (k === 'ArrowLeft' || k === 'ArrowUp') to = (i - 1 + n) % n;
        if (k === 'Home') to = 0;
        if (k === 'End') to = n - 1;
        if (to !== null) { e.preventDefault(); go(to, true); }
      });
    });

    if (canli) {
      dongu.classList.add('is-canli');
      measurers.push(function () {
        // Sahne içeriği ekrana sığmıyorsa kaydırmaya bağlı modu kapat
        var fits = dSahne.firstElementChild.offsetHeight <= window.innerHeight - hdrH() + 4 && window.innerHeight >= 520;
        if (!fits && dongu.classList.contains('is-canli')) {
          dongu.classList.remove('is-canli'); canli = false;
          groups.forEach(function (g) { g.style.opacity = ''; });
          var c = current; current = -1; select(c < 0 ? 0 : c);
          return;
        }
        dm.pistTop = dPist.getBoundingClientRect().top + window.scrollY;
        dm.total = dPist.offsetHeight - dSahne.offsetHeight;
      });
      updaters.push(function () {
        if (!canli) return;
        var p = clamp((window.scrollY + hdrH() - dm.pistTop) / dm.total, 0, 1);
        render(p * 4);
      });
    } else {
      select(0);
    }
  }

  /* ---------- 4. Sayaçlar ---------- */
  var sayaclar = Array.prototype.slice.call(document.querySelectorAll('[data-sayac]'));
  if (sayaclar.length && !reduce && 'IntersectionObserver' in window) {
    var hazirla = function (el) {
      var t = el.textContent.trim();
      var mm = t.match(/\d[\d.,]*/);
      if (!mm) return null;
      var raw = mm[0].replace(/[.,]$/, '');
      var dec = raw.indexOf(',') > -1 ? raw.split(',')[1].length : 0;
      var val = parseFloat(raw.replace(/\./g, '').replace(',', '.'));
      var on = t.slice(0, mm.index), son = t.slice(mm.index + raw.length);
      var gorsel = document.createElement('span');
      gorsel.setAttribute('aria-hidden', 'true');
      var gizli = document.createElement('span');
      gizli.className = 'visually-hidden';
      gizli.textContent = t;
      el.textContent = '';
      el.appendChild(gorsel); el.appendChild(gizli);
      var yaz = function (v) { gorsel.textContent = on + v.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + son; };
      return { el: el, val: val, yaz: yaz };
    };
    var items = sayaclar.map(hazirla).filter(Boolean);
    items.forEach(function (it) {
      // Ekranın altında kalanlar sıfırdan başlar; görünürdekiler olduğu gibi kalır
      if (it.el.getBoundingClientRect().top > window.innerHeight) it.yaz(0); else it.yaz(it.val), it.bitti = true;
    });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var it = items.filter(function (x) { return x.el === e.target; })[0];
        if (!it || it.bitti) return;
        it.bitti = true;
        var t0 = null, dur = 1600;
        var step = function (ts) {
          if (!t0) t0 = ts;
          var k = clamp((ts - t0) / dur, 0, 1), e2 = 1 - Math.pow(1 - k, 3);
          it.yaz(k < 1 ? it.val * e2 : it.val);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    items.forEach(function (it) { io.observe(it.el); });
  }

  /* ---------- Döngü: kaydırma + ölçüm ---------- */
  var ticking = false;
  var run = function () { ticking = false; updaters.forEach(function (f) { f(); }); };
  var measure = function () { measurers.forEach(function (f) { f(); }); run(); };
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(measure, 120); });
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
})();
