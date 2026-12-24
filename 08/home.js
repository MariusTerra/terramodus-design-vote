(function(){var C=document.getElementById('cl'),x=C.getContext('2d'),W,H,D,img,buf,N,px,py,tx,ty,tz,col,tc,mx=0,my=0,sx=0,sy=0,still=matchMedia('(prefers-reduced-motion:reduce)').matches,t0=0,cache={},cur='';
function size(){var r=C.getBoundingClientRect();D=1;W=C.width=Math.round(r.width*D);H=C.height=Math.round(r.height*D);img=x.createImageData(W,H);buf=new Uint32Array(img.data.buffer);N=Math.min(90000,Math.round(W*H/11));
px=new Float32Array(N);py=new Float32Array(N);tx=new Float32Array(N);ty=new Float32Array(N);tz=new Float32Array(N);col=new Uint32Array(N);tc=new Uint32Array(N);for(var i=0;i<N;i++){px[i]=Math.random()*W;py[i]=H*.4+Math.random()*H*.6;}}
function load(k,cb){if(cache[k])return cb(cache[k]);var m=new Image();m.onload=function(){cache[k]=m;cb(m)};m.src='../img/'+k+'.webp';}
function aim(k){cur=k;load(k,function(m){if(k!==cur)return;var c=document.createElement('canvas'),q=c.getContext('2d',{willReadFrequently:true}),phone=W<700,bw=phone?W*1.5:Math.max(W*.8,H*1.3),s=bw/m.width,w=Math.round(bw),h=Math.round(m.height*s),ox=phone?(W-w)/2:W-w*.9,oy=phone?H-h*.92:(H-h)/2;c.width=w;c.height=h;q.drawImage(m,0,0,w,h);var d=q.getImageData(0,0,w,h).data,n=0,g=0;
while(n<N&&g<N*60){g++;var X=Math.random()*w|0,Y=Math.random()*h|0,o=(Y*w+X)*4,r=d[o],G=d[o+1],b=d[o+2],l=Math.max(r,G,b);if(l<66||Math.random()>l/235)continue;var e=Math.min(1,Math.min(X,w-X)/(w*.09),Math.min(Y,h-Y)/(h*.09));if(Math.random()>e)continue;
tx[n]=ox+X;ty[n]=oy+Y;tz[n]=.35+Y/h*.9;var f=1.18;tc[n]=0xff000000|(Math.min(255,b*f)<<16)|(Math.min(255,G*f)<<8)|Math.min(255,r*f);n++;}
for(;n<N;n++){tx[n]=-50;ty[n]=-50;tc[n]=0;}t0=performance.now();if(still){for(var i=0;i<N;i++){px[i]=tx[i];py[i]=ty[i];col[i]=tc[i];}draw();}});}
function draw(){buf.fill(0xff1c1007);for(var i=0;i<N;i++){var X=(px[i]+sx*tz[i])|0,Y=(py[i]+sy*tz[i])|0;if(X<0||Y<0||X>=W-1||Y>=H-1)continue;var c=col[i],p=Y*W+X;buf[p]=c;buf[p+1]=c;}x.putImageData(img,0,0);}
var vis=true;if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(C);
function loop(){if(vis&&!document.hidden){sx+=(mx-sx)*.05;sy+=(my-sy)*.05;var a=performance.now()-t0,k=a<2600?.055:.12;for(var i=0;i<N;i++){px[i]+=(tx[i]-px[i])*k;py[i]+=(ty[i]-py[i])*k;if(a>240||!col[i])col[i]=tc[i];}draw();}requestAnimationFrame(loop);}
size();aim('debesis-ansamblis');if(!still)requestAnimationFrame(loop);
addEventListener('resize',function(){var o=W;var r=C.getBoundingClientRect();if(Math.abs(r.width-o)<2)return;size();aim(cur);});
C.parentNode.addEventListener('pointermove',function(e){mx=(e.clientX/W-.5)*-46;my=(e.clientY/H-.5)*-26;});
var P=[].slice.call(document.querySelectorAll('.pan')),B=[].slice.call(document.querySelectorAll('[data-c]'));B.forEach(function(b,i){b.addEventListener('click',function(){aim(b.dataset.c);C.setAttribute('aria-label',b.title);B.forEach(function(q){q.setAttribute('aria-pressed',q===b)});P.forEach(function(p,k){p.classList.toggle('on',k===i)});});});
})();
