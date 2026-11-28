/* AMD demo — ortak JS. Bağımlılık yok. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var trLower = function (s) { return (s || '').toLocaleLowerCase('tr-TR'); };

  /* Mobil menü */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        toggle.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); toggle.focus();
      }
    });
  }

  /* Karot rayı: kaydırma ilerlemesi */
  var rail = document.querySelector('.karot-rail');
  if (rail) {
    var tick = false;
    var update = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 100;
      rail.style.setProperty('--p', p.toFixed(1) + '%');
      tick = false;
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Kesit seçici (ana sayfa) — role=tablist */
  document.querySelectorAll('[data-kesit]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var svg = root.querySelector('svg');
    var select = function (i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      var stage = tabs[i].dataset.stage;
      if (svg) {
        svg.querySelectorAll('[data-show]').forEach(function (el) {
          var list = el.getAttribute('data-show').split(' ');
          el.classList.toggle('is-off', list.indexOf(stage) === -1);
        });
        svg.setAttribute('aria-label', tabs[i].dataset.alt || '');
      }
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length;
        if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); select((i + 1) % n, true); }
        if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); select((i - 1 + n) % n, true); }
        if (k === 'Home') { e.preventDefault(); select(0, true); }
        if (k === 'End') { e.preventDefault(); select(n - 1, true); }
      });
    });
    var start = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
    select(start < 0 ? 0 : start);
  });

  /* Video: tıklayınca YouTube yükle (gizlilik dostu, hızlı) */
  document.querySelectorAll('[data-youtube]').forEach(function (box) {
    var btn = box.querySelector('.media-hook__play');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var id = box.getAttribute('data-youtube');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      f.title = box.getAttribute('data-title') || 'Video';
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      box.innerHTML = ''; box.appendChild(f);
    });
  });

  /* SSS: arama + kategori filtresi */
  document.querySelectorAll('[data-faq]').forEach(function (root) {
    var input = root.querySelector('.faq-search');
    var buttons = root.querySelectorAll('.filter button');
    var items = Array.prototype.slice.call(root.querySelectorAll('.faq details'));
    var empty = root.querySelector('.empty');
    var count = root.querySelector('[data-count]');
    var cat = 'Tümü';
    var apply = function () {
      var q = trLower(input ? input.value.trim() : '');
      var shown = 0;
      items.forEach(function (d) {
        var okCat = cat === 'Tümü' || d.dataset.kategori === cat;
        var okQ = !q || trLower(d.textContent).indexOf(q) !== -1;
        d.hidden = !(okCat && okQ);
        if (!d.hidden) shown++;
        if (q && !d.hidden) d.open = true;
      });
      if (empty) empty.hidden = shown !== 0;
      if (count) count.textContent = shown + ' soru gösteriliyor';
    };
    if (input) input.addEventListener('input', apply);
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.dataset.kategori;
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    });
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') t.open = true; }
    apply();
  });

  /* Sözlük: A–Z + arama */
  document.querySelectorAll('[data-glossary]').forEach(function (root) {
    var input = root.querySelector('.glossary-search');
    var terms = Array.prototype.slice.call(root.querySelectorAll('.term'));
    var az = root.querySelector('.az');
    var empty = root.querySelector('.empty');
    var letter = '';
    var first = function (el) { return trLower(el.dataset.terim || el.querySelector('dt').textContent).charAt(0).toLocaleUpperCase('tr-TR'); };
    if (az) {
      var letters = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split('');
      var have = {}; terms.forEach(function (t) { have[first(t)] = true; });
      var all = document.createElement('button'); all.type = 'button'; all.textContent = 'Tümü'; all.style.width = 'auto'; all.style.padding = '0 10px';
      all.setAttribute('aria-pressed', 'true'); all.dataset.l = ''; az.appendChild(all);
      letters.forEach(function (l) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.dataset.l = l;
        b.setAttribute('aria-pressed', 'false');
        if (!have[l]) { b.disabled = true; b.setAttribute('aria-label', l + ' harfiyle terim yok'); }
        az.appendChild(b);
      });
      az.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) return;
        letter = b.dataset.l;
        az.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    }
    var apply = function () {
      var q = trLower(input ? input.value.trim() : '');
      var shown = 0;
      terms.forEach(function (t) {
        var ok = (!letter || first(t) === letter) && (!q || trLower(t.textContent).indexOf(q) !== -1);
        t.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    };
    if (input) input.addEventListener('input', apply);
    apply();
  });

  /* İçindekiler: aktif bölüm */
  var toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    var links = toc.querySelectorAll('a[href^="#"]');
    var map = {};
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) map[s.id] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { links.forEach(function (a) { a.classList.remove('is-active'); }); if (map[en.target.id]) map[en.target.id].classList.add('is-active'); }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* Demo formları: gönderim yok, durum mesajı göster */
  document.querySelectorAll('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = f.querySelector('.form-status');
      if (!f.checkValidity()) { f.reportValidity(); return; }
      if (status) { status.hidden = false; status.textContent = 'Sorunuz alındı. (Demo: WordPress sürümünde bu form derneğin e-posta adresine iletilecek.)'; status.focus(); }
      f.reset();
    });
  });
})();
