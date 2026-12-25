(function(){var S=JSON.parse(document.getElementById('svc').textContent),V=JSON.parse(document.getElementById('verbs').textContent),v=document.getElementById('v'),o=document.getElementById('o'),a=document.getElementById('ans'),q=function(s){return document.querySelector(s)};
function last(x){return x.replace(/\S+$/,'<i>$&</i>')}
function show(){var t=o.options[o.selectedIndex].text,k=o.value,s=S[k];q('[data-s=v]').innerHTML=last(v.value);q('[data-s=o]').innerHTML=last(t);
var im=a.querySelector('img');im.removeAttribute('srcset');im.src='../img/'+s[2]+'.webp';im.alt=s[0];a.querySelectorAll('a[href$=".html"]').forEach(function(x){x.href=k+'.html'});
a.querySelector('h2 a').textContent=s[0];a.querySelector('h2+p').innerHTML=s[1];a.querySelector('.ans-f').innerHTML='<b>'+s[3]+'</b> <span>'+s[4]+'</span>';a.querySelector('.ans-m span').textContent=s[5];
a.classList.remove('in');void a.offsetWidth;a.classList.add('in');tmPick(k,'Man reikia '+v.value+' '+t+'.');}
v.addEventListener('change',function(){o.innerHTML='';V[v.selectedIndex][1].forEach(function(x){o.add(new Option(x[0],x[1]))});show();});o.addEventListener('change',show);
tmPick(new URLSearchParams(location.search).get('paslauga')||o.value,'Man reikia '+v.value+' '+o.options[0].text+'.');})();
