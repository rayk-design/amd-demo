/* Siyanürün yolculuğu — kaydırmalı anlatı.
   WP: "amd/scrolly" bloğunun view.js dosyası. Bağımlılık yok.
   JS yoksa ya da hareket azaltılmışsa sayfa statik kalır (her adım kendi çizimiyle). */
(function () {
  'use strict';
  var root = document.querySelector('.sy');
  if (!root || !('IntersectionObserver' in window)) return;
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mq.matches) return;

  var steps = Array.prototype.slice.call(root.querySelectorAll('.sy-step'));
  var layers = Array.prototype.slice.call(root.querySelectorAll('.sy__figure [data-show]'));
  var bars = Array.prototype.slice.call(root.querySelectorAll('.sy__progress span'));
  var now = root.querySelector('[data-now]');
  var title = root.querySelector('[data-title]');
  var names = Array.prototype.slice.call(document.querySelectorAll('.sy-hero__nav a')).map(function (a) { return a.textContent; });
  var current = 0;

  function set(n) {
    if (n === current) return;
    current = n;
    layers.forEach(function (g) {
      g.classList.toggle('is-on', g.getAttribute('data-show').split(' ').indexOf(String(n)) !== -1);
    });
    steps.forEach(function (s) { s.classList.toggle('is-active', Number(s.dataset.step) === n); });
    bars.forEach(function (b, i) {
      b.classList.toggle('is-done', i + 1 < n);
      b.classList.toggle('is-now', i + 1 === n);
    });
    if (now) now.textContent = n;
    if (title) title.textContent = names[n - 1] || '';
  }

  root.classList.add('is-live');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) set(Number(e.target.dataset.step)); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  steps.forEach(function (s) { io.observe(s); });
  set(1);

  /* Kullanıcı ayarı sayfa açıkken değişirse statik moda geç */
  var off = function () { if (mq.matches) { io.disconnect(); root.classList.remove('is-live'); } };
  if (mq.addEventListener) mq.addEventListener('change', off);
})();
