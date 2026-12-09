// HPバー同期の確認：敵ターン中にHPバーの表示が「演出前→後」と段階的に変わるかを記録
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const page = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.evaluate(() => { FD.M.settings.sound = false; FD.newRun('knight', 0, 3); FD.startCombat(['wolf'], 'normal'); FD.C.fx = []; FD.UI.view = 'run'; FD.UI.render(); });
  const before = await page.evaluate(() => FD.S.hp);
  await page.click('[data-act="endTurn"]');
  const seen = new Set();
  for (let i = 0; i < 60; i++) { seen.add(await page.locator('#up .hpbar span').textContent()); await page.waitForTimeout(40); }
  const after = await page.evaluate(() => FD.S.hp);
  console.log({ before, after, shown: [...seen], errs });
  await b.close();
})();
