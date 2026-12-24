(function(){var B=[].slice.call(document.querySelectorAll('[data-f]')),L=[].slice.call(document.querySelectorAll('.wall>li'));
B.forEach(function(b){b.addEventListener('click',function(){B.forEach(function(q){q.setAttribute('aria-pressed',q===b)});var run=function(){L.forEach(function(l){l.hidden=!!b.dataset.f&&l.dataset.t!==b.dataset.f&&l.dataset.t!=='*'});};
if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.startViewTransition(run);else run();});});})();
