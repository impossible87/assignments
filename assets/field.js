(() => {
 const lab=document.querySelector('[data-lab]');
 if(!lab)return;
 const ui=lab.querySelector('.field-ui'),out=lab.querySelector('.field-output'),num=+lab.dataset.lab;
 function show(markup){
   out.innerHTML=markup;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)out.animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:210});
 }
 function options(names,render){
   const buttons=names.map((name,i)=>{
     const b=document.createElement('button');b.type='button';b.textContent=name;
     b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));render(i)};ui.append(b);return b;
   });buttons[0].click();
 }
 const bar=(name,v,detail)=>'<div class="field-bar"><span>'+name+'</span><meter min="0" max="1" value="'+v+'"></meter><b>'+detail+'</b></div>';
 if(num===1){
   ui.innerHTML='<label>最低正确率 <output>75%</output><input type="range" min="50" max="100" step="5" value="75"></label>';
   const input=ui.querySelector('input');
   input.oninput=()=>{const v=+input.value;ui.querySelector('output').textContent=v+'%';show(bar('A · 75%',.75,v>75?'未达标':'$7')+bar('B · 100%',1,'$14')+'一万条工单 · '+(v>75?'只有 B 达标':'两者达标，A 费用较低'))};input.oninput();
 }
 if(num===2)options(['提出任务','请求读取','观察结果','保存产物'],i=>show(['只知道文件名和任务要求，还没有原文。','读取 notes.txt → 等待本地工具返回，尚无法确定日期。','第 2 行　T01 核对预算 12-16<br>第 3 行　T02 整理反馈 12-18','todo.md　·　2 项待办<br>打开文件，按行号逐项回查。'][i]));
 if(num===3)options(['首次请求','只改问题','改第一行'],i=>show('<div class="field-strip"><span class="'+(i===1?'hit':'')+'">'+(i===2?'新规则':'规则')+'　＋　固定材料</span><span>问题'+(i?'乙':'甲')+'</span></div>'+['尚无上次请求可复用。','绿色部分与上次连续相同，具备复用条件。','从第一个字就不同，即使结尾相同也无法沿用原前缀。'][i]));
 if(num===4)options(['原始周报','修改期限'],i=>{
   show('<details open><summary>T01　核对预算　'+(i?'<s>12-16</s> → 12-20':'12-16')+'</summary>tasks.csv 第 2 行 · 进行中，纪要记录为 12-16。</details><details><summary>T02　整理反馈　12-18</summary>tasks.csv 第 3 行 · 待开始，未修改。</details>');
 });
 if(num===5)options(['我','读','书'],i=>{
   const x=[[1,0],[0,1],[1,1]].map(([a,b],j)=>[a+Math.sin(j),b+Math.cos(j)]);
   const e=x.map(([a,b],j)=>j>i?0:Math.exp((a*x[i][0]+b*x[i][1])/Math.SQRT2));
   const sum=e.reduce((a,b)=>a+b);
   show(e.map((v,j)=>bar('我读书'[j],v/sum,j>i?'遮蔽':(v/sum).toFixed(3))).join(''));
 });
 if(num===6){
   ui.innerHTML='<label>任务编号 <input value="T01" maxlength="12"></label><button type="button">查询</button>';
   const run=()=>{const id=ui.querySelector('input').value.trim().toUpperCase();const status=id==='T01'?'进行中':id==='T02'?'待开始':null;
   show(!id?'缺少编号，未调用工具。':'r1　→　lookup　→　c1<br>c1　←　'+(status||'未找到任务')+'<br>r2　→　'+(status?'任务状态为'+status:'请核对编号'))};
   ui.querySelector('button').onclick=run;ui.querySelector('input').onkeydown=e=>{if(e.key==='Enter')run()};run();
 }
 if(num===7)options(['索引','技能正文','引用文件'],i=>show(['task-report　·　将任务状态整理成有日期和编号的进度报告。','SKILL.md　→　读指定任务表，按用户偏好排序，缺失信息标为待确认。','references/format.md　→　每项单独一行<br>T01 | 12-16 | 进行中'][i]));
 if(num===8){
   const prefs={};ui.innerHTML='<select aria-label="项目"><option>项目甲</option><option>项目乙</option></select><button>记住降序</button><button>记住升序</button><button>删除</button>';
   const scope=ui.querySelector('select'),render=()=>show(scope.value+' · '+(prefs[scope.value]||'无偏好')+'<br>'+(prefs[scope.value]==='降序'?'12-18　T02<br>12-16　T01':'12-16　T01<br>12-18　T02'));
   scope.onchange=render;ui.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{prefs[scope.value]=['降序','升序',null][i];render()});render();
 }
})();

