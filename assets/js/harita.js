/* ==========================================================================
   harita.js — Türkiye maden haritası (bağımlılıksız)
   Desen:
   <div class="harita" data-harita>
     <figure class="harita__sahne"> <svg …> <path data-il="izmir" class="harita__il harita__il--maden"> …
       <button class="harita__isaret harita__isaret--calisiyor" data-maden="ovacik" data-il="izmir"
               aria-pressed="false" aria-controls="harita-panel" aria-label="…"><span></span></button> …
     </figure>
     <div class="harita__panel" id="harita-panel" aria-live="polite">…varsayılan özet…</div>
     <script type="application/json" class="harita__veri">{ "ovacik": {ad, ilAd, ilce, sirket, yil,
        durum, durumMetni, bolge, foto, fotoKaynak?}, … }</script>
   </div>
   Fare ile üzerine gelme / klavye odağı / tıklama bir madeni seçer; il tıklanınca
   o ildeki madenler listelenir. Esc seçimi temizler. Ok tuşları işaretler arasında gezer.
   WP: blok deseni "amd/harita"; bu dosya wp_enqueue_script ile yüklenir.
   ========================================================================== */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function init(root) {
    var veriEl = root.querySelector('.harita__veri');
    if (!veriEl) return;
    var veri = JSON.parse(veriEl.textContent);
    var panel = root.querySelector('.harita__panel');
    var varsayilan = panel.innerHTML;
    var isaretler = Array.prototype.slice.call(root.querySelectorAll('.harita__isaret'));
    var iller = root.querySelectorAll('.harita__il--maden');
    var opt = {
      fotoYolu: root.dataset.fotoYolu || '',
      kaynak: root.dataset.kaynak || '',
      fotoKaynak: root.dataset.fotoKaynak || '',
      tabloOnek: root.dataset.tabloOnek || ''
    };
    var secili = null;

    var ilYak = function (il, sinif) {
      iller.forEach(function (p) { p.classList.toggle(sinif, !!il && p.getAttribute('data-il') === il); });
    };
    var basma = function (id) {
      isaretler.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.maden === id)); });
    };

    var maden = function (id, odakla) {
      var m = veri[id]; if (!m) return;
      secili = id; basma(id); ilYak(m.il, 'is-secili');
      var konum = m.ilce ? esc(m.ilce) + ', ' + esc(m.ilAd) : esc(m.ilAd);
      var h = '<p class="harita__ust">' + esc(m.bolge) + ' · ' + esc(m.ilAd) + '</p>' +
        '<h4>' + esc(m.ad) + ' altın madeni</h4>';
      if (m.foto) h += '<img src="' + esc(opt.fotoYolu + m.foto) + '" alt="' + esc(m.fotoAlt || (m.ad + ' altın madeni, havadan görünüm')) + '" loading="lazy" width="600" height="375">';
      h += '<dl><dt>Şirket</dt><dd>' + esc(m.sirket) + '</dd>' +
        '<dt>Konum</dt><dd>' + konum + ' <span class="visually-hidden">(yaklaşık)</span></dd>' +
        '<dt>Üretime geçiş</dt><dd>' + esc(m.yil) + '</dd>' +
        '<dt>Mevcut durum</dt><dd><span class="sekil sekil--' + esc(m.durum) + '" aria-hidden="true"></span>' + esc(m.durumMetni) + '</dd></dl>';
      if (m.not) h += '<p class="small">' + esc(m.not) + '</p>';
      h += '<p class="source">' + esc(opt.kaynak) + (m.foto ? '. Fotoğraf: ' + esc(opt.fotoKaynak) : '') + '</p>';
      if (opt.tabloOnek) h += '<p class="small" style="margin:0"><a href="#' + esc(opt.tabloOnek + id) + '">Tablodaki satıra git</a></p>';
      panel.innerHTML = h;
      if (odakla) { var b = root.querySelector('.harita__isaret[data-maden="' + id + '"]'); if (b) b.focus(); }
    };

    var il = function (ilId) {
      var ids = Object.keys(veri).filter(function (k) { return veri[k].il === ilId; });
      if (!ids.length) return;
      if (ids.length === 1) { maden(ids[0]); return; }
      secili = null; basma(null); ilYak(ilId, 'is-secili');
      var m0 = veri[ids[0]];
      var h = '<p class="harita__ust">' + esc(m0.bolge) + '</p><h4>' + esc(m0.ilAd) + ': ' + ids.length + ' maden</h4><ul class="harita__liste">';
      ids.forEach(function (k) {
        var m = veri[k];
        h += '<li><button type="button" data-sec="' + esc(k) + '"><span class="sekil sekil--' + esc(m.durum) + '" aria-hidden="true"></span>' +
          esc(m.ad) + '<small>' + esc(m.durumMetni) + '</small></button></li>';
      });
      h += '</ul><p class="source">' + esc(opt.kaynak) + '</p>';
      panel.innerHTML = h;
    };

    var temizle = function () { secili = null; basma(null); ilYak(null, 'is-secili'); panel.innerHTML = varsayilan; };

    isaretler.forEach(function (b, i) {
      var id = b.dataset.maden;
      b.addEventListener('click', function () { maden(id); });
      b.addEventListener('focus', function () { maden(id); });
      b.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) maden(id); ilYak(b.dataset.il, 'is-aktif'); });
      b.addEventListener('mouseleave', function () { ilYak(null, 'is-aktif'); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = isaretler[(i + 1) % isaretler.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = isaretler[(i - 1 + isaretler.length) % isaretler.length];
        if (n) { e.preventDefault(); n.focus(); }
        if (e.key === 'Escape') { temizle(); }
      });
    });
    iller.forEach(function (p) {
      var ilId = p.getAttribute('data-il');
      p.addEventListener('click', function () { il(ilId); });
      p.addEventListener('mouseenter', function () {
        ilYak(ilId, 'is-aktif');
        isaretler.forEach(function (b) { b.classList.toggle('is-soluk', b.dataset.il !== ilId); });
      });
      p.addEventListener('mouseleave', function () { ilYak(null, 'is-aktif'); isaretler.forEach(function (b) { b.classList.remove('is-soluk'); }); });
    });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sec]'); if (b) maden(b.getAttribute('data-sec'), true);
    });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (secili || panel.innerHTML !== varsayilan)) temizle(); });
    root.classList.add('is-ready');
  }

  window.Harita = { init: init };
  var go = function () { document.querySelectorAll('[data-harita]').forEach(init); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
