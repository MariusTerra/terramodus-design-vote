(function(){var P=document.querySelector('.pn'),S=[].slice.call(P.querySelectorAll('.sc')),info=P.querySelector('.pn-i'),cur=S[0],drag=null,moved=0,auto=!matchMedia('(prefers-reduced-motion:reduce)').matches,last=0;
S.forEach(function(s){s.x=null;});
function w(s){return s.querySelector('.fr').offsetWidth;}
function put(s){var W=w(s);s.x=((s.x%W)+W)%W;s.querySelector('.tr').style.transform='translate3d('+(-s.x)+'px,0,0)';}
function init(){S.forEach(function(s){var W=w(s);if(!W)return;if(s.x===null||s.W!==W){s.x=(s.x===null?+s.dataset.start*W:s.x/s.W*W);s.W=W;}put(s);});}
addEventListener('resize',init);addEventListener('load',init);init();
function tick(t){if(auto&&!drag&&cur.W){cur.x+=Math.min(40,t-last)*.018;put(cur);}last=t;requestAnimationFrame(tick);}requestAnimationFrame(tick);
P.addEventListener('pointerdown',function(e){if(e.target.closest('.pn-b'))return;drag={x:e.clientX,s:cur.x};moved=0;auto=false;});
addEventListener('pointermove',function(e){if(!drag)return;moved=Math.max(moved,Math.abs(e.clientX-drag.x));if(moved>4)P.classList.add('dr');cur.x=drag.s-(e.clientX-drag.x);put(cur);});
addEventListener('pointerup',function(){drag=null;setTimeout(function(){P.classList.remove('dr')},0);});addEventListener('pointercancel',function(){drag=null;P.classList.remove('dr');});
P.addEventListener('dragstart',function(e){e.preventDefault()});
P.addEventListener('click',function(e){if(e.target.closest('.pt')&&moved>6)e.preventDefault();},true);
P.addEventListener('keydown',function(e){var d={ArrowLeft:-90,ArrowRight:90}[e.key];if(d){auto=false;cur.x+=d;put(cur);e.preventDefault();}});
P.querySelectorAll('.pt').forEach(function(p){function f(){info.innerHTML='<b></b><span></span>';info.firstChild.textContent=p.dataset.t;info.lastChild.innerHTML=p.dataset.l;}p.addEventListener('mouseenter',f);p.addEventListener('focus',function(){f();auto=false;});});
P.querySelectorAll('[data-to]').forEach(function(b){b.addEventListener('click',function(){S.forEach(function(s){var on=s.dataset.s===b.dataset.to;s.classList.toggle('on',on);if(on)cur=s;});P.querySelectorAll('[data-to]').forEach(function(q){q.setAttribute('aria-pressed',q===b)});init();});});
})();
