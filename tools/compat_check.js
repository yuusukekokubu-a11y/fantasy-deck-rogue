// 旧バージョンのセーブ（ポーション・ゲージ・神官なし）から「続きから」できるか確認
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const page = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  const url = 'file://' + path.join(__dirname, '..', 'index.html');
  await page.goto(url);
  // 旧形式の状態を作って保存
  await page.evaluate(() => {
    FD.M.settings.sound = false; FD.M.tutorialSeen = true; FD.M.fame = 300; FD.M.maxAsc = { knight: 1, mage: 0, rogue: 0 };
    FD.saveMeta();
    FD.newRun('knight', 0, 77); FD.enterNode(0, Object.keys(FD.S.map.nodes || {}).length ? FD.availableNodes()[0].c : 0);
    const S = FD.S; delete S.potions; delete S.potionChance;
    if (S.combat) delete S.combat.player.gauge;
    FD.saveRun();
  });
  await page.reload();
  await page.waitForTimeout(300);
  await page.click('[data-act="continue"]');
  await page.waitForTimeout(500);
  const st = await page.evaluate(() => ({ screen: FD.S.screen, potions: FD.S.potions, gauge: FD.C && FD.C.player.gauge, priest: FD.M.chars.priest, ascP: FD.M.maxAsc.priest }));
  await page.screenshot({ path: path.join(__dirname, 'out', 'compat.png') });
  console.log(JSON.stringify(st), 'errors:', errs);
  await b.close();
})();
