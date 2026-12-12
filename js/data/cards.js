// カード定義
// fx: 効果リスト。up: 強化後の上書き。lock: 解放に必要な名声ランク
(function () {
  'use strict';
  const CARDS = FD.CARDS = {};
  function c(id, name, cls, type, rar, cost, tgt, fx, up, o) {
    CARDS[id] = Object.assign({ id, name, cls, type, rar, cost, tgt, fx, up: up || {}, lock: 0, art: 'sword' }, o || {});
  }
  const A = 'attack', S = 'skill', P = 'power';
  const E = 'enemy', ALL = 'all', N = 'none', RND = 'rand';

  // ===== 騎士 =====
  c('k_strike', '斬撃', 'knight', A, 'starter', 1, E, [['dmg', 6]], { fx: [['dmg', 9]] }, { art: 'sword' });
  c('k_defend', '防御', 'knight', S, 'starter', 1, N, [['block', 5]], { fx: [['block', 8]] }, { art: 'shield' });
  c('k_bash', '盾撃', 'knight', A, 'starter', 2, E, [['dmg', 8], ['apply', 'vuln', 2]], { fx: [['dmg', 10], ['apply', 'vuln', 3]] }, { art: 'shieldbash' });
  c('k_cleave', '薙ぎ払い', 'knight', A, 'common', 1, ALL, [['dmg', 8]], { fx: [['dmg', 11]] }, { art: 'arc' });
  c('k_twin', '連続斬り', 'knight', A, 'common', 1, E, [['dmg', 5, 2]], { fx: [['dmg', 7, 2]] }, { art: 'swords' });
  c('k_shrug', '盾構え', 'knight', S, 'common', 1, N, [['block', 8], ['draw', 1]], { fx: [['block', 11], ['draw', 1]] }, { art: 'shield' });
  c('k_intim', '威圧斬', 'knight', A, 'common', 1, E, [['dmg', 8], ['apply', 'weak', 1]], { fx: [['dmg', 10], ['apply', 'weak', 2]] }, { art: 'sword' });
  c('k_slam', '体当たり', 'knight', A, 'common', 1, E, [['special', 'bodyslam']], { cost: 0 }, { art: 'fist' });
  c('k_charge', '突撃', 'knight', A, 'common', 0, E, [['dmg', 3], ['draw', 1]], { fx: [['dmg', 5], ['draw', 1]] }, { art: 'boot' });
  c('k_guardsword', '守りの剣', 'knight', A, 'common', 1, E, [['dmg', 5], ['block', 5]], { fx: [['dmg', 7], ['block', 7]] }, { art: 'shieldbash' });
  c('k_metal', '鋼の意志', 'knight', P, 'uncommon', 1, N, [['self', 'metal', 3]], { fx: [['self', 'metal', 4]] }, { art: 'armor' });
  c('k_inflame', '闘志', 'knight', P, 'uncommon', 1, N, [['self', 'str', 2]], { fx: [['self', 'str', 3]] }, { art: 'fist' });
  c('k_heavy', '重撃', 'knight', A, 'uncommon', 2, E, [['dmg', 18]], { fx: [['dmg', 24]] }, { art: 'hammer' });
  c('k_wall', '城壁', 'knight', S, 'uncommon', 2, N, [['block', 16]], { fx: [['block', 21]] }, { art: 'castle' });
  c('k_thorns', '棘の鎧', 'knight', P, 'uncommon', 1, N, [['self', 'thorns', 3]], { fx: [['self', 'thorns', 5]] }, { art: 'spike' });
  c('k_blood', '血の誓い', 'knight', S, 'uncommon', 0, N, [['loseHp', 3], ['energy', 2]], { fx: [['loseHp', 3], ['energy', 3]] }, { art: 'heart' , lock: 1});
  c('k_whirl', '旋風斬', 'knight', A, 'uncommon', -1, ALL, [['dmg', 5, 'X']], { fx: [['dmg', 8, 'X']] }, { art: 'wind' });
  c('k_roar', '威嚇の咆哮', 'knight', S, 'uncommon', 1, ALL, [['apply', 'weak', 2]], { fx: [['apply', 'weak', 3]] }, { art: 'roar', exhaust: true });
  c('k_barricade', '不屈', 'knight', P, 'rare', 3, N, [['self', 'barricade', 1]], { cost: 2 }, { art: 'castle', lock: 2 });
  c('k_demon', '鬼神化', 'knight', P, 'rare', 3, N, [['self', 'demon', 2]], { fx: [['self', 'demon', 3]] }, { art: 'skull' });
  c('k_holy', '聖光斬', 'knight', A, 'rare', 2, E, [['dmg', 20], ['heal', 4]], { fx: [['dmg', 28], ['heal', 4]] }, { art: 'holy' });
  c('k_imperv', '不動の盾', 'knight', S, 'rare', 2, N, [['block', 30]], { fx: [['block', 40]] }, { art: 'armor', exhaust: true, lock: 4 });
  c('k_reckless', '捨て身の一撃', 'knight', A, 'rare', 2, E, [['dmg', 26], ['loseHp', 4]], { fx: [['dmg', 34], ['loseHp', 4]] }, { art: 'hammer', lock: 5 });

  c('k_execute', '処刑', 'knight', A, 'uncommon', 2, E, [['special', 'execute', 10]], { fx: [['special', 'execute', 14]] }, { art: 'swordbig', lock: 3 });
  c('k_crush', '鎧砕き', 'knight', A, 'uncommon', 2, E, [['special', 'crush', 12]], { fx: [['special', 'crush', 16]] }, { art: 'hammer' });
  c('k_entrench', '鉄壁の構え', 'knight', S, 'uncommon', 2, N, [['special', 'doubleBlock']], { cost: 1 }, { art: 'castle', lock: 4 });

  // --- 追加：騎士（自傷・反撃・筋力の3軸） ---
  c('k_rupture', '血気', 'knight', P, 'uncommon', 1, N, [['self', 'rupture', 1]], { fx: [['self', 'rupture', 2]] }, { art: 'heart' });
  c('k_berserk', '狂戦士の一撃', 'knight', A, 'common', 1, E, [['loseHp', 2], ['dmg', 10]], { fx: [['loseHp', 2], ['dmg', 14]] }, { art: 'hammer' });
  c('k_offering', '生贄', 'knight', S, 'rare', 0, N, [['loseHp', 6], ['energy', 2], ['draw', 3]], { fx: [['loseHp', 6], ['energy', 2], ['draw', 5]] }, { art: 'skull', exhaust: true });
  c('k_hemo', '血撃', 'knight', A, 'uncommon', 1, E, [['loseHp', 3], ['dmg', 15]], { fx: [['loseHp', 3], ['dmg', 20]] }, { art: 'swordbig' });
  c('k_spikeshield', '棘の盾', 'knight', S, 'common', 1, N, [['block', 6], ['self', 'thorns', 1]], { fx: [['block', 9], ['self', 'thorns', 1]] }, { art: 'spike' });
  c('k_juggernaut', '重戦車', 'knight', P, 'rare', 2, N, [['self', 'juggernaut', 4]], { fx: [['self', 'juggernaut', 6]] }, { art: 'armor' });
  c('k_flamewall', '炎の障壁', 'knight', S, 'uncommon', 2, N, [['block', 12], ['self', 'thorns', 2]], { fx: [['block', 16], ['self', 'thorns', 3]] }, { art: 'fire' });
  c('k_limit', '限界突破', 'knight', S, 'rare', 1, N, [['special', 'doubleStr']], { cost: 0 }, { art: 'fist', exhaust: true });
  c('k_warcry', '鬨の声', 'knight', S, 'common', 0, N, [['self', 'str', 1], ['draw', 1]], { fx: [['self', 'str', 1], ['draw', 2]] }, { art: 'roar', exhaust: true });
  c('k_heavyblade', '重刃', 'knight', A, 'uncommon', 2, E, [['special', 'heavy', 14]], { fx: [['special', 'heavy', 18]] }, { art: 'swordbig' });
  c('k_sweep', '連続薙ぎ', 'knight', A, 'common', 2, ALL, [['dmg', 5, 2]], { fx: [['dmg', 7, 2]] }, { art: 'arc' });
  c('k_pommel', '柄打ち', 'knight', A, 'common', 1, E, [['dmg', 9], ['draw', 1]], { fx: [['dmg', 11], ['draw', 1]] }, { art: 'sword' });
  c('k_axe', '戦斧', 'knight', A, 'common', 2, E, [['dmg', 12], ['apply', 'vuln', 2]], { fx: [['dmg', 16], ['apply', 'vuln', 3]] }, { art: 'axe' });
  c('k_rally', '鼓舞', 'knight', S, 'uncommon', 1, N, [['self', 'str', 1], ['block', 6]], { fx: [['self', 'str', 2], ['block', 8]] }, { art: 'drum', exhaust: true });
  c('k_bulwark', '受け流し', 'knight', S, 'common', 1, E, [['block', 6], ['apply', 'weak', 1]], { fx: [['block', 9], ['apply', 'weak', 2]] }, { art: 'armor' });
  c('k_execute', '処刑斬', 'knight', A, 'rare', 2, E, [['special', 'execute', 14]], { fx: [['special', 'execute', 19]] }, { art: 'axe' });

  // ===== 魔導士 =====
  c('m_bolt', '魔弾', 'mage', A, 'starter', 1, E, [['dmg', 6]], { fx: [['dmg', 9]] }, { art: 'orb' });
  c('m_ward', '結界', 'mage', S, 'starter', 1, N, [['block', 5]], { fx: [['block', 8]] }, { art: 'ward' });
  c('m_fireball', '火炎弾', 'mage', A, 'starter', 1, E, [['apply', 'burn', 3], ['dmg', 4]], { fx: [['apply', 'burn', 4], ['dmg', 6]] }, { art: 'fire' });
  c('m_think', '思索', 'mage', S, 'starter', 1, N, [['draw', 2]], { cost: 0 }, { art: 'book' });
  c('m_chain', '連鎖雷', 'mage', A, 'common', 1, RND, [['dmg', 4, 3]], { fx: [['dmg', 5, 3]] }, { art: 'bolt' });
  c('m_iceshield', '氷の盾', 'mage', S, 'common', 1, E, [['block', 7], ['apply', 'weak', 1]], { fx: [['block', 10], ['apply', 'weak', 1]] }, { art: 'ice' });
  c('m_firestorm', '炎の嵐', 'mage', A, 'common', 2, ALL, [['apply', 'burn', 2], ['dmg', 7]], { fx: [['apply', 'burn', 3], ['dmg', 9]] }, { art: 'fire' });
  c('m_frost', '霜の吐息', 'mage', S, 'common', 1, ALL, [['apply', 'weak', 2]], { fx: [['apply', 'weak', 3]] }, { art: 'ice' });
  c('m_mana', 'マナ転換', 'mage', S, 'common', 0, N, [['energy', 1], ['draw', 1]], { fx: [['energy', 2], ['draw', 1]] }, { art: 'orb', exhaust: true });
  c('m_firearrow', '火矢', 'mage', A, 'common', 0, E, [['dmg', 3], ['apply', 'burn', 3]], { fx: [['dmg', 4], ['apply', 'burn', 5]] }, { art: 'arrow' });
  c('m_missile', '魔法の矢', 'mage', A, 'common', 1, E, [['dmg', 7], ['draw', 1]], { fx: [['dmg', 10], ['draw', 1]] }, { art: 'arrow' });
  c('m_firepow', '炎の加護', 'mage', P, 'uncommon', 1, N, [['self', 'firePow', 2]], { fx: [['self', 'firePow', 3]] }, { art: 'fire' });
  c('m_detonate', '起爆', 'mage', A, 'uncommon', 1, E, [['special', 'detonate', 2]], { fx: [['special', 'detonate', 3]] }, { art: 'boom' });
  c('m_icelance', '氷の槍', 'mage', A, 'uncommon', 2, E, [['dmg', 14], ['apply', 'weak', 2]], { fx: [['dmg', 18], ['apply', 'weak', 2]] }, { art: 'ice' });
  c('m_fount', 'マナの泉', 'mage', P, 'uncommon', 3, N, [['self', 'mana', 1]], { cost: 2 }, { art: 'orb', lock: 1 });
  c('m_reflect', '反射結界', 'mage', S, 'uncommon', 1, N, [['block', 6], ['self', 'thorns', 1]], { fx: [['block', 9], ['self', 'thorns', 2]] }, { art: 'ward' });
  c('m_thunder', '雷鳴', 'mage', A, 'uncommon', 2, ALL, [['dmg', 6, 2]], { fx: [['dmg', 8, 2]] }, { art: 'bolt' });
  c('m_wisdom', '叡智', 'mage', P, 'rare', 1, N, [['self', 'wisdom', 1]], { cost: 0 }, { art: 'book', lock: 3 });
  c('m_meteor', '流星', 'mage', A, 'rare', 3, ALL, [['dmg', 24]], { fx: [['dmg', 32]] }, { art: 'star' });
  c('m_inferno', '業火', 'mage', S, 'rare', 1, ALL, [['special', 'inferno']], { cost: 0 }, { art: 'boom', exhaust: true });
  c('m_sand', '時の砂', 'mage', S, 'rare', 0, N, [['energy', 2], ['draw', 2]], { fx: [['energy', 3], ['draw', 2]] }, { art: 'hourglass', exhaust: true, lock: 5 });

  c('m_ignite', '着火', 'mage', S, 'common', 0, E, [['apply', 'burn', 3]], { fx: [['apply', 'burn', 5]] }, { art: 'fire' });
  c('m_blizzard', '吹雪', 'mage', A, 'common', 2, ALL, [['dmg', 7], ['apply', 'weak', 1]], { fx: [['dmg', 10], ['apply', 'weak', 1]] }, { art: 'ice', lock: 2 });
  c('m_pyre', '火葬', 'mage', A, 'uncommon', 1, E, [['apply', 'burn', 6], ['dmg', 6]], { fx: [['apply', 'burn', 8], ['dmg', 8]] }, { art: 'fire', exhaust: true, lock: 4 });

  // --- 追加：魔導士（火傷・冷気・マナの3軸） ---
  c('m_sparks', '火花', 'mage', A, 'common', 1, RND, [['dmg', 2, 4]], { fx: [['dmg', 3, 4]] }, { art: 'fire' });
  c('m_heatwave', '熱波', 'mage', A, 'common', 1, ALL, [['apply', 'burn', 2], ['dmg', 3]], { fx: [['apply', 'burn', 3], ['dmg', 4]] }, { art: 'fire' });
  c('m_combust', '燃焼', 'mage', P, 'uncommon', 1, N, [['self', 'combust', 3]], { fx: [['self', 'combust', 5]] }, { art: 'boom' });
  c('m_phoenix', '不死鳥の炎', 'mage', A, 'rare', 2, ALL, [['apply', 'burn', 2], ['dmg', 6, 2]], { fx: [['apply', 'burn', 3], ['dmg', 8, 2]] }, { art: 'feather' });
  c('m_frostbite', '凍傷', 'mage', A, 'common', 1, E, [['dmg', 6], ['apply', 'weak', 1], ['block', 3]], { fx: [['dmg', 8], ['apply', 'weak', 1], ['block', 5]] }, { art: 'ice' });
  c('m_glacier', '氷河', 'mage', S, 'uncommon', 2, ALL, [['block', 13], ['apply', 'weak', 1]], { fx: [['block', 17], ['apply', 'weak', 1]] }, { art: 'ice' });
  c('m_icearmor', '氷の鎧', 'mage', P, 'uncommon', 1, N, [['self', 'chillAura', 1], ['block', 4]], { fx: [['self', 'chillAura', 1], ['block', 8]] }, { art: 'ward' });
  c('m_overload', '過負荷', 'mage', S, 'common', 0, N, [['energy', 1], ['add', 'dazed', 1]], { fx: [['energy', 1], ['draw', 1], ['add', 'dazed', 1]] }, { art: 'bolt' });
  c('m_study', '研究', 'mage', S, 'common', 1, N, [['draw', 2], ['block', 3]], { fx: [['draw', 3], ['block', 3]] }, { art: 'book' });
  c('m_beam', '魔光線', 'mage', A, 'uncommon', -1, E, [['dmg', 8, 'X']], { fx: [['dmg', 11, 'X']] }, { art: 'orb' });
  c('m_archmage', '大魔導', 'mage', P, 'rare', 3, N, [['self', 'mana', 1], ['self', 'wisdom', 1]], { cost: 2 }, { art: 'crown' });
  c('m_drain', 'マナ吸収', 'mage', A, 'uncommon', 1, E, [['dmg', 6], ['energy', 1]], { fx: [['dmg', 9], ['energy', 1]] }, { art: 'swirl' });
  c('m_moon', '月光', 'mage', S, 'common', 1, N, [['block', 7], ['draw', 1]], { fx: [['block', 10], ['draw', 1]] }, { art: 'moon' });
  c('m_flare', '閃光弾', 'mage', A, 'common', 1, ALL, [['dmg', 4], ['apply', 'weak', 1]], { fx: [['dmg', 6], ['apply', 'weak', 1]] }, { art: 'boom' });
  c('m_rune', '魔法陣', 'mage', P, 'uncommon', 2, N, [['self', 'firePow', 1], ['self', 'chillAura', 1]], { cost: 1 }, { art: 'rune' });
  c('m_tome', '禁書', 'mage', S, 'rare', 0, N, [['loseHp', 3], ['draw', 3]], { fx: [['loseHp', 3], ['draw', 4]] }, { art: 'scroll', exhaust: true });
  c('m_dispel', '解呪', 'mage', S, 'uncommon', 1, E, [['special', 'dispel']], { cost: 0 }, { art: 'rune', exhaust: true });

  // ===== 盗賊 =====
  c('r_stab', '短剣', 'rogue', A, 'starter', 1, E, [['dmg', 6]], { fx: [['dmg', 9]] }, { art: 'dagger' });
  c('r_dodge', '回避', 'rogue', S, 'starter', 1, N, [['block', 5]], { fx: [['block', 8]] }, { art: 'wind' });
  c('r_poisonblade', '毒刃', 'rogue', A, 'starter', 1, E, [['dmg', 5], ['apply', 'poison', 3]], { fx: [['dmg', 7], ['apply', 'poison', 4]] }, { art: 'poisondagger' });
  c('shiv', '投げナイフ', 'rogue', A, 'special', 0, E, [['dmg', 4]], { fx: [['dmg', 6]] }, { art: 'dagger', exhaust: true });
  c('r_fog', '毒霧', 'rogue', S, 'common', 1, ALL, [['apply', 'poison', 4]], { fx: [['apply', 'poison', 6]] }, { art: 'cloud' });
  c('r_bladestorm', '刃の嵐', 'rogue', S, 'common', 1, N, [['add', 'shiv', 3]], { fx: [['add', 'shiv', 4]] }, { art: 'daggers' });
  c('r_nimble', '身軽', 'rogue', S, 'common', 1, N, [['block', 7], ['draw', 1]], { fx: [['block', 10], ['draw', 1]] }, { art: 'boot' });
  c('r_dual', '二刀流', 'rogue', A, 'common', 1, E, [['dmg', 4, 2]], { fx: [['dmg', 6, 2]] }, { art: 'daggers' });
  c('r_vital', '急所突き', 'rogue', A, 'common', 1, E, [['dmg', 6], ['apply', 'vuln', 2]], { fx: [['dmg', 8], ['apply', 'vuln', 3]] }, { art: 'dagger' });
  c('r_deadly', '致死毒', 'rogue', S, 'common', 1, E, [['apply', 'poison', 6]], { fx: [['apply', 'poison', 9]] }, { art: 'potion' });
  c('r_quick', '早業', 'rogue', S, 'common', 0, N, [['draw', 2]], { fx: [['draw', 2], ['block', 3]] }, { art: 'wind', exhaust: true });
  c('r_noxious', '毒の加護', 'rogue', P, 'uncommon', 1, N, [['self', 'noxious', 2]], { fx: [['self', 'noxious', 3]] }, { art: 'cloud' });
  c('r_bladerain', '刃の雨', 'rogue', P, 'uncommon', 1, N, [['self', 'blades', 1]], { cost: 0 }, { art: 'daggers' });
  c('r_catalyst', '触媒', 'rogue', S, 'uncommon', 1, E, [['special', 'catalyst']], { cost: 0 }, { art: 'potion', exhaust: true });
  c('r_afterimage', '残像', 'rogue', P, 'uncommon', 1, N, [['self', 'afterImage', 1]], { innate: true }, { art: 'wind', lock: 1 });
  c('r_footwork', '身のこなし', 'rogue', P, 'uncommon', 1, N, [['self', 'dex', 2]], { fx: [['self', 'dex', 3]] }, { art: 'boot' });
  c('r_finisher', 'とどめ', 'rogue', A, 'uncommon', 1, E, [['special', 'finisher', 6]], { fx: [['special', 'finisher', 8]] }, { art: 'dagger' });
  c('r_accuracy', '影の刃舞', 'rogue', P, 'rare', 1, N, [['self', 'accuracy', 3]], { fx: [['self', 'accuracy', 5]] }, { art: 'daggers', lock: 3 });
  c('r_plague', '疫病', 'rogue', S, 'rare', 2, ALL, [['apply', 'poison', 7], ['apply', 'weak', 1]], { fx: [['apply', 'poison', 9], ['apply', 'weak', 1]] }, { art: 'skull' });
  c('r_smoke', '煙幕', 'rogue', S, 'rare', 1, N, [['block', 10], ['draw', 2]], { fx: [['block', 13], ['draw', 2]] }, { art: 'cloud', lock: 5 });

  c('r_flurry', '乱れ投げ', 'rogue', S, 'common', 0, N, [['add', 'shiv', 2]], { fx: [['add', 'shiv', 3]] }, { art: 'daggers', exhaust: true, lock: 2 });
  c('r_envenom', '猛毒の心得', 'rogue', P, 'rare', 2, N, [['self', 'envenom', 1]], { cost: 1 }, { art: 'poisondagger', lock: 4 });

  // --- 追加：盗賊（毒・投げナイフ・回避の3軸） ---
  c('r_venomcoat', '毒塗り', 'rogue', P, 'uncommon', 1, N, [['self', 'venomShiv', 1]], { fx: [['self', 'venomShiv', 2]] }, { art: 'poisondagger' });
  c('r_corrode', '腐食', 'rogue', A, 'common', 1, E, [['dmg', 5], ['apply', 'poison', 2], ['apply', 'vuln', 1]], { fx: [['dmg', 7], ['apply', 'poison', 3], ['apply', 'vuln', 1]] }, { art: 'drop' });
  c('r_bane', '毒牙', 'rogue', A, 'common', 1, E, [['special', 'bane', 7]], { fx: [['special', 'bane', 10]] }, { art: 'fang' });
  c('r_spread', '伝染', 'rogue', S, 'uncommon', 1, E, [['special', 'spread']], { cost: 0 }, { art: 'cloud' });
  c('r_knifetrap', '刃の罠', 'rogue', A, 'rare', 1, E, [['special', 'knifeTrap', 2]], { fx: [['special', 'knifeTrap', 3]] }, { art: 'daggers' });
  c('r_hail', '投擲', 'rogue', S, 'common', 1, N, [['add', 'shiv', 2], ['block', 4]], { fx: [['add', 'shiv', 2], ['block', 7]] }, { art: 'dagger' });
  c('r_shadowstep', '影歩き', 'rogue', S, 'uncommon', 1, N, [['block', 8], ['self', 'dex', 1]], { fx: [['block', 11], ['self', 'dex', 1]] }, { art: 'cloak', exhaust: true });
  c('r_backflip', '宙返り', 'rogue', S, 'common', 1, N, [['block', 5], ['draw', 2]], { fx: [['block', 8], ['draw', 2]] }, { art: 'wind' });
  c('r_assassinate', '暗殺', 'rogue', A, 'rare', 2, E, [['dmg', 24]], { fx: [['dmg', 32]] }, { art: 'swordbig', exhaust: true });
  c('r_caltrops', 'まきびし', 'rogue', P, 'uncommon', 1, N, [['self', 'thorns', 3]], { fx: [['self', 'thorns', 5]] }, { art: 'spike' });
  c('r_adrenaline', 'アドレナリン', 'rogue', S, 'rare', 0, N, [['energy', 1], ['draw', 2]], { fx: [['energy', 2], ['draw', 2]] }, { art: 'bolt', exhaust: true });
  c('r_poisonbomb', '毒爆弾', 'rogue', A, 'uncommon', 2, ALL, [['dmg', 5], ['apply', 'poison', 4]], { fx: [['dmg', 7], ['apply', 'poison', 5]] }, { art: 'boom' });
  c('r_snipe', '狙撃', 'rogue', A, 'common', 1, E, [['dmg', 8], ['draw', 1]], { fx: [['dmg', 11], ['draw', 1]] }, { art: 'bow' });
  c('r_toxicrain', '毒の雨', 'rogue', S, 'uncommon', 1, ALL, [['apply', 'poison', 3], ['draw', 1]], { fx: [['apply', 'poison', 4], ['draw', 1]] }, { art: 'toxic' });
  c('r_moonblade', '月影の刃', 'rogue', A, 'uncommon', 1, E, [['dmg', 4, 3]], { fx: [['dmg', 5, 3]] }, { art: 'moon' });
  c('r_secret', '秘伝書', 'rogue', P, 'rare', 1, N, [['self', 'accuracy', 2], ['self', 'dex', 1]], { fx: [['self', 'accuracy', 3], ['self', 'dex', 2]] }, { art: 'scroll' });
  c('r_pierce', '貫通の刃', 'rogue', A, 'common', 1, E, [['special', 'pierce', 7]], { fx: [['special', 'pierce', 10]] }, { art: 'dagger' });

  // --- 追加：神官（奥義・回復・光の3軸） ---
  c('p_sermon', '説教', 'priest', S, 'common', 1, ALL, [['apply', 'weak', 1], ['gauge', 2]], { fx: [['apply', 'weak', 2], ['gauge', 2]] }, { art: 'book' });
  c('p_shine', '光の祈り', 'priest', S, 'common', 1, N, [['block', 5], ['draw', 1], ['gauge', 1]], { fx: [['block', 8], ['draw', 1], ['gauge', 1]] }, { art: 'star' });
  c('p_grace', '恩寵', 'priest', P, 'uncommon', 1, N, [['self', 'grace', 2]], { fx: [['self', 'grace', 3]] }, { art: 'cup' });
  c('p_siphon', '聖なる吸収', 'priest', A, 'common', 1, E, [['dmg', 8], ['heal', 2]], { fx: [['dmg', 11], ['heal', 3]] }, { art: 'holy' });
  c('p_radiance', '輝き', 'priest', P, 'uncommon', 1, N, [['self', 'radiance', 3]], { fx: [['self', 'radiance', 5]] }, { art: 'holy' });
  c('p_revelation', '天啓', 'priest', S, 'rare', 1, N, [['self', 'revelation', 1]], { cost: 0 }, { art: 'eye', exhaust: true });
  c('p_purge', '浄罪', 'priest', A, 'uncommon', 1, E, [['special', 'fullBonus', 9]], { fx: [['special', 'fullBonus', 12]] }, { art: 'sword' });
  c('p_silent', '黙祷', 'priest', S, 'common', 0, N, [['gauge', 2]], { fx: [['gauge', 3]] }, { art: 'book', retain: true });
  c('p_cross', '十字斬', 'priest', A, 'uncommon', 2, E, [['dmg', 9, 2]], { fx: [['dmg', 12, 2]] }, { art: 'swords' });
  c('p_nova', '聖なる波動', 'priest', A, 'uncommon', 1, ALL, [['dmg', 5], ['heal', 2]], { fx: [['dmg', 7], ['heal', 3]] }, { art: 'swirl' });
  c('p_moonprayer', '月の祈り', 'priest', S, 'common', 1, N, [['heal', 3], ['draw', 1], ['gauge', 1]], { fx: [['heal', 4], ['draw', 2], ['gauge', 1]] }, { art: 'moon', exhaust: true });
  c('p_holyaxe', '聖斧', 'priest', A, 'common', 2, E, [['dmg', 13], ['gauge', 2]], { fx: [['dmg', 17], ['gauge', 2]] }, { art: 'holyaxe' });
  c('p_sigil', '聖印', 'priest', P, 'uncommon', 2, N, [['self', 'radiance', 2], ['self', 'grace', 1]], { cost: 1 }, { art: 'sigil' });
  c('p_scripture', '聖典', 'priest', S, 'rare', 1, N, [['draw', 2], ['energy', 1], ['gauge', 2]], { cost: 0 }, { art: 'scroll', exhaust: true });
  c('p_exorcise', '退魔', 'priest', A, 'uncommon', 1, E, [['special', 'exorcise', 7], ['gauge', 1]], { fx: [['special', 'exorcise', 10], ['gauge', 1]] }, { art: 'holy' });

  // ===== 共通（解放で出現） =====
  c('n_firstaid', '応急処置', 'neutral', S, 'common', 1, N, [['heal', 6]], { fx: [['heal', 9]] }, { art: 'heart', exhaust: true, lock: 1 });
  c('n_flash', '閃光', 'neutral', A, 'common', 0, E, [['dmg', 7], ['apply', 'vuln', 1]], { fx: [['dmg', 10], ['apply', 'vuln', 1]] }, { art: 'star', exhaust: true, lock: 2 });
  c('n_insight', 'ひらめき', 'neutral', S, 'uncommon', 0, N, [['draw', 2]], { fx: [['draw', 3]] }, { art: 'bulb', exhaust: true, lock: 2 });
  c('n_coin', '金貨投げ', 'neutral', A, 'common', 1, E, [['dmg', 8], ['gold', 5]], { fx: [['dmg', 11], ['gold', 5]] }, { art: 'coin', lock: 3 });
  c('n_slayer', '竜殺し', 'neutral', A, 'uncommon', 2, E, [['special', 'slayer', 12]], { fx: [['special', 'slayer', 16]] }, { art: 'swordbig', lock: 4 });
  c('n_hero', '英雄の誓い', 'neutral', P, 'rare', 1, N, [['self', 'str', 1], ['self', 'dex', 1]], { fx: [['self', 'str', 2], ['self', 'dex', 2]] }, { art: 'crown', lock: 6 });
  c('n_blessing', '光の加護', 'neutral', S, 'uncommon', 1, N, [['block', 6], ['self', 'regen', 2]], { fx: [['block', 9], ['self', 'regen', 3]] }, { art: 'holy', lock: 4 });

  // ===== 状態異常・呪い =====
  c('slime', '粘液', 'status', S, 'special', 1, N, [], {}, { art: 'drop', exhaust: true, color: 'status' });
  c('dazed', '眩暈', 'status', S, 'special', -2, N, [], {}, { art: 'swirl', unplayable: true, ethereal: true, color: 'status' });
  c('wound', '傷', 'status', S, 'special', -2, N, [], {}, { art: 'crack', unplayable: true, color: 'status' });
  c('c_bind', '呪縛', 'curse', S, 'curse', -2, N, [], {}, { art: 'chain', unplayable: true, color: 'curse' });
  c('c_agony', '苦悶', 'curse', S, 'curse', -2, N, [], {}, { art: 'skull', unplayable: true, color: 'curse', inHandEnd: 2 });

  // ===== 神官（奥義ゲージを溜めて奥義を連発する） =====
  c('p_smite', '聖撃', 'priest', A, 'starter', 1, E, [['dmg', 6]], { fx: [['dmg', 9]] }, { art: 'holy' });
  c('p_guard', '祈りの守り', 'priest', S, 'starter', 1, N, [['block', 5]], { fx: [['block', 8]] }, { art: 'shield' });
  c('p_prayer', '祈祷', 'priest', S, 'starter', 1, N, [['block', 5], ['gauge', 3]], { fx: [['block', 8], ['gauge', 4]] }, { art: 'book' });
  c('p_ray', '光線', 'priest', A, 'common', 1, E, [['dmg', 7], ['gauge', 2]], { fx: [['dmg', 10], ['gauge', 2]] }, { art: 'bolt' });
  c('p_halo', '光の輪', 'priest', A, 'common', 1, ALL, [['dmg', 5], ['gauge', 1]], { fx: [['dmg', 8], ['gauge', 1]] }, { art: 'swirl' });
  c('p_chant', '詠唱', 'priest', S, 'common', 0, N, [['gauge', 3], ['draw', 1]], { fx: [['gauge', 5], ['draw', 1]] }, { art: 'book' });
  c('p_aegis', '加護の盾', 'priest', S, 'common', 1, N, [['block', 7], ['gauge', 2]], { fx: [['block', 10], ['gauge', 2]] }, { art: 'shield' });
  c('p_mend', '癒しの手', 'priest', S, 'common', 1, N, [['heal', 5], ['block', 3]], { fx: [['heal', 7], ['block', 5]] }, { art: 'heart', exhaust: true });
  c('p_rebuke', '叱責', 'priest', A, 'common', 1, E, [['dmg', 7], ['apply', 'weak', 1]], { fx: [['dmg', 9], ['apply', 'weak', 2]] }, { art: 'down' });
  c('p_bolts', '聖弾', 'priest', A, 'common', 1, RND, [['dmg', 3, 3]], { fx: [['dmg', 4, 3]] }, { art: 'star' });
  c('p_radiant', '光輝の剣', 'priest', A, 'common', 1, E, [['special', 'gaugeStrike', 4]], { fx: [['special', 'gaugeStrike', 7]] }, { art: 'sword' });
  c('p_devotion', '献身', 'priest', P, 'uncommon', 1, N, [['self', 'devotion', 2]], { fx: [['self', 'devotion', 3]] }, { art: 'cup' });
  c('p_haloP', '光輪の冠', 'priest', P, 'uncommon', 1, N, [['self', 'halo', 1]], { cost: 0 }, { art: 'crown' });
  c('p_release', '解放', 'priest', A, 'uncommon', 1, E, [['special', 'release', 2]], { fx: [['special', 'release', 3]] }, { art: 'boom' });
  c('p_consecrate', '聖別', 'priest', A, 'uncommon', 2, ALL, [['dmg', 10], ['gauge', 3]], { fx: [['dmg', 14], ['gauge', 3]] }, { art: 'holy' });
  c('p_martyr', '殉教', 'priest', S, 'uncommon', 0, N, [['loseHp', 4], ['gauge', 7]], { fx: [['loseHp', 4], ['gauge', 9]] }, { art: 'heart' });
  c('p_sanctuary', '聖域', 'priest', S, 'uncommon', 2, N, [['block', 15], ['gauge', 1]], { fx: [['block', 20], ['gauge', 1]] }, { art: 'castle' });
  c('p_purify', '清めの光', 'priest', S, 'uncommon', 1, N, [['cleanse'], ['block', 6], ['gauge', 2]], { fx: [['cleanse'], ['block', 9], ['gauge', 2]] }, { art: 'feather' });
  c('p_judge', '天罰', 'priest', A, 'uncommon', 2, E, [['dmg', 14], ['apply', 'vuln', 2]], { fx: [['dmg', 18], ['apply', 'vuln', 2]] }, { art: 'bolt' });
  c('p_miracle', '奇跡', 'priest', S, 'rare', 1, N, [['special', 'miracle']], { cost: 0 }, { art: 'star', exhaust: true });
  c('p_wrath', '神の怒り', 'priest', A, 'rare', 3, E, [['dmg', 30]], { fx: [['dmg', 40]] }, { art: 'hammer' });
  c('p_saint', '聖者の威光', 'priest', P, 'rare', 2, N, [['self', 'devotion', 2], ['self', 'dex', 2]], { cost: 1 }, { art: 'holy' });
  c('p_doom', '最後の審判', 'priest', A, 'rare', 2, ALL, [['special', 'gaugeAll', 6]], { fx: [['special', 'gaugeAll', 10]] }, { art: 'eye' });

  FD.STARTER_DECK = {
    knight: ['k_strike', 'k_strike', 'k_strike', 'k_strike', 'k_strike', 'k_defend', 'k_defend', 'k_defend', 'k_defend', 'k_bash'],
    mage: ['m_bolt', 'm_bolt', 'm_bolt', 'm_bolt', 'm_ward', 'm_ward', 'm_ward', 'm_ward', 'm_fireball', 'm_think'],
    rogue: ['r_stab', 'r_stab', 'r_stab', 'r_stab', 'r_stab', 'r_dodge', 'r_dodge', 'r_dodge', 'r_dodge', 'r_poisonblade'],
    priest: ['p_smite', 'p_smite', 'p_smite', 'p_smite', 'p_guard', 'p_guard', 'p_guard', 'p_guard', 'p_prayer', 'p_prayer'],
  };

  // 強化を反映した定義を返す
  FD.cardDef = function (card) {
    let d = CARDS[card.id];
    if (card.up) d = Object.assign({}, d, d.up, { fx: d.up.fx || d.fx, upgraded: true });
    if (card.ins && (card.ins.length || card.uq)) d = FD.applyAffixes(d, card);
    return d;
  };
  FD.cardName = function (card) {
    return (card.uq && FD.UNIQUE_AFFIXES[card.uq] ? FD.UNIQUE_AFFIXES[card.uq].pre : '') + CARDS[card.id].name + (card.up ? '+' : '');
  };
  FD.canUpgrade = function (card) {
    const d = CARDS[card.id];
    // 刻印つきのカード（ドロップ・錬成品）は強化できない（強化で刻印の効果が打ち消されることがあるため）
    if ((card.ins && card.ins.length) || card.uq) return false;
    return !card.up && d.cls !== 'status' && d.cls !== 'curse';
  };

  const TYPE_JP = { attack: 'アタック', skill: 'スキル', power: 'パワー' };
  FD.typeJP = t => TYPE_JP[t] || t;
  const RAR_JP = { starter: '初期', common: 'コモン', uncommon: 'アンコモン', rare: 'レア', special: '特殊', curse: '呪い' };
  FD.rarJP = r => RAR_JP[r] || r;

  // 効果の説明文を自動生成
  FD.cardDesc = function (card) {
    const d = FD.cardDef(card);
    const parts = [];
    if (d.innate) parts.push('天賦。');
    const all = d.tgt === 'all';
    for (const f of d.fx) {
      const [op, a, b, x] = f;
      switch (op) {
        case 'dmg': {
          const who = all ? '敵全体に' : d.tgt === 'rand' ? 'ランダムな敵に' : '';
          if (b === 'X') parts.push(`${who}${a}ダメージをX回。`);
          else if (b > 1) parts.push(`${who}${a}ダメージを${b}回。`);
          else parts.push(`${who}${a}ダメージ。`);
          break;
        }
        case 'block': parts.push(`ブロック${a}。`); break;
        case 'draw': parts.push(`${a}枚引く。`); break;
        case 'energy': parts.push(`エネルギー+${a}。`); break;
        case 'apply': parts.push(`${all ? '敵全体に' : ''}${FD.STATUS[a].n}${b}。`); break;
        case 'self':
          if (a === 'barricade') parts.push('ブロックがターン開始時に消えなくなる。');
          else if (['str', 'dex', 'thorns', 'metal', 'regen'].includes(a)) parts.push(`${FD.STATUS[a].n}+${b}。`);
          else parts.push(FD.STATUS[a].d(b) + '。');
          break;
        case 'heal': parts.push(`HPを${a}回復。`); break;
        case 'loseHp': parts.push(`HPを${a}失う。`); break;
        case 'add': parts.push(`${CARDS[a].name}を${b}枚手札に加える。`); break;
        case 'gold': parts.push(`金貨+${a}。`); break;
        case 'gauge': parts.push(`奥義ゲージ+${a}。`); break;
        case 'cleanse': parts.push('自分の弱体系の状態を消す。'); break;
        case 'special':
          if (a === 'bodyslam') parts.push('現在のブロック値ぶんのダメージ。');
          else if (a === 'detonate') parts.push(`対象の火傷×${b}のダメージを与え、火傷を消す。`);
          else if (a === 'catalyst') parts.push('対象の毒を2倍にする。');
          else if (a === 'inferno') parts.push('敵全体の火傷を2倍にする。');
          else if (a === 'finisher') parts.push(`このターン使ったアタック1枚につき${b}ダメージ。`);
          else if (a === 'slayer') parts.push(`${b}ダメージ。エリート・ボスには2倍。`);
          else if (a === 'execute') parts.push(`${b}ダメージ。対象が脆弱なら2倍。`);
          else if (a === 'gaugeStrike') parts.push(`${b}＋奥義ゲージ量のダメージ。`);
          else if (a === 'gaugeAll') parts.push(`敵全体に${b}＋奥義ゲージ量のダメージ。`);
          else if (a === 'release') parts.push(`奥義ゲージをすべて消費し、その${b}倍のダメージ。`);
          else if (a === 'miracle') parts.push('奥義ゲージを満タンにする。');
          else if (a === 'doubleStr') parts.push('筋力を2倍にする。');
          else if (a === 'heavy') parts.push(`${b}ダメージ。筋力の効果が3倍。`);
          else if (a === 'spread') parts.push('対象の毒を、他の敵全員にも与える。');
          else if (a === 'knifeTrap') parts.push(`この戦闘で使った投げナイフ1枚につき${b}ダメージ。`);
          else if (a === 'bane') parts.push(`${b}ダメージ。対象が毒なら2倍。`);
          else if (a === 'fullBonus') parts.push(`${b}ダメージ。奥義ゲージが満タンなら2倍。`);
          else if (a === 'doubleBlock') parts.push('現在のブロックを2倍にする。');
          else if (a === 'crush') parts.push(`対象のブロックを壊し、${b}ダメージ。`);
          else if (a === 'dispel') parts.push('対象の強化（筋力・金属化・棘・結界・再生・激昂など）をすべて消す。');
          else if (a === 'pierce') parts.push(`ブロックを無視して${b}ダメージ。`);
          else if (a === 'exorcise') parts.push(`${b}ダメージ。特性を持つ敵には2倍。`);
          break;
      }
    }
    if (d.unplayable) parts.push('使用できない。');
    if (d.inHandEnd) parts.push(`ターン終了時に手札にあるとHPを${d.inHandEnd}失う。`);
    if (d.id === 'slime') parts.push('何も起こらない。');
    if (d.ethereal) parts.push('儚い。');
    if (d.retain) parts.push('保留。');
    if (d.exhaust) parts.push('廃棄。');
    return parts.join('');
  };
})();
