(function(root){
  'use strict';
  const levels=typeof module==='object'&&module.exports?require('./levels.js'):root.CurtainLevels;
  const names={A:'朗读',B:'笛声',C:'鼓点',D:'合唱',E:'魔术',F:'纸鸢'};
  const actors=Object.keys(names).join('');
  const check=(ok,reason)=>{if(!ok)throw Error(reason);};
  function evaluate(row,rule){
    const [kind,a,b,c]=rule;
    const x=row.indexOf(a)+1,y=row.indexOf(b)+1,z=row.indexOf(c)+1;
    const ab=Math.abs(x-y),ac=Math.abs(x-z);
    switch(kind){
      case 'at':return x===b;
      case 'before':return x<y;
      case 'next':return y-x===1;
      case 'adj':return ab===1;
      case 'apart':return ab>1;
      case 'skip':return ab===2;
      case 'inside':return Math.min(y,z)<x&&x<Math.max(y,z);
      case 'near':return ab<ac;
      case 'either':return Number(ab===1)+Number(ac===1)===1;
      case 'mirror':return x+y===row.length+1;
      default:throw Error('未知排演条件');
    }
  }
  function describe(row,rule){
    const [kind,a,b,c]=rule,[A,B,C]=[a,b,c].map(k=>names[k]);
    const cast=rule.slice(1).filter(x=>typeof x==='string');
    const [x,y,z]=cast.map(k=>row.indexOf(k)+1);
    const ab=Math.abs(x-y),ac=Math.abs(x-z),first=Math.min(x,y),last=Math.max(x,y);
    const ok=evaluate(row,rule);
    let task,reason;
    switch(kind){
      case 'at':task=A+'排在第 '+b+' 位';break;
      case 'before':task=A+'早于'+B;reason=ok?'先后正确':B+'在前';break;
      case 'next':
        task=B+'紧跟'+A;
        reason=y<x?B+'排在'+A+'前面，顺序反了':
          ok?'方向正确，连续登场':'中间有'+[...row.slice(x,y-1)].map(k=>names[k]).join('、');
        break;
      case 'adj':task=A+'和'+B+'相邻';reason=ok?'两项相邻':'中间隔了 '+(last-first-1)+' 项';break;
      case 'apart':task=A+'和'+B+'不相邻';reason=ok?'已隔开':'两项挨在一起';break;
      case 'skip':task=A+'和'+B+'正好隔一项';reason='中间隔了 '+(ab-1)+' 项';break;
      case 'inside':task=A+'在'+B+'与'+C+'之间';reason=ok?'位于两者之间':A+(x<y?'在两者之前':'在两者之后');break;
      case 'near':task=A+'离'+B+'比离'+C+'更近';reason='位置距离分别为 '+ab+' 和 '+ac+(ab===ac?'，两边一样远':'');break;
      case 'either':task=A+'与'+B+'、'+C+'中恰好一项相邻';
        reason=ok?'紧邻'+(ab===1?B:C):ab===1?'两项都相邻':'两项都不相邻';break;
      case 'mirror':task=A+'和'+B+'的位置左右对称';
        reason='位置相加为 '+(x+y)+'，应为 '+(row.length+1);break;
    }
    const where=cast.map(k=>names[k]+'第 '+(row.indexOf(k)+1)+' 位').join('，');
    return {task,reason:(reason?reason+'。':'')+where,ok,cast};
  }
  function valid(row,n){
    return typeof row==='string'&&row.length===n&&[...row].sort().join('')===actors.slice(0,n);
  }
  function move(row,who,index){
    check(typeof who==='string'&&who.length===1&&row.includes(who),'没有选中有效节目');
    check(Number.isInteger(index)&&index>=0&&index<row.length,'请选择有效位置');
    const rest=row.replace(who,'');
    return rest.slice(0,index)+who+rest.slice(index);
  }
  const solved=(level,row)=>level.rules.every(r=>evaluate(row,r));
  function solution(level){
    const search=(prefix,rest)=>{
      if(!rest)return solved(level,prefix)?prefix:null;
      for(const ch of rest){
        const found=search(prefix+ch,rest.replace(ch,''));
        if(found)return found;
      }
      return null;
    };
    return search('',level.start);
  }
  // The acts left untouched retain their relative order. Keep a longest
  // increasing subsequence of target positions and insert all other acts.
  function distance(row,target){
    const seq=[...row].map(k=>target.indexOf(k)),lengths=[];
    for(const [i,p] of seq.entries()){
      let n=1;
      for(let j=0;j<i;j++)if(seq[j]<p)n=Math.max(n,1+lengths[j]);
      lengths.push(n);
    }
    return seq.length-Math.max(...lengths);
  }
  function hint(level,row){
    const target=solution(level);
    check(target,'题目没有解');
    const dist=distance(row,target);
    if(!dist)return null;
    let best;
    for(const who of row)for(let to=0;to<row.length;to++){
      const after=move(row,who,to);
      if(distance(after,target)!==dist-1)continue;
      const issues=level.rules.filter(r=>!evaluate(after,r)).length;
      const weight=issues*100+(target[to]===who?0:10)+Math.abs(row.indexOf(who)-to);
      if(!best||weight<best.weight)best={who,to,after,weight};
    }
    return best;
  }
  function changes(level,from,to){
    const fixed=[],added=[];
    for(const [i,r] of level.rules.entries()){
      const before=evaluate(from,r),after=evaluate(to,r);
      if(!before&&after)fixed.push(i+1);
      if(before&&!after)added.push(i+1);
    }
    return {fixed,added};
  }
  const start=()=>({current:0,levels:levels.map(l=>({row:l.start,done:false,past:[],future:[]}))});
  const limit=30;
  function replace(state,row){
    const round=state.levels[state.current],level=levels[state.current];
    check(valid(row,level.start.length),'节目不完整或有重复');
    if(row===round.row)return false;
    round.past.push(round.row);
    if(round.past.length>limit)round.past.shift();
    round.row=row;round.future=[];round.done||=solved(level,row);
    return true;
  }
  function history(state,forward){
    const round=state.levels[state.current];
    const [from,to]=forward?[round.future,round.past]:[round.past,round.future];
    if(!from.length)return false;
    to.push(round.row);round.row=from.pop();
    return true;
  }
  function save(state){
    return JSON.stringify({format:'curtainline-1',current:state.current,levels:state.levels});
  }
  function load(text){
    check(typeof text==='string'&&text.length<=32768,'进度内容过长');
    let doc;
    try{doc=JSON.parse(text.replace(/^\uFEFF/,''));}catch{throw Error('无法读取进度内容');}
    check(doc?.format==='curtainline-1'&&Number.isInteger(doc.current)&&doc.current>=0&&doc.current<levels.length&&
      Array.isArray(doc.levels)&&doc.levels.length===levels.length,'进度不适用于此版本');
    const rounds=doc.levels.map((r,i)=>{
      const level=levels[i],n=level.start.length;
      check(r&&typeof r.done==='boolean'&&Array.isArray(r.past)&&Array.isArray(r.future)&&
        r.past.length+r.future.length<=limit,'撤回信息不完整');
      for(const row of [r.row,...r.past,...r.future])
        check(valid(row,n)&&(r.done||!solved(level,row)),'进度中有无效的节目顺序或完成标记');
      return {row:r.row,done:r.done,past:r.past,future:r.future};
    });
    return {current:doc.current,levels:rounds};
  }
  const api={names,levels,evaluate,describe,move,solved,valid,solution,distance,hint,changes,start,replace,history,save,load};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.Curtain=api;
})(globalThis);
