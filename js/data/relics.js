// レリック定義。フックは engine/combat.js から呼ばれる
(function () {
  'use strict';
  const RL = FD.RELICS = {};
  function r(id, name, tier, desc, o) { RL[id] = Object.assign({ id, name, tier, desc, lock: 0, icon: 'gem', col: '#e8c040' }, o || {}); }
  const P = () => FD.C.player;

  // 初期
  r('oath', '騎士の誓い', 'starter', '戦闘終了時、HPを7回復する。', { icon: 'heart', col: '#e84a5a', combatEnd: () => FD.healPlayer(7) });
  r('grimoire', '魔導書', 'starter', '1ターン目、エネルギー+1し、追加で2枚引く。', { icon: 'book', col: '#5a8cff', combatStart: () => { FD.C.drawBonus1 += 2; FD.C.energyBonus1 += 1; } });
  r('rosary', '聖印のロザリオ', 'starter', '戦闘開始時、奥義ゲージ+4。', { icon: 'holy', col: '#fff0a0', combatStart: () => FD.addGauge(4) });
  r('cloak', '影の外套', 'starter', '戦闘開始時、投げナイフを2枚手札に加える。', { icon: 'cloak', col: '#7060a0', combatStart: () => FD.addToHand('shiv', 2, false) });

  // 一般
  r('anchor', '錨', 'common', '戦闘開始時、ブロック10を得る。', { icon: 'anchor', col: '#8aa0b8', combatStart: () => { P().block += 10; } });
  r('bracelet', '力の腕輪', 'common', '戦闘開始時、筋力+1。', { icon: 'ring', col: '#e85b4a', combatStart: () => FD.addSt(P(), 'str', 1) });
  r('boots', '俊足の靴', 'common', '戦闘開始時、敏捷+1。', { icon: 'boot', col: '#5bc0e8', combatStart: () => FD.addSt(P(), 'dex', 1) });
  r('fruit', '生命の実', 'common', '拾った時、最大HP+8。', { icon: 'apple', col: '#e84a4a', pickup: () => { FD.S.maxHp += 8; FD.S.hp += 8; } });
  r('oldcoin', '古金貨', 'common', '拾った時、金貨+120。', { icon: 'coin', col: '#f0c030', pickup: () => { FD.S.gold += 120; } });
  r('bell', '魔除けの鈴', 'common', '戦闘開始時、敵全体に脆弱1。', { icon: 'bell', col: '#f0d060', combatStart: () => FD.C.enemies.forEach(e => FD.applySt(e, 'vuln', 1)) });
  r('bag', '準備の鞄', 'common', '1ターン目に追加で2枚引く。', { icon: 'bag', col: '#b08050', combatStart: () => { FD.C.drawBonus1 += 2; } });
  r('drum', '戦の太鼓', 'common', '1ターンにアタックを3枚使うたび、筋力+1。', { icon: 'drum', col: '#c06040', lock: 2,
    cardPlayed: d => { if (d.type === 'attack' && FD.C.attacksThisTurn % 3 === 0) FD.addSt(P(), 'str', 1); } });
  r('amulet', '守りの護符', 'common', 'ターン終了時、ブロックが0ならブロック6を得る。', { icon: 'amulet', col: '#70c0a0',
    turnEnd: () => { if (P().block === 0) P().block += 6; } });

  r('horn', '角笛', 'common', '戦闘開始時、敵全体に弱体1。', { icon: 'bell', col: '#c0a070', lock: 1, combatStart: () => FD.C.enemies.forEach(e => FD.applySt(e, 'weak', 1)) });
  r('headband', '闘魂の鉢巻', 'common', '戦闘開始時、奥義ゲージ+6。', { icon: 'star', col: '#ff8040', combatStart: () => FD.addGauge(6) });
  r('lantern', 'ランタン', 'common', '1ターン目、エネルギー+1。', { icon: 'fire', col: '#ffc040', lock: 3, combatStart: () => { FD.C.energyBonus1 += 1; } });
  r('whetstone', '砥石', 'common', '拾った時、ランダムなアタック2枚を強化。', { icon: 'sword', col: '#c0c0c0', lock: 5,
    pickup: () => FD.shuffle(FD.S.deck.filter(c => FD.canUpgrade(c) && FD.CARDS[c.id].type === 'attack')).slice(0, 2).forEach(c => { c.up = 1; }) });
  r('warpaint', '戦化粧', 'common', '拾った時、ランダムなスキル2枚を強化。', { icon: 'shield', col: '#e06040', lock: 5,
    pickup: () => FD.shuffle(FD.S.deck.filter(c => FD.canUpgrade(c) && FD.CARDS[c.id].type === 'skill')).slice(0, 2).forEach(c => { c.up = 1; }) });

  // 希少
  r('belt', '薬師の帯', 'common', 'ポーションの所持枠+2。拾った時、ランダムなポーションを1つ得る。', { icon: 'bag', col: '#c0a060', potionSlots: 2, pickup: () => FD.gainPotion(FD.randPotion()) });
  r('alembic', '錬金釜', 'uncommon', 'ポーションを使うたび、奥義ゲージ+3。', { icon: 'potion', col: '#d080ff', lock: 2 });
  r('fang', '吸血の牙', 'uncommon', '敵を倒すたび、HPを3回復する。', { icon: 'fang', col: '#f0f0f0', kill: () => FD.healPlayer(3) });
  r('thunderring', '雷鳴の指輪', 'uncommon', 'カードを7枚使うたび、敵全体に8ダメージ。', { icon: 'ring', col: '#f0e040', lock: 1,
    cardPlayed: () => { FD.C.ringCount = (FD.C.ringCount || 0) + 1; if (FD.C.ringCount % 7 === 0) FD.C.enemies.forEach(e => { if (!e.dead) FD.dealDamage(null, e, 8, false); }); } });
  r('jar', '腐食の瓶', 'uncommon', '戦闘開始時、敵全体に毒3。', { icon: 'potion', col: '#6ed14a', lock: 3, combatStart: () => FD.C.enemies.forEach(e => FD.applySt(e, 'poison', 3)) });
  r('cup', '癒しの杯', 'uncommon', '休憩所での回復量+15。', { icon: 'cup', col: '#a0d0ff', restBonus: 15 });
  r('merchant', '商人の印', 'uncommon', '商店の価格が20%安くなる。', { icon: 'coin', col: '#c0a0ff', lock: 2, shopDiscount: 0.2 });
  r('glasses', '学者の眼鏡', 'uncommon', 'カード報酬の候補が1枚増える。', { icon: 'glasses', col: '#d0d0e0', lock: 4, cardChoices: 1 });
  r('angel', '守護天使', 'uncommon', '戦闘中、初めてHPが半分を切った時、HPを12回復。', { icon: 'wing', col: '#fff0c0', lock: 5 });
  r('mirror', '鏡の盾', 'uncommon', '戦闘開始時、棘3を得る。', { icon: 'shield', col: '#c0e0f0', combatStart: () => FD.addSt(P(), 'thorns', 3) });

  // レア
  r('shard', '魔剣の欠片', 'rare', 'ターン開始時、ランダムな敵に4ダメージ。', { icon: 'sword', col: '#c060ff',
    turnStart: () => { const t = FD.randomEnemy(); if (t) FD.dealDamage(null, t, 4, false); } });
  r('phoenix', '不死鳥の羽', 'rare', '死亡時に一度だけ、最大HPの50%で復活する。', { icon: 'feather', col: '#ff7030', lock: 6 });
  r('crown', '賢者の冠', 'rare', '毎ターン1枚多く引く。', { icon: 'crown', col: '#f0d040', lock: 7, drawMod: 1 });

  // ボス
  r('dragonheart', '竜の心臓', 'boss', 'エネルギー+1。休憩所で回復できなくなる。', { icon: 'heart', col: '#ff3030', energy: 1, noRestHeal: true });
  r('hourglass', '星の砂時計', 'boss', 'エネルギー+1。毎ターン引く枚数-1。', { icon: 'hourglass', col: '#80a0ff', energy: 1, drawMod: -1 });
  r('scales', '黄金の天秤', 'boss', 'エネルギー+1。戦闘で金貨を得られなくなる。', { icon: 'scales', col: '#f0c030', energy: 1, noGold: true });
  r('mantle', '王者の外套', 'boss', '拾った時、最大HP+20。戦闘開始時ブロック6。', { icon: 'cloak', col: '#c03040',
    pickup: () => { FD.S.maxHp += 20; FD.S.hp += 20; }, combatStart: () => { P().block += 6; } });
  r('gear', '時の歯車', 'boss', '1ターン目にエネルギー+2、追加で2枚引く。', { icon: 'gear', col: '#c0a070',
    combatStart: () => { FD.C.drawBonus1 += 2; FD.C.energyBonus1 += 2; } });

  FD.STARTER_RELIC = { knight: 'oath', mage: 'grimoire', rogue: 'cloak', priest: 'rosary' };
  FD.hasRelic = id => FD.S.relics.includes(id);
  FD.relicSum = key => FD.S.relics.reduce((a, id) => a + (RL[id][key] || 0), 0);
})();
