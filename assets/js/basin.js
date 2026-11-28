/* Basın sayfası: bilgi notunu yazdır. WP: "amd/facts" deseninin küçük view.js dosyası. */
(function () {
  'use strict';
  document.querySelectorAll('[data-print-page]').forEach(function (b) {
    b.addEventListener('click', function () { window.print(); });
  });
})();
