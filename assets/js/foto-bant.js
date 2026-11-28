/* Fotoğraflı kapak / bant — küçük yardımcı.
   WP: kapak bloğu (core/cover) deseni; core/cover'ın video arka planı için
   aynı kural tema JS'inde uygulanır.
   - .hero--foto video ve .foto-bant video: mobilde (<760px) ya da
     prefers-reduced-motion'da kaldırılır, yalnızca poster/görsel kalır.
   - [data-gorunur] öğelerine görünür olduklarında .is-inview sınıfı verir
     (bir kez). Hareket azaltılmışsa sınıf hemen eklenir. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = window.matchMedia('(max-width: 759px)').matches;

  document.querySelectorAll('.hero--foto video, .foto-bant video').forEach(function (v) {
    if (reduce || narrow) { v.pause(); v.remove(); return; }
    v.muted = true;
    var p = v.play && v.play();
    if (p && p.catch) p.catch(function () {});
  });

  var els = document.querySelectorAll('[data-gorunur]');
  if (!els.length) return;
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('is-inview'); });
    return;
  }
  document.documentElement.classList.add('js-gorunur');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-inview'); io.unobserve(en.target); }
    });
  }, { threshold: 0.25 });
  els.forEach(function (el) { io.observe(el); });
})();
