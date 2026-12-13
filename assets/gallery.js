(() => {
 const catalog=document.querySelector('#catalog');
 const books=[...catalog.querySelectorAll('.topic')];
 const links=[...document.querySelectorAll('.volumes a')];
 const questions=[
 ['预算减半，还能选谁？','固定同一项任务，在散点图中找出预算内的候选模型。'],
 ['一份纪要，怎样变成待办？','跟着助手读文件，回到原文核对每项任务的依据。'],
 ['改一个字，缓存还在吗？','分别改动开头和结尾，对比可复用的前缀。'],
 ['周报的日期从哪里来？','修改会议材料，检查哪些结论仍在引用旧记录。'],
 ['一个词能看见哪些词？','选中「读」，看看它为什么看不见后面的「书」。'],
 ['什么时候该调用工具？','沿着一次查询，检查请求、结果与失败重试。'],
 ['助手如何挑选技能？','改写技能描述，辨别哪些任务应该触发它。'],
 ['昨天的记忆还可信吗？','把旧记录和今天的查询放在一起，判断该相信哪条。']
 ];
 const pane=document.querySelector('.folio'),picture=pane.querySelector('img'),box=pane.querySelector('.panorama');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const movie=document.querySelector('.atlas-living-scene'),stage=movie?.parentElement;
 let timer,active=-1,revision=0;
 function stop(){
   revision++;clearTimeout(timer);
   if(!movie||movie.parentElement===stage)return;
   movie.pause();movie.loop=false;movie.style.opacity=0;stage.append(movie);
 }
 function pick(i,play=true,frame=box){
   stop();
   const book=books[i],stamp=revision;
   if(frame===box&&active!==i){
     active=i;
     links.forEach((a,n)=>n===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
     pane.querySelector('.folio-meta span').textContent='卷'+'一二三四五六七八'[i]+'　/　'+book.querySelector('strong').textContent;
     pane.querySelector('h1').textContent=questions[i][0];
     pane.querySelector('p').textContent=questions[i][1];
     pane.querySelector('#enter').href=links[i].href;
     const next=new Image();next.src=book.querySelector('img').src;
     next.decode().then(()=>{
       if(active!==i)return;
       picture.src=next.src;picture.alt=book.querySelector('em').textContent;
       if(!reduced.matches)picture.animate([{opacity:.5},{opacity:1}],{duration:260});
     }).catch(()=>{if(active===i)picture.alt=questions[i][0]});
   }
   if(!play||!movie||reduced.matches||navigator.connection?.saveData)return;
   timer=setTimeout(()=>{
     if(window.AtlasTurn?.snapshot().phase!=='idle'||document.hidden)return;
     frame.append(movie);
     const src=new URL('motion-'+(i+1)+'.mp4?v=261214a',picture.src).href; if(movie.src!==src)movie.src=src;else if(movie.currentTime>0)movie.currentTime=0;
     movie.play().then(()=>{if(stamp===revision)movie.style.opacity=1}).catch(()=>{if(stamp===revision)stop()});
     movie.onended=()=>{if(stamp===revision)stop()};
   },320);
 }
 links.forEach((a,i)=>{
   a.onpointerenter=e=>{if(e.pointerType==='mouse')pick(i)};
   a.onfocus=()=>pick(i);
 });
 books.forEach((book,i)=>{
   const frame=book.querySelector('.gallery-landscape');
   book.onpointerenter=e=>{if(e.pointerType==='mouse')pick(i,true,frame)};
   book.onpointerleave=()=>{if(movie?.parentElement===frame||!frame.matches(':hover'))stop()};
   book.onfocus=()=>pick(i,true,frame);
   book.onblur=stop;
 });
 const views=[...document.querySelectorAll('.gallery-view button')];
 const subtitles=books.map(b=>b.querySelector('small').textContent);
 const labs=['测算两种方案的成本交点','回读文件并找出错误','推算多次读写的缓存收益','审核排期变更单','比较缩放前后的注意力','模拟超时重试与去重','测量触发精确率和召回率','筛选过期与跨项目的记忆'];
 function switchView(lab){
   views.forEach((b,i)=>b.setAttribute('aria-pressed',Boolean(i)===lab));
   books.forEach((book,i)=>{
     book.hash=lab?'deep-dive':'';
     book.querySelector('small').textContent=(lab?labs:subtitles)[i];
   });
   try{sessionStorage.setItem('atlas:lab-view',lab?'yes':'no')}catch{}
 }
 views.forEach((el,i)=>el.onclick=()=>switchView(Boolean(i)));
 try{switchView(sessionStorage.getItem('atlas:lab-view')==='yes')}catch{}
 const filters=[...document.querySelectorAll('.shelves button')];
 function filter(n,animate){
   stop();
   filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
   books.forEach((el,i)=>{
     const connected=[1,5,6,7].includes(i);
     el.hidden=n===1?connected:n===2?!connected:false;
     if(animate&&!el.hidden&&!reduced.matches)el.animate([{opacity:.5,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:240});
   });
   try{sessionStorage.setItem('atlas:shelf',n)}catch{}
 }
 filters.forEach((b,n)=>b.onclick=()=>filter(n,true));
 try{filter(Number(sessionStorage.getItem('atlas:shelf'))||0,false)}catch{}
 pick(4,true);
 document.addEventListener('click',stop,true);
 document.addEventListener('visibilitychange',stop);
 addEventListener('pagehide',stop);
 reduced.addEventListener('change',stop);
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(box);
})();