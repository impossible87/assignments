(() => {
 const field=document.querySelector('[data-lab]');
 const volume=Number(field?.dataset.lab);
 if(![2,6,7,8].includes(volume))return;
 const key='atlas:assistant:v2';
 const seed=()=>({name:'青鸟',due:'12-16',status:'进行中',allowed:true,skill:'整理任务进度，按日期生成周报',order:'升序',log:[],snapshots:[]});
 let data=seed(),trial=false,stored=true,backup;
 try{const raw=localStorage.getItem(key);if(raw)data=JSON.parse(raw)}catch{stored=false}
 const panel=document.createElement('section');
 panel.className='record';
 field.querySelector('.field-local').before(panel);
 const chapters={2:'从纪要建立任务',6:'查询任务状态',7:'编写周报技能',8:'检查过期记忆'};
 const paths={2:'2026-09-15-hermes-agent',6:'2026-12-06-tool-use-memory',7:'2026-12-06-agent-skills',8:'2026-12-06-agent-memory'};
 panel.id='shared-lab';
 panel.innerHTML=`<div class="library-line"><span>个人助手　/　共享实验</span><small class="save"></small></div>
 <h3>${chapters[volume]}</h3>
 <nav class="stages" aria-label="贯通实验">${Object.keys(paths).map((i,k)=>'<a '+(volume==i?'aria-current="step"':'')+' href="../'+paths[i]+'/#shared-lab">0'+(k+1)+'　'+['提取','查询','技能','记忆'][k]+'</a>').join('')}</nav>
 <div class="exercise"></div>
 <div class="ledger" aria-live="polite"></div>
 <details><summary>实验档案与历史记录</summary><div class="history"></div>
 <div class="actions"><button data-act="trial">试用独立示例</button><button data-act="restore">回到存档</button><button data-act="clear">清空助手档案</button></div></details>
 <details class="bridge"><summary>导出本地项目与回放记录</summary>
 <p>基础练习　下载并解压项目，使用 Python 3.10 或更高版本执行 <code>python lab.py</code>。打开 tasks.csv，把 T01 改为已完成再跑一次。选择生成的 result.json，比较输入和返回结果。</p>
 <div class="actions"><button class="primary" data-act="export">下载当前实验 .zip</button><a href="#trace-replay">前往导入 ↓</a></div>
 <small class="download-status" role="status"></small><small>只在本页读取，最多 4 MB。请先移除密钥、私人对话和文件内容。导入不改存档。</small>
 <details><summary>进阶练习　用真实 Agent 验证</summary>
 <p>在独立练习目录配置好客户端与模型，再让助手「只读当前目录的 tasks.csv，查询 T01，给出依据」。调用可能产生费用。这里的权限开关只约束模拟查询和离线脚本，不会改变客户端的授权。</p>
 <p>Hermes　按<a href="../2026-09-15-hermes-agent/">卷二</a>完成安装后，在解压目录运行 <code>hermes</code> 并提交上面的问题。退出后用 <code>hermes sessions list</code> 核对编号。如果使用命名配置，请在同一配置下查询并导出。</p>
 <div class="cli-builder" id="hermes-export">
 <label>会话编号<input placeholder="SESSION_ID" autocomplete="off" spellcheck="false" data-session maxlength="128"></label>
 <label>配置名称（选填）<input placeholder="默认配置留空" autocomplete="off" spellcheck="false" data-profile maxlength="64"></label>
 <pre><code class="cli-command"></code></pre>
 <div class="actions"><button type="button" class="copy-cli">复制导出命令</button><small role="status"></small></div></div>
 <p>在练习目录运行命令，核对生成的 run.jsonl 后导入。Windows 提示路径过长时，保留原 Hermes 安装和配置，切到短路径的练习目录再导出。不要把 HERMES_HOME 改为练习目录。若找不到会话，先核对配置名称与会话编号。</p>
 <p>Claude Code　按<a href="https://thevibeworks.github.io/cctrace/" target="_blank" rel="noopener">cctrace 项目说明</a>在专用测试会话记录同一问题。确认目标会话后将 SESSION_ID 替换为对应编号，导出 Markdown 摘要。</p>
 <pre><code>cctrace export SESSION_ID --out run.md</code></pre>
 <p>查看工具参数里是否出现目标文件，核实返回值是否包含 T01。只有模型的文字回答时，无法判定它查过表。摘要可能截短，完整内容请在原工具中核对。</p></details>
 </details>
 <section id="trace-replay" class="trace-panel" aria-label="调用回放">
 <div class="library-line"><h4>调用回放</h4><a class="jump-cli" href="#hermes-export">生成 Hermes 导出命令 ↗</a></div>
 <label class="pick-file">选择或拖入记录　<small>JSONL　/　Markdown　/　JSON　 ·　 上限 4 MB</small><input aria-label="导入本地记录" type="file" accept=".json,.jsonl,.md"></label><div class="actions"><button data-example="cctrace.md">cctrace · 失败后重试</button><button data-example="hermes.jsonl">Hermes · 查询与重试</button></div>
 <div class="replay" aria-live="polite"></div></section>`;
 const $=q=>panel.querySelector(q);
 const safe=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const time=()=>new Date().toLocaleString('zh-CN',{hour12:false});
 function save(){
   if(!trial)try{localStorage.setItem(key,JSON.stringify(data));stored=true}catch{stored=false}
 }
 function log(msg,answer){
   data.log.unshift({at:time(),msg,answer});
   data.log.length=Math.min(data.log.length,30);save();
 }
 function taskRows(){
   const rows=['T01　核对预算　'+data.due+'　'+data.status,'T02　整理反馈　12-18　待开始'];
   rows.sort((a,b)=>a.split('　')[2].localeCompare(b.split('　')[2]));
   return data.order==='降序'?rows.reverse():rows;
 }
 function query(){
   if(data.allowed)log('lookup(T01) → '+data.status,data.status);
   else log('查询被拒绝，无法确认现状');
 }
 function render(){
   $('.save').textContent=trial?'示例副本 · 不写入存档':stored?'本机共享 · '+data.name:'无法保存 · 仅本页有效';
   const last=data.log.find(e=>e.answer);
   const controls={
    2:`<p>纪要第 2 行「T01 核对预算 12-16」，第 3 行「T02 整理反馈 12-18」。日期和任务都有依据，负责人尚未提供。提取时保留已经更新的状态。</p>
    <label>助手名称　<input maxlength="20" data-name value="${safe(data.name)}"></label><label>　T01 截止日　<select data-due><option>12-16</option><option>12-20</option></select></label><div class="actions"><button class="primary" data-act="create">提取两条待办并保存</button></div>`,
    6:`<p>谁能告诉我预算核对完了吗？先查一次，再撤销权限重试。区分「没有权限」与「任务不存在」。</p>`,
    7:`<p>为 task-report 写一句描述，包含任务类型和触发条件。试试把「周报」删去，再比较同一请求。</p>
    <label>技能描述<input class="wide" maxlength="120" data-skill value="${safe(data.skill)}"></label>
    <div class="actions"><button class="primary" data-act="skill">保存并测试「生成周报」</button></div><small>教学匹配仅检查是否含「周报」，真实触发以客户端加载和调用记录为准。</small>`,
    8:`<p>先查询，再把 T01 改为已完成。旧记录不会自动变化。重新查询后，看这两份证据是否一致。</p>
    <div class="actions"><button data-act="sort">周报偏好 · ${data.order} ⇅</button><button data-act="forget">忘记查询结果</button></div>`
   };
   $('.exercise').innerHTML=controls[volume]+([6,8].includes(volume)?`<div class="actions">
    <button class="primary" data-act="query">重新查询 T01</button><button data-act="change">改为${data.status==='进行中'?'已完成':'进行中'}</button>
    <button data-act="permission">${data.allowed?'撤销':'恢复'}权限</button></div>`:'');
   if($('[data-due]'))$('[data-due]').value=data.due;
   $('.ledger').innerHTML='<div class="evidence"><div><small>T01 · 截止 '+safe(data.due)+'</small><strong>'+safe(data.status)+'</strong></div><div><small>上次成功查询</small><strong>'+safe(last?.answer||'尚未查询')+'</strong></div></div>'+
   '<small>'+safe(last?'查询时间 '+last.at+'　':'')+(!data.allowed?'无权限，不能确认最新状态':last&&last.answer!==data.status?'上次查询已过期':'读取权限已开启')+'</small>'+
   '<p>'+safe(data.log[0]?.msg||'从示例任务开始，四卷共用同一份本机档案。')+'</p>';
   $('.history').innerHTML='<p>'+safe(data.name+' · '+data.skill)+'</p><pre>'+safe(taskRows().join('\n'))+'</pre>'+data.log.map(e=>'<small>'+safe(e.at+'　'+e.msg)+'</small>').join('');
   $('[data-act=restore]').hidden=!trial;
   $('[data-act=trial]').hidden=trial;
   $('[data-act=clear]').hidden=trial;
 }
 panel.addEventListener('click',e=>{
   const act=e.target.dataset.act;
   if(!act)return;
   if(['clear','trial','restore'].includes(act)){
     latest++;$('.replay').replaceChildren();
     $('.download-status').textContent='';
     panel.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed','false'));
   }
   if(act==='export'){
     if($('[data-skill]'))data.skill=$('[data-skill]').value.trim()||seed().skill;
     if($('[data-due]'))data.due=$('[data-due]').value;
     if($('[data-name]'))data.name=$('[data-name]').value.trim()||seed().name;
   }
   switch(act){
    case 'create':data.due=$('[data-due]').value;data.name=$('[data-name]').value.trim()||'青鸟';log(data.name+' 提取了 T01、T02 · 负责人待确认');break;
    case 'query':query();break;
    case 'change':data.status=data.status==='进行中'?'已完成':'进行中';log('任务表已更新，历史查询保持原样');break;
    case 'permission':data.allowed=!data.allowed;log(data.allowed?'已恢复读取权限':'已撤销读取权限');break;
    case 'skill':data.skill=$('[data-skill]').value.trim()||seed().skill;log(!data.skill.includes('周报')?'描述没有匹配请求':!data.allowed?'命中技能，但读取被拒绝':'命中技能 · '+taskRows().join(' / '));break;
    case 'sort':data.order=data.order==='升序'?'降序':'升序';log('排序偏好已更新为'+data.order+' · '+taskRows().join(' / '));break;
    case 'forget':data.log=data.log.filter(x=>!x.answer);log('已清除成功查询记录，任务表与导出快照保留');break;
    case 'trial':backup=data;trial=true;data=seed();break;
    case 'restore':trial=false;data=backup;if(stored)refresh();break;
    case 'clear':if(!confirm('清空四篇共用的助手、任务、技能、查询记录和导出快照？原有独立笔记不受影响。'))return;data=seed();save();break;
    case 'export':download();break;
   }
   render();
 });
 function refresh(){
   if(trial)return;
   try{data=JSON.parse(localStorage.getItem(key))||seed();render()}catch{stored=false}
 }
 addEventListener('storage',e=>{if(e.key===key)refresh()});
 addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 render();

 // Small UTF-8 stored ZIP. Only fixed filenames from the exercise are written.
 function archive(files){
   const enc=new TextEncoder(),body=[],directory=[];
   const ints=(size,values)=>{
     const bytes=new Uint8Array(values.length*size),v=new DataView(bytes.buffer);
     values.forEach((x,i)=>v[size===2?'setUint16':'setUint32'](size*i,x,true));return bytes;
   };
   const u16=(...v)=>ints(2,v),u32=(...v)=>ints(4,v);
   let pos=0;
   for(const [path,content] of Object.entries(files)){
     const name=enc.encode(path),bytes=enc.encode(content);
     let crc=-1;
     for(const byte of bytes){crc^=byte;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
     const header=[u16(20,2048,0,0,33),u32(~crc,bytes.length,bytes.length),u16(name.length,0)];
     body.push(u32(0x04034b50),...header,name,bytes);
     directory.push(u32(0x02014b50),u16(20),...header,u16(0,0,0),u32(0,pos),name);
     pos+=30+name.length+bytes.length;
   }
   const count=Object.keys(files).length;
   return new Blob([...body,...directory,u32(0x06054b50),u16(0,0,count,count),u32(directory.reduce((s,a)=>s+a.length,0),pos),u16(0)],{type:'application/zip'});
 }
 function download(){
   const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
   const config={schema:1,id,volume,due:data.due,name:data.name,order:data.order,allowed:data.allowed,status:data.status,skill:data.skill};
   const zip=archive({
    'experiment.json':JSON.stringify(config,null,2),
    'tasks.csv':'id,title,date,status\nT01,核对预算,'+data.due+','+data.status+'\nT02,整理反馈,12-18,待开始\n',
    'task-report/SKILL.md':'---\nname: task-report\ndescription: '+JSON.stringify(data.skill)+'\n---\n读取用户指定的 tasks.csv，按偏好排序，依据 references/format.md 输出。不确定时标注待确认。',
    'task-report/references/format.md':'每行按任务编号、日期、状态排列。\n',
    'README.md':'运行 python lab.py 后，把 result.json 导回网页。可先修改 tasks.csv 测试输入差异。实验不调用模型。请勿向项目添加密钥。',
    'lab.py':`import csv, json
from pathlib import Path

base = Path(__file__).resolve().parent
config = json.loads((base / "experiment.json").read_text(encoding="utf-8"))
with (base / "tasks.csv").open(encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))
rows.sort(key=lambda r: r["date"], reverse=config["order"] == "降序")
skill = (base / "task-report/SKILL.md").read_text(encoding="utf-8")
ok = "name: task-report" in skill and "description:" in skill and (base / "task-report/references/format.md").is_file()
answer = next((r["status"] for r in rows if r["id"] == "T01"), "没有这条记录") if config["allowed"] else "无权限"
result = dict(schema=1, id=config["id"], source="python", answer=answer,
              steps=["检查技能结构：" + ("通过" if ok else "未通过"), "查询 T01：" + answer,
                     "报告顺序：" + ", ".join(r["id"] for r in rows) if config["allowed"] else "不生成报告"])
(base / "result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
print(*result["steps"], sep=chr(10))
`});
   data.snapshots.unshift(config);data.snapshots.length=Math.min(data.snapshots.length,10);save();
   const a=document.createElement('a');a.href=URL.createObjectURL(zip);a.download='atlas-'+id+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   $('.download-status').textContent='已导出 '+id+'。保留最近 10 份导出快照。';
 }
 const view=$('.replay');
 let latest=0;
 const examples={"hermes.jsonl": "{\"messages\": [{\"role\": \"user\", \"content\": \"请读取 tasks.csv 核对 T01\"}, {\"role\": \"assistant\", \"tool_calls\": [{\"id\": \"c1\", \"type\": \"function\", \"function\": {\"name\": \"read_file\", \"arguments\": \"{\\\"path\\\": \\\"task.csv\\\"}\"}}]}, {\"role\": \"tool\", \"content\": \"找不到文件\", \"tool_call_id\": \"c1\"}, {\"role\": \"assistant\", \"tool_calls\": [{\"id\": \"c2\", \"type\": \"function\", \"function\": {\"name\": \"read_file\", \"arguments\": \"{\\\"path\\\": \\\"tasks.csv\\\"}\"}}]}, {\"role\": \"tool\", \"content\": \"T01 已完成\", \"tool_call_id\": \"c2\"}, {\"role\": \"assistant\", \"content\": \"T01 已完成\"}]}", "cctrace.md": "# session example-only\n\natlas-demo · claude · 2026-05-28 20:26:46 - 20:26:58 UTC\n3 requests · in 0 · out 0\n\n## chat · 4 turns · atlas-example\n\n### turn 01 · 20:26:46\n\n> 核对 tasks.csv 中的 T01，找不到时重新确认文件名。\n\n- Read(task.csv) -> [err] 找不到文件\n\n- Read(tasks.csv) -> T01 核对预算 已完成\n\nT01 已完成。\n"};
 function openExport(){
   if(location.hash!=='#hermes-export')return;
   $('.bridge').open=true;
   $('.bridge details').open=true;
   requestAnimationFrame(()=>$('.cli-builder').scrollIntoView({block:'center'}));
 }
 addEventListener('hashchange',openExport);
 $('.jump-cli').addEventListener('click',()=>{
   $('.bridge').open=true;
   $('.bridge details').open=true;
   $('[data-session]').focus({preventScroll:true});
 });
 openExport();
 const session=$('[data-session]'),profile=$('[data-profile]'),command=$('.cli-command'),copy=$('.copy-cli');
 const feedback=$('.cli-builder small');
 function buildCommand(){
   const id=session.value.trim(),name=profile.value.trim();
   const valid=v=>/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(v);
   const invalid=(id&&!valid(id))||(name&&!valid(name));
   feedback.textContent=invalid?'请使用字母或数字开头的编号，仅允许字母、数字、点、短横线和下划线。':id?'':'输入会话编号后即可复制。';
   command.textContent=invalid?'请检查输入':'hermes '+(name?'--profile '+name+' ':'')+'sessions export --format jsonl --redact --session-id '+(id||'SESSION_ID')+' ./run.jsonl';
   copy.disabled=!!invalid||!id;
 }
 session.oninput=profile.oninput=buildCommand;
 buildCommand();
 copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(command.textContent);feedback.textContent='命令已复制，在练习目录运行。'}
   catch{const r=document.createRange();r.selectNodeContents(command);const selection=getSelection();selection.removeAllRanges();selection.addRange(r);feedback.textContent='已选中命令，请手动复制。'}
 };
 function readRecord(name,raw){
   const steps=[];
   if(/\.json$/i.test(name)){
     const record=JSON.parse(raw);
     if(record.schema!==1||record.source!=='python'||typeof record.answer!=='string'||typeof record.id!=='string'||!Array.isArray(record.steps)||!record.steps.every(s=>typeof s==='string'))throw Error();
     const src=data.snapshots.find(x=>x.id===record.id);
     const expected=src?.allowed?src.status:'无权限';
     return ['离线 Python',src?'导出时预期「'+expected+'」 → 本地「'+record.answer+'」'+(expected===record.answer?' · 一致':' · 结果不同，请检查任务表与权限'):'未找到原快照，仅展示本地结果',record.steps.map((request,i)=>({at:'步骤 '+(i+1),request,response:''}))];
   }
   if(/\.md$/i.test(name)){
     let turn='';
     raw.split(/\r?\n/).forEach((line,i)=>{
       if(/^### turn \d+/.test(line))turn=line.slice(4,32);
       const m=line.match(/^- ([^(]{1,80})\((.*?)\)(?: -> (.*))?$/);
       if(turn&&m)steps.push({at:'行 '+(i+1)+' · '+turn,request:m[1]+'('+m[2]+')',response:m[3]||'缺少结果'});
     });
     if(!turn)throw Error();
     return ['Claude Code · cctrace','Markdown 摘要可能截短，请按行号回到原文核实。',steps];
   }
   if(!/\.jsonl$/i.test(name))throw Error();
   const lines=raw.split(/\r?\n/).filter(l=>l.trim());
   let recognized=false;
   lines.forEach((line,i)=>{
     const obj=JSON.parse(line),messages=obj.messages||[obj];
     if(!Array.isArray(messages))throw Error();
     const results=new Map(messages.filter(m=>m.role==='tool'&&m.tool_call_id).map(m=>[m.tool_call_id,m.content]));
     messages.forEach((m,j)=>{
       if(m.role)recognized=true;
       const calls=typeof m.tool_calls==='string'?JSON.parse(m.tool_calls||'[]'):m.tool_calls;
       if(!Array.isArray(calls))return;
       for(const call of calls){
         const tool=call.function||call;
         let args=tool.arguments||{};
         if(typeof args==='string')try{args=JSON.parse(args)}catch{}
         const preview=x=>(typeof x==='string'?x:JSON.stringify(x)).slice(0,320);
         const value=results.get(call.id);
         steps.push({at:'记录 '+(i+1)+' · 消息 '+(j+1)+' · '+(call.id||'无编号'),request:(tool.name||'未知工具')+' '+preview(args),response:value==null?'缺少结果':preview(value)});
       }
     });
   });
   if(!recognized)throw Error();
   return ['Hermes · JSONL','按调用编号匹配同一会话的返回值。显示内容已限长。',steps];
 }
 function replay(name,raw,example=false){
   const [title,desc,steps]=readRecord(name,raw.replace(/^\uFEFF/,''));
   const offline=/\.json$/i.test(name);
   panel.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',example&&b.dataset.example===name));
   view.innerHTML='<small>'+safe((example?'合成示例':'本地导入')+'　/　'+title)+'</small>';
   if(!offline&&!example){
     const previous=data.log.find(x=>x.answer);
     view.insertAdjacentHTML('beforeend','<div class="evidence"><div><small>网页最近查询 · T01</small><strong>'+safe(previous?.answer||'尚未查询')+'</strong></div><div><small>记录中可识别的调用</small><strong>'+(steps.length?steps.length+' 条':'缺少记录')+'</strong></div></div>');
   }
   if(!steps.length){view.append('缺少可识别的工具记录，无法判断是否调用。');return}
   let i=0;
   view.insertAdjacentHTML('beforeend','<div class="trace-track" role="group" aria-label="回放步骤，使用左右方向键切换"></div><div class="trace-step"></div><div class="actions"><button class="prev">上一步</button><span class="counter"></span><button class="next">下一步</button></div><small class="description"></small>');
   const track=view.querySelector('.trace-track'),content=view.querySelector('.trace-step');
   const prev=view.querySelector('.prev'),next=view.querySelector('.next');
   view.querySelector('.description').textContent=desc;
   function display(){
     view.querySelector('.counter').textContent=(i+1)+' / '+steps.length;
     prev.disabled=i===0;next.disabled=i===steps.length-1;
     const {request,response,at}=steps[i];
     const failed=response.startsWith('[err]')||response==='找不到文件',missing=response==='缺少结果';
     track.replaceChildren();
     const first=Math.max(0,Math.min(i-3,steps.length-7));
     for(let k=first;k<Math.min(steps.length,first+7);k++){
       const b=document.createElement('button');
       b.textContent=String(k+1).padStart(2,'0');
       b.setAttribute('aria-label','查看第 '+(k+1)+' 步');
       if(k===i)b.setAttribute('aria-current','step');
       b.onclick=()=>{i=k;display();track.querySelector('[aria-current]').focus({preventScroll:true})};
       track.append(b);
     }
     const status=offline?'离线步骤':failed?'调用失败':missing?'缺少结果':'工具返回';
     content.dataset.status=failed?'error':'normal';
     content.innerHTML='<div class="trace-label"><b>'+status+'</b><span>'+safe(at)+'</span></div><div class="trace-flow"><div><small>'+(offline?'执行记录':'请求')+'</small><pre></pre></div></div>';
     const code=content.querySelector('pre'),current=request.slice(0,1000);
     code.textContent=current;
     if(i&&!offline){
       const before=steps[i-1].request.slice(0,1000);
       let l=0,r=0;
       while(l<current.length&&before[l]===current[l])l++;
       while(r<Math.min(current.length,before.length)-l&&current.at(-1-r)===before.at(-1-r))r++;
       if(before!==current){
         const old=before.slice(l,before.length-r);
         if(old)content.querySelector('.trace-flow').insertAdjacentHTML('afterend','<small>上一步的不同部分　<del>'+safe(old)+'</del></small>');
       }
       if(l+r<current.length){
         code.innerHTML=safe(current.slice(0,l))+'<mark>'+safe(current.slice(l,current.length-r))+'</mark>'+safe(current.slice(current.length-r));
       }
     }
     if(!offline)content.querySelector('.trace-flow').insertAdjacentHTML('beforeend','<div><small>结果</small><div class="trace-answer">'+safe(response.slice(0,1000))+'</div></div>');
     if(example){
       const hint=i===0?'第一次读的是 task.csv。文件不存在，不能据此断言 T01 不存在。下一步看看路径改了哪里。':'第二次换成了 tasks.csv。多出的 s 改变了查询对象，返回内容也明确包含任务编号和状态。';
       content.insertAdjacentHTML('beforeend','<p>'+hint+'</p>');
     }
     if(!matchMedia('(prefers-reduced-motion:reduce)').matches)content.animate([{opacity:.65,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:180});
   }
   track.onkeydown=e=>{
     if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
     e.preventDefault();
     i=e.key==='Home'?0:e.key==='End'?steps.length-1:Math.max(0,Math.min(steps.length-1,i+(e.key==='ArrowRight'?1:-1)));
     display();track.querySelector('[aria-current]').focus({preventScroll:true});
   };
   prev.onclick=()=>{if(i>0){i--;display()}};
   next.onclick=()=>{if(i<steps.length-1){i++;display()}};
   display();
 }
 panel.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{latest++;replay(b.dataset.example,examples[b.dataset.example],true)});
 if(volume===6||location.hash==='#trace-replay')replay('cctrace.md',examples['cctrace.md'],true);
 const drop=$('.pick-file');
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');loadFile(e.dataTransfer.files[0])};
 $('.pick-file input').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
 async function loadFile(file){
   if(!file)return;
   const job=++latest;
   panel.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed','false'));
   try{
     if(file.size>4194304)view.textContent='文件超过 4 MB，请只导出单次练习。';
     else {const text=await file.text();if(job!==latest)return;replay(file.name,text)}
   }catch{if(job!==latest)return;view.textContent='无法识别该记录。请选择本项目 result.json、Hermes JSONL 或 cctrace 导出的 Markdown。'}
   view.scrollIntoView({block:'center'});
 };
})();
