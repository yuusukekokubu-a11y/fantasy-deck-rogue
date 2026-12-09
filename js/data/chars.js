// キャラクター定義
(function () {
  'use strict';
  FD.CHARS = {
    knight: { id: 'knight', name: '騎士', hp: 88, spr: 'knight', col: '#e8c040',
      desc: '堅いブロックと重い一撃で戦う。筋力や金属化で長期戦に強い。' },
    mage: { id: 'mage', name: '魔導士', hp: 72, spr: 'mage', col: '#5a8cff',
      desc: '火傷と全体攻撃、エネルギーとドローを操る。体力は低め。',
      unlockText: '第1幕のボスを初めて倒す（または名声ランク3）' },
    rogue: { id: 'rogue', name: '盗賊', hp: 72, spr: 'rogue', col: '#6ed14a',
      desc: '毒と投げナイフの連打。手数で押し切る。',
      unlockText: '魔王を初めて倒す（または名声ランク6）' },
    priest: { id: 'priest', name: '神官', hp: 76, spr: 'priest', col: '#fff0a0',
      desc: '祈りで奥義ゲージを溜め、奥義を何度も放つ。回復もできる。',
      unlockText: '名声ランク4に到達する' },
  };
  FD.CHAR_ORDER = ['knight', 'mage', 'rogue', 'priest'];

  // 奥義（ゲージ満タンで発動。カードを使う・攻撃を受けるとゲージが溜まる）
  FD.ULTS = {
    knight: { name: '聖盾の誓い', tgt: 'none', fx: [['block', 20], ['self', 'str', 3]], desc: 'ブロック20を得て、筋力+3。' },
    mage: { name: 'メテオストーム', tgt: 'all', fx: [['apply', 'burn', 3], ['dmg', 6]], desc: '敵全体に火傷3を与え、6ダメージ。' },
    rogue: { name: '影分身', tgt: 'all', fx: [['add', 'shiv', 3, 1], ['apply', 'poison', 4]], desc: '投げナイフ+を3枚手札に加え、敵全体に毒4。' },
    priest: { name: '審判の光', tgt: 'all', fx: [['dmg', 8], ['heal', 5]], desc: '敵全体に8ダメージ、HPを5回復。' },
  };
})();
