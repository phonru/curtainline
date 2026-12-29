(function(root){
  'use strict';
  const levels=[
    {"name":"门厅传来笛声","start":"BACD","rules":[["before","A","B"],["next","B","C"],["at","D",4]]},
    {"name":"双人开场","start":"CDAB","rules":[["before","C","A"],["adj","C","D"],["next","D","B"]]},
    {"name":"隔席相望","start":"DACB","rules":[["skip","B","D"],["before","B","A"],["apart","B","C"]]},
    {"name":"帷幕后方","start":"ACBD","rules":[["before","A","B"],["apart","D","A"],["next","C","A"],["before","D","B"]]},
    {"name":"纸片来信","start":"DCBEA","rules":[["at","B",2],["before","C","A"],["next","E","D"],["skip","C","A"]]},
    {"name":"失约的手杖","start":"DCEAB","rules":[["next","D","A"],["skip","A","C"],["at","E",3]]},
    {"name":"灯下长廊","start":"CDEBA","rules":[["adj","A","C"],["before","A","D"],["apart","A","B"],["apart","E","B"],["skip","C","B"]]},
    {"name":"幕布对折","start":"CEDBA","rules":[["mirror","D","A"],["apart","D","C"],["next","B","E"],["before","D","E"]]},
    {"name":"钟摆两端","start":"CBAED","rules":[["before","B","E"],["inside","B","A","D"],["adj","E","C"],["next","C","D"]]},
    {"name":"借来的帽子","start":"ABCED","rules":[["inside","B","E","C"],["inside","C","A","D"],["apart","E","A"],["next","B","A"]]},
    {"name":"谁在第三位","start":"EABCD","rules":[["before","C","D"],["next","E","A"],["next","A","B"],["at","E",3]]},
    {"name":"散场再来","start":"ADCBE","rules":[["next","B","E"],["next","E","C"],["at","C",3],["adj","C","D"]]},
    {"name":"风从台口来","start":"DBFACE","rules":[["next","E","B"],["inside","B","E","C"],["before","F","D"],["next","F","A"],["skip","B","C"]]},
    {"name":"纸鸢的长线","start":"AEFCBD","rules":[["inside","F","B","A"],["before","C","B"],["next","F","A"],["apart","B","E"],["mirror","B","E"]]},
    {"name":"听见回声","start":"DECAFB","rules":[["before","C","D"],["inside","C","E","D"],["inside","A","B","C"],["skip","B","E"],["near","B","F","A"]]},
    {"name":"相邻的座位","start":"CEFABD","rules":[["apart","D","B"],["at","D",1],["inside","C","F","E"],["either","C","F","E"],["mirror","F","A"]]},
    {"name":"夜航纸船","start":"BEADFC","rules":[["near","C","D","B"],["mirror","E","F"],["either","A","E","B"],["before","A","F"],["inside","D","E","C"],["inside","C","E","A"]]},
    {"name":"灯亮之前","start":"CBDEFA","rules":[["inside","F","A","D"],["near","C","D","F"],["at","E",2],["mirror","A","C"],["either","C","A","B"]]}
  ];
  if(typeof module==='object'&&module.exports)module.exports=levels;else root.CurtainLevels=levels;
})(globalThis);
