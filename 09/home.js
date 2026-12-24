(function(){var B=[].slice.call(document.querySelectorAll('[data-f]')),P=[].slice.call(document.querySelectorAll('[data-fp]'));
B.forEach(function(b,i){b.addEventListener('click',function(){B.forEach(function(q){q.setAttribute('aria-pressed',q===b)});P.forEach(function(p,k){p.hidden=k!==i});if(innerWidth<941)document.querySelector('.ex-r').scrollIntoView({block:'start'});});
b.addEventListener('keydown',function(e){var d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();var n=B[(i+d+B.length)%B.length];n.focus();n.click();}});});})();
