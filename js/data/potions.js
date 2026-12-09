// ポーション（使い捨て）定義。効果は FD.resolveFx と同じ形式
(function () {
  'use strict';
  const PT = FD.POTIONS = {};
  function p(id, name, rar, tgt, fx, desc, col, o) { PT[id] = Object.assign({ id, name, rar, tgt, fx, desc, col }, o || {}); }
  p('heal', '回復薬', 'common', 'none', [['heal', 20]], 'HPを20回復する。戦闘外でも使える。', '#e84a5a', { anywhere: true });
  p('fire', '火炎瓶', 'common', 'enemy', [['apply', 'burn', 3], ['dmg', 15]], '敵1体に火傷3を与え、15ダメージ。', '#ff7a2a');
  p('block', '鉄壁の薬', 'common', 'none', [['block', 14]], 'ブロック14を得る。', '#6aa0e8');
  p('energy', '活力の薬', 'common', 'none', [['energy', 2]], 'エネルギー+2。', '#f0d040');
  p('swift', '疾風の薬', 'common', 'none', [['draw', 3]], 'カードを3枚引く。', '#7ae0c0');
  p('poison', '毒薬', 'common', 'enemy', [['apply', 'poison', 8]], '敵1体に毒8。', '#6ed14a');
  p('weak', '脱力の薬', 'common', 'all', [['apply', 'weak', 2]], '敵全体に弱体2。', '#a0a0c0');
  p('blast', '爆裂薬', 'uncommon', 'all', [['dmg', 10]], '敵全体に10ダメージ。', '#ff5040');
  p('str', '剛力の薬', 'uncommon', 'none', [['self', 'str', 2]], '筋力+2（この戦闘中）。', '#e85b4a');
  p('spirit', '闘魂の薬', 'uncommon', 'none', [['gauge', 8]], '奥義ゲージ+8。', '#ff9040');
  p('cleanse', '浄化の薬', 'uncommon', 'none', [['cleanse'], ['heal', 6]], '自分の弱体系の状態をすべて消し、HPを6回復。', '#f0f0ff');
  p('elixir', '霊薬', 'rare', 'none', [['heal', 15], ['energy', 1], ['draw', 2]], 'HP15回復、エネルギー+1、2枚引く。', '#d080ff');

  FD.POTION_PRICE = { common: 50, uncommon: 70, rare: 95 };
  FD.randPotion = function () {
    const rar = FD.wpick({ common: 65, uncommon: 28, rare: 7 });
    return FD.pick(Object.keys(PT).filter(id => PT[id].rar === rar));
  };
})();
