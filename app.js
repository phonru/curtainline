(function(){
  'use strict';
  const C=Curtain,{levels,names}=C,storageKey='phonru-curtainline-v1';
  const $=id=>document.getElementById(id),put=(id,t)=>{$(id).textContent=t;},on=(id,f)=>$(id).addEventListener('click',f);
  function el(tag,text='',cls=''){
    const x=document.createElement(tag);x.textContent=text;x.className=cls;return x;
  }
  function button(text,f,cls=''){
    const b=el('button',text,cls);b.type='button';b.addEventListener('click',f);return b;
  }
  const chapters=['初次登台','幕间换景','今夜压轴'];
  const two=n=>String(n).padStart(2,'0');
  let state=C.start(),picked=null,tip=null,lastIssue=-1,ticket=0,auto=true,observed=null;
  const level=()=>levels[state.current],round=()=>state.levels[state.current];
  const passed=()=>C.solved(level(),round().row);
  const slot=k=>$('slots').querySelector('[data-cast="'+k+'"]');
  function storageMessage(s){
    put('storage',s);put('saveInfo',s);
    $('storageWarning').hidden=auto;put('storageWarning',auto?'':s);
    put('progress',auto?'保存进度':'请下载进度');
  }
  function currentCopy(){
    if(localStorage.getItem(storageKey)===observed)return true;
    auto=false;
    storageMessage('其他窗口更新了进度，已暂停本页自动保存。请先下载本页进度，再刷新查看新记录。');
    return false;
  }
  window.addEventListener('storage',event=>{
    if(auto&&(event.key===storageKey||event.key===null)){
      try{currentCopy();}catch{auto=false;storageMessage('无法检查本机进度。本次请用文件保存。');}
    }
  });
  function persist(){
    if(!auto)return;
    try{
      if(!currentCopy())return;
      const raw=C.save(state);
      localStorage.setItem(storageKey,raw);observed=raw;
      storageMessage('进度保存在当前浏览器。换设备前请下载。');
    }catch{
      auto=false;storageMessage('浏览器未能保存。离开前请下载进度。');
    }
  }
  function recover(){
    try{
      const previous=localStorage.getItem(storageKey);
      if(previous!==null)state=C.load(previous);
      observed=previous;
      storageMessage('进度在当前浏览器保存。换设备前请下载。');
    }catch{
      auto=false;
      storageMessage('无法读取本机进度，未覆盖原记录。本次请用文件保存。');
    }
  }
  function announce(message){
    put('lastMove',message);
  }
  function clearHelp(){
    tip=null;$('advice').hidden=true;put('adviceText','');
  }
  function schedule(){
    const n=state.current,chapter=Math.floor(n/6);
    put('actName','第'+['一','二','三'][chapter]+'幕　·　'+chapters[chapter]+'　/　第 '+two(n+1)+' 场');
    put('title',level().name);
    const tickets=$('tickets');tickets.replaceChildren();
    for(let i=chapter*6;i<chapter*6+6;i++){
      const done=state.levels[i].done,b=button(two(i+1),()=>go(i),done?'done':'');
      b.setAttribute('aria-label','第 '+(i+1)+' 场，'+levels[i].name+(done?'，已通过':''));
      b.setAttribute('aria-current',String(i===n));tickets.append(b);
    }
    $('clear').hidden=!passed();
    if(passed()){
      const complete=state.levels.every(r=>r.done);
      put('cleared',complete?'十八场都排好了！':'好戏开场！');
      put('ending',complete?'整晚的节目都可随时重演。':'所有手记都已符合。想再看一遍，可以留在这一场。');
      put('nextLevel',complete?'回看节目单':n===levels.length-1?'找一场未完成的':'下一场 →');
    }
  }
  function cast(focus){
    const row=round().row;
    $('slots').replaceChildren();
    $('tip').classList.toggle('moving',!!picked);
    put('tip',picked?'已拿起'+names[picked]+'，选最终位置。再点原位可取消。':
      passed()?'顺序已排好。要再试一次，可点「本场重排」。':'先选一个节目，再选它要去的位置。其余节目顺移。');
    [...row].forEach((k,i)=>{
      const selected=picked===k;
      const label=selected?'取消':picked?'放这里':'移位';
      const b=button('',()=>choose(k,i),'slot'+(picked&&!selected?' insert':''));
      b.dataset.cast=k;
      const place=el('span','','place');
      place.append(el('b',two(i+1)));
      b.append(place,CurtainArt.icon(k),el('strong',names[k]),el('span',label,'action'));
      b.setAttribute('aria-pressed',String(selected));
      b.setAttribute('aria-label','第 '+(i+1)+' 位，'+names[k]+'。'+(selected?'取消移动':
        picked?'把'+names[picked]+'放到第 '+(i+1)+' 位':'选择移位'));
      b.addEventListener('keydown',event=>{
        const goTo={ArrowDown:Math.min(row.length-1,i+1),ArrowUp:Math.max(0,i-1),Home:0,End:row.length-1}[event.key];
        if(typeof goTo==='number'){event.preventDefault();slot(row[goTo]).focus();}
      });
      $('slots').append(b);
    });
    if(focus)slot(focus)?.focus();
  }
  function conditions(){
    const box=$('conditions');box.replaceChildren();lastIssue=-1;
    level().rules.forEach((rule,i)=>{
      const d=C.describe(round().row,rule);
      const item=el('article','','clue '+(d.ok?'ok':'issue'));item.tabIndex=-1;item.dataset.id=i;
      item.setAttribute('aria-label','条件 '+(i+1)+'，'+(d.ok?'符合':'待调整')+'，'+d.task+'。'+d.reason);
      const title=el('div','','line');
      title.append(el('span',d.ok?'✓ 符合':'! 待调整','badge'),el('h3',(i+1)+' · '+d.task));
      item.append(title,el('p',d.reason));
      for(const k of d.cast){
        const btn=button('↗ '+names[k],()=>{slot(k).focus();});
        btn.setAttribute('aria-label','定位'+names[k]+'，第 '+(round().row.indexOf(k)+1)+' 位');
        item.append(btn);
      }
      box.append(item);
    });
    $('find').disabled=passed();
  }
  function render(focus){
    picked=null;clearHelp();schedule();cast(focus);conditions();
    $('undo').disabled=!round().past.length;$('redo').disabled=!round().future.length;
    $('reset').disabled=round().row===level().start;
    $('hint').disabled=passed();
  }
  function after(from,desc,focus){
    const {fixed,added}=C.changes(level(),from,round().row);
    const parts=[desc];
    if(fixed.length)parts.push('新符合第 '+fixed.join('、')+' 条。');
    if(added.length)parts.push('新增待调整第 '+added.join('、')+' 条。');
    if(!fixed.length&&!added.length)parts.push('各条状态未变。');
    if(passed())parts.push('全部符合，好戏开场！');
    persist();render(focus);announce(parts.join(' '));
    if(focus)slot(focus)?.scrollIntoView({block:'nearest'});
  }
  function cancel(){
    const k=picked;picked=null;cast(k);announce('已取消，顺序未变。');
  }
  function choose(k,i){
    if(!picked){picked=k;cast(k);announce('已拿起'+names[k]+'。请选择最终位置。');return;}
    if(picked===k)return cancel();
    const old=round().row,who=picked;
    C.replace(state,C.move(old,who,i));
    after(old,'把'+names[who]+'从第 '+(old.indexOf(who)+1)+' 位移到第 '+(i+1)+' 位。',who);
  }
  function go(i){
    state.current=i;persist();render();announce('第 '+(i+1)+' 场，'+level().name+'。');
    $('marquee').focus();$('marquee').scrollIntoView({block:'start'});
  }
  on('find',()=>{
    const q=[...$('conditions').querySelectorAll('.clue.issue')];
    const target=q.find(x=>Number(x.dataset.id)>lastIssue)||q[0];
    if(target){lastIssue=Number(target.dataset.id);target.focus();}
  });
  on('reset',()=>{
    const old=round().row;
    if(C.replace(state,level().start))after(old,'本场已重排，可撤回。',round().row[0]);
  });
  for(const key of ['undo','redo'])on(key,()=>{
    const old=round().row;
    if(C.history(state,key==='redo'))after(old,key==='undo'?'已撤回。':'已重做。',round().row[0]);
  });
  on('hint',()=>{
    if(passed())return;
    if(picked)cancel();
    tip=C.hint(level(),round().row);
    $('advice').hidden=false;$('reveal').hidden=false;
    put('adviceText','可以先想想怎样移动「'+names[tip.who]+'」。不必急着修第一条。');
    $('reveal').focus();announce($('adviceText').textContent);
  });
  on('reveal',()=>{
    if(!tip)return;
    put('adviceText','试着把「'+names[tip.who]+'」放到第 '+(tip.to+1)+' 位。');
    $('reveal').hidden=true;$('hideHint').focus();announce($('adviceText').textContent);
  });
  on('hideHint',()=>{clearHelp();$('hint').focus();});
  function showList(){
    const box=$('chapters');box.replaceChildren();
    chapters.forEach((name,n)=>{
      box.append(el('h3',name));const list=el('div','','choiceList');
      for(let i=n*6;i<(n+1)*6;i++){
        const b=button('',()=>{$('selector').close();go(i);});
        b.dataset.level=i;b.setAttribute('aria-current',String(state.current===i));
        b.append(el('span',two(i+1)+'　'+levels[i].name),el('small',state.levels[i].done?'✓ 已通过':''));
        list.append(b);
      }
      box.append(list);
    });
    $('selector').showModal();box.querySelector('[aria-current=true]').focus();
  }
  on('showList',showList);
  on('nextLevel',()=>{
    if(state.levels.every(r=>r.done))return showList();
    go(state.current===levels.length-1?state.levels.findIndex(r=>!r.done):state.current+1);
  });
  on('help',()=>$('guide').showModal());
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&picked&&!document.querySelector('dialog[open]')){e.preventDefault();cancel();}
  });
  function busy(value){
    for(const k of ['restore','replace','download'])$(k).disabled=value;
  }
  function dismiss(d){
    if(d.id==='fileDialog'){++ticket;busy(false);$('file').value='';$('replace').checked=false;}
    d.close();
  }
  for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',()=>dismiss(b.closest('dialog')));
  for(const d of document.querySelectorAll('dialog'))d.addEventListener('cancel',e=>{e.preventDefault();dismiss(d);});
  on('progress',()=>{
    put('fileNote','');$('replace').checked=false;$('fileDialog').showModal();
  });
  on('download',()=>{
    const url=URL.createObjectURL(new Blob([C.save(state)],{type:'application/json'}));
    const link=el('a');link.href=url;link.download='幕序-排演进度.json';
    try{document.body.append(link);link.click();put('fileNote','已发起下载，请核对文件。');}
    finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
  });
  on('restore',()=>{
    if(!$('replace').checked)return put('fileNote','请先确认替换当前进度。');
    $('file').click();
  });
  $('file').addEventListener('change',async()=>{
    const file=$('file').files[0];$('file').value='';
    if(!file||!$('replace').checked||!$('fileDialog').open)return;
    const id=++ticket;put('fileNote','正在检查进度…');
    $('fileDialog').querySelector('[data-close]').focus();busy(true);
    try{
      if(file.size>32768)throw Error('文件超过 32 KiB');
      const bytes=await file.arrayBuffer();
      if(id!==ticket||!$('fileDialog').open)return;
      const restored=C.load(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
      state=restored;dismiss($('fileDialog'));go(state.current);
      announce('已恢复第 '+(state.current+1)+' 场。');
    }catch(err){
      if(id===ticket){$('replace').checked=false;put('fileNote','进度未替换。'+err.message);}
    }finally{if(id===ticket)busy(false);}
  });
  recover();render();
})();
