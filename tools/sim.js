// 自動プレイのシミュレーション: node tools/sim.js [回数] [キャラ] [試練]
require('./load.js');
require('./ai.js');
const N = +process.argv[2] || 50;
const chars = process.argv[3] ? process.argv[3].split(',') : ['knight', 'mage', 'rogue'];
const asc = +process.argv[4] || 0;
FD.saveMeta = () => {}; FD.saveRun = () => {};
FD.loadMeta();
FD.M.rank = +process.env.RANK || 8; // 解放状況（既定は全解放）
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
