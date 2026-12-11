// キャラクター定義
(function () {
  'use strict';
  FD.CHARS = {
    knight: { id: 'knight', name: '騎士', hp: 88, spr: 'knight', col: '#e8c040',
      desc: '堅いブロックと重い一撃で戦う。筋力や金属化で長期戦に強い。' },
    mage: { id: 'mage', name: '魔導士', hp: 76, spr: 'mage', col: '#5a8cff',
      desc: '火傷と全体攻撃、エネルギーとドローを操る。体力は低め。',
      unlockText: '第1幕のボスを初めて倒す（または名声ランク3）' },
    rogue: { id: 'rogue', name: '盗賊', hp: 72, spr: 'rogue', col: '#6ed14a',
      desc: '毒と投げナイフの連打。手数で押し切る。',
      unlockText: '魔王を初めて倒す（または名声ランク6）' },
    priest: { id: 'priest', name: '神官', hp: 88, spr: 'priest', col: '#fff0a0',
      desc: '祈りで奥義ゲージを溜め、奥義を何度も放つ。回復もできる。',
      unlockText: '名声ランク4に到達する' },
  };
  FD.CHAR_ORDER = ['knight', 'mage', 'rogue', 'priest'];

  // 奥義（ゲージ満タンで発動。カードを使う・攻撃を受けるとゲージが溜まる）
  FD.ULT_SETS = {
    knight: [
      { name: '聖盾の誓い', tgt: 'none', fx: [['block', 20], ['self', 'str', 3]], desc: 'ブロック20を得て、筋力+3。' },
      { name: '剣聖の一閃', tgt: 'all', fx: [['dmg', 14]], desc: '敵全体に14ダメージ。' },
      { name: '不屈の魂', tgt: 'none', fx: [['heal', 10], ['self', 'metal', 2]], desc: 'HPを10回復し、金属化+2。' },
    ],
    mage: [
      { name: 'メテオストーム', tgt: 'all', fx: [['apply', 'burn', 3], ['dmg', 6]], desc: '敵全体に火傷3を与え、6ダメージ。' },
      { name: '時間停止', tgt: 'none', fx: [['energy', 3], ['draw', 4]], desc: 'エネルギー+3、4枚引く。' },
      { name: '絶対零度', tgt: 'all', fx: [['apply', 'weak', 2], ['apply', 'vuln', 2], ['block', 8]], desc: '敵全体に弱体2・脆弱2。ブロック8を得る。' },
    ],
    rogue: [
      { name: '影分身', tgt: 'all', fx: [['add', 'shiv', 3, 1], ['apply', 'poison', 4]], desc: '投げナイフ+を3枚手札に加え、敵全体に毒4。' },
      { name: '千本ナイフ', tgt: 'none', fx: [['add', 'shiv', 5, 1]], desc: '投げナイフ+を5枚手札に加える。' },
      { name: '死の霧', tgt: 'all', fx: [['apply', 'poison', 6], ['block', 4]], desc: '敵全体に毒6。ブロック4を得る。' },
    ],
    priest: [
      { name: '審判の光', tgt: 'all', fx: [['dmg', 12], ['heal', 5]], desc: '敵全体に12ダメージ、HPを5回復。' },
      { name: '聖域展開', tgt: 'none', fx: [['block', 15], ['self', 'grace', 2]], desc: 'ブロック15を得て、恩寵+2（毎ターン終了時にHP2回復）。' },
      { name: '神託', tgt: 'none', fx: [['energy', 2], ['draw', 2], ['gauge', 3]], desc: 'エネルギー+2、2枚引き、奥義ゲージ+3。' },
    ],
  };
  // 今の冒険で使う奥義
  FD.curUlt = function (S) { S = S || FD.S; const set = FD.ULT_SETS[S.char]; return set[S.ult || 0] || set[0]; };

})();
