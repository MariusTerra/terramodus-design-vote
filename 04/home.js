(function(){var im={},cur;document.querySelectorAll('.fr img').forEach(function(i){im[i.dataset.k]=im[i.dataset.k]||i});
function on(k){if(cur)cur.classList.remove('on');cur=im[k];if(cur){cur.loading='eager';cur.classList.add('on')}}
document.querySelectorAll('[data-img]').forEach(function(a){a.addEventListener('mouseenter',function(){on(a.dataset.img)});a.addEventListener('focus',function(){on(a.dataset.img)})});on('skeneris-objekte');})();
