// 見た目確認用：いろいろな場面を直接作ってスクリーンショットを撮る
// 使い方: node tools/shots.js [幅] [高さ]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const URL = 'file://' + path.join(__dirname, '..', 'index.html');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL);
  await page.waitForSelector('.title-scr');
  const scenes = [
    ['boss1', 'knight', 1, ['slimeking']], ['boss1b', 'mage', 1, ['wyrmling']], ['fight1', 'rogue', 1, ['slime', 'goblin', 'bat']],
    ['boss2', 'knight', 2, ['lich']], ['boss2b', 'rogue', 2, ['golemking']], ['elite2', 'mage', 2, ['minotaur']], ['fight2', 'knight', 2, ['cultist', 'skeleton', 'wraith']],
    ['boss3', 'mage', 3, ['demonlord']], ['elite3', 'knight', 3, ['hydra']], ['fight3', 'rogue', 3, ['wyvern', 'imp']], ['fight3b', 'knight', 3, ['eye', 'gargoyle', 'darkknight']],
  ];
  for (const [name, ch, act, enc] of scenes) {
    await page.evaluate(([ch, act, enc]) => {
      FD.M.settings.sound = false;
      FD.newRun(ch, 0, 5);
      FD.S.act = act;
      FD.startCombat(enc, 'normal');
      FD.C.fx = [];
      FD.UI.view = 'run'; FD.UI.sel = -1; FD.UI.render();
    }, [ch, act, enc]);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `shot_${W}x${H}_${name}.png`) });
  }
  // 各画面
  await page.evaluate(() => { FD.newRun('knight', 0, 9); FD.S.screen = 'rest'; FD.UI.render(); });
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, `shot_${W}x${H}_rest.png`) });
  await page.evaluate(() => { FD.startEvent(); FD.UI.render(); });
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, `shot_${W}x${H}_event.png`) });
  await page.evaluate(() => { FD.UI.view = 'chars'; FD.UI.render(); });
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, `shot_${W}x${H}_chars.png`) });
  await page.evaluate(() => { FD.UI.view = 'codex'; FD.UI.render(); });
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, `shot_${W}x${H}_codex.png`) });
  console.log('errors:', errors);
  await browser.close();
})();
