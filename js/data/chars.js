// キャラクター定義
(function () {
  'use strict';
  FD.CHARS = {
    knight: { id: 'knight', name: '騎士', hp: 80, spr: 'knight', col: '#e8c040',
      desc: '堅いブロックと重い一撃で戦う。筋力や金属化で長期戦に強い。' },
    mage: { id: 'mage', name: '魔導士', hp: 72, spr: 'mage', col: '#5a8cff',
      desc: '火傷と全体攻撃、エネルギーとドローを操る。体力は低め。',
      unlockText: '第1幕のボスを初めて倒す（または名声ランク3）' },
    rogue: { id: 'rogue', name: '盗賊', hp: 72, spr: 'rogue', col: '#6ed14a',
      desc: '毒と投げナイフの連打。手数で押し切る。',
      unlockText: '魔王を初めて倒す（または名声ランク6）' },
  };
  FD.CHAR_ORDER = ['knight', 'mage', 'rogue'];
})();
