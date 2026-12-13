(() => {
 const catalog=document.querySelector('#catalog');
 const books=[...catalog.querySelectorAll('.topic')];
 const filters=[...document.querySelectorAll('.shelves button')];
 const cover=document.querySelector('.atlas-cover-art');
 const foreground=document.querySelector('.atlas-cover-foreground');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=0,timer,selected;
 const preview=document.querySelector('.atlas-living-scene');
 const stage=preview?.parentElement;
 function stop(){
   clearTimeout(timer);
   selected=null;
   if(!preview || !catalog.contains(preview))return;
   preview.pause();
   preview.loop=false;
   preview.style.opacity=0;
   stage.append(preview);
 }
 function animate(el,i){
   if(!preview||reduced.matches||navigator.connection?.saveData||selected===el||window.AtlasTurn.snapshot().phase!=='idle')return;
   stop();
   selected=el;
   timer=setTimeout(()=>{
     const box=el.querySelector('.gallery-landscape');
     box.insertBefore(preview,box.lastElementChild);
     preview.loop=true;
     const src=new URL('motion-'+(i+1)+'.mp4',cover.src).href;
     if(preview.src!==src)preview.src=src;
     preview.play().then(()=>{if(selected===el)preview.style.opacity=1}).catch(()=>{});
   },270);
 }
 function pick(i){
   active=i;
   foreground.style.visibility='hidden';
   cover.src=books[i].querySelector('img').src;
   cover.alt=books[i].querySelector('em').textContent;
   if(!reduced.matches)cover.animate([{opacity:.55},{opacity:1}],{duration:420});
 }
 books.forEach((el,i)=>{
   for(const type of ['mouseenter','focus'])el.addEventListener(type,e=>{
     active=i;
     if(document.querySelector('.hero').getBoundingClientRect().bottom>80)pick(i);
     if(e.isTrusted && matchMedia('(hover:hover)').matches)animate(el,i);
   });
   for(const type of ['mouseleave','blur'])el.addEventListener(type,()=>{if(selected===el)stop()});
 });
 document.querySelectorAll('.pager button').forEach((b,i)=>b.onclick=()=>{
   const n=(active+(i?1:-1)+books.length)%books.length;
   books[n].dispatchEvent(new MouseEvent('mouseenter'));
   pick(n);
 });
 filters.forEach((btn,n)=>btn.onclick=()=>{
   stop();
   filters.forEach(b=>b.setAttribute('aria-pressed',b===btn));
   catalog.classList.toggle('filtered',n!==0);
   books.forEach((el,i)=>{
     const assistant=[1,5,6,7].includes(i);
     el.hidden=n===1?assistant:n===2?!assistant:false;
     if(!el.hidden&&!reduced.matches)el.animate([{opacity:.4,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
   });
 });
 document.addEventListener('click',e=>{if(e.target.closest('a'))stop()},true);
 addEventListener('pagehide',stop);
 reduced.addEventListener('change',stop);
})();
