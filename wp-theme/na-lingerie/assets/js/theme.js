/* N&A — petits comportements du thème */
(function () {
  var b = document.querySelector('.burger');
  if (b) b.addEventListener('click', function () { document.getElementById('nav').classList.toggle('ouvert'); });

  var els = document.querySelectorAll('.revele');
  if ('IntersectionObserver' in window) {
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); o.unobserve(e.target); } });
    }, { threshold: .12 });
    els.forEach(function (el) { o.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('vu'); }); }

  var f = document.getElementById('form-contact');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f);
    var t = 'Salam N&A, je suis ' + d.get('nom') + ' (' + d.get('ville') + ').\n' + d.get('message');
    window.open('https://wa.me/' + f.dataset.wa + '?text=' + encodeURIComponent(t), '_blank');
  });
})();
