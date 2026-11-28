/* Öğretmenler için — test denetimi ve tek etkinlik yazdırma.
   WP: "amd/quiz" ve "amd/sheet" bloklarının view.js dosyası. Bağımlılık yok.
   JS yoksa: her sorunun yanıtı "Doğru yanıt ve açıklama" kutusunda açılabilir. */
(function () {
  'use strict';

  /* Test */
  var quiz = document.querySelector('[data-quiz]');
  if (quiz) {
    var qs = Array.prototype.slice.call(quiz.querySelectorAll('.quiz__q'));
    var check = function (q, announce) {
      var ok = q.dataset.ok;
      var picked = q.querySelector('input:checked');
      var verdict = q.querySelector('.quiz__verdict');
      q.querySelectorAll('label').forEach(function (l) { l.classList.remove('is-ok', 'is-no'); });
      if (!picked) {
        if (announce) { verdict.className = 'quiz__verdict'; verdict.textContent = 'Önce bir seçenek işaretleyin.'; }
        return null;
      }
      var right = picked.value === ok;
      q.querySelector('input[value="' + ok + '"]').closest('label').classList.add('is-ok');
      if (!right) picked.closest('label').classList.add('is-no');
      verdict.className = 'quiz__verdict ' + (right ? 'ok' : 'no');
      verdict.textContent = right ? 'Doğru.' : 'Bu kez olmadı. Doğru yanıt yeşil çizgiyle işaretlendi.';
      q.querySelector('.quiz__exp').open = true;
      q.dataset.done = '1';
      return right;
    };
    qs.forEach(function (q) {
      q.querySelector('.quiz__check').addEventListener('click', function () { check(q, true); });
    });
    var total = quiz.querySelector('.quiz__total');
    quiz.querySelector('.quiz__score').addEventListener('click', function () {
      var right = 0, answered = 0;
      qs.forEach(function (q) { var r = check(q, false); if (r !== null) { answered++; if (r) right++; } });
      total.textContent = answered === 0
        ? 'Henüz hiçbir soruyu yanıtlamadınız.'
        : qs.length + ' sorudan ' + right + ' doğru' + (answered < qs.length ? ' (' + (qs.length - answered) + ' soru boş).' : '.');
    });
    quiz.addEventListener('reset', function () {
      qs.forEach(function (q) {
        q.querySelectorAll('label').forEach(function (l) { l.classList.remove('is-ok', 'is-no'); });
        var v = q.querySelector('.quiz__verdict'); v.textContent = ''; v.className = 'quiz__verdict';
        q.querySelector('.quiz__exp').open = false;
      });
      total.textContent = '';
    });
  }

  /* Tek etkinliği yazdır */
  document.querySelectorAll('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () {
      var sec = document.getElementById(b.dataset.print);
      if (!sec) return;
      document.body.classList.add('print-one');
      sec.classList.add('is-printing');
      var done = function () {
        document.body.classList.remove('print-one');
        sec.classList.remove('is-printing');
        window.removeEventListener('afterprint', done);
      };
      window.addEventListener('afterprint', done);
      window.print();
    });
  });
})();
