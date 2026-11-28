/* ==========================================================================
   karsilastir.js — sürüklenebilir önce/sonra karşılaştırma (bağımlılıksız)
   Kullanım A: <div class="karsilastir" data-once="a.jpg" data-sonra="b.jpg"
                 data-once-etiket="Önce · 2009" data-sonra-etiket="Sonra · 2013"
                 data-alt-once="…" data-alt-sonra="…"></div>
   Kullanım B: <div class="karsilastir" data-once-etiket=… data-sonra-etiket=…>
                 <img src="once.jpg" alt="…"><img src="sonra.jpg" alt="…"></div>
   İsteğe bağlı: data-baslangic="50" (yüzde), style="--oran:4/3".
   Fare + dokunma (Pointer Events, dikey kaydırma serbest), klavye ve ekran
   okuyucu için <input type="range">. Hareket azaltma tercihine saygılı.
   Elle başlatma: window.Karsilastir.init(element)
   WP: blok deseni "amd/karsilastir"; bu dosya wp_enqueue_script ile yüklenir.
   ========================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sayac = 0;

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }

  function init(root) {
    if (!root || root.classList.contains('is-ready')) return;
    var imgs = root.querySelectorAll('img');
    var onceImg, sonraImg;
    if (imgs.length >= 2) {
      onceImg = imgs[0]; sonraImg = imgs[1];
    } else {
      onceImg = el('img', null, { src: root.dataset.once || '', alt: root.dataset.altOnce || '', loading: 'lazy', decoding: 'async' });
      sonraImg = el('img', null, { src: root.dataset.sonra || '', alt: root.dataset.altSonra || '', loading: 'lazy', decoding: 'async' });
    }
    onceImg.setAttribute('draggable', 'false'); sonraImg.setAttribute('draggable', 'false');
    var onceEt = root.dataset.onceEtiket || 'Önce';
    var sonraEt = root.dataset.sonraEtiket || 'Sonra';
    var id = 'karsilastir-' + (++sayac);

    var katSonra = el('div', 'karsilastir__kat karsilastir__kat--sonra');
    var katOnce = el('div', 'karsilastir__kat karsilastir__kat--once');
    katSonra.appendChild(sonraImg); katOnce.appendChild(onceImg);
    var e1 = el('span', 'karsilastir__etiket karsilastir__etiket--once', { 'aria-hidden': 'true' }); e1.textContent = onceEt;
    var e2 = el('span', 'karsilastir__etiket karsilastir__etiket--sonra', { 'aria-hidden': 'true' }); e2.textContent = sonraEt;
    var tut = el('div', 'karsilastir__tutamac', { 'aria-hidden': 'true' });
    tut.innerHTML = '<span><svg viewBox="0 0 24 24" focusable="false"><path d="M9 6 3 12l6 6V6Zm6 0v12l6-6-6-6Z"/></svg></span>';
    var range = el('input', 'karsilastir__aralik', {
      type: 'range', min: '0', max: '100', step: '1', id: id,
      'aria-label': 'Karşılaştırma: ' + onceEt + ' ve ' + sonraEt + '. Sola ve sağa ok tuşlarıyla görüntüler arasında kaydırın.'
    });

    root.innerHTML = '';
    root.appendChild(katSonra); root.appendChild(katOnce);
    root.appendChild(e1); root.appendChild(e2); root.appendChild(tut); root.appendChild(range);
    if (!root.hasAttribute('role')) { root.setAttribute('role', 'group'); root.setAttribute('aria-label', onceEt + ' / ' + sonraEt + ' karşılaştırması'); }

    var set = function (p) {
      p = Math.max(0, Math.min(100, p));
      root.style.setProperty('--pos', p + '%');
      range.value = String(Math.round(p));
      range.setAttribute('aria-valuetext', onceEt + ' %' + Math.round(p) + ', ' + sonraEt + ' %' + (100 - Math.round(p)) + ' görünür');
    };
    set(parseFloat(root.dataset.baslangic) || 50);

    range.addEventListener('input', function () { set(parseFloat(range.value)); });
    range.addEventListener('focus', function () { root.classList.add('is-focus'); });
    range.addEventListener('blur', function () { root.classList.remove('is-focus'); });

    var drag = false;
    var fromEvent = function (e) {
      var r = root.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    root.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      drag = true; root.classList.add('is-dragging'); root.classList.remove('is-hint');
      try { root.setPointerCapture(e.pointerId); } catch (x) {}
      // Dokunmada konum ilk yatay harekette ya da dokunup bırakınca değişir:
      // dikey kaydırmak isteyen kullanıcıda görüntü zıplamaz.
      if (e.pointerType !== 'touch') { fromEvent(e); e.preventDefault(); }
    });
    root.addEventListener('pointermove', function (e) { if (drag) fromEvent(e); });
    var stop = function () { drag = false; root.classList.remove('is-dragging'); };
    root.addEventListener('pointerup', function (e) { if (drag && e.pointerType === 'touch') fromEvent(e); stop(); });
    root.addEventListener('pointercancel', stop);
    root.addEventListener('lostpointercapture', stop);

    root.classList.add('is-ready');

    // İlk görünümde küçük ipucu hareketi (reduced-motion'da yok)
    if (!reduce && 'IntersectionObserver' in window && root.dataset.ipucu !== 'yok') {
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        io.disconnect();
        var start = parseFloat(range.value);
        root.classList.add('is-hint');
        setTimeout(function () { if (!drag) set(start - 12); }, 250);
        setTimeout(function () { if (!drag) set(start); }, 1000);
        setTimeout(function () { root.classList.remove('is-hint'); }, 1750);
      }, { threshold: 0.6 });
      io.observe(root);
    }
  }

  function initAll(scope) { (scope || document).querySelectorAll('.karsilastir').forEach(init); }
  window.Karsilastir = { init: init, initAll: initAll };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { initAll(); });
  else initAll();
})();
