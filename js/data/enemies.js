// 敵の定義
// moves: 行動。it = インテント種別 atk/def/buff/debuff/atkdef/atkdebuff/atkbuff/unknown
// ai: pattern（順番）or weights（重み抽選・同じ行動3連続なし）
(function () {
  'use strict';
  const EN = FD.ENEMIES = {};
  function e(id, o) { EN[id] = Object.assign({ id, scale: 1 }, o); }

  // ===== 第1幕 =====
  e('slime', { name: 'スライム', hp: [24, 28], spr: 'slime', pal: 'green',
    moves: { tackle: { n: '体当たり', it: 'atk', fx: [['dmg', 8]] },
             spit: { n: '粘液を吐く', it: 'atkdebuff', fx: [['dmg', 4], ['add', 'slime', 1]] } },
    weights: { tackle: 2, spit: 1 } });
  e('goblin', { name: 'ゴブリン', hp: [14, 18], spr: 'goblin',
    moves: { stab: { n: '突き刺し', it: 'atk', fx: [['dmg', 6]] },
             guard: { n: '警戒', it: 'atkdef', fx: [['dmg', 3], ['block', 6]] } },
    weights: { stab: 3, guard: 1 } });
  e('bat', { name: '吸血コウモリ', hp: [9, 12], spr: 'bat',
    moves: { bite: { n: '噛みつき', it: 'atk', fx: [['drain', 4]] },
             screech: { n: '超音波', it: 'debuff', fx: [['apply', 'weak', 1]] } },
    weights: { bite: 3, screech: 1 } });
  e('wolf', { name: '森狼', hp: [22, 26], spr: 'wolf',
    moves: { bite: { n: '連続噛みつき', it: 'atk', fx: [['dmg', 4, 2]] },
             howl: { n: '遠吠え', it: 'buff', fx: [['self', 'str', 2], ['block', 4]] } },
    pattern: ['bite', 'howl', 'bite', 'bite'] });
  e('shroom', { name: '毒キノコ', hp: [30, 34], spr: 'shroom',
    moves: { spore: { n: '胞子', it: 'debuff', fx: [['apply', 'weak', 2], ['apply', 'poison', 2]] },
             slam: { n: '体当たり', it: 'atk', fx: [['dmg', 10]] } },
    pattern: ['spore', 'slam', 'slam'] });
  e('bandit', { name: '山賊', hp: [34, 38], spr: 'rogue', pal: 'bandit',
    moves: { slash: { n: '斬りつけ', it: 'atk', fx: [['dmg', 10]] },
             threat: { n: '脅し', it: 'atkdebuff', fx: [['dmg', 6], ['apply', 'vuln', 1]] } },
    weights: { slash: 2, threat: 1 } });
  e('orc', { name: 'オーク戦士', hp: [66, 72], spr: 'orc', elite: true, scale: 1.25,
    moves: { smash: { n: '叩きつけ', it: 'atk', fx: [['dmg', 14]] },
             roar: { n: '雄叫び', it: 'buff', fx: [['self', 'str', 3], ['block', 8]] },
             cleave: { n: '連撃', it: 'atk', fx: [['dmg', 6, 2]] } },
    pattern: ['smash', 'roar', 'cleave', 'smash'] });
  e('gslime', { name: '巨大スライム', hp: [78, 82], spr: 'slime', pal: 'purple', elite: true, scale: 1.5,
    moves: { crush: { n: '圧し潰し', it: 'atk', fx: [['dmg', 16]] },
             spray: { n: '粘液まき散らし', it: 'atkdebuff', fx: [['dmg', 7], ['add', 'slime', 2]] } },
    pattern: ['spray', 'crush'] });
  e('treant', { name: '古木の番人', hp: [72, 76], spr: 'treant', elite: true, scale: 1.3,
    moves: { root: { n: '根縛り', it: 'atkdebuff', fx: [['dmg', 8], ['apply', 'weak', 2]] },
             harden: { n: '硬化', it: 'defbuff', fx: [['block', 12], ['self', 'str', 2]] },
             branch: { n: '枝打ち', it: 'atk', fx: [['dmg', 13]] } },
    pattern: ['root', 'branch', 'harden'] });
  e('slimeking', { name: 'スライムキング', hp: [115, 115], spr: 'slime', pal: 'gold', crown: true, boss: true, scale: 1.8,
    moves: { rain: { n: '粘液の雨', it: 'atkdebuff', fx: [['dmg', 5, 2], ['add', 'slime', 2]] },
             prepare: { n: '分裂の構え', it: 'buff', fx: [['block', 10], ['self', 'str', 1]] },
             crush: { n: '大圧殺', it: 'atk', fx: [['dmg', 21]] } },
    pattern: ['rain', 'prepare', 'crush'] });

  e('spider', { name: '大蜘蛛', hp: [18, 22], spr: 'spider',
    moves: { web: { n: '蜘蛛の糸', it: 'atkdebuff', fx: [['dmg', 4], ['apply', 'weak', 1]] },
             bite: { n: '毒牙', it: 'atkdebuff', fx: [['dmg', 6], ['apply', 'poison', 2]] } },
    weights: { web: 1, bite: 2 } });

  // ===== 第2幕 =====
  e('skeleton', { name: 'スケルトン', hp: [32, 36], spr: 'skeleton',
    moves: { sword: { n: '骨の剣', it: 'atk', fx: [['dmg', 11]] },
             rebuild: { n: '骨組み直し', it: 'atkdef', fx: [['dmg', 5], ['block', 10]] } },
    weights: { sword: 2, rebuild: 1 } });
  e('cultist', { name: '闇の信徒', hp: [40, 44], spr: 'mage', pal: 'cultist',
    moves: { ritual: { n: '儀式', it: 'buff', fx: [['self', 'ritual', 3]] },
             dark: { n: '闇撃', it: 'atk', fx: [['dmg', 7]] } },
    pattern: ['ritual', 'dark'], loopFrom: 1 });
  e('golem', { name: '石ゴーレム', hp: [50, 55], spr: 'golem',
    moves: { fist: { n: '岩拳', it: 'atk', fx: [['dmg', 15]] },
             harden: { n: '硬化', it: 'def', fx: [['block', 12]] } },
    pattern: ['harden', 'fist', 'fist'] });
  e('snake', { name: '大蛇', hp: [42, 46], spr: 'snake',
    moves: { fang: { n: '毒牙', it: 'atkdebuff', fx: [['dmg', 7], ['apply', 'poison', 3]] },
             squeeze: { n: '締め付け', it: 'atk', fx: [['dmg', 12]] } },
    weights: { fang: 1, squeeze: 1 } });
  e('harpy', { name: 'ハーピー', hp: [28, 32], spr: 'harpy',
    moves: { dive: { n: '急降下', it: 'atk', fx: [['dmg', 5, 2]] },
             flap: { n: '羽ばたき', it: 'atkdebuff', fx: [['dmg', 3], ['add', 'dazed', 2]] } },
    weights: { dive: 2, flap: 1 } });
  e('witch', { name: '沈黙の魔女', hp: [38, 42], spr: 'mage', pal: 'witch',
    moves: { silence: { n: '沈黙の呪い', it: 'debuff', fx: [['gaugeDrain', 6], ['apply', 'weak', 1]] },
             hex: { n: '呪弾', it: 'atk', fx: [['dmg', 10]] } },
    pattern: ['silence', 'hex', 'hex'] });
  e('mimic', { name: 'ミミック', hp: [46, 50], spr: 'mimic',
    moves: { wait: { n: '擬態', it: 'def', fx: [['block', 12]] },
             chomp: { n: '丸呑み', it: 'atk', fx: [['dmg', 19]] },
             lick: { n: '舐め回し', it: 'atkdebuff', fx: [['dmg', 6], ['apply', 'vuln', 2]] } },
    pattern: ['wait', 'lick', 'chomp'] });
  e('minotaur', { name: 'ミノタウロス', hp: [94, 98], spr: 'orc', pal: 'minotaur', horns: true, elite: true, scale: 1.4,
    moves: { axe: { n: '大斧', it: 'atk', fx: [['dmg', 16]] },
             charge: { n: '突進', it: 'atkdebuff', fx: [['dmg', 10], ['apply', 'vuln', 2]] },
             rage: { n: '怒り', it: 'buff', fx: [['self', 'str', 3], ['block', 10]] } },
    pattern: ['charge', 'axe', 'rage', 'axe'] });
  e('vampire', { name: '吸血鬼', hp: [92, 96], spr: 'mage', pal: 'vampire', elite: true, scale: 1.3,
    moves: { drain: { n: '吸血', it: 'atk', fx: [['drain', 12]] },
             swarm: { n: '蝙蝠の群れ', it: 'atk', fx: [['dmg', 4, 4]] },
             mist: { n: '霧化', it: 'defdebuff', fx: [['block', 14], ['apply', 'weak', 2]] } },
    pattern: ['mist', 'drain', 'swarm', 'drain'] });
  e('lich', { name: '骸の王リッチ', hp: [170, 170], spr: 'skeleton', pal: 'lich', crown: true, boss: true, scale: 1.8,
    moves: { ray: { n: '死の光線', it: 'atk', fx: [['dmg', 18]] },
             hex: { n: '呪詛', it: 'debuff', fx: [['apply', 'weak', 2], ['add', 'wound', 2]] },
             shield: { n: '魂の盾', it: 'defbuff', fx: [['block', 16], ['self', 'str', 1]] },
             barrage: { n: '骨の雨', it: 'atk', fx: [['dmg', 5, 4]] } },
    pattern: ['hex', 'ray', 'shield', 'barrage'] });

  // ===== 第3幕 =====
  e('gargoyle', { name: 'ガーゴイル', hp: [45, 50], spr: 'harpy', pal: 'stone',
    moves: { claw: { n: '石爪', it: 'atk', fx: [['dmg', 13]] },
             stone: { n: '石化', it: 'def', fx: [['block', 10], ['self', 'metal', 3]] } },
    pattern: ['stone', 'claw', 'claw'] });
  e('darkknight', { name: '闇騎士', hp: [60, 65], spr: 'knight', pal: 'dark',
    moves: { sword: { n: '闇の剣', it: 'atk', fx: [['dmg', 16]] },
             stance: { n: '構え', it: 'defbuff', fx: [['block', 14], ['self', 'str', 2]] } },
    weights: { sword: 2, stance: 1 } });
  e('eye', { name: '邪眼', hp: [50, 55], spr: 'eye',
    moves: { gaze: { n: '凝視', it: 'debuff', fx: [['apply', 'vuln', 2], ['apply', 'weak', 2]] },
             beam: { n: '光線', it: 'atk', fx: [['dmg', 18]] } },
    pattern: ['gaze', 'beam', 'beam'] });
  e('salamander', { name: 'サラマンダー', hp: [52, 58], spr: 'snake', pal: 'salamander',
    moves: { breath: { n: '火炎の息', it: 'atkdebuff', fx: [['apply', 'burn', 4], ['dmg', 7]] },
             claws: { n: '連続爪', it: 'atk', fx: [['dmg', 5, 3]] } },
    pattern: ['breath', 'claws'] });
  e('wyvern', { name: 'ワイバーン', hp: [58, 62], spr: 'dragon', pal: 'wyvern', scale: 1.1,
    moves: { tail: { n: '毒の尾', it: 'atkdebuff', fx: [['dmg', 9], ['apply', 'poison', 4]] },
             dive: { n: '急降下', it: 'atk', fx: [['dmg', 21]] },
             soar: { n: '上昇', it: 'def', fx: [['block', 12]] } },
    pattern: ['tail', 'soar', 'dive'] });
  e('imp', { name: '小悪魔', hp: [36, 40], spr: 'demon', pal: 'imp', scale: 0.85,
    moves: { fire: { n: '火の玉', it: 'atkdebuff', fx: [['dmg', 8], ['apply', 'burn', 3]] },
             frenzy: { n: '狂乱', it: 'buff', fx: [['self', 'str', 3]] },
             claw: { n: '引っ掻き', it: 'atk', fx: [['dmg', 5, 2]] } },
    weights: { fire: 2, frenzy: 1, claw: 2 } });
  e('hydra', { name: '三頭竜ヒドラ', hp: [140, 145], spr: 'snake', pal: 'hydra', heads: true, elite: true, scale: 1.5,
    moves: { triple: { n: '三連噛みつき', it: 'atk', fx: [['dmg', 6, 3]] },
             regrow: { n: '再生', it: 'buff', fx: [['self', 'regen', 6], ['self', 'str', 1]] },
             venom: { n: '毒の息', it: 'atkdebuff', fx: [['dmg', 8], ['apply', 'poison', 4]] } },
    pattern: ['venom', 'triple', 'regrow', 'triple'] });
  e('irongiant', { name: '鉄巨人', hp: [140, 145], spr: 'golem', pal: 'iron', elite: true, scale: 1.5,
    moves: { fist: { n: '鉄拳', it: 'atk', fx: [['dmg', 26]] },
             armor: { n: '装甲', it: 'def', fx: [['block', 15], ['self', 'metal', 5]] },
             stomp: { n: '踏みつけ', it: 'atkdebuff', fx: [['dmg', 10], ['apply', 'weak', 2]] } },
    pattern: ['armor', 'stomp', 'fist'] });
  e('demonlord', { name: '魔王', hp: [200, 200], spr: 'demon', pal: 'lord', crown: true, boss: true, scale: 1.9,
    init: { phase2: 1, artifact: 2 },
    moves: { hellfire: { n: '魔炎', it: 'atkdebuff', fx: [['dmg', 7, 2], ['apply', 'burn', 3]] },
             wave: { n: '闇の波動', it: 'atkdebuff', fx: [['dmg', 13], ['apply', 'vuln', 1]] },
             dominion: { n: '支配', it: 'defbuff', fx: [['block', 12], ['self', 'str', 1]] },
             doom: { n: '終焉の一撃', it: 'atk', fx: [['dmg', 25]] },
             chaos: { n: '混沌', it: 'atkdebuff', fx: [['dmg', 5, 4], ['add', 'dazed', 2]] } },
    pattern: ['hellfire', 'wave', 'dominion'],
    phase2: { msg: '魔王が真の姿を現した！', st: { str: 3 }, pattern: ['chaos', 'doom', 'wave', 'dominion'] } });


  // ===== 追加の敵・ボス =====
  e('wyrmling', { name: '古竜の幼体', hp: [112, 112], spr: 'dragon', crown: false, boss: true, scale: 1.8,
    moves: { breath: { n: '炎の息', it: 'atkdebuff', fx: [['dmg', 8], ['apply', 'burn', 4]] },
             claw: { n: '竜爪', it: 'atk', fx: [['dmg', 6, 2]] },
             roar: { n: '咆哮', it: 'defbuff', fx: [['block', 10], ['self', 'str', 2]] },
             dive: { n: '急降下', it: 'atk', fx: [['dmg', 19]] } },
    pattern: ['breath', 'claw', 'roar', 'dive'] });
  e('golemking', { name: '岩窟王ゴーレム', hp: [175, 175], spr: 'golem', pal: 'king', crown: true, boss: true, scale: 1.8,
    moves: { fortify: { n: '岩の鎧', it: 'def', fx: [['block', 18], ['self', 'metal', 2]] },
             smash: { n: '大地砕き', it: 'atk', fx: [['dmg', 22]] },
             quake: { n: '地震', it: 'atkdebuff', fx: [['dmg', 9], ['apply', 'weak', 2], ['add', 'dazed', 1]] } },
    pattern: ['fortify', 'smash', 'quake', 'smash'] });
  e('wraith', { name: '怨霊', hp: [34, 38], spr: 'ghost', pal: 'wraith',
    moves: { touch: { n: '冷たい手', it: 'atk', fx: [['drain', 9]] },
             wail: { n: '嘆きの声', it: 'debuff', fx: [['apply', 'vuln', 2], ['apply', 'weak', 1]] } },
    weights: { touch: 2, wail: 1 } });
  e('knightghost', { name: '戦士の霊', hp: [78, 82], spr: 'knight', pal: 'ghost', elite: true, scale: 1.3,
    moves: { slash: { n: '霊剣', it: 'atk', fx: [['dmg', 12]] },
             guard: { n: '霊盾', it: 'defbuff', fx: [['block', 12], ['self', 'str', 2]] },
             flurry: { n: '連撃', it: 'atk', fx: [['dmg', 5, 3]] } },
    pattern: ['slash', 'guard', 'flurry'] });

  // ===== 遭遇テーブル =====

  // ===== 追加ボス（アップデート3） =====
  // leader: このボスを倒すと手下は逃げ出す。summon: [敵ID, 最大の生存数]
  e('goblinchief', { name: 'ゴブリン大将', hp: [88, 88], spr: 'goblin', pal: 'chief', crown: true, boss: true, leader: true, scale: 1.6,
    moves: { slash: { n: '大鉈', it: 'atk', fx: [['dmg', 12]] },
             rally: { n: '手下を呼ぶ', it: 'buff', fx: [['summon', 'goblin', 3], ['self', 'str', 1]] },
             horn: { n: '角笛', it: 'atkdebuff', fx: [['dmg', 7], ['apply', 'weak', 1]] } },
    pattern: ['slash', 'rally', 'horn', 'slash', 'rally'] });
  e('queenspider', { name: '女王蜘蛛', hp: [108, 108], spr: 'spider', pal: 'queen', crown: true, boss: true, scale: 1.7,
    init: { thorns: 3 },
    moves: { venom: { n: '猛毒の牙', it: 'atkdebuff', fx: [['dmg', 7], ['apply', 'poison', 3]] },
             web: { n: '大蜘蛛の巣', it: 'defbuff', fx: [['block', 12], ['apply', 'weak', 2]] },
             pounce: { n: '飛びかかり', it: 'atk', fx: [['dmg', 17]] } },
    pattern: ['venom', 'web', 'pounce'] });
  e('vampirelord', { name: '吸血公', hp: [160, 160], spr: 'mage', pal: 'vlord', crown: true, boss: true, scale: 1.7,
    init: { ritual: 1 },
    moves: { bite: { n: '吸血', it: 'atk', fx: [['drain', 11]] },
             swarm: { n: 'コウモリの群れ', it: 'atk', fx: [['dmg', 4, 3]] },
             mist: { n: '霧化', it: 'defbuff', fx: [['block', 15], ['apply', 'vuln', 1]] } },
    pattern: ['bite', 'swarm', 'mist'] });
  e('harpyqueen', { name: 'ハーピーの女王', hp: [128, 128], spr: 'harpy', pal: 'hqueen', crown: true, boss: true, leader: true, scale: 1.6,
    moves: { gale: { n: '暴風', it: 'atkdebuff', fx: [['dmg', 6, 2], ['add', 'dazed', 1]] },
             call: { n: '群れを呼ぶ', it: 'buff', fx: [['summon', 'harpy', 3], ['block', 8]] },
             talon: { n: '鉤爪', it: 'atk', fx: [['dmg', 16]] } },
    pattern: ['gale', 'call', 'talon'] });
  e('blackdragon', { name: '黒竜', hp: [225, 225], spr: 'dragon', pal: 'blackdragon', crown: true, boss: true, scale: 2.0,
    init: { artifact: 2 },
    moves: { inferno: { n: '黒炎', it: 'atkdebuff', fx: [['dmg', 10], ['apply', 'burn', 4]] },
             tail: { n: '尾撃', it: 'atk', fx: [['dmg', 8, 2]] },
             roar: { n: '竜の咆哮', it: 'defbuff', fx: [['block', 20], ['self', 'str', 2]] },
             crush: { n: '滅びの爪', it: 'atk', fx: [['dmg', 28]] } },
    pattern: ['inferno', 'tail', 'roar', 'crush'] });
  e('shade', { name: '影', hp: [14, 16], spr: 'ghost', pal: 'shade',
    moves: { touch: { n: '影の手', it: 'atk', fx: [['dmg', 6]] },
             curse: { n: '呪い', it: 'atkdebuff', fx: [['dmg', 3], ['apply', 'weak', 1]] } },
    weights: { touch: 2, curse: 1 } });
  e('shadowking', { name: '影の王', hp: [185, 185], spr: 'knight', pal: 'dark', crown: true, boss: true, leader: true, scale: 1.9,
    init: { ritual: 1 },
    moves: { summon: { n: '影を呼ぶ', it: 'buff', fx: [['summon', 'shade', 3], ['summon', 'shade', 3]] },
             blade: { n: '冥剣', it: 'atk', fx: [['dmg', 17]] },
             eclipse: { n: '日蝕', it: 'atkdebuff', fx: [['dmg', 7, 2], ['apply', 'vuln', 1]] } },
    pattern: ['summon', 'blade', 'eclipse', 'blade'] });

  FD.ENCOUNTERS = {
    1: {
      weak: [['slime'], ['goblin', 'goblin'], ['bat', 'bat', 'bat'], ['wolf'], ['spider']],
      strong: [['spider', 'goblin'], ['spider', 'spider'], ['slime', 'goblin'], ['shroom', 'bat'], ['wolf', 'wolf'], ['bandit', 'goblin'], ['shroom', 'slime'], ['slime', 'slime'], ['bandit', 'bat']],
      elite: [['orc'], ['gslime'], ['treant']],
      boss: [['slimeking'], ['wyrmling'], ['goblinchief', 'goblin'], ['queenspider']],
    },
    2: {
      weak: [['skeleton'], ['cultist'], ['harpy', 'harpy'], ['mimic']],
      strong: [['witch', 'skeleton'], ['witch', 'harpy'], ['skeleton', 'skeleton'], ['golem'], ['snake', 'harpy'], ['cultist', 'skeleton'], ['snake'], ['golem', 'harpy'], ['wraith', 'skeleton'], ['wraith', 'wraith']],
      elite: [['minotaur'], ['vampire']],
      boss: [['lich'], ['golemking'], ['vampirelord'], ['harpyqueen', 'harpy', 'harpy']],
    },
    3: {
      weak: [['gargoyle'], ['imp', 'imp'], ['eye'], ['salamander']],
      strong: [['salamander', 'imp'], ['witch', 'gargoyle'], ['darkknight'], ['wyvern'], ['gargoyle', 'imp'], ['eye', 'imp'], ['darkknight', 'gargoyle'], ['wyvern', 'imp']],
      elite: [['hydra'], ['irongiant']],
      boss: [['demonlord'], ['blackdragon'], ['shadowking', 'shade']],
    },
  };
  FD.ACT_NAMES = { 1: '囁きの森', 2: '骸の古城', 3: '魔王城' };
})();

