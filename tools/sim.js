// 自動プレイのシミュレーション: node tools/sim.js [回数] [キャラ] [試練]
require('./load.js');
require('./ai.js');
const N = +process.argv[2] || 50;
const chars = process.argv[3] ? process.argv[3].split(',') : ['knight', 'mage', 'rogue'];
const asc = +process.argv[4] || 0;
FD.saveMeta = () => {}; FD.saveRun = () => {};
FD.loadMeta();
FD.M.rank = +process.env.RANK || 8; // 解放状況（既定は全解放）
const encStats = {};
// EQUIP=3 などで、そのキャラの鑑定済みカード（幕3相当）を装備して開始
if (process.env.EQUIP) { const o = FD.newRun; FD.newRun = function (ch, asc, seed) {
  FD.M.stash = []; FD.M.equip = {}; for (let i = 0; i < +process.env.EQUIP; i++) { const c = FD.genLoot(ch, 3); FD.M.stash.push(c); (FD.M.equip[ch] = FD.M.equip[ch] || []).push(c.uid); }
  return o.apply(this, arguments); }; }
// ULT=1 などで奥義を指定
if (process.env.ULT) { const o = FD.newRun; FD.newRun = function () { const S = o.apply(this, arguments); S.ult = +process.env.ULT; return S; }; }
if (process.env.DETAIL) {
  const oStart = FD.startCombat;
  FD.startCombat = function (enc, kind) { FD._cur = { key: FD.S.act + ':' + enc.join('+'), hp: FD.S.hp }; return oStart(enc, kind); };
  const oFin = FD.finishCombat;
  FD.finishCombat = function () {
    const c = FD._cur, C = FD.C;
    if (c && C) { const st = encStats[c.key] || (encStats[c.key] = { n: 0, loss: 0, turns: 0, deaths: 0 }); st.n++; st.loss += c.hp - Math.max(0, FD.S.hp); st.turns += C.turn; if (C.over === 'lose') st.deaths++; }
    return oFin();
  };
}
for (const ch of chars) {
  let wins = 0, floors = 0, turns = 0, fights = 0;
  const deathAct = { 1: 0, 2: 0, 3: 0 }, deathWhere = {};
  const hpAtBoss = { 1: [], 2: [], 3: [] };
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    // ボス前のHPを記録するため enterNode をフック
    const orig = FD.enterNode;
    FD.enterNode = function (r, c) { if (r === 'boss') hpAtBoss[FD.S.act].push(FD.S.hp / FD.S.maxHp); return orig(r, c); };
    const S = FDAI.playRun(ch, asc, 1000 + i * 7919);
    FD.enterNode = orig;
    // メタ進行でランクが変わらないよう固定
    FD.M.rank = +process.env.RANK || 8;
    if (S.result.victory) wins++;
    else { deathAct[S.act]++; const k = S.act + '-' + (S.pos && S.pos.r === 'boss' ? 'boss' : S.log[S.log.length - 1]); deathWhere[k] = (deathWhere[k] || 0) + 1; }
    floors += S.floor;
  }
  const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length * 100).toFixed(0) + '%' : '-';
  console.log(`${ch} asc${asc}: 勝率 ${(wins / N * 100).toFixed(1)}%  平均到達 ${(floors / N).toFixed(1)}階  死亡幕 ${JSON.stringify(deathAct)}  ボス前HP ${avg(hpAtBoss[1])}/${avg(hpAtBoss[2])}/${avg(hpAtBoss[3])}  (${Date.now() - t0}ms)`);
  console.log('   死因:', Object.entries(deathWhere).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ':' + v).join(' '));
}
if (process.env.DETAIL) {
  console.log('遭遇別: 回数 平均被ダメ 平均ターン 死亡');
  Object.keys(encStats).sort().forEach(k => { const s = encStats[k]; console.log(k.padEnd(28), s.n, (s.loss / s.n).toFixed(1), (s.turns / s.n).toFixed(1), s.deaths); });
}
