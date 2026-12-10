// ブラウザ（スマホ縦サイズ）で実際にタップ操作して1周遊ぶE2Eテスト
// 使い方: node tools/playtest.js [幅] [高さ] [seed] [キャラ]
// index.html を file:// で直接開く（サーバー不要）
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, SEED = +process.argv[4] || 42, CHAR = process.argv[5] || 'knight';
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const AI_SRC = fs.readFileSync(path.join(__dirname, 'ai.js'), 'utf8');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(URL);
  await page.waitForSelector('.title-scr');
  await page.addScriptTag({ content: AI_SRC });
  await page.evaluate((ch) => { FD.M.chars[ch] = true; Object.assign(FD.M.chars, { knight: true, mage: true, rogue: true, priest: true }); FD.UI.charSel = ch; FD.M.settings.speed = 2; FD.M.settings.sound = false; FD.M.tutorialSeen = true; }, CHAR);
  const shot = async name => page.screenshot({ path: path.join(OUT, `${W}x${H}_${name}.png`) });
  await shot('01_title');
  // 手札は重なっているので、人と同じく見えている左端をタップする
  const tap = async sel => { const o = sel.startsWith('.hand .card') ? { position: { x: 12, y: 40 } } : {}; await page.locator(sel).first().click(o); await page.waitForTimeout(60); };
  await tap('[data-act="newGame"]');
  await page.waitForSelector('.charcard');
  await shot('02_chars');
  await tap(`[data-act="pickChar"][data-id="${CHAR}"]`);
  await page.evaluate(seed => { const o = FD.newRun; FD.newRun = (c, a) => o(c, a, seed); }, SEED);
  await tap('[data-act="startRun"]');
  await page.waitForTimeout(300);
  await shot('03_map');
  // FINAL=1: 最終ボスの直前から始めて、クリア→タイトルの流れを確認する
  if (process.env.FINAL) {
    await page.evaluate(() => {
      const S = FD.S; S.act = 3; S.boss = ['demonlord']; S.maxHp = S.hp = 400;
      const rr = S.map.rows.length - 2, n = S.map.rows[rr][0]; S.pos = { r: rr, c: n.c }; S.visited.push(rr + ',' + n.c);
      for (let i = 0; i < 4; i++) FD.addCardToDeck('k_heavy', 1);
      FD.saveRun(); FD.UI.render();
    });
  }

  const seen = {};
  let steps = 0, reloaded = 0;
  const overflowIssues = [];
  const idle = () => page.waitForFunction(() => !FD.UI.busy, null, { timeout: 30000 });
  while (steps++ < 3000) {
    await idle();
    if (await page.locator('#modal:not(.hidden)').count()) {
      const close = page.locator('#modal [data-mact="close"]');
      if (await close.count()) await close.first().click(); else await page.evaluate(() => FD.UI.closeModal());
    }
    const scr = await page.evaluate(() => FD.UI.current());
    if (!seen[scr]) {
      seen[scr] = 1; await page.waitForTimeout(250); await shot('scr_' + scr);
      const ov = await page.evaluate(() => { const a = document.getElementById('app'); return a.scrollWidth > a.clientWidth + 1 ? a.scrollWidth : 0; });
      if (ov) overflowIssues.push(scr + ':' + ov);
    }
    // 途中再開のテスト：戦闘中に1回ページを再読み込みして「続きから」
    if (scr === 'combat' && !reloaded && steps > 15) {
      reloaded = 1;
      const before = await page.evaluate(() => JSON.stringify({ hp: FD.S.hp, hand: FD.C.hand.map(c => c.uid), e: FD.C.enemies.map(e => e.hp) }));
      await page.reload();
      await page.waitForSelector('.title-scr');
      await page.addScriptTag({ content: AI_SRC });
      await page.evaluate(() => { FD.M.settings.speed = 2; FD.M.settings.sound = false; });
      await tap('[data-act="continue"]');
      await idle();
      const after = await page.evaluate(() => JSON.stringify({ hp: FD.S.hp, hand: FD.C.hand.map(c => c.uid), e: FD.C.enemies.map(e => e.hp) }));
      if (before !== after) errors.push('resume mismatch ' + before + ' / ' + after);
      await page.waitForTimeout(600);
      await shot('resume_combat');
      continue;
    }
    if (scr === 'result') break;
    if (scr === 'title') { errors.push('unexpected title'); break; }
    switch (scr) {
      case 'map': {
        const choice = await page.evaluate(() => {
          const av = FD.availableNodes(); const S = FD.S; const hpR = S.hp / S.maxHp;
          const w = hpR > 0.6 ? { elite: 3, fight: 3, event: 2.5, shop: 2, rest: 1, treasure: 5, boss: 9 } : { elite: 0.2, fight: 1.5, event: 3, shop: 2, rest: 5, treasure: 5, boss: 9 };
          let best = av[0], bv = -1; for (const n of av) { const v = w[n.t] + Math.random(); if (v > bv) { bv = v; best = n; } }
          return best;
        });
        await tap(`.node[data-act="enter"][data-r="${choice.r}"][data-c="${choice.c}"]`);
        break;
      }
      case 'combat': {
        if (await page.evaluate(() => FD.canUlt())) {
          await tap('#ultbtn'); if (!seen.ult) { seen.ult = 1; await shot('ult_modal'); } await tap('[data-mact="ultGo"]'); break;
        }
        // ポーションは見つけたら使う（UI経路の確認用）
        const pot = await page.evaluate(() => { const S = FD.S; if (!S.potions || !S.potions.length || FD.C.phase !== 'player') return null; const d = FD.POTIONS[S.potions[0]]; const al = FD.alive(); return { tgt: d.tgt, multi: al.length > 1, t: FD.C.enemies.indexOf(al[0]) }; });
        if (pot) {
          await tap('.pot[data-i="0"]'); if (!seen.pot) { seen.pot = 1; await shot('potion_modal'); }
          await tap('[data-mact="potUse"]');
          if (pot.tgt === 'enemy' && pot.multi) await tap(`#u${pot.t}`);
          seen.potUsed = (seen.potUsed || 0) + 1;
          break;
        }
        const ch = await page.evaluate(() => FDAI.chooseCard());
        if (!ch) { await tap('[data-act="endTurn"]'); break; }
        const needT = await page.evaluate(i => FD.needsTarget(FD.C.hand[i]) && FD.alive().length > 1, ch.i);
        await tap(`.hand .card[data-i="${ch.i}"]`);
        if (!seen.cardsel) { seen.cardsel = 1; await shot('card_selected'); }
        if (needT) await tap(`#u${ch.t}`);
        else await tap(`.hand .card[data-i="${ch.i}"]`);
        break;
      }
      case 'reward': {
        const R = await page.evaluate(() => FD.S.reward);
        if (!R.goldTaken && R.gold) { await tap('[data-act="rGold"]'); break; }
        if (R.relic && !R.relicTaken) { await tap('[data-act="rRelic"]'); break; }
        if (R.potion && !R.potionTaken && !seen.rpot) { seen.rpot = 1; await shot('reward_potion'); await tap('[data-act="rPotion"]'); break; }
        if (!R.bossDone) { await tap('[data-act="rBoss"]'); await tap('[data-mact="bs"]'); await tap('[data-mact="bsTake"]'); break; }
        if (!R.cardsDone) {
          await tap('[data-act="rCards"]');
          if (!seen.cardpick) { seen.cardpick = 1; await shot('cardpick'); }
          const pick = await page.evaluate(() => { let bi = -1, bs = 3.5; FD.S.reward.cards.forEach((c, i) => { const s = FDAI.cardScore(c.id); if (s > bs) { bs = s; bi = i; } }); return bi; });
          if (pick >= 0) { await tap(`[data-mact="rc"][data-i="${pick}"]`); await tap('[data-mact="rcTake"]'); }
          else await tap('[data-mact="rcSkip"]');
          break;
        }
        await tap('[data-act="rLeave"]');
        break;
      }
      case 'treasure':
        if (await page.locator('button[data-act="openChest"]').count()) await tap('button[data-act="openChest"]');
        else await tap('[data-act="leaveRoom"]');
        break;
      case 'rest': {
        const st = await page.evaluate(() => ({ done: FD.S.restDone, r: FD.S.hp / FD.S.maxHp }));
        if (st.done) await tap('[data-act="leaveRoom"]');
        else if (st.r < 0.6 && await page.locator('[data-act="restHeal"]:not(.disabled)').count()) await tap('[data-act="restHeal"]');
        else await tap('[data-act="restUp"]');
        break;
      }
      case 'select': {
        const uid = await page.evaluate(() => { const l = FD.selectable(); return l.length ? l[0].uid : null; });
        if (uid === null) { await tap('[data-act="selCancel"]'); break; }
        await tap(`[data-act="selCard"][data-uid="${uid}"]`);
        await tap('[data-mact="selOk"]');
        break;
      }
      case 'shop': {
        const can = await page.evaluate(() => { const s = FD.S.shop; return { rem: !s.removed && FD.S.gold >= s.removePrice, relic: s.relics.findIndex(r => !r.sold && FD.S.gold >= r.price) }; });
        if (can.rem) { await tap('[data-act="shopRemove"]'); break; }
        if (can.relic >= 0) { await tap(`[data-act="shopRelic"][data-i="${can.relic}"]`); await tap('[data-mact="buy"]'); break; }
        await tap('[data-act="leaveRoom"]');
        break;
      }
      case 'event':
        if (await page.locator('[data-act="evChoose"]').count()) {
          const i = await page.evaluate(() => FD.eventChoices().findIndex(c => c.enabled));
          await tap(`[data-act="evChoose"][data-i="${i}"]`);
        } else await tap('[data-act="leaveRoom"]');
        break;
      default: errors.push('unknown screen ' + scr); steps = 99999;
    }
  }
  await page.waitForTimeout(400);
  await shot('99_result');
  const res = await page.evaluate(() => ({ victory: FD.S && FD.S.result && FD.S.result.victory, floor: FD.S && FD.S.floor, act: FD.S && FD.S.act, fame: FD.M.fame }));
  await tap('[data-act="toTitle"]');
  await page.waitForSelector('.title-scr');
  await shot('100_title_after');
  // 倉庫：鑑定 → 分解 → 装備
  const unid = await page.evaluate(() => FD.M.unid.length);
  if (unid) {
    await tap('[data-act="stash"]');
    await tap('[data-act="appraise"]');
    await page.waitForTimeout(700);
    await shot('101_appraise_back');
    for (;;) {
      await tap('[data-ap="all"]');
      await page.waitForSelector('[data-ap="done"]', { timeout: 8000 });
      await page.waitForTimeout(400);
      await shot('101_appraise');
      if (await page.locator('[data-ap="next"]').count()) { await tap('[data-ap="next"]'); await page.waitForTimeout(700); } else break;
    }
    await tap('[data-ap="done"]');
    await shot('102_stash');
    const salv = await page.evaluate(() => FD.M.stash.length);
    if (salv > 1) { await tap('[data-act="stashCard"]'); await tap('[data-mact="salvage"]'); if (await page.locator('[data-mact="_yes"]').count()) await tap('[data-mact="_yes"]'); }
    await tap('[data-act="back"]');
    // 鑑定したカードのキャラで装備画面を開く
    const ch = await page.evaluate(() => FD.M.stash.length ? FD.CARDS[FD.M.stash[0].id].cls : null);
    if (ch) {
      await tap('[data-act="newGame"]');
      await tap(`[data-act="pickChar"][data-id="${ch}"]`);
      await tap('[data-act="equipOpen"]');
      await tap('[data-mact="eqTap"]');
      await shot('103_equip');
      await tap('[data-mact="close"]');
      const eqN = await page.evaluate(c => FD.equippedCards(c, 0).length, ch);
      if (!eqN) errors.push('equip failed');
    }
  }
  console.log(JSON.stringify({ size: `${W}x${H}`, steps, res, screens: Object.keys(seen), overflowIssues, errors }, null, 1));
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();
