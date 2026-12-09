// 1場面だけ撮る: node tools/shot_one.js 名前 幅 高さ "<ページ内で実行するJS>"
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [name, W, H, js] = process.argv.slice(2);
  const b = await chromium.launch();
  const page = await (await b.newContext({ viewport: { width: +W, height: +H } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.evaluate(js);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(__dirname, 'out', name + '.png') });
  console.log('errors:', errs);
  await b.close();
})();