// ===== 敵の特性（登場時から付いている強化。二つ名が付く） =====
(function () {
  'use strict';
  const T = FD.TRAITS = {
    fierce: { n: '凶暴', pre: '凶暴な', d: '筋力を持って登場', apply: (e, a) => { e.st.str = (e.st.str || 0) + 1 + a; } },
    tough:  { n: '屈強', pre: '屈強な', d: '最大HP+25%', apply: e => { e.hp = e.maxHp = Math.round(e.maxHp * 1.25); } },
    iron:   { n: '鉄皮', pre: '鉄皮の', d: '毎ターンブロックを得る', apply: (e, a) => { e.st.metal = (e.st.metal || 0) + 2 + a; } },
    thorny: { n: '棘', pre: '棘の', d: 'アタックを受けると反撃', apply: (e, a) => { e.st.thorns = (e.st.thorns || 0) + 1 + a; } },
    warded: { n: '結界', pre: '結界の', d: 'デバフを2回無効化', apply: e => { e.st.artifact = (e.st.artifact || 0) + 2; } },
    mend:   { n: '再生', pre: '再生する', d: '毎ターンHP回復', apply: (e, a) => { e.st.mend = (e.st.mend || 0) + 1 + a * 2; } },
    fury:   { n: '激昂', pre: '激昂する', d: 'HPダメージを受けると筋力+1（1ターン3回まで）', apply: e => { e.st.fury = 1; } },
    leech:  { n: '吸血', pre: '吸血の', d: '与えたダメージの半分を回復', apply: e => { e.st.leech = 1; } },
    fang:   { n: '毒牙', pre: '毒牙の', d: '攻撃が当たると毒', apply: (e, a) => { e.st.fang = a >= 3 ? 2 : 1; } },
    haste:  { n: '加速', pre: '加速する', d: '毎ターン筋力+1', apply: e => { e.st.ritual = (e.st.ritual || 0) + 1; } },
    hex:    { n: '呪詛', pre: '呪詛の', d: '倒すと山札に「傷」が入る', apply: e => { e.st.hex = 1; } },
  };
  // 攻撃しない敵（召喚役など）には意味のない特性を除く
  const atkOnly = ['leech', 'fang', 'fierce', 'haste'];
  FD.traitChance = function (kind, act, asc) {
    if (kind === 'elite') return 1;
    if (kind === 'boss') return asc >= 4 ? 1 : 0;
    return Math.min(0.9, [0, 0.15, 0.3, 0.45][act] + (asc >= 1 ? 0.15 : 0) + 0.05 * asc);
  };
  FD.rollTraits = function (e, kind) {
    const S = FD.S;
    if (!S) return;
    if (FD.R() >= FD.traitChance(kind, S.act, S.asc)) return;
    const n = kind === 'elite' && S.asc >= 3 ? 2 : 1;
    const d = FD.ENEMIES[e.id];
    const canAtk = Object.values(d.moves).some(m => m.fx.some(f => f[0] === 'dmg' || f[0] === 'drain'));
    let pool = Object.keys(T).filter(k => canAtk || !atkOnly.includes(k));
    e.traits = [];
    for (let i = 0; i < n && pool.length; i++) {
      const k = pool[Math.floor(FD.R() * pool.length)];
      pool = pool.filter(x => x !== k);
      e.traits.push(k);
      T[k].apply(e, S.act);
    }
    e.name = T[e.traits[0]].pre + e.name;
  };
})();
