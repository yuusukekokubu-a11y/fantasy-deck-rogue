// 自動プレイ用のAI（シミュレーションとブラウザテストの両方で使う考え方）
// 1手先を実際に試して評価値が一番高いカードを使う貪欲法
(function () {
  const AI = {};
  const PW = { barricade: 12, demon: 18, firePow: 10, noxious: 10, blades: 8, mana: 14, wisdom: 9, afterImage: 8, accuracy: 8, metal: 4, thorns: 2.5, str: 5, dex: 4, regen: 1.5 };

  function evalState(S) {
    const C = S.combat;
    if (!C) return 0;
    if (C.over === 'win') return 100000 + S.hp * 10;
    if (C.over === 'lose' || S.hp <= 0) return -100000;
    const p = C.player;
    const hpW = 1.2 + 1.5 * (1 - S.hp / S.maxHp);
    let v = S.hp * hpW * 1.0;
    let incoming = 0;
    const alive = C.enemies.filter(e => !e.dead);
    const turnsLeft = Math.min(6, Math.max(1.5, alive.reduce((a, e) => a + e.hp, 0) / 15));
    for (const e of alive) {
      const ii = FD.intentInfo.call(null, e);
      if (ii && ii.dmg !== null) incoming += ii.dmg * ii.hits;
      let eh = e.hp + e.block * 0.6;
      // 毒・火傷の見込みダメージ
      if (e.st.poison) eh -= Math.min(e.hp, e.st.poison * Math.min(e.st.poison, 4) * 0.7);
      if (e.st.burn) eh -= Math.min(e.hp, e.st.burn * 2.2);
      if (e.st.vuln) eh -= 3 * Math.min(2, e.st.vuln);
      if (e.st.weak) eh -= 1.5 * Math.min(2, e.st.weak);
      v -= Math.max(0, eh) * 1.0 + 10;
      v -= (e.st.str || 0) * 3;
      if (e.st.phase2) v -= 40; // 覚醒前は「まだ覚醒が残っている」ぶん不利とみなす（覚醒を恐れて攻撃をやめないように）
    }
    if (p.st.poison) incoming += p.st.poison;
    const unblocked = Math.max(0, incoming - p.block);
    v -= unblocked * hpW;
    if (p.st.barricade) v += Math.min(p.block, 30) * 0.3;
    for (const k in PW) if (p.st[k]) v += PW[k] * p.st[k] * (k === 'str' || k === 'dex' || k === 'metal' || k === 'thorns' ? turnsLeft / 3 : turnsLeft / 3);
    if (p.st.vuln) v -= 2 * p.st.vuln;
    if (p.st.weak) v -= 2 * p.st.weak;
    v += C.hand.length * 1.5 + C.energy * 0.2;
    return v;
  }
  AI.evalState = evalState;

  // 1枚選ぶ。使うべきカードがなければ null
  AI.chooseCard = function () {
    const base = JSON.stringify(FD.S);
    const cur = evalState(FD.S);
    let best = null, bestV = cur + 0.5;
    const hand = FD.C.hand;
    for (let i = 0; i < hand.length; i++) {
      if (!FD.canPlay(i).ok) continue;
      const tgts = FD.needsTarget(hand[i]) ? FD.C.enemies.map((e, j) => e.dead ? -1 : j).filter(j => j >= 0) : [0];
      for (const t of tgts) {
        FD.S = JSON.parse(base); FD.C = FD.S.combat;
        FD.playCard(i, t);
        const v = evalState(FD.S);
        if (v > bestV) { bestV = v; best = { i, t }; }
        FD.S = JSON.parse(base); FD.C = FD.S.combat;
      }
    }
    FD.S = JSON.parse(base); FD.C = FD.S.combat;
    return best;
  };

  AI.playTurn = function () {
    let guard = 0;
    while (FD.C && !FD.C.over && FD.C.phase === 'player' && guard++ < 30) {
      if (FD.canUlt()) { FD.useUlt(); continue; }
      if (AI.usePotions()) continue;
      const ch = AI.chooseCard();
      if (!ch) break;
      FD.playCard(ch.i, ch.t);
    }
    if (FD.C && !FD.C.over) { FD.endPlayerTurn(); if (!FD.C.over) FD.runEnemyTurn(); }
  };

  // ポーション：エリート・ボス戦は惜しまず、通常戦はピンチの時だけ使う
  AI.usePotions = function () {
    const S = FD.S, C = FD.C;
    if (!S.potions || !S.potions.length) return false;
    const danger = S.hp < S.maxHp * 0.35;
    if (C.kind === 'normal' && !danger) return false;
    for (let i = 0; i < S.potions.length; i++) {
      const d = FD.POTIONS[S.potions[i]];
      if (d.id === 'heal' && S.hp > S.maxHp * 0.6) continue;
      const alive = FD.alive(); if (!alive.length) return false;
      const t = alive.reduce((a, b) => (a.hp < b.hp ? a : b));
      if (FD.usePotion(i, C.enemies.indexOf(t))) return true;
    }
    return false;
  };

  // ===== 戦闘外の判断 =====
  const PREF = {
    k_inflame: 8, k_demon: 9, k_heavy: 6, k_shrug: 6, k_metal: 7, k_whirl: 6, k_holy: 8, k_cleave: 5, k_imperv: 6, k_barricade: 5, k_twin: 4, k_wall: 5,
    m_firepow: 8, m_wisdom: 8, m_fount: 8, m_firestorm: 7, m_meteor: 8, m_chain: 5, m_icelance: 6, m_thunder: 7, m_sand: 6, m_missile: 5, m_detonate: 5, m_inferno: 5,
    r_noxious: 8, r_accuracy: 8, r_bladerain: 7, r_catalyst: 6, r_fog: 6, r_plague: 8, r_footwork: 7, r_afterimage: 7, r_bladestorm: 6, r_smoke: 7, r_deadly: 5,
    p_devotion: 8, p_haloP: 7, p_consecrate: 7, p_miracle: 6, p_saint: 8, p_doom: 7, p_judge: 6, p_wrath: 6, p_chant: 5, p_release: 5, p_martyr: 5,
    k_rupture: 6, k_juggernaut: 7, k_limit: 6, k_heavyblade: 6, k_hemo: 6, k_flamewall: 6, k_offering: 6,
    m_combust: 7, m_phoenix: 7, m_glacier: 6, m_archmage: 8, m_beam: 6, m_drain: 5,
    r_venomcoat: 6, r_poisonbomb: 7, r_assassinate: 6, r_adrenaline: 6, r_caltrops: 5, r_shadowstep: 5,
    p_grace: 6, p_radiance: 6, p_revelation: 6, p_cross: 5, p_nova: 5,
    k_crush: 5, r_pierce: 4, p_exorcise: 5, m_dispel: 3,
    k_axe: 4, k_rally: 6, k_execute: 6, m_rune: 6, m_tome: 5, r_toxicrain: 6, r_secret: 6, r_moonblade: 4, p_sigil: 6, p_scripture: 6, p_holyaxe: 4,
    n_hero: 7, n_slayer: 5, n_flash: 4,
  };
  AI.cardScore = function (id) {
    const d = FD.CARDS[id];
    const r = { common: 3, uncommon: 4.5, rare: 6 }[d.rar] || 2;
    return (PREF[id] || r) + (FD.S.deck.length > 22 ? -3 : 0);
  };
  AI.pickReward = function () {
    const R = FD.S.reward;
    FD.takeGold();
    if (R.relic) FD.takeRewardRelic();
    if (R.potion) FD.takeRewardPotion();
    if (!R.bossDone) FD.takeBossRelic(0);
    if (!R.cardsDone) {
      let bi = -1, bs = 3.5;
      R.cards.forEach((c, i) => { const s = AI.cardScore(c.id) + (c.up ? 1 : 0); if (s > bs) { bs = s; bi = i; } });
      FD.takeCard(bi);
    }
    FD.leaveReward();
  };
  AI.pickNode = function () {
    const S = FD.S, av = FD.availableNodes();
    const hpR = S.hp / S.maxHp;
    const w = hpR > 0.65 ? { elite: 4, fight: 3, event: 2.5, shop: S.gold > 140 ? 4 : 1, rest: 1, treasure: 5, boss: 9 }
      : hpR > 0.4 ? { elite: 0.5, fight: 2, event: 3, shop: S.gold > 140 ? 3 : 1, rest: 4, treasure: 5, boss: 9 }
        : { elite: 0.1, fight: 1, event: 3, shop: 2, rest: 6, treasure: 5, boss: 9 };
    let best = av[0], bv = -1;
    for (const n of av) { const v = w[n.t] + Math.random(); if (v > bv) { bv = v; best = n; } }
    FD.enterNode(best.r, best.c);
  };
  AI.doSelect = function () {
    const S = FD.S, list = FD.selectable();
    if (!list.length) { FD.selectCard(null); return; }
    let pick;
    if (S.select.kind === 'remove') {
      pick = list.find(c => FD.CARDS[c.id].cls === 'curse') || list.find(c => /strike|stab|bolt/.test(c.id)) || list.find(c => /defend|dodge|ward/.test(c.id)) || list[0];
    } else {
      pick = list.slice().sort((a, b) => AI.cardScore(b.id) - AI.cardScore(a.id))[0];
    }
    FD.selectCard(pick.uid);
  };
  AI.doRest = function () {
    const S = FD.S;
    if (S.hp / S.maxHp < 0.6 && FD.restHealAmount() > 0) FD.rest();
    else { FD.restUpgradeStart(); AI.doSelect(); }
    FD.leaveRoom();
  };
  AI.doShop = function () {
    const S = FD.S, sh = S.shop;
    if (!sh.removed && S.gold >= sh.removePrice) { FD.shopRemoveStart(); AI.doSelect(); }
    sh.relics.forEach((r, i) => { if (S.gold >= r.price) FD.buyRelic(i); });
    (sh.potions || []).forEach((p, i) => { if (S.gold >= p.price + 60) FD.buyPotion(i); });
    sh.cards.map((c, i) => [AI.cardScore(c.id), i]).sort((a, b) => b[0] - a[0]).forEach(([s, i]) => { if (s >= 6 && S.gold >= sh.cards[i].price) FD.buyCard(i); });
    FD.leaveRoom();
  };
  AI.doEvent = function () {
    const S = FD.S;
    const ch = FD.eventChoices();
    let i = 0;
    if (S.hp / S.maxHp < 0.4 && ch.length > 1) i = ch.length - 1;
    if (!ch[i].enabled) i = ch.findIndex(c => c.enabled);
    FD.chooseEvent(i);
    if (S.select) AI.doSelect();
    if (S.screen === 'event') FD.leaveRoom();
  };

  // 1周を最後まで自動プレイ
  AI.playRun = function (charId, asc, seed) {
    FD.newRun(charId, asc, seed);
    let guard = 0;
    while (FD.S.screen !== 'result' && guard++ < 5000) {
      const S = FD.S;
      switch (S.screen) {
        case 'map': AI.pickNode(); break;
        case 'combat': AI.playTurn(); if (FD.C && FD.C.turn > 60) FD.C.over = 'lose'; if (FD.C && FD.C.over) FD.finishCombat(); break;
        case 'reward': AI.pickReward(); break;
        case 'rest': AI.doRest(); break;
        case 'shop': AI.doShop(); break;
        case 'treasure': FD.openTreasure(); FD.leaveRoom(); break;
        case 'event': AI.doEvent(); break;
        default: throw new Error('unknown screen ' + S.screen);
      }
    }
    return FD.S;
  };
  globalThis.FDAI = AI;
})();
