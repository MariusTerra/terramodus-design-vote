/* Shared behaviour of the demo designs: menu, search in services, the demo form. No data leaves the page. */
(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  window.tmNorm = function (t) {
    return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  };
  /* every word of the question must be found; Lithuanian endings are cut so that "brėžiniai" finds "brėžinys" */
  window.tmMatch = function (hay, q) {
    hay = tmNorm(hay);
    return tmNorm(q).split(/[\s,;]+/).filter(Boolean).every(function (w) {
      return hay.indexOf(w) >= 0 || (w.length > 5 && hay.indexOf(w.slice(0, -2)) >= 0) || (w.length > 7 && hay.indexOf(w.slice(0, -3)) >= 0);
    });
  };
  $('.burger').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = document.getElementById(b.getAttribute('aria-controls')), on = n.classList.toggle('is-open');
      b.setAttribute('aria-expanded', on);
    });
  });
  document.addEventListener('click', function (e) { $('.drop[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('.drop[open]').forEach(function (d) { d.open = false; d.querySelector('summary').focus(); }); });

  $('[data-find]').forEach(function (inp) {
    var items = $('[data-list] [data-q]'), groups = $('[data-list] [data-group]'), none = document.querySelector('[data-none]'), out = inp.parentNode.querySelector('[data-find-n]');
    function run() {
      var q = inp.value.trim(), n = 0;
      items.forEach(function (li) { var ok = !q || tmMatch(li.getAttribute('data-q'), q); li.hidden = !ok; n += ok ? 1 : 0; });
      groups.forEach(function (g) { g.hidden = !g.querySelector('[data-q]:not([hidden])'); });
      if (none) none.hidden = n > 0;
      if (out) out.textContent = q ? 'Rasta paslaugų: ' + n : '';
    }
    inp.addEventListener('input', run);
    var pre = new URLSearchParams(location.search).get('q');
    if (pre) { inp.value = pre; run(); }
  });

  /* another part of the page may choose the service or write the first sentence of the enquiry */
  window.tmPick = function (slug, text) {
    $('[data-form]').forEach(function (f) {
      if (slug != null) f.elements.paslauga.value = slug;
      if (text && f.elements.zinute) f.elements.zinute.value = text;
    });
  };
  var want = new URLSearchParams(location.search).get('paslauga');
  if (want) tmPick(want);

  $('[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = f.elements.kontaktas, v = c.value.trim(), ok = /@.+\./.test(v) || v.replace(/\D/g, '').length >= 8, err = c.parentNode.querySelector('.err');
      err.hidden = ok; c.setAttribute('aria-invalid', !ok);
      if (!ok) { c.focus(); return; }
      f.querySelector('.ok').hidden = false;
      f.querySelector('.btn').disabled = true;
    });
  });
})();
