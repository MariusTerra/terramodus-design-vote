(function(){var c=document.querySelector('.cv'),im=document.getElementById('dr'),g=document.getElementById('ms'),h=document.getElementById('hint'),sv=c.querySelector('svg'),K=+c.dataset.scale,a=null,N='http://www.w3.org/2000/svg',real=true;
function el(t,o){var e=document.createElementNS(N,t);for(var k in o)e.setAttribute(k,o[k]);g.appendChild(e);return e;}
function xy(e){var r=im.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*1600,y:(e.clientY-r.top)/r.height*592};}
function dim(p,q,live){g.innerHTML='';var dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,nx=-dy/L*13,ny=dx/L*13,o={stroke:'#0A4BD6','stroke-width':3,fill:'none'};
el('line',Object.assign({x1:p.x,y1:p.y,x2:q.x,y2:q.y},o));[p,q].forEach(function(t){el('line',Object.assign({x1:t.x-nx,y1:t.y-ny,x2:t.x+nx,y2:t.y+ny},o));});
var m=(L/K).toFixed(2).replace('.',','),tx=(p.x+q.x)/2,ty=(p.y+q.y)/2,b=el('rect',{x:tx-62,y:ty-23,width:124,height:46,fill:'#0A4BD6'}),t=el('text',{x:tx,y:ty+11,'text-anchor':'middle',fill:'#fff','font-size':30,'font-weight':600});t.textContent=m+' m';
if(!live)h.textContent='Atstumas – apie '+m+' m. Mastelis paimtas iš brėžinio aukščių žymų. Tikrame DWG faile matuotumėte milimetrais.';}
c.addEventListener('click',function(e){if(!real)return;auto=0;var p=xy(e);if(!a){a=p;g.innerHTML='';el('circle',{cx:p.x,cy:p.y,r:8,fill:'#0A4BD6'});h.textContent='Dabar pažymėkite antrą tašką.';}else{dim(a,p);a=null;}});
c.addEventListener('mousemove',function(e){if(a&&real)dim(a,xy(e),true);});
var auto=1;setTimeout(function(){if(auto&&!a){dim({x:541,y:546},{x:541,y:226},true);}},900);
document.querySelectorAll('[data-sh]').forEach(function(b){b.addEventListener('click',function(){auto=0;a=null;g.innerHTML='';real=b.dataset.sh==='brez-dvaras';im.src='../img/'+b.dataset.sh+'.webp';c.classList.toggle('ro',!real);
h.textContent=real?'Išmatuokite patys: pažymėkite du taškus fasade.':'Tikras brėžinys, parengtas iš skenavimo duomenų.';document.querySelectorAll('[data-sh]').forEach(function(q){q.setAttribute('aria-pressed',q===b)});});});
})();
