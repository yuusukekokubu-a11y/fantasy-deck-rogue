// ラン（1周）の進行：マップ・部屋・報酬・商店・休憩・結果
(function () {
  'use strict';
  const ROWS = 10, COLS = 4;
  FD.MAP_ROWS = ROWS; FD.MAP_COLS = COLS;

  FD.newRun = function (charId, asc, seed) {
    seed = seed === undefined ? (Date.now() ^ (Math.random() * 1e9)) | 0 : seed;
    const ch = FD.CHARS[charId];
    const S = FD.S = {
      ver: 1, seed, rng: { s: seed }, uidc: 0, char: charId, asc: asc || 0,
      hp: ch.hp, maxHp: ch.hp, gold: 99, deck: [], relics: [FD.STARTER_RELIC[charId]],
      act: 1, floor: 0, map: null, pos: null, screen: 'map', combat: null,
      reward: null, shop: null, event: null, treasure: null, select: null,
      potions: [], potionChance: 0.4, removeCount: 0, actFights: 0, lastEnc: null, phoenixUsed: false,
      seenEvents: [], log: [], visited: [],
      stats: { kills: 0, elites: 0, bosses: 0, dmg: 0, cards: 0, floors: 0, gold: 0 },
    };
    FD.C = null;
    FD.STARTER_DECK[charId].forEach(id => S.deck.push({ id, up: 0, uid: FD.uid() }));
    // 倉庫から装備したカードを持ち込む
    FD.equippedCards(charId, S.asc).forEach(c => S.deck.push({ id: c.id, up: 0, uid: FD.uid(), gr: c.gr, ins: c.ins, uq: c.uq, eq: true }));
    if (S.asc >= 5) { S.deck.push({ id: 'c_bind', up: 0, uid: FD.uid() }); }
    S.relicPool = FD.shuffle(Object.keys(FD.RELICS).filter(id => {
      const r = FD.RELICS[id];
      return r.tier !== 'starter' && r.tier !== 'boss' && r.lock <= FD.M.rank;
    }));
    S.map = genMap();
    S.boss = FD.pick(FD.ENCOUNTERS[1].boss);
    return S;
  };

  // ===== マップ生成 =====
  function genMap() {
    const nodes = {}; const edges = {};
    const key = (r, c) => r + ',' + c;
    const starts = [];
    const a = FD.ri(0, COLS - 1); let b = FD.ri(0, COLS - 1); while (b === a) b = FD.ri(0, COLS - 1);
    starts.push(a, b, FD.ri(0, COLS - 1), FD.ri(0, COLS - 1));
    for (const s of starts) {
      let c = s;
      nodes[key(0, c)] = true;
      for (let r = 0; r < ROWS - 1; r++) {
        const opts = [c - 1, c, c + 1].filter(nc => nc >= 0 && nc < COLS).filter(nc => {
          if (nc === c + 1 && edges[r + ':' + (c + 1) + '>' + c]) return false;
          if (nc === c - 1 && edges[r + ':' + (c - 1) + '>' + c]) return false;
          return true;
        });
        const nc = FD.pick(opts);
        edges[r + ':' + c + '>' + nc] = true;
        nodes[key(r + 1, nc)] = true;
        c = nc;
      }
    }
    const rows = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        if (!nodes[key(r, c)]) continue;
        const nx = [];
        for (let d = -1; d <= 1; d++) if (edges[r + ':' + c + '>' + (c + d)]) nx.push(c + d);
        row.push({ r, c, t: null, nx, jx: FD.R() * 0.3 - 0.15, jy: FD.R() * 0.3 - 0.15 });
      }
      rows.push(row);
    }
    // 種類
    for (const row of rows) for (const n of row) {
      if (n.r === 0) n.t = 'fight';
      else if (n.r === 4) n.t = 'treasure';
      else if (n.r === ROWS - 1) n.t = 'rest';
      else if (n.r === 6) n.t = FD.R() < 0.5 ? 'elite' : 'rest'; // 中盤の山場：エリートか休憩の分かれ道
      else {
        const w = { fight: 45, event: 22, shop: 11 };
        if (n.r >= 2) { w.elite = 14; w.rest = 8; }
        if (n.r === ROWS - 2 || n.r === 5 || n.r === 7) delete w.rest;
        n.t = FD.wpick(w);
      }
    }
    const mids = [].concat(...rows.slice(1, ROWS - 1)).filter(n => n.r !== 4 && n.r !== 6);
    // 前半と後半に1軒ずつ商店を保証
    for (const half of [mids.filter(n => n.r < 4), mids.filter(n => n.r > 4)]) {
      if (half.length && !half.some(n => n.t === 'shop')) FD.pick(half.filter(n => n.t !== 'elite').length ? half.filter(n => n.t !== 'elite') : half).t = 'shop';
    }
    if (!mids.some(n => n.t === 'elite')) { const c = mids.filter(n => n.r >= 2 && n.t !== 'shop'); if (c.length) FD.pick(c).t = 'elite'; }
    return { rows };
  }

  FD.bossEnc = () => FD.S.boss || FD.ENCOUNTERS[FD.S.act].boss[0];
  FD.nodeAt = (r, c) => FD.S.map.rows[r] && FD.S.map.rows[r].find(n => n.c === c);
  FD.availableNodes = function () {
    const S = FD.S;
    if (!S.pos) return S.map.rows[0].slice();
    if (S.pos.r === 'boss') return [];
    if (S.pos.r === S.map.rows.length - 1) return [{ r: 'boss', c: 0, t: 'boss' }];
    const cur = FD.nodeAt(S.pos.r, S.pos.c);
    return cur.nx.map(c => FD.nodeAt(S.pos.r + 1, c));
  };

  FD.enterNode = function (r, c) {
    const S = FD.S;
    const ok = FD.availableNodes().find(n => n.r === r && n.c === c);
    if (!ok || S.screen !== 'map') return false;
    S.pos = { r, c };
    S.visited.push(r + ',' + c);
    S.floor++; S.stats.floors++;
    const t = ok.t;
    S.log.push(t);
    switch (t) {
      case 'fight': {
        const E = FD.ENCOUNTERS[S.act];
        const pool = S.actFights < (S.act === 1 ? 2 : 1) ? E.weak : E.strong;
        let enc; let tries = 0;
        do { enc = FD.pick(pool); tries++; } while (S.lastEnc && enc.join() === S.lastEnc && tries < 10);
        S.lastEnc = enc.join(); S.actFights++;
        FD.startCombat(enc, 'normal');
        break;
      }
      case 'elite': {
        const E = FD.ENCOUNTERS[S.act];
        let enc; let tries = 0;
        do { enc = FD.pick(E.elite); tries++; } while (S.lastElite && enc.join() === S.lastElite && tries < 10);
        S.lastElite = enc.join();
        FD.startCombat(enc, 'elite');
        break;
      }
      case 'boss': FD.startCombat(FD.bossEnc(), 'boss'); break;
      case 'rest': S.screen = 'rest'; S.restDone = false; break;
      case 'shop': genShop(); S.screen = 'shop'; break;
      case 'treasure': {
        S.treasure = { relic: FD.takeRelic(), gold: FD.ri(20, 40), opened: false };
        S.screen = 'treasure'; break;
      }
      case 'event': FD.startEvent(); break;
    }
    return true;
  };

  // ===== カード・レリックの抽選 =====
  FD.cardPool = function (rar) {
    return Object.values(FD.CARDS).filter(d =>
      (d.cls === FD.S.char || d.cls === 'neutral') && d.rar === rar && d.lock <= FD.M.rank).map(d => d.id);
  };
  function rollRarity(kind) {
    const w = kind === 'elite' ? { common: 45, uncommon: 42, rare: 13 } : kind === 'shoprare' ? { rare: 1 } : { common: 62, uncommon: 33, rare: 5 };
    return FD.wpick(w);
  }
  FD.rollCards = function (n, kind) {
    const out = [];
    let guard = 0;
    while (out.length < n && guard++ < 100) {
      const rar = kind === 'boss' ? 'rare' : rollRarity(kind);
      const pool = FD.cardPool(rar).filter(id => !out.some(c => c.id === id));
      if (!pool.length) continue;
      const up = FD.R() < (FD.S.act - 1) * 0.12 ? 1 : 0;
      out.push({ id: FD.pick(pool), up });
    }
    return out;
  };
  FD.takeRelic = function (tierWant) {
    const S = FD.S;
    const pool = S.relicPool.filter(id => !S.relics.includes(id));
    if (!pool.length) return null;
    const tier = tierWant || FD.wpick({ common: 50, uncommon: 35, rare: 15 });
    let id = pool.find(id => FD.RELICS[id].tier === tier) || pool[0];
    S.relicPool = S.relicPool.filter(x => x !== id);
    return id;
  };
  FD.gainRelic = function (id) {
    const S = FD.S;
    if (!id || S.relics.includes(id)) return;
    S.relics.push(id);
    const r = FD.RELICS[id];
    if (r.pickup) r.pickup();
  };
  FD.addCardToDeck = function (id, up) {
    FD.S.deck.push({ id, up: up ? 1 : 0, uid: FD.uid() });
  };

  // ===== 戦闘後 =====
  // UIは C.over を見てこれを呼ぶ
  FD.finishCombat = function () {
    const S = FD.S, C = FD.C;
    if (!C || !C.over) return;
    if (C.over === 'lose') { FD.endRun(false); return; }
    const kind = C.kind;
    S.relics.forEach(id => FD.RELICS[id].combatEnd && FD.RELICS[id].combatEnd());
    if (kind === 'elite') S.stats.elites++;
    if (kind === 'boss') S.stats.bosses++;
    S.combat = null; FD.C = null;
    if (kind === 'boss') {
      if (S.act === 1) FD.M.beatAct1 = true;
      if (S.act >= 3) { FD.rollDrop('boss'); FD.endRun(true); return; }
    }
    const noGold = FD.hasRelic('scales');
    // 特性つきの敵を倒すと金貨が多め
    const traitN = FD.C ? FD.C.enemies.reduce((a, e) => a + (e.traits ? e.traits.length : 0), 0) : 0;
    const gold = noGold ? 0 : (kind === 'boss' ? FD.ri(70, 85) : kind === 'elite' ? FD.ri(28, 38) : FD.ri(12, 20)) + traitN * (kind === 'normal' ? 6 : 10);
    const nCards = 3 + FD.relicSum('cardChoices');
    const loot = FD.rollDrop(kind);
    S.reward = {
      kind, gold, loot, goldTaken: gold === 0,
      cards: FD.rollCards(nCards, kind), cardsDone: false,
      relic: kind === 'elite' || S.eliteEvent ? FD.takeRelic() : null, relicTaken: false,
      boss: kind === 'boss' ? FD.shuffle(Object.keys(FD.RELICS).filter(id => FD.RELICS[id].tier === 'boss' && !S.relics.includes(id))).slice(0, 3) : null,
      bossDone: kind !== 'boss',
      potion: null, potionTaken: false,
    };
    // ポーション：通常戦は可変確率（初期40%）、エリートは60%、ボスはなし
    if (S.potionChance === undefined) S.potionChance = 0.4;
    const pc = kind === 'normal' ? S.potionChance : kind === 'elite' ? 0.6 : 0;
    if (FD.R() < pc) S.reward.potion = FD.randPotion();
    // 出なかった時は次回の確率を上げる（運の偏りを抑える）
    if (kind === 'normal') S.potionChance = S.reward.potion ? Math.max(0.2, S.potionChance - 0.1) : Math.min(0.8, S.potionChance + 0.1);
    S.eliteEvent = false;
    S.screen = 'reward';
    FD.saveRun();
  };
  FD.takeGold = function () { const R = FD.S.reward; if (R.goldTaken) return; FD.S.gold += R.gold; FD.S.stats.gold += R.gold; R.goldTaken = true; };
  FD.takeCard = function (i) {
    const R = FD.S.reward; if (R.cardsDone) return;
    if (i >= 0) { const c = R.cards[i]; FD.addCardToDeck(c.id, c.up); }
    R.cardsDone = true;
  };
  FD.takeRewardPotion = function () { const R = FD.S.reward; if (!R.potion || R.potionTaken) return false; if (!FD.gainPotion(R.potion)) return false; R.potionTaken = true; return true; };
  FD.takeRewardRelic = function () { const R = FD.S.reward; if (R.relicTaken || !R.relic) return; FD.gainRelic(R.relic); R.relicTaken = true; };
  FD.takeBossRelic = function (i) { const R = FD.S.reward; if (R.bossDone) return; if (i >= 0) FD.gainRelic(R.boss[i]); R.bossDone = true; };
  FD.leaveReward = function () {
    const S = FD.S, R = S.reward;
    if (R && !R.goldTaken) FD.takeGold();
    if (R && R.potion && !R.potionTaken) FD.takeRewardPotion();
    const wasBoss = R && R.kind === 'boss';
    S.reward = null;
    if (wasBoss) nextAct(); else S.screen = 'map';
  };
  function nextAct() {
    const S = FD.S;
    S.act++;
    S.hp = S.maxHp;
    S.pos = null; S.visited = []; S.actFights = 0; S.lastEnc = null; S.lastElite = null;
    S.map = genMap();
    S.boss = FD.pick(FD.ENCOUNTERS[S.act].boss);
    S.screen = 'map';
    S.actBanner = true;
  }

  // ===== 宝箱 =====
  FD.openTreasure = function () {
    const S = FD.S, T = S.treasure;
    if (T.opened) return;
    T.opened = true;
    FD.gainRelic(T.relic);
    S.gold += T.gold; S.stats.gold += T.gold;
  };
  FD.leaveRoom = function () { const S = FD.S; S.treasure = null; S.shop = null; S.event = null; S.screen = 'map'; };

  // ===== 休憩 =====
  FD.restHealAmount = function () {
    const S = FD.S;
    if (FD.hasRelic('dragonheart')) return 0;
    return Math.floor(S.maxHp * (S.asc >= 3 ? 0.2 : 0.25)) + FD.relicSum('restBonus');
  };
  FD.rest = function () {
    const S = FD.S; if (S.restDone) return;
    S.hp = Math.min(S.maxHp, S.hp + FD.restHealAmount());
    S.restDone = true;
  };
  FD.restUpgradeStart = function () { FD.S.select = { kind: 'upgrade', from: 'rest' }; };

  // ===== カード選択（強化・削除） =====
  FD.selectable = function () {
    const S = FD.S, k = S.select && S.select.kind;
    if (k === 'upgrade') return S.deck.filter(FD.canUpgrade);
    if (k === 'remove') return S.deck.slice();
    return [];
  };
  FD.selectCard = function (uid) {
    const S = FD.S, sel = S.select;
    if (!sel) return;
    if (uid === null && sel.from === 'event') { S.event.stage = 'result'; S.event.text = '考え直して、やめておいた。'; }
    if (uid !== null) {
      const c = S.deck.find(x => x.uid === uid);
      if (!c) return;
      if (sel.kind === 'upgrade') c.up = 1;
      if (sel.kind === 'remove') S.deck = S.deck.filter(x => x.uid !== uid);
      if (sel.from === 'rest') S.restDone = true;
      if (sel.from === 'shop') { S.gold -= sel.price; S.removeCount++; S.shop.removed = true; }
      if (sel.from === 'event' && sel.after) sel.after();
      if (sel.from === 'event') S.event.stage = 'result';
    }
    S.select = null;
  };

  // ===== 商店 =====
  function price(base) { return Math.round(base * (1 - FD.relicSum('shopDiscount')) * (0.9 + FD.R() * 0.2)); }
  function genShop() {
    const S = FD.S;
    const cards = [];
    const want = ['common', 'common', 'uncommon', 'uncommon', 'rare'];
    for (const rar of want) {
      const pool = FD.cardPool(rar).filter(id => !cards.some(c => c.id === id));
      if (!pool.length) continue;
      const id = FD.pick(pool);
      cards.push({ id, price: price({ common: 50, uncommon: 75, rare: 150 }[rar]), sold: false });
    }
    const relics = [];
    for (let i = 0; i < 3; i++) {
      const id = FD.takeRelic(i === 2 ? 'uncommon' : null);
      if (id) relics.push({ id, price: price({ common: 150, uncommon: 210, rare: 270 }[FD.RELICS[id].tier]), sold: false });
    }
    const potions = [];
    for (let i = 0; i < 3; i++) { const id = FD.randPotion(); potions.push({ id, price: price(FD.POTION_PRICE[FD.POTIONS[id].rar]), sold: false }); }
    S.shop = { cards, relics, potions, removePrice: Math.round((75 + 25 * S.removeCount) * (1 - FD.relicSum('shopDiscount'))), removed: false };
  }
  FD.buyCard = function (i) {
    const S = FD.S, it = S.shop.cards[i];
    if (!it || it.sold || S.gold < it.price) return false;
    S.gold -= it.price; it.sold = true; FD.addCardToDeck(it.id, 0); return true;
  };
  FD.buyRelic = function (i) {
    const S = FD.S, it = S.shop.relics[i];
    if (!it || it.sold || S.gold < it.price) return false;
    S.gold -= it.price; it.sold = true; FD.gainRelic(it.id); return true;
  };
  FD.buyPotion = function (i) {
    const S = FD.S, it = S.shop.potions && S.shop.potions[i];
    if (!it || it.sold || S.gold < it.price) return false;
    if (!FD.gainPotion(it.id)) return false;
    S.gold -= it.price; it.sold = true; return true;
  };
  FD.shopRemoveStart = function () {
    const S = FD.S;
    if (S.shop.removed || S.gold < S.shop.removePrice) return false;
    S.select = { kind: 'remove', from: 'shop', price: S.shop.removePrice };
    return true;
  };

  // ===== 結果 =====
  FD.endRun = function (victory) {
    const S = FD.S, M = FD.M;
    S.combat = null; FD.C = null;
    const fame = Math.round((S.floor * 2 + S.stats.elites * 10 + S.stats.bosses * 25 + (victory ? 50 : 0)) * (1 + 0.1 * S.asc));
    const before = { rank: M.rank, chars: Object.assign({}, M.chars), maxAsc: M.maxAsc[S.char] };
    M.fame += fame;
    M.runs++;
    if (victory) { M.wins++; M.winsBy[S.char] = (M.winsBy[S.char] || 0) + 1; }
    M.bestFloor = Math.max(M.bestFloor, S.floor);
    if (victory && S.asc === M.maxAsc[S.char] && S.asc < 5) M.maxAsc[S.char]++;
    FD.updateUnlocks();
    const newCards = Object.values(FD.CARDS).filter(d => d.lock > before.rank && d.lock <= M.rank).map(d => d.id);
    const newRelics = Object.values(FD.RELICS).filter(d => d.lock > before.rank && d.lock <= M.rank).map(d => d.id);
    const newChars = FD.CHAR_ORDER.filter(c => M.chars[c] && !before.chars[c]);
    // 拾った未鑑定カードは勝敗に関係なく持ち帰る
    const lootN = (S.loot || []).length;
    M.unid = (M.unid || []).concat(S.loot || []);
    S.loot = [];
    M.history.unshift({ char: S.char, asc: S.asc, victory, floor: S.floor, act: S.act, fame, date: Date.now() });
    M.history = M.history.slice(0, 10);
    S.result = { victory, fame, lootN, bossName: victory && S.boss ? FD.ENEMIES[S.boss[0]].name : null, rankBefore: before.rank, rank: M.rank, newCards, newRelics, newChars,
      newAsc: M.maxAsc[S.char] > before.maxAsc ? M.maxAsc[S.char] : 0 };
    S.screen = 'result';
    FD.saveMeta();
    FD.saveRun();
  };
})();
