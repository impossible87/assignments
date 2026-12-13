(() => {
 const field=document.querySelector('[data-lab]');
 if(!field)return;
 const n=+field.dataset.lab;
 const demo=field.querySelector('.field-demo');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(n===5){
   const wrap=document.createElement('div');
   wrap.className='reader-lab';
   demo.before(wrap);
   wrap.innerHTML=`<div><h3>为什么「读」看不见「书」？</h3>
   <p>读到第二个字时，模型要预测第三个字。如果它能看到「书」，就等于先看了答案。预测时保留这个位置和之前的信息，遮住后面的位置。</p>
   <div class="formula">α = softmax ( QKᵀ / √dₖ <span>+ M</span> )</div>
   <p>每行是一个查询，每列是被关注的位置。先计算相似度，再加上遮罩 M。未来位置加上负无穷，取指数后为零，其余位置按比例分配权重。</p>
   <p>试着关掉遮罩，观察「读」分给「书」的权重。再交换首尾，保持中间的查询不变，看前文怎样影响输出。</p>
   <small>这里用三个字和两个维度演示单头注意力。所有数字都由上面的教学向量计算。</small></div>`;
   wrap.append(demo);
   demo.innerHTML=`<h3>注意力权重</h3><div class="field-ui"><button data-q="0"></button><button data-q="1"></button><button data-q="2"></button></div>
     <div class="field-output" aria-live="polite"></div>
     <div class="experiment-keys"><button data-mask></button><button data-swap>交换首尾</button><button data-replay>回看演示</button></div><small data-state></small>`;
   const output=demo.querySelector('.field-output'),mask=demo.querySelector('[data-mask]'),replay=demo.querySelector('[data-replay]');
   let state={q:1,order:'我读书',masked:true},saved=null,started=false,timer;
   const vectors={'我':[1,0],'读':[0,1],'书':[1,1]};
   function draw(mode){
     const {q,order,masked}=state;
     demo.querySelectorAll('[data-q]').forEach((b,i)=>{b.textContent=order[i];b.setAttribute('aria-pressed',i===q)});
     mask.setAttribute('aria-pressed',masked);
     mask.textContent='因果遮罩 · '+(masked?'开':'关');
     wrap.querySelector('.formula span').style.opacity=masked?1:.35;
     const x=Array.from(order,(ch,i)=>[vectors[ch][0]+Math.sin(i),vectors[ch][1]+Math.cos(i)]);
     const weights=x.map(([a,b],i)=>{
       const row=x.map(([u,v],j)=>masked&&j>i?0:Math.exp((a*u+b*v)/Math.SQRT2));
       const sum=row.reduce((a,b)=>a+b);
       return row.map(t=>t/sum);
     });
     const value=[0,1].map(k=>weights[q].reduce((s,w,j)=>s+w*x[j][k],0).toFixed(3));
     output.innerHTML='<div class="grid-q"><b>↘</b>'+Array.from(order,c=>'<b>'+c+'</b>').join('')+
       weights.map((row,i)=>'<b>'+order[i]+'</b>'+row.map((w,j)=>`<span class="${q===i?'current ':''}${!w?'dim':''}" style="--w:${Math.round(30*w)}%">${w?(w*100).toFixed(1)+'%':'0%'}</span>`).join('')).join('')+
       '</div><small>Q = ['+x[q].map(v=>v.toFixed(3)).join(', ')+']　·　'+(masked?'遮住未来':'查看全部')+'</small><p>「'+order[q]+'」的输出向量　('+value.join(', ')+')</p>';
     demo.querySelector('[data-state]').textContent=mode+'　·　下划线标出查询行，每行权重合计约 100%。';
     if(!motion.matches)output.animate([{opacity:.62},{opacity:1}],{duration:200});
   }
   function play(){
     started=true;
     if(!motion.matches){state={q:0,order:'我读书',masked:true};draw('演示 · 先看第一个字')}
     timer=setTimeout(()=>{state={q:1,order:'我读书',masked:true};draw('演示 · 未来位置被遮住')},motion.matches?0:1050);
   }
   demo.addEventListener('click',e=>{
     const b=e.target.closest('button');if(!b)return;
     started=true;clearTimeout(timer);
     if(b===replay){
       if(saved){state=saved;saved=null;replay.textContent='回看演示';draw('我的实验')}
       else {saved={...state};replay.textContent='回到我的实验';play()}
       return;
     }
     if(b.hasAttribute('data-q'))state.q=+b.dataset.q;
     if(b===mask)state.masked=!state.masked;
     if(b.hasAttribute('data-swap'))state.order=Array.from(state.order).reverse().join('');
     draw(saved?'演示副本':'我的实验');
   });
   draw('选择查询位置');
   const observer=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting)return;
     observer.disconnect();if(!started&&!motion.matches)play();
   },{threshold:.32});
   observer.observe(demo);
   addEventListener('pagehide',()=>clearTimeout(timer));
 }
})();
// Short challenges run on demonstration values only. User input owns the state.
(() => {
 const lab=document.querySelector('[data-lab]');
 if(!lab||+lab.dataset.lab===5)return;
 const n=+lab.dataset.lab;
 const area=lab.querySelector('.field-demo');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const guides={
  1:['选择预算上限','假设四条样本的表现可以延续到一万条。先守住正确率门槛，再看预算。样本太少，不能据此采购。','预算（美元）',5,20,10,16],
  3:['前缀在哪里断开？','拖动修改位置，找出两次请求第一次不同的地方。这里只数相同的开头字符，实际命中量要查看 API 返回的缓存字段。','修改第几个字',1,12,3,10],
  4:['核对交付时间','源文件有两版。移动时间轴，检查周报中的 12 月 16 日是否仍然适用。日期已修改时，交付前要回查最新一版。','当前日期（12 月）',13,20,14,18]
 };
 let timer,manual=false;
 function cancel(){manual=true;clearTimeout(timer)}
 for(const type of ['pointerdown','keydown','input'])area.addEventListener(type,cancel,true);
 const guide=guides[n];
 let start;
 if(guide){
   const [heading,note,label,min,max,first,last]=guide;
   const box=document.createElement('div');
   box.className='challenge';
   box.innerHTML='<h4>'+heading+'</h4><p>'+note+'</p><label>'+label+'　<output></output><input type="range" min="'+min+'" max="'+max+'" value="'+first+'"></label><div class="result"></div>';
   area.append(box);
   const slider=box.querySelector('input'),result=box.querySelector('.result');
   function update(){
     const v=+slider.value;
     box.querySelector('output').textContent=v;
     if(n===1){
       const required=+area.querySelector('.field-ui input').value;
       const rows=[['A',75,7],['B',100,14]];
       result.innerHTML=rows.map(([name,score,cost])=>'<div class="price-row"><b>'+name+'　$'+cost+'</b><meter min="0" max="20" value="'+cost+'"></meter><span>'+(score<required?'正确率不足':cost>v?'超预算':'符合条件')+'</span></div>').join('');
     }
     if(n===3){
       const original='请按日期整理下列任务清单';
       result.innerHTML=[original,original.slice(0,v-1)+'新'+original.slice(v)].map(str=>'<div class="tiles">'+Array.from(str,(c,i)=>'<span class="'+(i<v-1?'same':i===v-1?'changed':'')+'">'+c+'</span>').join('')+'</div>').join('')+'共同前缀 '+(v-1)+' 字，后面即使相同也不再连续。';
     }
     if(n===4){
       const changed=v>=15;
       result.innerHTML='<div class="date-note"><div>12 月 13 日 · 会议纪要<br><strong>16 日交付</strong></div><div>'+(changed?'12 月 15 日 · 修订表<br><strong>20 日交付</strong>':'修订表<br><strong>尚未发布</strong>')+'</div></div>'+(changed?'周报日期已过期，改为 20 日并注明修订表。':'截至今天，两份可用材料没有日期冲突。');
     }
   }
   area.addEventListener('input',update);
   update();
   start=()=>{slider.value=last;update()};
 }else{
   const controls=area.querySelectorAll('.field-ui button');
   start=()=>{if(n===6){area.querySelector('input').value='T99';controls[0].click()}else controls[n===8?0:1]?.click()};
 }
 const obs=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;
   obs.disconnect();
   if(!manual&&!reduce.matches)timer=setTimeout(()=>{if(!manual&&!reduce.matches)start()},1500);
 },{threshold:.35});
 obs.observe(area);
 addEventListener('pagehide',cancel);
})();