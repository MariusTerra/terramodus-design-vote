(function(){var r=document.getElementById('tk'),c=document.querySelector('.cur'),V=[3,15,30,300],M=[].slice.call(document.querySelectorAll('.mk')),P=[].slice.call(document.querySelectorAll('[data-p]')),T=['±2–3 mm','±15 mm','±30 mm','iki 30 cm'],cur=2;
function X(mm){return 3+94*Math.log10(mm)/3;}
function near(mm){var b=0,d=9;V.forEach(function(v,i){var q=Math.abs(Math.log10(v)-Math.log10(mm));if(q<d){d=q;b=i}});return b;}
function show(i){if(i!==cur){cur=i;P.forEach(function(p,k){p.hidden=k!==i});M.forEach(function(m,k){m.setAttribute('aria-pressed',k===i)});}r.setAttribute('aria-valuetext',T[i]);}
r.addEventListener('input',function(){var mm=Math.pow(10,r.value/1000*3);c.classList.add('go');c.style.left=X(mm)+'%';show(near(mm));});
function snap(){c.classList.remove('go');c.style.left=X(V[cur])+'%';r.value=Math.log10(V[cur])/3*1000;}
r.addEventListener('change',snap);M.forEach(function(m,i){m.addEventListener('click',function(){show(i);snap();});});})();
