'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {browserTest}=require('../tools/browser.cjs');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'.studio','curtainline-qa');
fs.mkdirSync(dir,{recursive:true});
const file=path.resolve(process.argv[2]||path.join(root,'releases','curtainline-1.0.0.html'));
const original=fs.readFileSync(file),local=path.join(dir,'演出.html');fs.writeFileSync(local,original);
const C=require('../play.js'),{inspect}=require('./oracle.cjs');
browserTest(local,async(page,context,url)=>{
  const q=s=>page.locator(s),click=s=>q(s).click(),text=s=>q(s).innerText(),key=k=>page.keyboard.press(k);
  const cast=k=>'[data-cast="'+k+'"]',active=()=>page.evaluate(()=>document.activeElement.dataset.cast);
  const row=()=>q('.slot').evaluateAll(set=>set.map(b=>b.dataset.cast).join(''));
  const showing=async i=>{await click('#showList');await click('[data-level="'+i+'"]');};
  const shot=name=>page.screenshot({path:path.join(dir,name+'.png'),fullPage:true});
  const width=async(w,h=910)=>{
    await page.setViewportSize({width:w,height:h});
    const sizes=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,
      ...Array.from(document.querySelectorAll('dialog[open],.card,.caption,.slot,.clue'),d=>d.scrollWidth-d.clientWidth)]);
    a.ok(sizes.every(n=>n<=1),'horizontal scroll '+w+' '+sizes);
  };
  a.equal(await row(),'BACD');a.equal(await q('.clue.issue').count(),2);
  await width(1400);await shot('desk');await width(390,830);await shot('mobile');
  await width(320);await click('#help');await width(320);await key('Escape');
  await click('#find');a.equal(await page.evaluate(()=>document.activeElement.dataset.id),'0');
  await key('Tab');await key('Enter');a.equal(await active(),'A');
  await key('Enter');await key('ArrowUp');await key('Escape');a.equal(await row(),'BACD');a.equal(await active(),'A');
  await key('Space');await key('Home');await key('Enter');a.equal(await row(),'ABCD');a.equal(await active(),'A');
  a.ok(await q('#clear').isVisible());a.equal(await text('#title'),'门厅传来笛声');
  await click('#undo');a.equal(await row(),'BACD');await page.reload();a.equal(await row(),'BACD');
  await click('#redo');a.equal(await row(),'ABCD');await click('#nextLevel');a.equal(await text('#title'),'双人开场');
  await width(1250);await showing(17);await click(cast('B'));await shot('picked');await key('Escape');
  const tabTo=async(selector,reverse=false)=>{
    for(let i=0;i<70;i++){
      if(await page.evaluate(s=>document.activeElement.matches(s),selector))return;
      await key(reverse?'Shift+Tab':'Tab');
    }
    a.fail('cannot reach '+selector+' by tab');
  };
  const location=async i=>{
    await key('Home');
    for(let n=0;n<i;n++)await key('ArrowDown');
  };
  await tabTo('#showList',true);await key('Enter');
  await tabTo('[data-level="0"]');await key('Enter');
  await tabTo('#reset');await key('Space');
  let actions=0;
  for(const [i,level] of C.levels.entries()){
    a.equal(await text('#title'),level.name);
    a.equal(await row(),level.start);
    const reference=inspect(level),route=reference.path;
    if(i===5)await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
    if(i===10){
      await page.emulateMedia({forcedColors:'none'});
      await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    }
    if(i===12){
      await page.evaluate(()=>{document.documentElement.style.fontSize='';document.body.style.filter='grayscale(1)';});
    }
    await width(i>=12?360:i>=10?390:1230);
    await tabTo('.slot');
    for(let p=1;p<route.length;p++){
      const start=route[p-1],next=route[p];
      const who=[...start].find(letter=>start.replace(letter,'')===next.replace(letter,''));
      await location(start.indexOf(who));a.equal(await active(),who);
      await key('Space');a.equal(await active(),who);
      await location(next.indexOf(who));await key('Enter');actions++;
      a.equal(await row(),next);a.equal(await active(),who);
      a.equal(await q('.clue.issue').count(),level.rules.filter(r=>!C.evaluate(next,r)).length);
      if(i===5&&p===1)a.match(await text('#lastMove'),/新增待调整/);
    }
    a.equal(await row(),reference.answers[0]);a.ok(await q('#clear').isVisible());
    await width(i>=12?360:i>=10?390:1230);
    if(i<17){await tabTo('#nextLevel',true);await key('Enter');}
  }
  a.match(await text('#cleared'),/十八场/);
  await page.reload();a.match(await text('#cleared'),/十八场/);
  await width(320);await click('#showList');await width(320);
  a.equal(await q('.choiceList small').filter({hasText:'已通过'}).count(),18);
  await key('Escape');await width(1250);
  const download=async()=>{
    const [file]=await Promise.all([page.waitForEvent('download',{timeout:6000}),click('#download')]);
    a.equal(await file.failure(),null);return fs.readFileSync(await file.path(),'utf8');
  };
  const load=raw=>q('#file').setInputFiles({name:'play.json',mimeType:'application/json',buffer:Buffer.from(raw)});
  await click('#progress');const saved=await download();
  a.ok(C.load(saved).levels.every(r=>r.done));
  await click('#restore');a.match(await text('#fileNote'),/确认替换/);
  await q('#replace').check();await load('invalid');
  await q('#fileNote').filter({hasText:'未替换'}).waitFor();a.equal(await download(),saved);
  await q('#replace').check();await load(C.save(C.start()));
  await q('#fileDialog').waitFor({state:'hidden'});a.equal(await row(),'BACD');
  await click('#hint');a.ok(await q('#advice').isVisible());a.ok(!await q('#reveal').isHidden());
  a.equal(await text('#lastMove'),await text('#adviceText'));
  await key('Enter');a.match(await text('#adviceText'),/放到第/);a.equal(await row(),'BACD');
  await click(cast('B'));await click(cast('A'));a.equal(await row(),'ABCD');
  await click('#progress');await q('#replace').check();
  await page.evaluate(()=>{
    const read=File.prototype.arrayBuffer;
    File.prototype.arrayBuffer=function(){
      File.prototype.arrayBuffer=read;
      return new Promise(resolve=>{window.later=()=>resolve(read.call(this));});
    };
  });
  await load(saved);a.ok(await q('#download').isDisabled());await key('Escape');
  await q('#fileDialog').waitFor({state:'hidden'});await page.evaluate(()=>window.later());await page.waitForTimeout(90);
  a.equal(await row(),'ABCD');await click('#progress');await q('#replace').check();await load(saved);
  await q('#fileDialog').waitFor({state:'hidden'});a.match(await text('#cleared'),/十八场/);
  const blocked=await context.newPage();
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('storage unavailable');}}));
  await blocked.goto(url);a.match(await blocked.locator('#storage').innerText(),/无法读取/);
  await blocked.locator(cast('A')).click();await blocked.locator(cast('B')).click();
  a.ok(await blocked.locator('#clear').isVisible());await blocked.close();
  const stale=await context.newPage();
  await stale.goto(url);
  await click('#progress');await q('#replace').check();await load(C.save(C.start()));
  await q('#fileDialog').waitFor({state:'hidden'});
  await click(cast('A'));await click(cast('B'));await stale.locator('#tickets button').nth(1).click();
  await stale.locator('#storageWarning').filter({hasText:'暂停'}).waitFor({timeout:5000});
  await page.reload();a.equal(await row(),'ABCD');await stale.close();
  await showing(17);await width(660,360);
  for(const [actor,pos] of [['B',4],['D',3],['A',1],['C',5]]){
    await q(cast(actor)).focus();await key('Enter');await location(pos);await key('Enter');
    a.equal(await active(),actor);
    const rect=await q(cast(actor)).boundingBox();
    a.ok(rect.y>=-1&&rect.y+rect.height<=361,'keyboard focus off screen');
  }
  a.ok(await q('#clear').isVisible());
  const limited=await context.newPage();
  await limited.addInitScript(()=>{Storage.prototype.setItem=function(){throw Error('quota');};});
  await limited.goto(url);await limited.locator('#tickets button').first().click();
  a.match(await limited.locator('#storageWarning').innerText(),/未能保存/);await limited.close();
  console.log('18 keyboard routes, '+actions+' moves, forced colors, enlarged type, monochrome, files and blocked storage passed.');
  a.ok(original.equals(fs.readFileSync(file))&&original.equals(fs.readFileSync(local)));
  console.log('PASS curtainline keyboard, focus, history and offline copy');
}).catch(e=>{console.error(e);process.exitCode=1;});
