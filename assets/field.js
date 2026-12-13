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
