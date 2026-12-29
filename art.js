(function(root){
  'use strict';
  const ns='http://www.w3.org/2000/svg';
  // All shapes are local artwork. Only these six fixed drawings become icons.
  const sets={
    A:['#af4638','#ffd7ab',[
      ['M6 18 Q20 13 32 22 Q43 13 58 18 V49 Q44 44 32 52 Q20 44 6 49 Z',1],
      ['M10 13 Q21 11 32 19 Q44 11 54 13 V43 Q44 41 32 48 Q20 41 10 43 Z',0],
      ['M32 19V48 M15 22l11 3 M15 28l11 3 M15 34l8 2 M38 25l10-3 M38 31l10-3 M38 37l7-2']]],
    B:['#326a65','#b8e4d5',[
      ['M8 45 50 8 Q56 6 57 14L14 52 Q6 53 8 45Z',1],
      ['M14 41l6 5 M45 14l6 5 M27 30l2 2 M33 25l2 2 M39 20l2 2 M14 50Q20 61 32 48'],
      ['M31 47 38 43 45 53 37 56 Z',0]]],
    C:['#9f3e55','#f6bcc3',[
      ['M10 27 Q32 15 54 27V48 Q32 60 10 48Z',1],
      ['M10 27 Q32 15 54 27 Q32 40 10 27Z',0],
      ['M11 30l9 21 12-16 11 17 10-22 M16 8l22 15 M50 7 28 23 M14 8l2 1 M52 6l-2 1']]],
    D:['#394f8c','#c3d8fa',[
      ['M6 32 Q18 31 32 39 Q45 31 58 32 V49 L32 56 6 49 Z',1],
      ['M32 39V55 M12 39l13 5 M39 44l13-5 M27 24V10l17-4v15 M27 15l17-4'],
      ['M27 23a5 4 0 1 1-10 0a5 4 0 1 1 10 0 M44 20a5 4 0 1 1-10 0a5 4 0 1 1 10 0',2]]],
    E:['#663e8d','#dcd0ee',[
      ['M14 26 L19 48Q33 56 45 48L50 26Z',1],
      ['M6 26 C6 16 58 16 58 26S6 36 6 26Z',0],
      ['M18 41q14 6 28 0 M34 21 51 4 M42 9l4 4 M15 4v12M9 10h12 M26 14v9M22 18h8']]],
    F:['#986013','#ffdc8e',[
      ['M16 13 44 7 54 31 23 44 Z',1],
      ['M16 13l38 18 M44 7 23 44Q10 44 11 52T29 55'],
      ['M28 49l10 7-10 4Z',0]]]
  };
  function icon(letter){
    const [ink,tint,paths]=sets[letter],svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    svg.setAttribute('stroke',ink);svg.setAttribute('stroke-width','2.6');
    svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
    for(const [d,fill] of paths){
      const p=document.createElementNS(ns,'path');p.setAttribute('d',d);
      p.setAttribute('fill',['#fff9eb',tint,ink][fill]||'none');svg.append(p);
    }
    return svg;
  }
  root.CurtainArt={icon};
})(globalThis);
