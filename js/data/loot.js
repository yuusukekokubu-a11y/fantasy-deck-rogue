// ハクスラ要素：刻印（カードのランダム追加効果）・ドロップ・鑑定・装備・分解・錬成
(function () {
  'use strict';

  const hasOp = (d, op) => d.fx.some(f => f[0] === op);
  const isAtk = d => d.type === 'attack' && hasOp(d, 'dmg');
  const tgtOk = d => d.tgt === 'enemy' || d.tgt === 'all';
  // 同じ効果が既にあれば数値を足す（「火傷2。火傷2。」のような重複を避ける）
  const add = (d, f) => {
    const same = d.fx.find(g => g[0] === f[0] && (f[0] === 'apply' || f[0] === 'self' ? g[1] === f[1] : true) && ['apply', 'self', 'draw', 'gauge', 'heal', 'block'].includes(f[0]));
    if (same) { if (f[0] === 'apply' || f[0] === 'self') same[2] += f[2]; else same[1] += f[1]; }
    else d.fx.push(f);
  };

  // ===== 刻印 =====
  // ok: 付けられるカードか / roll: 数値 / apply: 定義を書き換える（d は複製済み）
  const AF = FD.AFFIXES = {
    sharp:  { n: '鋭利', ok: isAtk, roll: R => 2 + Math.floor(R() * 3), apply: (d, v) => d.fx.forEach(f => { if (f[0] === 'dmg') f[1] += v; }), t: v => `ダメージ+${v}` },
    sturdy: { n: '堅牢', ok: d => d.type === 'skill', roll: R => 3 + Math.floor(R() * 3),
      apply: (d, v) => { const b = d.fx.find(f => f[0] === 'block'); if (b) b[1] += v; else add(d, ['block', v]); }, t: v => `ブロック+${v}` },
    light:  { n: '軽量', ok: d => d.cost >= 1, roll: () => 1, apply: d => { d.cost = Math.max(0, d.cost - 1); }, t: () => 'コスト-1' },
    burn:   { n: '燃焼', ok: d => isAtk(d) && tgtOk(d), roll: R => 2 + Math.floor(R() * 2), apply: (d, v) => { const g = d.fx.find(f => f[0] === 'apply' && f[1] === 'burn'); if (g) g[2] += v; else d.fx.unshift(['apply', 'burn', v]); }, t: v => `火傷${v}を与える` },
    venom:  { n: '猛毒', ok: d => isAtk(d) && tgtOk(d), roll: R => 2 + Math.floor(R() * 2), apply: (d, v) => add(d, ['apply', 'poison', v]), t: v => `毒${v}を与える` },
    frail:  { n: '砕き', ok: d => isAtk(d) && tgtOk(d), roll: () => 1, apply: (d, v) => add(d, ['apply', 'vuln', v]), t: v => `脆弱${v}を与える` },
    pray:   { n: '祈念', ok: () => true, roll: R => 2 + Math.floor(R() * 2), apply: (d, v) => add(d, ['gauge', v]), t: v => `奥義ゲージ+${v}` },
    multi:  { n: '連撃', ok: d => isAtk(d) && d.fx.filter(f => f[0] === 'dmg').length === 1 && d.fx.every(f => f[0] !== 'dmg' || typeof (f[2] || 1) === 'number'), roll: () => 1,
      apply: d => d.fx.forEach(f => { if (f[0] === 'dmg') { f[1] = Math.ceil(f[1] * 0.6); f[2] = (f[2] || 1) + 1; } }), t: () => '威力を下げて攻撃回数+1' },
    leech:  { n: '吸命', ok: isAtk, roll: R => 2 + Math.floor(R() * 2), apply: (d, v) => add(d, ['heal', v]), t: v => `HPを${v}回復` },
    insight:{ n: '閃き', ok: d => d.type !== 'power', roll: () => 1, apply: (d, v) => add(d, ['draw', v]), t: v => `${v}枚引く` },
    keep:   { n: '保留', ok: d => d.type !== 'power' && !d.retain, roll: () => 1, apply: d => { d.retain = true; }, t: () => '保留' },
    innate: { n: '天賦', ok: d => !d.innate, roll: () => 1, apply: d => { d.innate = true; }, t: () => '天賦' },
    guard:  { n: '守護', ok: d => d.type === 'attack', roll: R => 3 + Math.floor(R() * 3), apply: (d, v) => add(d, ['block', v]), t: v => `ブロック${v}` },
  };
  // ユニーク刻印：名前の前に二つ名が付く
  const UQ = FD.UNIQUE_AFFIXES = {
    u_free:   { n: '神速', pre: '神速の', ok: d => d.cost >= 1, apply: d => { d.cost = 0; }, t: () => 'コスト0' },
    u_double: { n: '双竜', pre: '双竜の', ok: d => isAtk(d) && d.fx.every(f => f[0] !== 'dmg' || typeof (f[2] || 1) === 'number'),
      apply: d => d.fx.forEach(f => { if (f[0] === 'dmg') { f[1] = Math.ceil(f[1] * 0.75); f[2] = (f[2] || 1) * 2; } }), t: () => '攻撃回数2倍（威力やや減）' },
    u_awaken: { n: '覚醒', pre: '覚醒の', ok: () => true, apply: d => add(d, ['gauge', 6]), t: () => '奥義ゲージ+6' },
    u_saint:  { n: '聖王', pre: '聖王の', ok: d => d.type !== 'power', apply: d => { add(d, ['heal', 5]); add(d, ['block', 5]); }, t: () => 'HP5回復・ブロック5' },
    u_eternal:{ n: '不滅', pre: '不滅の', ok: d => d.type !== 'power', apply: d => { d.retain = true; d.innate = true; d.exhaust = false; }, t: () => '保留・天賦・廃棄されない' },
  };

  FD.GRADE_NAMES = ['ノーマル', 'マジック', 'レア', 'ユニーク'];
  FD.GRADE_COLS = ['#d8d8e8', '#6ab0ff', '#ffd040', '#ff9a40'];

  // 刻印付きカードの定義（強化後の定義に重ねる）
  const cache = {};
  FD.applyAffixes = function (base, card) {
    const key = card.id + '|' + (card.up ? 1 : 0) + '|' + (card.uq || '') + '|' + card.ins.map(a => a.k + a.v).join(',');
    if (cache[key]) return cache[key];
    const d = Object.assign({}, base, { fx: base.fx.map(f => f.slice()) });
    for (const a of card.ins) if (AF[a.k]) AF[a.k].apply(d, a.v);
    if (card.uq && UQ[card.uq]) UQ[card.uq].apply(d);
    d.affixed = true;
    return (cache[key] = d);
  };
  FD.affixText = function (card) {
    const out = (card.ins || []).map(a => `【${AF[a.k].n}】${AF[a.k].t(a.v)}`);
    if (card.uq) out.unshift(`【${UQ[card.uq].n}】${UQ[card.uq].t()}`);
    return out;
  };

  // ===== カードの生成 =====
  // tier: 1〜3（幕）、0=エリート、'craft'=錬成
  const GRADE_W = {
    0: { 0: 40, 1: 45, 2: 13, 3: 2 },
    1: { 0: 25, 1: 45, 2: 26, 3: 4 },
    2: { 0: 12, 1: 40, 2: 40, 3: 8 },
    3: { 0: 5, 1: 30, 2: 50, 3: 15 },
    craft: { 0: 10, 1: 45, 2: 37, 3: 8 },
  };
  function wpickR(obj, R) {
    let tot = 0; for (const k in obj) tot += obj[k];
    let x = R() * tot;
    for (const k in obj) { x -= obj[k]; if (x < 0) return k; }
    return Object.keys(obj)[0];
  }
  FD.genLoot = function (ch, tier, R) {
    R = R || Math.random;
    const rank = FD.M ? FD.M.rank : 8;
    const rar = wpickR({ common: 50, uncommon: 35, rare: 15 }, R);
    let pool = Object.values(FD.CARDS).filter(d => d.cls === ch && d.rar === rar && d.lock <= rank);
    if (!pool.length) pool = Object.values(FD.CARDS).filter(d => d.cls === ch && ['common', 'uncommon', 'rare'].includes(d.rar));
    const base = pool[Math.floor(R() * pool.length)];
    const gr = +wpickR(GRADE_W[tier] || GRADE_W[1], R);
    const card = { id: base.id, up: 0, gr, ins: [], uid: 'L' + Date.now().toString(36) + Math.floor(R() * 1e6).toString(36) };
    if (gr === 3) {
      const u = Object.keys(UQ).filter(k => UQ[k].ok(base));
      if (u.length) card.uq = u[Math.floor(R() * u.length)];
    }
    const nAff = gr === 3 ? 2 : gr;
    for (let i = 0; i < nAff; i++) {
      const cur = FD.applyAffixes(base, card);
      const cand = Object.keys(AF).filter(k => AF[k].ok(cur) && !card.ins.some(a => a.k === k)
        && !(k === 'light' && card.uq === 'u_free') && !(k === 'multi' && card.uq === 'u_double'));
      if (!cand.length) break;
      const k = cand[Math.floor(R() * cand.length)];
      card.ins.push({ k, v: AF[k].roll(R) });
    }
    return card;
  };

  // ===== ドロップ（冒険中） =====
  // 自分以外の解放済みキャラから。並び順で1つ先のキャラが2倍出やすい（1:2:1）
  FD.lootCharFor = function (ch, R) {
    R = R || FD.R;
    const order = FD.CHAR_ORDER, i = order.indexOf(ch);
    const next = order[(i + 1) % order.length];
    const w = {};
    order.forEach(c => { if (c !== ch && FD.M.chars[c]) w[c] = c === next ? 2 : 1; });
    if (!Object.keys(w).length) return null;
    return wpickR(w, R);
  };
  FD.rollDrop = function (kind) {
    const S = FD.S;
    let n = 0;
    if (kind === 'boss') n = 1;
    else if (kind === 'elite' && FD.R() < 0.15) n = 1;
    const got = [];
    for (let k = 0; k < n; k++) {
      const ch = FD.lootCharFor(S.char);
      if (!ch) break;
      const item = { ch, tier: kind === 'boss' ? S.act : 0 };
      (S.loot = S.loot || []).push(item);
      got.push(item);
    }
    return got;
  };

  // ===== 周回データ側（倉庫） =====
  FD.STASH_MAX = 30;
  FD.CRAFT_COST = 10;
  FD.SALVAGE = [1, 2, 4, 8];
  FD.equipSlots = function (asc) {
    const M = FD.M;
    let n = 2 + [2, 4, 6].filter(r => M.rank >= r).length;
    if (asc >= 3) n--;
    if (asc >= 5) n--;
    return Math.max(0, n);
  };
  FD.appraise = function () {
    const M = FD.M;
    if (!M.unid.length || M.stash.length >= FD.STASH_MAX) return null;
    const it = M.unid.shift();
    const card = FD.genLoot(it.ch, it.tier);
    M.stash.push(card);
    M.found = M.found || {};
    if (card.uq) M.found[card.uq + ':' + card.id] = true;
    FD.saveMeta();
    return card;
  };
  FD.salvage = function (uid) {
    const M = FD.M, i = M.stash.findIndex(c => c.uid === uid);
    if (i < 0) return 0;
    const c = M.stash[i];
    M.stash.splice(i, 1);
    for (const ch in M.equip) M.equip[ch] = M.equip[ch].filter(u => u !== uid);
    const n = FD.SALVAGE[c.gr || 0];
    M.mana += n;
    FD.saveMeta();
    return n;
  };
  FD.craft = function (ch) {
    const M = FD.M;
    if (M.mana < FD.CRAFT_COST || M.stash.length >= FD.STASH_MAX || !M.chars[ch]) return null;
    M.mana -= FD.CRAFT_COST;
    const card = FD.genLoot(ch, 'craft');
    M.stash.push(card);
    if (card.uq) { M.found = M.found || {}; M.found[card.uq + ':' + card.id] = true; }
    FD.saveMeta();
    return card;
  };
  FD.toggleEquip = function (ch, uid, asc) {
    const M = FD.M, list = M.equip[ch] = M.equip[ch] || [];
    const i = list.indexOf(uid);
    if (i >= 0) { list.splice(i, 1); FD.saveMeta(); return true; }
    const c = M.stash.find(x => x.uid === uid);
    if (!c || FD.CARDS[c.id].cls !== ch) return false;
    if (list.length >= FD.equipSlots(asc)) return false;
    list.push(uid); FD.saveMeta(); return true;
  };
  // 冒険に持ち込むカード（装備枠を超えたぶんは外す）
  FD.equippedCards = function (ch, asc) {
    const M = FD.M, list = (M.equip[ch] || []).slice(0, FD.equipSlots(asc));
    return list.map(u => M.stash.find(c => c.uid === u)).filter(Boolean);
  };
})();
