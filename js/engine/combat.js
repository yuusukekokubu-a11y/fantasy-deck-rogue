// 戦闘エンジン（DOM非依存）
(function () {
  'use strict';
  const CARDS = FD.CARDS;

  function fx(ev) { if (FD.C) FD.C.fx.push(ev); }
  FD.fx = fx;
  function tid(t) { return t.isPlayer ? 'p' : FD.C.enemies.indexOf(t); }
  FD.tid = tid;
  function hpOf(t) { return t.isPlayer ? FD.S.hp : t.hp; }
  function setHp(t, v) { if (t.isPlayer) FD.S.hp = v; else t.hp = v; }
  FD.alive = () => FD.C.enemies.filter(e => !e.dead);
  FD.randomEnemy = () => { const a = FD.alive(); return a.length ? FD.pick(a) : null; };

  // ===== 状態 =====
  FD.addSt = function (t, st, n) {
    t.st[st] = (t.st[st] || 0) + n;
    if (t.st[st] === 0) delete t.st[st];
    fx({ t: 'st', tgt: tid(t), st, n });
  };
  FD.applySt = function (t, st, n) { // デバフは結界で無効化
    if (t.dead) return;
    if (FD.DEBUFFS.includes(st) && t.st.artifact) {
      t.st.artifact--; if (!t.st.artifact) delete t.st.artifact;
      fx({ t: 'msg', tgt: tid(t), text: '結界で無効化' });
      return;
    }
    FD.addSt(t, st, n);
  };

  // ===== ダメージ =====
  FD.calcAttack = function (src, t, base, isShiv) {
    let d = base;
    if (src) {
      if (src.dmgMul) d = Math.round(d * src.dmgMul);
      d += (src.st.str || 0) + (src.dmgPlus || 0);
      if (isShiv) d += (src.st.accuracy || 0);
      if (src.st.weak) d = Math.floor(d * 0.75);
    }
    if (t && t.st.vuln) d = Math.floor(d * 1.5);
    if (t && t.st.burn) d += t.st.burn; // 火傷：1ヒットごとに追加ダメージ
    return Math.max(0, d);
  };
  // src が null ならアタックでない（毒・棘・レリックなど）
  FD.dealDamage = function (src, t, amount, isAttack) {
    if (t.dead || FD.C.over) return 0;
    let dmg = amount, blocked = 0;
    if (t.block > 0) { blocked = Math.min(t.block, dmg); t.block -= blocked; dmg -= blocked; }
    const before = hpOf(t);
    setHp(t, Math.max(0, before - dmg));
    fx({ t: 'dmg', tgt: tid(t), n: dmg, blocked, hp: hpOf(t), block: t.block });
    if (t.isPlayer) {
      FD.C.dmgTaken = (FD.C.dmgTaken || 0) + dmg;
      if (isAttack && dmg > 0) FD.addGauge(1);
      if (!FD.C.angelUsed && FD.hasRelic('angel') && FD.S.hp > 0 && FD.S.hp < FD.S.maxHp / 2) {
        FD.C.angelUsed = true; FD.healPlayer(12); fx({ t: 'msg', tgt: 'p', text: '守護天使！' });
      }
    } else {
      FD.S.stats.dmg += dmg;
    }
    if (isAttack && src && src.isPlayer && src.st.envenom && dmg > 0 && !t.dead) FD.applySt(t, 'poison', src.st.envenom);
    if (isAttack && src && t.st.thorns && !src.dead) FD.dealDamage(null, src, t.st.thorns, false);
    if (isAttack && src && !src.isPlayer && t.isPlayer && t.st.chillAura && !src.dead) FD.applySt(src, 'weak', t.st.chillAura);
    // 敵の特性
    if (isAttack && src && !src.isPlayer && t.isPlayer && dmg > 0 && !src.dead) {
      if (src.st.leech) { const h = Math.min(Math.ceil(dmg / 2), src.maxHp - src.hp); if (h > 0) { src.hp += h; fx({ t: 'heal', tgt: tid(src), n: h, hp: src.hp }); } }
      if (src.st.fang) FD.applySt(t, 'poison', src.st.fang);
    }
    if (isAttack && !t.isPlayer && t.st.fury && dmg > 0 && hpOf(t) > 0 && (t.furyN || 0) < 3) { t.furyN = (t.furyN || 0) + 1; FD.addSt(t, 'str', t.st.fury); }
    if (hpOf(t) <= 0) onDeath(t);
    else if (!t.isPlayer && t.st.phase2 && t.hp <= t.maxHp / 2) phase2(t);
    return dmg;
  };
  function onDeath(t) {
    if (t.isPlayer) {
      if (FD.hasRelic('phoenix') && !FD.S.phoenixUsed) {
        FD.S.phoenixUsed = true;
        FD.S.hp = Math.floor(FD.S.maxHp / 2);
        FD.S.relics = FD.S.relics.filter(r => r !== 'phoenix');
        fx({ t: 'msg', tgt: 'p', text: '不死鳥の羽で復活！' });
        fx({ t: 'heal', tgt: 'p', n: FD.S.hp, hp: FD.S.hp });
        return;
      }
      FD.C.over = 'lose';
      return;
    }
    t.dead = true; t.block = 0;
    fx({ t: 'die', tgt: tid(t) });
    if (t.st.hex) { addCardTo('wound', 1, 'discard'); fx({ t: 'msg', tgt: 'p', text: '呪詛：傷×1', col: '#c0a0e0' }); }
    FD.S.stats.kills++;
    // 首領を倒すと手下は逃げ出す
    if (FD.ENEMIES[t.id].leader) FD.alive().forEach(e => { e.dead = true; e.gone = true; fx({ t: 'die', tgt: tid(e) }); fx({ t: 'msg', tgt: tid(e), text: '逃げ出した' }); });
    FD.S.relics.forEach(id => FD.RELICS[id].kill && FD.RELICS[id].kill(t));
    if (FD.alive().length === 0) FD.C.over = 'win';
  }
  function phase2(e) {
    const p2 = FD.ENEMIES[e.id].phase2;
    delete e.st.phase2;
    FD.DEBUFFS.forEach(d => delete e.st[d]);
    for (const k in p2.st) FD.addSt(e, k, p2.st[k]);
    e.pat = p2.pattern; e.pi = 0; e.phase = 2;
    fx({ t: 'msg', tgt: tid(e), text: p2.msg, big: true });
    chooseIntent(e);
  }

  FD.healPlayer = function (n) {
    const before = FD.S.hp;
    FD.S.hp = Math.min(FD.S.maxHp, FD.S.hp + n);
    if (FD.C) fx({ t: 'heal', tgt: 'p', n: FD.S.hp - before, hp: FD.S.hp });
    const C = FD.C;
    if (C && !C.over && C.player.st.radiance && FD.S.hp > before) FD.alive().forEach(e => FD.dealDamage(null, e, C.player.st.radiance, false));
  };
  function gainBlock(t, n, fromCard) {
    let b = n + (fromCard ? (t.st.dex || 0) : 0);
    b = Math.max(0, b);
    t.block += b;
    fx({ t: 'block', tgt: tid(t), n: b, block: t.block });
    if (t.isPlayer && t.st.juggernaut && b > 0 && !FD.C.over) { const e = FD.randomEnemy(); if (e) FD.dealDamage(null, e, t.st.juggernaut, false); }
  }
  FD.gainBlock = gainBlock;

  // ===== カード移動 =====
  function mkCard(id, up) { return { id, up: up ? 1 : 0, uid: FD.uid() }; }
  FD.drawCards = function (n) {
    const C = FD.C;
    for (let i = 0; i < n; i++) {
      if (C.draw.length === 0) {
        if (C.discard.length === 0) return;
        C.draw = FD.shuffle(C.discard); C.discard = [];
        fx({ t: 'shuffle' });
      }
      const c = C.draw.pop();
      if (C.hand.length >= 10) { C.discard.push(c); continue; }
      C.hand.push(c);
    }
  };
  FD.addToHand = function (id, n, up) {
    for (let i = 0; i < n; i++) {
      const c = mkCard(id, up);
      if (FD.C.hand.length >= 10) FD.C.discard.push(c); else FD.C.hand.push(c);
    }
  };
  function addCardTo(id, n, where) {
    for (let i = 0; i < n; i++) {
      const c = mkCard(id, false);
      if (where === 'draw') FD.C.draw.splice(Math.floor(FD.R() * (FD.C.draw.length + 1)), 0, c);
      else FD.C.discard.push(c);
    }
  }

  // ===== 敵 =====
  function makeEnemy(id) {
    const d = FD.ENEMIES[id], S = FD.S;
    let hp = FD.ri(d.hp[0], d.hp[1]);
    let dmgPlus = 0;
    // 奥義ゲージ導入に合わせ、第2幕以降の敵を少しだけ硬くする
    hp = Math.round(hp * ([1, 1.05, 1.18, 1.28][S.act] || 1));
    // 幕の後半ほど通常敵・エリートが少し硬い
    if (!d.boss && S.pos && typeof S.pos.r === 'number') hp = Math.round(hp * (1 + 0.025 * S.pos.r));
    if (d.elite && S.asc >= 1) hp = Math.round(hp * 1.2);
    if (!d.elite && !d.boss && S.asc >= 2) { hp = Math.round(hp * 1.1); dmgPlus = 1; }
    if (d.boss && S.asc >= 4) { hp = Math.round(hp * 1.15); dmgPlus = 2; }
    if (d.elite && S.asc >= 5) dmgPlus = 2;
    // 敵の攻撃力：第2幕+10%、第3幕+20%
    const dmgMul = [1, 1, 1.1, 1.2][S.act] || 1;
    const e = { id, name: d.name, hp, maxHp: hp, block: 0, st: Object.assign({}, d.init || {}), dmgPlus, dmgMul,
      pat: d.pattern || null, pi: 0, hist: [], intent: null, dead: false };
    if (d.pattern) e.pi = d.loopFrom === undefined && !d.boss && !d.elite ? Math.floor(FD.R() * d.pattern.length) : 0;
    return e;
  }
  function chooseIntent(e) {
    const d = FD.ENEMIES[e.id];
    let mv;
    if (e.pat) {
      mv = e.pat[e.pi % e.pat.length];
      e.pi++;
      if (d.loopFrom !== undefined && e.pi >= e.pat.length && e.phase !== 2) e.pi = d.loopFrom;
    } else {
      const w = Object.assign({}, d.weights);
      const h = e.hist;
      if (h.length >= 2 && h[h.length - 1] === h[h.length - 2] && Object.keys(w).length > 1) delete w[h[h.length - 1]];
      mv = FD.wpick(w);
    }
    e.hist.push(mv); if (e.hist.length > 4) e.hist.shift();
    e.intent = mv;
  }
  FD.chooseIntent = chooseIntent;
  // 表示用のインテント情報
  FD.intentInfo = function (e) {
    const d = FD.ENEMIES[e.id];
    const m = d.moves[e.intent];
    if (!m) return null;
    let dmg = null, hits = 0;
    for (const f of m.fx) {
      if (f[0] === 'dmg' || f[0] === 'drain') { dmg = FD.calcAttack(e, FD.C.player, f[1]); hits = f[2] || 1; }
    }
    return { name: m.n, it: m.it, dmg, hits };
  };

  // ===== 戦闘開始 =====
  FD.startCombat = function (encIds, kind) {
    const S = FD.S;
    const C = FD.C = S.combat = {
      kind, turn: 0, energy: 0, fx: [], over: false, phase: 'player', eidx: 0,
      player: { isPlayer: true, block: 0, st: {}, gauge: 0 },
      enemies: encIds.map(id => { const e = makeEnemy(id); FD.rollTraits(e, kind); return e; }),
      draw: [], hand: [], discard: [], exhaust: [],
      attacksThisTurn: 0, cardsThisTurn: 0, drawBonus1: 0, energyBonus1: 0,
    };
    S.screen = 'combat';
    const deck = FD.shuffle(S.deck.map(c => Object.assign({}, c)));
    // 天賦は山札の上へ
    const innate = deck.filter(c => FD.cardDef(c).innate);
    C.draw = deck.filter(c => !FD.cardDef(c).innate).concat(innate);
    C.drawBonus1 += Math.max(0, innate.length - 5);
    C.enemies.forEach(chooseIntent);
    S.relics.forEach(id => FD.RELICS[id].combatStart && FD.RELICS[id].combatStart());
    if (S.nextGaugeFull) { S.nextGaugeFull = false; FD.addGauge(FD.GAUGE_MAX); }
    FD.startPlayerTurn();
  };

  FD.startPlayerTurn = function () {
    const C = FD.C, p = C.player, S = FD.S;
    C.turn++;
    C.phase = 'player';
    C.attacksThisTurn = 0; C.cardsThisTurn = 0;
    // ブロックは毎ターン消える（1ターン目はレリックで得たぶんを残す・不屈なら残る）
    if (!p.st.barricade && C.turn > 1 && p.block) { p.block = 0; fx({ t: 'block', tgt: 'p', n: 0, block: 0 }); }
    // 毒・火傷
    tickDots(p);
    if (C.over) return;
    C.energy = 3 + FD.relicSum('energy') + (p.st.mana || 0) + (C.turn === 1 ? C.energyBonus1 : 0);
    if (p.st.demon) FD.addSt(p, 'str', p.st.demon);
    if (p.st.firePow) FD.alive().forEach(e => FD.applySt(e, 'burn', p.st.firePow));
    if (p.st.noxious) FD.alive().forEach(e => FD.applySt(e, 'poison', p.st.noxious));
    if (p.st.blades) FD.addToHand('shiv', p.st.blades, false);
    if (p.st.devotion) FD.addGauge(p.st.devotion);
    S.relics.forEach(id => FD.RELICS[id].turnStart && FD.RELICS[id].turnStart());
    if (C.over) return;
    const n = Math.max(0, 5 + FD.relicSum('drawMod') + (p.st.wisdom || 0) + (C.turn === 1 ? C.drawBonus1 : 0));
    FD.drawCards(n);
  };

  function tickDots(t) {
    if (t.st.poison) {
      const n = t.st.poison;
      fx({ t: 'msg', tgt: tid(t), text: '毒', col: '#6ed14a' });
      hpLoss(t, n);
      if (t.st.poison) { t.st.poison--; if (!t.st.poison) delete t.st.poison; }
    }
    // 火傷はダメージを与えず、ターン開始時に半減するだけ（効果は被弾時の追加ダメージ）
    if (!t.dead && !FD.C.over && t.st.burn) {
      t.st.burn = Math.floor(t.st.burn / 2); if (!t.st.burn) delete t.st.burn;
    }
  }
  // ブロックを無視するHP減少
  function hpLoss(t, n) {
    if (t.dead || FD.C.over) return;
    setHp(t, Math.max(0, hpOf(t) - n));
    fx({ t: 'dmg', tgt: tid(t), n, blocked: 0, hp: hpOf(t), block: t.block });
    if (!t.isPlayer) FD.S.stats.dmg += n;
    if (hpOf(t) <= 0) onDeath(t);
    else if (!t.isPlayer && t.st.phase2 && t.hp <= t.maxHp / 2) phase2(t);
    else if (t.isPlayer && !FD.C.angelUsed && FD.hasRelic('angel') && FD.S.hp < FD.S.maxHp / 2) {
      FD.C.angelUsed = true; FD.healPlayer(12);
    }
  }
  FD.hpLoss = hpLoss;

  // ===== カード使用 =====
  FD.cardCost = function (card) {
    const d = FD.cardDef(card);
    return d.cost;
  };
  FD.canPlay = function (i) {
    const C = FD.C, card = C.hand[i];
    if (!card || C.phase !== 'player' || C.over) return { ok: false, why: '' };
    const d = FD.cardDef(card);
    if (d.unplayable || d.cost === -2) return { ok: false, why: 'このカードは使えない' };
    if (d.cost > C.energy) return { ok: false, why: 'エネルギーが足りない' };
    return { ok: true };
  };
  FD.needsTarget = function (card) {
    const d = FD.cardDef(card);
    return d.tgt === 'enemy';
  };

  // カード・奥義・ポーションの効果を解決する
  FD.resolveFx = function (d, target, xVal, isShiv) {
    const C = FD.C, S = FD.S, p = C.player;
    const targets = () => d.tgt === 'all' ? FD.alive() : (target && !target.dead ? [target] : []);
    for (const f of d.fx) {
      if (C.over) break;
      const [op, a, b, c] = f;
      switch (op) {
        case 'dmg': {
          const hits = b === 'X' ? xVal : (b || 1);
          for (let h = 0; h < hits; h++) {
            if (d.tgt === 'rand') { const t = FD.randomEnemy(); if (t) FD.dealDamage(p, t, FD.calcAttack(p, t, a, isShiv), true); }
            else for (const t of targets()) {
              FD.dealDamage(p, t, FD.calcAttack(p, t, a, isShiv), true);
              if (isShiv && p.st.venomShiv && !t.dead) FD.applySt(t, 'poison', p.st.venomShiv);
            }
            if (C.over) break;
          }
          break;
        }
        case 'block': gainBlock(p, a, true); break;
        case 'draw': FD.drawCards(a); break;
        case 'energy': C.energy += a; fx({ t: 'energy', n: a }); break;
        case 'apply': for (const t of targets()) FD.applySt(t, a, b); break;
        case 'self': FD.addSt(p, a, b); break;
        case 'heal': FD.healPlayer(a); break;
        case 'loseHp': hpLoss(p, a); if (p.st.rupture && !C.over) FD.addSt(p, 'str', p.st.rupture); break;
        case 'add': FD.addToHand(a, b, !!c); break;
        case 'gold': if (!FD.hasRelic('scales')) { S.gold += a; fx({ t: 'gold', n: a }); } break;
        case 'gauge': FD.addGauge(a); break;
        case 'cleanse': FD.DEBUFFS.forEach(k => delete p.st[k]); fx({ t: 'msg', tgt: 'p', text: '浄化' }); break;
        case 'special': special(a, b, target, p); break;
      }
    }
  };

  // ===== 奥義ゲージ =====
  FD.GAUGE_MAX = 15;
  FD.addGauge = function (n) {
    const p = FD.C.player;
    const before = p.gauge || 0;
    p.gauge = Math.min(FD.GAUGE_MAX, before + n);
    if (p.gauge === FD.GAUGE_MAX && before < FD.GAUGE_MAX) fx({ t: 'msg', tgt: 'p', text: '奥義ゲージMAX！' });
  };
  FD.canUlt = function () {
    const C = FD.C;
    return !!C && C.phase === 'player' && !C.over && (C.player.gauge || 0) >= FD.GAUGE_MAX;
  };
  FD.useUlt = function () {
    if (!FD.canUlt()) return false;
    const C = FD.C, u = FD.curUlt();
    C.player.gauge = 0;
    fx({ t: 'ult', name: u.name });
    FD.S.stats.ults = (FD.S.stats.ults || 0) + 1;
    FD.resolveFx(u, null, 0, false);
    if (C.player.st.revelation && !C.over) { delete C.player.st.revelation; fx({ t: 'msg', tgt: 'p', text: '天啓！もう一度', col: '#d0a0ff' }); FD.resolveFx(u, null, 0, false); }
    if (C.player.st.halo && !C.over) { C.energy += C.player.st.halo; fx({ t: 'energy', n: C.player.st.halo }); FD.drawCards(C.player.st.halo); }
    return true;
  };

  // ===== ポーション =====
  FD.potionSlots = function () { return 3 + FD.relicSum('potionSlots') - (FD.S.asc >= 3 ? 1 : 0); };
  FD.gainPotion = function (id) {
    const S = FD.S; S.potions = S.potions || [];
    if (!id || S.potions.length >= FD.potionSlots()) return false;
    S.potions.push(id); return true;
  };
  FD.discardPotion = function (i) { const S = FD.S; if (S.potions && S.potions[i]) S.potions.splice(i, 1); };
  FD.canUsePotion = function (i) {
    const S = FD.S, id = S.potions && S.potions[i];
    if (!id) return false;
    const d = FD.POTIONS[id];
    if (FD.C && !FD.C.over) return FD.C.phase === 'player';
    return !!d.anywhere && !FD.C;
  };
  FD.usePotion = function (i, ti) {
    if (!FD.canUsePotion(i)) return false;
    const S = FD.S, C = FD.C, id = S.potions[i], d = FD.POTIONS[id];
    let target = null;
    if (d.tgt === 'enemy') {
      if (!C) return false;
      target = C.enemies[ti];
      if (!target || target.dead) return false;
    }
    S.potions.splice(i, 1);
    S.stats.potions = (S.stats.potions || 0) + 1;
    if (!C) { d.fx.forEach(f => { if (f[0] === 'heal') FD.healPlayer(f[1]); }); return true; }
    fx({ t: 'potion', name: d.name, col: d.col });
    FD.resolveFx(d, target, 0, false);
    if (FD.hasRelic('alembic')) FD.addGauge(3);
    return true;
  };

  FD.playCard = function (i, ti) {
    const C = FD.C, S = FD.S, p = C.player;
    const chk = FD.canPlay(i);
    if (!chk.ok) return false;
    const card = C.hand[i];
    const d = FD.cardDef(card);
    let target = null;
    if (d.tgt === 'enemy') {
      target = C.enemies[ti];
      if (!target || target.dead) target = FD.alive()[0];
      if (!target) return false;
    }
    let xVal = 0;
    if (d.cost === -1) { xVal = C.energy; C.energy = 0; }
    else C.energy -= d.cost;
    C.hand.splice(i, 1);
    fx({ t: 'play', id: card.id, name: FD.cardName(card), type: d.type });
    S.stats.cards++;
    if (card.id === 'shiv') C.shivs = (C.shivs || 0) + 1;
    FD.resolveFx(d, target, xVal, card.id === 'shiv');
    // 行き先
    if (d.type === 'power') { /* 消える */ }
    else if (d.exhaust) C.exhaust.push(card);
    else C.discard.push(card);

    C.cardsThisTurn++;
    if (d.type === 'attack') C.attacksThisTurn++;
    if (!C.over) FD.addGauge(1 + FD.relicSum('gaugeBonus'));
    if (!C.over) {
      if (p.st.afterImage) gainBlock(p, p.st.afterImage, false);
      if (d.type === 'skill') FD.alive().forEach(e => { if (e.st.enrage) FD.addSt(e, 'str', e.st.enrage); });
      S.relics.forEach(id => FD.RELICS[id].cardPlayed && FD.RELICS[id].cardPlayed(d));
    }
    return true;
  };

  function special(name, n, target, p) {
    const C = FD.C;
    switch (name) {
      case 'bodyslam': if (target) FD.dealDamage(p, target, FD.calcAttack(p, target, p.block), true); break;
      case 'detonate': if (target) {
        const b = target.st.burn || 0;
        FD.dealDamage(p, target, FD.calcAttack(p, target, b * n), true);
        if (!target.dead && target.st.burn) { delete target.st.burn; fx({ t: 'msg', tgt: tid(target), text: '火傷が爆ぜた' }); }
      } break;
      case 'gaugeStrike': if (target) FD.dealDamage(p, target, FD.calcAttack(p, target, n + (p.gauge || 0)), true); break;
      case 'gaugeAll': { const g = p.gauge || 0; FD.alive().forEach(e => FD.dealDamage(p, e, FD.calcAttack(p, e, n + g), true)); } break;
      case 'release': if (target) { const g = p.gauge || 0; p.gauge = 0; FD.dealDamage(p, target, FD.calcAttack(p, target, g * n), true); } break;
      case 'miracle': FD.addGauge(FD.GAUGE_MAX); break;
      case 'doubleStr': if ((p.st.str || 0) > 0) FD.addSt(p, 'str', p.st.str); break;
      case 'heavy': if (target) FD.dealDamage(p, target, FD.calcAttack(p, target, n + (p.st.str || 0) * 2), true); break;
      case 'spread': if (target && target.st.poison) FD.alive().forEach(e => { if (e !== target) FD.applySt(e, 'poison', target.st.poison); }); break;
      case 'knifeTrap': if (target) FD.dealDamage(p, target, FD.calcAttack(p, target, n * (C.shivs || 0)), true); break;
      case 'bane': if (target) FD.dealDamage(p, target, FD.calcAttack(p, target, target.st.poison ? n * 2 : n), true); break;
      case 'fullBonus': if (target) FD.dealDamage(p, target, FD.calcAttack(p, target, (p.gauge || 0) >= FD.GAUGE_MAX ? n * 2 : n), true); break;
      case 'catalyst': if (target && target.st.poison) FD.addSt(target, 'poison', target.st.poison); break;
      case 'inferno': FD.alive().forEach(e => { if (e.st.burn) FD.addSt(e, 'burn', e.st.burn); }); break;
      case 'finisher': if (target) FD.dealDamage(p, target, FD.calcAttack(p, target, n * C.attacksThisTurn), true); break;
      case 'execute': if (target) FD.dealDamage(p, target, FD.calcAttack(p, target, target.st.vuln ? n * 2 : n), true); break;
      case 'doubleBlock': if (p.block > 0) gainBlock(p, p.block, false); break;
      case 'crush': if (target) { if (target.block) { target.block = 0; fx({ t: 'block', tgt: tid(target), n: 0, block: 0 }); fx({ t: 'msg', tgt: tid(target), text: '防御破壊' }); } FD.dealDamage(p, target, FD.calcAttack(p, target, n), true); } break;
      case 'dispel': if (target) {
        ['str', 'metal', 'thorns', 'artifact', 'mend', 'regen', 'fury', 'ritual', 'leech', 'fang', 'enrage'].forEach(k => { if (target.st[k] > 0) delete target.st[k]; });
        fx({ t: 'msg', tgt: tid(target), text: '解呪' }); fx({ t: 'stset', tgt: tid(target) });
      } break;
      case 'pierce': if (target) { const b0 = target.block; target.block = 0; FD.dealDamage(p, target, FD.calcAttack(p, target, n), true); if (!target.dead) target.block = b0; } break;
      case 'exorcise': if (target) FD.dealDamage(p, target, FD.calcAttack(p, target, target.traits && target.traits.length ? n * 2 : n), true); break;
      case 'slayer': if (target) {
        const big = FD.ENEMIES[target.id].elite || FD.ENEMIES[target.id].boss;
        FD.dealDamage(p, target, FD.calcAttack(p, target, big ? n * 2 : n), true);
      } break;
    }
  }

  // ===== ターン終了 =====
  FD.endPlayerTurn = function () {
    const C = FD.C, p = C.player, S = FD.S;
    if (C.phase !== 'player' || C.over) return;
    if (p.st.metal) gainBlock(p, p.st.metal, false);
    if (p.st.combust) FD.alive().forEach(e => FD.dealDamage(null, e, p.st.combust, false));
    if (C.over) return;
    if (p.st.grace) FD.healPlayer(p.st.grace);
    S.relics.forEach(id => FD.RELICS[id].turnEnd && FD.RELICS[id].turnEnd());
    if (p.st.regen) { FD.healPlayer(p.st.regen); p.st.regen--; if (!p.st.regen) delete p.st.regen; }
    // 手札処理
    const keep = [];
    for (const c of C.hand) {
      const d = FD.cardDef(c);
      if (d.inHandEnd) hpLoss(p, d.inHandEnd);
      if (d.ethereal) C.exhaust.push(c);
      else if (d.retain) keep.push(c);
      else C.discard.push(c);
    }
    C.hand = keep;
    decDebuffs(p);
    if (C.over) return;
    C.phase = 'enemy'; C.eidx = 0;
  };
  function decDebuffs(t) {
    ['vuln', 'weak'].forEach(k => { if (t.st[k]) { t.st[k]--; if (!t.st[k]) delete t.st[k]; } });
  }

  // 敵1体ぶんの行動。まだ続くなら true
  FD.enemyStep = function () {
    const C = FD.C;
    if (C.phase !== 'enemy' || C.over) return false;
    while (C.eidx < C.enemies.length && (C.enemies[C.eidx].dead || C.enemies[C.eidx].fresh)) C.eidx++;
    if (C.eidx >= C.enemies.length) { finishEnemyTurn(); return false; }
    const e = C.enemies[C.eidx];
    C.eidx++;
    enemyAct(e);
    if (C.over) return false;
    return true;
  };
  function enemyAct(e) {
    const C = FD.C, p = C.player;
    if (e.block) { e.block = 0; fx({ t: 'block', tgt: tid(e), n: 0, block: 0 }); }
    tickDots(e);
    if (e.dead || C.over) return;
    const d = FD.ENEMIES[e.id];
    const mvId = e.intent;
    const m = d.moves[mvId];
    fx({ t: 'eact', tgt: tid(e), name: m.n, it: m.it });
    for (const f of m.fx) {
      if (C.over || e.dead) break;
      const [op, a, b, c] = f;
      switch (op) {
        case 'dmg': for (let h = 0; h < (b || 1); h++) { if (C.over || e.dead) break; FD.dealDamage(e, p, FD.calcAttack(e, p, a), true); } break;
        case 'drain': { const dealt = FD.dealDamage(e, p, FD.calcAttack(e, p, a), true); if (dealt > 0 && !e.dead) { e.hp = Math.min(e.maxHp, e.hp + dealt); fx({ t: 'heal', tgt: tid(e), n: dealt, hp: e.hp }); } break; }
        case 'block': gainBlock(e, a, false); break;
        case 'self': FD.addSt(e, a, b); break;
        case 'apply': FD.applySt(p, a, b); break;
        case 'add': addCardTo(a, b, c || 'discard'); fx({ t: 'msg', tgt: 'p', text: `${CARDS[a].name}×${b}`, col: '#c0a0e0' }); break;
        case 'heal': e.hp = Math.min(e.maxHp, e.hp + a); fx({ t: 'heal', tgt: tid(e), n: a, hp: e.hp }); break;
        case 'summon': {
          if (FD.alive().length >= b) break;
          const ne = makeEnemy(a);
          const slot = C.enemies.findIndex(x => x.dead);
          if (slot >= 0) C.enemies[slot] = ne; else if (C.enemies.length < 4) C.enemies.push(ne); else break;
          chooseIntent(ne); ne.fresh = true; // 呼ばれたターンは行動しない
          fx({ t: 'summon', tgt: C.enemies.indexOf(ne), name: ne.name, hp: ne.hp });
          break;
        }
        case 'gaugeDrain': { const g = Math.min(p.gauge || 0, a); p.gauge = (p.gauge || 0) - g; fx({ t: 'msg', tgt: 'p', text: `奥義ゲージ-${g}`, col: '#c0a0e0' }); break; }
      }
    }
    if (e.dead || C.over) return;
    // 敵のターン終了処理
    if (e.st.metal) gainBlock(e, e.st.metal, false);
    if (e.st.ritual) FD.addSt(e, 'str', e.st.ritual);
    if (e.st.mend && e.hp < e.maxHp) { const h = Math.min(e.st.mend, e.maxHp - e.hp); e.hp += h; fx({ t: 'heal', tgt: tid(e), n: h, hp: e.hp }); }
    if (e.st.regen) { const h = Math.min(e.st.regen, e.maxHp - e.hp); e.hp += h; fx({ t: 'heal', tgt: tid(e), n: h, hp: e.hp }); e.st.regen--; if (!e.st.regen) delete e.st.regen; }
    decDebuffs(e);
    e.acted = true;
  }
  function finishEnemyTurn() {
    const C = FD.C;
    // 膠着防止：30ターンを超えたら敵が毎ターン強くなる
    if (C.turn >= 30) FD.alive().forEach(e => { FD.addSt(e, 'str', 3); fx({ t: 'msg', tgt: tid(e), text: '狂暴化' }); });
    FD.alive().forEach(e => { if (e.fresh) delete e.fresh; else chooseIntent(e); e.acted = false; e.furyN = 0; });
    FD.startPlayerTurn();
  }
  // シミュレーション用：敵ターンを一気に進める
  FD.runEnemyTurn = function () { while (FD.enemyStep()) { /* */ } if (FD.C.phase === 'enemy' && !FD.C.over) FD.enemyStep(); };
})();
