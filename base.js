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
  /* Search that understands a whole question: "ar grindys lygios", "kiek kainuoja namo brėžiniai". Small words are left out, Lithuanian endings are cut,
     a word has to match the beginning of a word. Returns one number per service: 0 = hide, bigger = better. */
  const STOP = new Set('ar arba kiek kaip kur kas ka ko kam kada koks kokia man mum mums jus jusu musu mano as mes yra buti reikia reiketu reikalinga reikalingas reikalingi noriu norime norim noreciau galite galima gal ir su uz prie is i ant nuo iki del apie be per tik kaina kainos kainu kainuoja kainuotu kainuos paslauga paslaugos turite turime turi jei kad'.split(' '));
  const stem = w => { if (w.length < 4 || /\d/.test(w)) return w; const s = w.replace(/(uoti|uoja|uojame|uojate|yti|oti|eti|iuose|uose|iams|iais|iomis|omis|emis|ams|ais|oms|ems|imas|imai|imo|imu|iai|ias|ios|ius|iui|iu|ia|io|as|is|ys|us|es|os|ai|ei|ui|ju|a|e|i|o|u|y|s)$/, ''); return s.length > 2 ? s : w.slice(0, 3); };
  const read = (t, soft) => ' ' + (soft ? tmNorm(t) : (t || '').toLowerCase().normalize('NFC')).split(/[^a-z0-9ąčęėįšųūž]+/).filter(Boolean).join(' ');
  window.tmFind = (q, hay, names) => {
    const ws = read(q).trim().split(' ').map(w => [w, tmNorm(w)]).filter(w => w[0] && !STOP.has(w[1])).map(w => { const n = stem(w[1]).length; return [w[0].slice(0, n), w[1].slice(0, n)]; });
    if (!ws.length) return hay.map(() => 1);
    const run = (soft, pre) => { const H = hay.map(t => read(t, soft)), N = (names || []).map(t => read(t, soft)); return H.map((h, i) => { let n = 0, k = 0; ws.forEach(w => { if (h.includes(pre + w[+soft])) { n++; if (N[i] && N[i].includes(pre + w[+soft])) k++; } }); return n && n * 100 + k * 10; }); };
    const top = r => Math.floor(Math.max(...r) / 100); let r = run(false, ' '); /* typed letters first, then without accents, then anywhere inside a word */
    if (top(r) < ws.length) r = run(true, ' '); if (!top(r) && ws.some(w => w[1].length > 3)) r = run(true, '');
    const best = top(r); return r.map(v => Math.floor(v / 100) < best ? 0 : v);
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
    var items = $('[data-list] [data-q]'), groups = $('[data-list] [data-group]'), none = document.querySelector('[data-none]'), out = inp.parentNode.querySelector('[data-find-n]'), hay = items.map(function (e) { return e.getAttribute('data-q'); }), ix = $('[data-ix]'), ixg = $('[data-ixg]');
    function run() {
      var q = inp.value.trim(), r = q && tmFind(q, hay), n = 0;
      items.forEach(function (li, i) { var ok = !q || !!r[i]; li.hidden = !ok; if (ix[i]) ix[i].hidden = !ok; n += ok ? 1 : 0; });
      ixg.forEach(function (g) { g.hidden = !g.querySelector('[data-ix]:not([hidden])'); });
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
