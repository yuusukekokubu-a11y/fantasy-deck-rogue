// 保存（localStorage）と周回データ
(function () {
  'use strict';
  const RUN_KEY = 'fdr_run_v1', META_KEY = 'fdr_meta_v1';
  const mem = {};
  const store = {
    get(k) { try { return (typeof localStorage !== 'undefined') ? localStorage.getItem(k) : (mem[k] || null); } catch (e) { return mem[k] || null; } },
    set(k, v) { try { if (typeof localStorage !== 'undefined') localStorage.setItem(k, v); else mem[k] = v; } catch (e) { mem[k] = v; } },
    del(k) { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(k); else delete mem[k]; } catch (e) { delete mem[k]; } },
  };
  FD.store = store;

  FD.RANKS = [0, 40, 100, 180, 280, 400, 550, 720, 900];
  FD.RANK_NAMES = ['見習い', '駆け出し', '冒険者', '熟練者', '勇士', '英傑', '勇者', '伝説', '神話'];

  function defaultMeta() {
    return { ver: 1, fame: 0, rank: 0, chars: { knight: true }, maxAsc: { knight: 0, mage: 0, rogue: 0, priest: 0 },
      beatAct1: false, runs: 0, wins: 0, winsBy: {}, bestFloor: 0, history: [],
      settings: { sound: true, speed: 1 }, tutorialSeen: false, ultSel: {},
      unid: [], stash: [], equip: {}, mana: 0, found: {} };
  }
  FD.loadMeta = function () {
    let m = null;
    try { m = JSON.parse(store.get(META_KEY)); } catch (e) { m = null; }
    FD.M = Object.assign(defaultMeta(), m || {});
    FD.M.settings = Object.assign(defaultMeta().settings, FD.M.settings || {});
    FD.updateUnlocks();
    return FD.M;
  };
  FD.saveMeta = function () { store.set(META_KEY, JSON.stringify(FD.M)); };
  FD.resetMeta = function () { store.del(META_KEY); store.del(RUN_KEY); FD.loadMeta(); FD.S = null; FD.C = null; };

  FD.rankOf = function (fame) { let r = 0; FD.RANKS.forEach((t, i) => { if (fame >= t) r = i; }); return r; };
  FD.updateUnlocks = function () {
    const M = FD.M;
    M.rank = FD.rankOf(M.fame);
    if (M.beatAct1 || M.rank >= 3) M.chars.mage = true;
    if (M.wins > 0 || M.rank >= 6) M.chars.rogue = true;
    if (M.rank >= 4) M.chars.priest = true;
    if (M.maxAsc.priest === undefined) M.maxAsc.priest = 0;
  };

  FD.saveRun = function () {
    if (!FD.S) return;
    if (FD.C) FD.C.fx = [];
    store.set(RUN_KEY, JSON.stringify(FD.S));
  };
  FD.loadRun = function () {
    let s = null;
    try { s = JSON.parse(store.get(RUN_KEY)); } catch (e) { s = null; }
    if (!s || s.ver !== 1) return null;
    // 旧版のセーブに無い項目を補う
    if (!s.potions) s.potions = [];
    if (s.potionChance === undefined) s.potionChance = 0.4;
    if (s.combat && s.combat.player && s.combat.player.gauge === undefined) s.combat.player.gauge = 0;
    FD.S = s; FD.C = s.combat || null;
    return s;
  };
  FD.hasRun = function () { const s = store.get(RUN_KEY); if (!s) return false; try { const o = JSON.parse(s); return o && o.ver === 1 && o.screen !== 'result'; } catch (e) { return false; } };
  FD.clearRun = function () { store.del(RUN_KEY); FD.S = null; FD.C = null; };
})();
