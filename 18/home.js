(function(){var R=[].slice.call(document.querySelectorAll('.road')),B=[].slice.call(document.querySelectorAll('[data-r]')),cur=R[0],d=null,mv=0;
B.forEach(function(b,i){b.addEventListener('click',function(){B.forEach(function(q){q.setAttribute('aria-pressed',q===b)});R.forEach(function(r,k){r.hidden=k!==i});cur=R[i];cur.scrollLeft=0;tick();});});
function step(n){var w=cur.querySelector('li').offsetWidth;cur.scrollBy({left:n*w,behavior:'smooth'});}
var A=[].slice.call(document.querySelectorAll('[data-d]'));A.forEach(function(a){a.addEventListener('click',function(){step(+a.dataset.d)})});
function tick(){A[0].disabled=cur.scrollLeft<4;A[1].disabled=cur.scrollLeft>cur.scrollWidth-cur.clientWidth-4;}
R.forEach(function(r){r.addEventListener('scroll',tick,{passive:true});r.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;d={x:e.clientX,s:r.scrollLeft};mv=0;});r.addEventListener('click',function(e){if(mv>6)e.preventDefault()},true);r.addEventListener('dragstart',function(e){e.preventDefault()});
r.addEventListener('keydown',function(e){if(e.target===r&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}});});
addEventListener('pointermove',function(e){if(!d)return;mv=Math.max(mv,Math.abs(e.clientX-d.x));cur.classList.toggle('gr',mv>4);cur.scrollLeft=d.s-(e.clientX-d.x);});addEventListener('pointerup',function(){d=null;cur.classList.remove('gr')});addEventListener('resize',tick);tick();})();