(() => {
  const menu = document.querySelector('.atlas-topic-menu nav');
  const tools = document.querySelector('.atlas-tools-content');
  const side = document.querySelector('.atlas-sidebar');
  if (!menu || !tools || !side) return;
  const asset = new URL('.',document.currentScript.src);
  const names=['昆仑观星台','山海驿道','千里山水卷','文人书斋','天机星阵','云海渡口','天工简阁','山中藏书阁'];
  const links=[...menu.querySelectorAll('a')];
  const index=links.findIndex(a=>a.hasAttribute('aria-current'));
  const icon=(d)=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true"><path d="'+d+'"/></svg>';
  const art=i=>new URL('volume-'+(i+1)+'.webp',asset).href;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const replay=document.createElement('button');
  replay.type='button';
  replay.dataset.sceneReplay='';
  replay.innerHTML=icon('M4 10a8 8 0 1 1 2 8M4 4v6h6M11 9l5 3-5 3Z')+'重播本卷动画';
  replay.onclick=()=>{tools.closest('details').open=false};
  tools.append(replay);
  const theme=tools.querySelector('#theme-toggle');
  if(theme){
    theme.innerHTML=icon('M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z')+'<span>深色阅读</span><i></i>';
    theme.classList.add('book-switch');
  }
  const source=tools.querySelector('a');
  if(source)source.insertAdjacentHTML('afterbegin',icon('M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14'));
  const pop=menu.closest('details');
  for(const panel of [menu,tools]){
    const detail=panel.closest('details');
    detail.querySelector('summary').innerHTML=(panel===menu?'切换专题':'页面工具')+icon('M6 9l6 6 6-6');
    detail.addEventListener('toggle',()=>{
      if(!detail.open||reduce.matches)return;
      panel.animate([{opacity:0,transform:'translateY(-7px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'});
      if(panel===menu)links.forEach((a,i)=>a.animate([{opacity:0,transform:'translateX(-8px)'},{opacity:1,transform:'none'}],{duration:200,delay:i*24,fill:'backwards'}));
    });
  }
  const preview=document.createElement('div');
  preview.className='book-preview';
  preview.innerHTML='<img alt=""><span></span>';
  menu.prepend(preview);
  let last=-1;
  function choose(i){
    if(last===i||!names[i])return;
    last=i;
    const img=preview.firstChild;
    img.src=art(i);
    preview.lastChild.textContent=names[i];
    if(!reduce.matches)img.animate([{transform:'scale(1.085)',opacity:.66},{transform:'scale(1)',opacity:1}],{duration:420,easing:'ease-out'});
  }
  links.forEach((a,i)=>{
    a.addEventListener('pointerenter',()=>choose(i));
    a.addEventListener('focus',()=>choose(i));
  });
  pop.addEventListener('toggle',()=>{if(pop.open)choose(Math.max(0,index))});
  menu.onpointerleave=()=>choose(Math.max(0,index));
  const head=side.querySelector('.atlas-index-heading');
  if(index>=0){
    const cover=document.createElement('button');
    cover.className='chapter-print';
    cover.type='button';
    cover.dataset.sceneReplay='';
    cover.setAttribute('aria-label','重播本卷动画 · '+names[index]);
    cover.innerHTML='<img alt="" src="'+art(index)+'"><span>'+names[index]+'</span>'+icon('M8 5l11 7-11 7Z');
    head.before(cover);
  }
  const search=side.querySelector('.atlas-index-search');
  search.insertAdjacentHTML('afterbegin',icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'));
  search.querySelector('input').placeholder='查找章节';
  const bar=document.createElement('div');
  bar.className='book-progress';
  head.after(bar);
  const marker=document.createElement('div');
  marker.className='book-marker';
  const list=side.querySelector('nav');
  list.prepend(marker);
  function move(){
    const link=list.querySelector('a[aria-current="location"]');
    marker.hidden=!link?.offsetHeight;
    if(marker.hidden)return;
    marker.style.height=link.offsetHeight+'px';
    marker.style.transform='translateY('+(link.getBoundingClientRect().top-list.getBoundingClientRect().top+list.scrollTop)+'px)';
  }
  new MutationObserver(move).observe(list,{subtree:true,attributes:true,attributeFilter:['aria-current','open']});
  new ResizeObserver(move).observe(list);
  search.addEventListener('input',()=>requestAnimationFrame(move));
  let queued=false;
  function progress(){
    queued=false;
    bar.style.setProperty('--progress',Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))));
  }
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(progress)}},{passive:true});
  addEventListener('resize',progress);
  progress();move();
})();
