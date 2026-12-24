(function(){var P=[].slice.call(document.querySelectorAll('.pin')),C=[].slice.call(document.querySelectorAll('.cd')),touched=false,i=4;
function show(n){P.forEach(function(p,k){p.classList.toggle('on',k===n)});C.forEach(function(c,k){c.hidden=k!==n});i=n;}
P.forEach(function(p,n){p.addEventListener('mouseenter',function(){touched=true;show(n)});p.addEventListener('focus',function(){touched=true;show(n)});
p.addEventListener('click',function(e){e.preventDefault();touched=true;show(n);if(innerWidth<941)document.querySelector('.cards').scrollIntoView({block:'nearest'});});});
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(function(){if(!touched&&!document.hidden)show((i+1)%P.length)},3600);})();
