(function(){var f=document.querySelector('.ba'),r=document.getElementById('ba'),t;
function set(v){f.style.setProperty('--x',v+'%');}
r.addEventListener('input',function(){t&&cancelAnimationFrame(t);t=0;set(r.value);});
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){var s=performance.now();t=requestAnimationFrame(function go(n){var p=Math.min(1,(n-s)/2600),v=50+Math.sin(p*Math.PI*2)*38;set(v);r.value=v;if(p<1)t=requestAnimationFrame(go);});}
})();
