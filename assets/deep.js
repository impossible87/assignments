(() => {
  const panel = document.querySelector('[data-experiment]');
  if (!panel) return;
  const n = +panel.dataset.experiment;
  const names = ['成本交点','回读校验','读写明细','排期审阅','缩放前后','写入回执','六条测试','记忆筛选'];
  const prompts = [
    '漏报一次值多少钱？','哪一份文件可以交付？','前缀能连续复用几次？','此时周报应该写哪一天？',
    '谁拿到了最多的权重？','没收到回执，再发一次？','哪些请求应该交给这个技能？','哪些记录能用来回答？'
  ];
  const buttons = (labels, k = 0) => '<div class="choices">'+labels.map((label,i)=>'<button type="button" data-mode-id="'+i+'" aria-pressed="'+(i===k)+'">'+label+'</button>').join('')+'</div>';
  const range = (text, min, max, value) => '<label class="lab-slider">'+text+'<output>'+value+'</output><input type="range" min="'+min+'" max="'+max+'" value="'+value+'"></label>';
  const controls = [
    range('每次漏报损失（元）',0,30,8),
    buttons(['只有回执','重复编号','日期串行','全部通过']),
    range('请求总数',2,12,3)+range('写入次数',1,3,1),
    buttons(['等待审批','批准延期','缺少编号']),
    buttons(['不缩放','除以 √16','除以 √64'],1),
    buttons(['每次生成新键','复用业务键'])+'<button type="button" class="retry">重试一次 →</button>',
    buttons(['包含「报」','只认「生成周报」','匹配本周或生成周报']),
    range('查询时间（第几天）',1,8,3)+['同项目','同用途','未过期'].map(s=>'<label class="gate"><input type="checkbox" checked> '+s+'</label>').join('')
  ];
  panel.innerHTML='<div class="dial-head"><div><small>'+names[n-1]+'</small><h4>'+prompts[n-1]+'</h4></div><button type="button" class="reset-dial">重置 ↺</button></div><div class="dials">'+controls[n-1]+'</div><div class="visual"></div><div class="finding" role="status"></div>';
  const $=sel=>panel.querySelector(sel),all=sel=>[...panel.querySelectorAll(sel)];
  const sliders=all('[type=range]'),choices=all('[data-mode-id]'),gates=all('.gate input');
  const initial=n===5?1:0;
  let mode=initial,retries=0;
  const pct=x=>(100*x).toFixed(1)+'%';
  const line=(k,v,f='')=>'<div class="fact '+f+'"><span>'+k+'</span><b>'+v+'</b></div>';
  const bar=(name,percent,value)=>'<div class="barrow"><span>'+name+'</span><i><b style="--amount:'+percent+'%"></b></i><strong>'+value+'</strong></div>';
  const pair=(a,b,c,d)=>'<div class="twins">'+line(a,b)+line(c,d)+'</div>';
  function draw(animate=true) {
    const [x,y]=sliders.map(el=>Number(el.value));
    choices.forEach((el,i)=>el.setAttribute('aria-pressed',mode===i));
    let html='',message='';
    if(n===1){
      const a=24+4*x,b=50+x;
      const px=20+12*x,py=v=>156-v*.92;
      const path=(y0,y1,cls)=>'<path class="'+cls+'" d="M20 '+py(y0)+' L380 '+py(y1)+'"/>';
      html=pair('方案 A','¥ '+a,'方案 B','¥ '+b)+
        '<svg class="trade" role="img" aria-label="成本随漏报损失增长，交点为 8.67 元" viewBox="0 0 400 184"><path d="M20 8 V156 H380" class="axis"/>'+
        path(24,144,'a')+path(50,80,'b')+
        '<path class="cursor" d="M'+px+' 8 V156"/><circle class="a" cx="'+px+'" cy="'+py(a)+'" r="5"/><circle class="b" cx="'+px+'" cy="'+py(b)+'" r="5"/>'+
        '<text x="20" y="176">0</text><text x="365" y="176">30</text><text x="86" y="79">交点 8.67</text><text x="357" y="21">A</text><text x="357" y="103">B</text></svg>';
      message='每千单选 '+(a<b?'A':'B')+' 少花 '+Math.abs(a-b)+' 元。'+(x<9?'试着把损失调到 9 元。':'复核费用更高的 B，靠减少漏报追回了成本。');
    } else if(n===2){
      const outputs=[[],['T01 · 12-16','T01 · 12-16'],['T01 · 12-18','T02 · 12-16'],['T01 · 12-16','T02 · 12-18']][mode];
      html='<div class="docs"><div><small>notes.txt　原件</small>'+line('T01','12-16')+line('T02','12-18')+'</div><div><small>todo.md　回读</small>'+
        (outputs.length?outputs.map((v,i)=>line('第 '+(i+1)+' 条',v,mode===2||mode===1&&i===1?'warn':'')).join(''):line('工具状态','已写入')+line('文件内容','未回读','warn'))+'</div></div>';
      html+='<div class="checks">'+['回读文件','编号唯一','日期对应'].map((v,i)=>'<div class="'+(mode>i?'pass':'')+'">'+(mode>i?'✓ ':'○ ')+v+'</div>').join('')+'</div>';
      message=['只有写入回执。还不能确认文件内容。','T01 出现两次，T02 缺失。两条记录并不代表两项任务。','编号齐全，但两个日期互换了。把编号和日期一起核对。','两组编号和日期均相符。交付前再检查任务标题、负责人和原文位置。'][mode];
    } else if(n===3){
      sliders[1].max=x;
      const w=Math.min(x,y),price=12.5*w+(x-w)+6*x,saved=16*x-price;
      html=pair('原价',(16*x).toFixed(1),'含缓存',price.toFixed(1))+
        '<div class="requests">'+Array.from({length:x},(_,i)=>'<div class="'+(i<w?'write':'hit')+'"><b>'+(i<w?'写':'读')+'</b><small>'+(i<w?'12.5':'1')+'</small></div>').join('')+'</div>'+
        line('问题与输出另计',x+' × 6 = '+6*x);
      message=(saved<0?'多花 ':'节省 ')+Math.abs(saved).toFixed(1)+' 个单位，占原价的 '+pct(Math.abs(saved)/(16*x))+'。格子仅表示计费次数，不表示实际请求顺序。';
    } else if(n===4){
      const ok=mode===1;
      html='<div class="docs"><div><small>纪要 · 第 2 行</small>'+line('T01','12 月 16 日')+'</div><div><small>修订表 · 第 5 行</small>'+line(mode===2?'未编号':'T01','12 月 20 日',ok?'':'warn')+'</div></div>'+
        line('周报 · T01',ok?'12 月 20 日':'12 月 16 日（原计划）')+line('周报 · T02','12 月 18 日');
      html='<div class="verdict"><span>排期变更单　/　T01</span><b>'+['待审批','已批准','待核实'][mode]+'</b></div>'+html;
      message=['保留原计划，备注延期至 20 日的申请正在审批。','编号和审批结论都有效。只更新 T01，并保留修订表行号。','20 日的记录无法与 T01 唯一对应，单列待核实。'][mode];
    } else if(n===5){
      const scale=[1,4,8][mode],scores=[8,4,0].map(t=>t/scale),e=scores.map(t=>Math.exp(t-scores[0])),sum=e.reduce((a,b)=>a+b),p=e.map(t=>t/sum);
      html=line('缩放后的得分',scores.join('　/　'))+p.map((v,i)=>bar('位置 '+(i+1),100*v,pct(v))).join('')+
        line('第一项局部导数',(p[0]*(1-p[0])).toFixed(4));
      message='第一项拿到 '+pct(p[0])+'，剩下两项合计 '+pct(1-p[0])+'。'+(mode?'缩放保留先后次序，同时缩小分差。':'第一项几乎独占，试着增大除数。');
    } else if(n===6){
      $('.retry').disabled=retries>=3;
      html='<div class="receipts">'+Array.from({length:retries+1},(_,i)=>{
        const id=mode?1:i+1;
        return line('调用 c'+(i+1)+'　·　键 job-'+id,i===0?'写入 #1 · 回执丢失':mode?'复用 #1':'新建 #'+id,i===0?'warn':'');
      }).join('')+'</div>'+line('执行端实有任务',(mode?1:retries+1)+' 条');
      html+='<div class="job-bank">'+Array.from({length:4},(_,i)=>'<span class="'+(i<=(mode?0:retries)?'saved':'')+'">'+(i<=(mode?0:retries)?'任务 #'+(i+1):'—')+'</span>').join('')+'</div>';
      message=!retries?'你只看到了超时。点击「重试一次」，观察执行端是否新增记录。':mode?'调用编号改变了，业务键没变。唯一约束使重复写入失效。':'新键被当成新请求。切换为复用业务键，比较同样次数的重试。';
    } else if(n===7){
      const tests=['生成周报','汇总本周进度','整理本周周报','翻译周报','解释周报','修改月报'];
      let good=0,count=0;
      const cards=tests.map((word,i)=>{
        const hit=[/报/,/生成周报/,/本周|生成周报/][mode].test(word),yes=i<3;
        if(hit)count++;if(hit&&yes)good++;
        return line(word,hit?(yes?'正确触发':'误触发'):(yes?'漏触发':'正确跳过'),hit===yes?'':'warn');
      });
      html=pair('精确率',good+' / '+count,'召回率',good+' / 3')+'<div class="testcases">'+cards.join('')+'</div>';
      html+=bar('精确率',good/count*100,pct(good/count))+bar('召回率',good/3*100,pct(good/3));
      message=['「报」把三个反例也选进来了，还漏掉了没有「报」的正例。','只选中一句，精确率很高，但另外两种表达都被漏掉。','这六条都选对了。再用「翻译本周周报」挑战它，你会发现边界。'][mode];
    } else {
      const [project,kind,ttl]=gates.map(el=>el.checked);
      let best;
      html=[['乙','状态',.99,10],['甲','偏好',.97,null],['甲','状态',.96,3],['甲','状态',.88,6]].map(([p,k,score,end])=>{
        const why=project&&p!=='甲'?'跨项目':kind&&k!=='状态'?'用途不符':ttl&&end!==null&&x>=end?'已到期':'';
        const top=!why&&!best;
        if(top)best=[p,k,score,end];
        return line(p+' · '+k+'　'+score.toFixed(2)+'　'+(end?'第 '+end+' 天到期':'长期'),why||(top?'首选':'候选'),why?'excluded':top?'selected':'');
      }).join('');
      html='<div class="lifeline"><span>甲项目 · 两条状态记录</span><div><i style="width:28.57%"></i><i style="width:71.43%"></i><b style="left:'+((x-1)*100/7)+'%"></b></div><small>第 1 天　　到期日为第 3、6 天</small></div>'+html;
      message=!best?'没有合格状态，需要重新查询。':best[0]==='乙'?'误选了乙项目。相似度最高也不能跨项目使用。':best[1]==='偏好'?'偏好可以决定排序，不能说明预算状态。':x>=best[3]?'这条状态已经过期。开启时效过滤再看。':'首选记录符合甲项目、状态和时效条件。需要实时结论时仍要查询。';
    }
    sliders.forEach(el=>el.parentElement.querySelector('output').value=el.value);
    const visual=$('.visual');
    visual.innerHTML=html;
    $('.finding').textContent=message;
    if(animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
      visual.getAnimations({subtree:true}).forEach(a=>a.cancel());
      if(n===5)visual.querySelectorAll('i b').forEach((v,i)=>v.animate([{transform:'scaleX(.05)'},{transform:'scaleX(1)'}],{duration:350,delay:i*45,easing:'ease-out'}));
      else if(n===4)visual.querySelector('.verdict b').animate([{opacity:0,transform:'scale(1.7) rotate(-15deg)'},{opacity:1,transform:'scale(.94) rotate(-6deg)',offset:.78},{transform:'scale(1) rotate(-6deg)'}],{duration:310,easing:'ease-out'});
      else if(n===6)Array.from(visual.querySelectorAll('.job-bank .saved')).at(-1)?.animate([{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],{duration:260});
      else visual.animate([{opacity:.65,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:180});
    }
  }
  choices.forEach((el,i)=>el.onclick=()=>{mode=i;draw()});
  panel.oninput=e=>draw(e.target.type!=='range');
  if(n===6)$('.retry').onclick=()=>{retries++;draw()};
  $('.reset-dial').onclick=()=>{
    mode=initial;retries=0;
    sliders.forEach(el=>{el.max=el.getAttribute('data-start-max');el.value=el.defaultValue});
    gates.forEach(el=>el.checked=true);draw();
  };
  sliders.forEach(el=>el.dataset.startMax=el.max);
  draw(false);
})();