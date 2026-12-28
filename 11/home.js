/* 11 Trys klausimai: what one has × what one needs → service (table in #wzd). The answers stay in the bar, in mint, and can be changed; the browser's „back“ goes one question back. */
(function () {
  var W = document.querySelector('.wz'), D = JSON.parse(document.getElementById('wzd').textContent), $ = function (s) { return [].slice.call(W.querySelectorAll(s)); };
  var Q = $('.q'), T = $('.br li'), L = W.querySelector('.rs .rs-l'), A = {}, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var low = function (t) { return t.charAt(0).toLowerCase() + t.slice(1); }, name = function (k) { var b = W.querySelector('[data-' + k + '="' + A[k] + '"] b'); return b ? b.textContent : ''; };
  var cell = function () { return D.r[A.a][A.b]; }, first = function () { return D.s[cell()[0].split(' ')[0]]; };

  function show(n) {
    W.dataset.step = n; Q.forEach(function (q) { q.hidden = +q.dataset.q !== n; });
    T.forEach(function (li, i) { var t = name('abc'[i]); li.className = i + 1 === n ? 'now' : t && i + 1 < n ? 'ok' : ''; li.querySelector('b').textContent = t; li.firstChild.disabled = !li.className; });
    $('.op button').forEach(function (b) { var k = 'abc'.split('').filter(function (k) { return k in b.dataset; })[0]; b.setAttribute('aria-pressed', A[k] === b.dataset[k]); });
    if (n === 2) $('[data-b]').forEach(function (b) { var c = D.r[A.a][b.dataset.b]; b.replaceChild(document.createRange().createContextualFragment(D.p[c[1]]), b.firstElementChild); b.firstElementChild.alt = ''; b.lastElementChild.innerHTML = D.s[c[0].split(' ')[0]].f; });
    if (n === 3) W.querySelector('.jau').innerHTML = '<article class="dar"><figure>' + D.p[cell()[1]] + '</figure><div><p>Pagal du atsakymus tiktų</p><h3>' + first().n + '</h3><p>' + first().f + '</p></div></article>';
    if (n === 4) result();
  }
  function go(n, quiet) {
    show(n); if (quiet) return;
    history.pushState({ n: n, A: Object.assign({}, A) }, '');
    Q[n - 1].querySelector('h2').focus({ preventScroll: true });
    var y = W.querySelector('.br').getBoundingClientRect().top; if (y < 0 || n === 4 && y > 90) scrollBy({ top: y - 12, behavior: calm ? 'auto' : 'smooth' });
  }
  function result() {
    var c = cell(), said = 'Turime ' + low(name('a')) + '. Reikia ' + low(name('b')) + '. ' + name('c') + '.';
    L.innerHTML = c[0].split(' ').map(function (x, i) {
      var s = D.s[x], t = '<h3><a href="' + x + '.html">' + s.n + '</a></h3>';
      return i ? '<article class="dar"><figure>' + D.p[s.k] + '</figure><div><p>Taip pat gali praversti</p>' + t + '<p>' + s.f + '</p></div></article>'
        : '<article class="rz"><figure>' + D.p[c[1]] + '</figure><div>' + t + '<p>' + s.l + '</p>' + s.q + '<p class="cta"><a class="btn" href="#uzklausa">Gauti pasiūlymą</a><a href="' + x + '.html">Eiga ir pavyzdžiai</a></p><p class="pz"><b>Paruoškite:</b> ' + s.z + '</p></div></article>';
    }).join('');
    W.querySelector('.jr').textContent = said; tmPick(c[0].split(' ')[0], said);
  }
  W.addEventListener('click', function (e) {
    var b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
    if (d.go) return go(+d.go);
    var k = 'abc'.split('').filter(function (k) { return k in d; })[0]; if (!k) return;
    A[k] = d[k]; b.setAttribute('aria-pressed', true); /* the chosen answer is seen in mint for a moment */
    setTimeout(function () { go('abc'.indexOf(k) + 2); }, calm ? 0 : 170);
  });
  addEventListener('popstate', function (e) { var s = e.state; A = s ? Object.assign({}, s.A) : {}; show(s ? s.n : 1); });
  show(1);
})();
