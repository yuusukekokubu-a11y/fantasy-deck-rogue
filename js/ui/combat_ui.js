// 戦闘画面
(function () {
  'use strict';
  const UI = FD.UI, esc = UI.esc, A = UI.act;
  UI.dying = new Set();
  UI.prevHand = new Set();

  const INTENT_ICON = {
    atk: ['sword'], atkdebuff: ['sword', 'down'], atkdef: ['sword', 'shield'], atkbuff: ['sword', 'up'],
    def: ['shield'], buff: ['up'], debuff: ['down'], defbuff: ['shield', 'up'], defdebuff: ['shield', 'down'], unknown: ['quest'],
  };
  const INTENT_JP = { atk: '攻撃', def: '防御', buff: '強化', debuff: '弱体化', unknown: '不明' };

  function intentHtml(e) {
    const ii = FD.intentInfo(e);
    if (!ii) return '<div class="intent"></div>';
    const icons = INTENT_ICON[ii.it] || ['quest'];
    const dmg = ii.dmg !== null ? `${ii.dmg}${ii.hits > 1 ? '×' + ii.hits : ''}` : '';
    return `<div class="intent ${ii.dmg !== null ? 'atk' : ''}">${icons.map(n => UI.icon(n, 20)).join('')}${dmg}</div>`;
  }
  function intentText(e) {
    const ii = FD.intentInfo(e);
    if (!ii) return '';
    const parts = [];
    const m = FD.ENEMIES[e.id].moves[e.intent];
    for (const f of m.fx) {
      if (f[0] === 'dmg' || f[0] === 'drain') parts.push(`${ii.dmg}ダメージ${ii.hits > 1 ? `を${ii.hits}回` : ''}${f[0] === 'drain' ? '（与えたぶん回復）' : ''}`);
      if (f[0] === 'block') parts.push(`ブロック${f[1]}`);
      if (f[0] === 'self') parts.push(`自分に${FD.STATUS[f[1]].n}${f[2]}`);
      if (f[0] === 'apply') parts.push(`あなたに${FD.STATUS[f[1]].n}${f[2]}`);
      if (f[0] === 'add') parts.push(`あなたの${f[3] === 'draw' ? '山札' : '捨て札'}に${FD.CARDS[f[1]].name}を${f[2]}枚`);
      if (f[0] === 'heal') parts.push(`HP${f[1]}回復`);
      if (f[0] === 'gaugeDrain') parts.push(`あなたの奥義ゲージを${f[1]}減らす`);
    }
    return `次の行動「${m.n}」：${parts.join('、')}`;
  }

  // 演出中は「演出前のHP・ブロック」を表示し、ダメージ数字と同時に減らす
  UI.disp = null;
  function barsHtml(hp, maxHp, block, danger) {
    const pct = Math.max(0, Math.min(100, hp / maxHp * 100));
    return `<div class="bars">
      ${block > 0 ? `<div class="blk">${block}</div>` : ''}
      <div class="hpbar ${block > 0 ? 'hasblock' : ''}"><div class="fill ${danger ? 'poison' : ''}" style="width:${pct}%"></div><span>${hp}/${maxHp}</span></div>
    </div>`;
  }
  function unitBars(u, hp, maxHp, key) {
    let block = u.block;
    if (UI.disp && UI.disp[key]) { hp = UI.disp[key].hp; block = UI.disp[key].block; }
    const danger = (u.st.poison || 0) >= hp && hp > 0;
    return barsHtml(hp, maxHp, block, danger) + `<div class="sts">${UI.stsHtml(u.st)}</div>`;
  }
  UI.snapshot = function () {
    const C = FD.C, d = { p: { hp: FD.S.hp, block: C.player.block } };
    C.enemies.forEach((e, i) => { d[i] = { hp: e.hp, block: e.block }; });
    return d;
  };
  // 1体ぶんのバーだけ書き換える
  UI.setBar = function (key, hp, block) {
    if (!UI.disp) return;
    const cur = UI.disp[key] || (UI.disp[key] = { hp: 0, block: 0 });
    if (hp !== undefined && hp !== null) cur.hp = hp;
    if (block !== undefined && block !== null) cur.block = block;
    const node = document.getElementById(key === 'p' ? 'up' : 'u' + key);
    if (!node) return;
    const bars = node.querySelector('.bars');
    const maxHp = key === 'p' ? FD.S.maxHp : FD.C.enemies[key] && FD.C.enemies[key].maxHp;
    if (bars && maxHp) bars.outerHTML = barsHtml(cur.hp, maxHp, cur.block, false);
    if (key === 'p') { const t = document.querySelector('.topbar .hp'); if (t) t.textContent = `♥${cur.hp}/${FD.S.maxHp}`; }
  };

  UI.screens.combat = {
    after() {
      const cv = document.getElementById('backdrop');
      if (!cv) return;
      const f = cv.parentElement;
      cv.width = Math.max(8, Math.ceil(f.clientWidth / 4)); cv.height = Math.max(8, Math.ceil(f.clientHeight / 4));
      FD.drawBackdrop(cv, FD.S.act);
    },
    html() {
      const S = FD.S, C = FD.C;
      const W = Math.min(430, document.getElementById('app').clientWidth || 390);
      const n = C.enemies.length;
      const selCard = UI.sel >= 0 ? C.hand[UI.sel] : null;
      const potTgt = UI.potSel >= 0 && S.potions && S.potions[UI.potSel] ? FD.POTIONS[S.potions[UI.potSel]] : null;
      const targeting = (selCard && FD.needsTarget(selCard) && FD.canPlay(UI.sel).ok) || (potTgt && potTgt.tgt === 'enemy');
      const enemies = C.enemies.map((e, i) => {
        const d = FD.ENEMIES[e.id];
        const sz = Math.min(Math.round(100 * (d.scale || 1)), Math.floor((W - 10) / n) - 6, 170);
        const cls = ['unit', 'enemy'];
        if (e.dead) cls.push(UI.dying.has(i) ? 'dead' : 'gone');
        if (targeting && !e.dead) cls.push('targetable');
        return `<div class="${cls.join(' ')}" id="u${i}" data-act="tapEnemy" data-i="${i}" style="--sz:${sz}px">
          ${e.dead ? '<div class="intent"></div>' : intentHtml(e)}
          ${UI.enemySpr(e, null, 'body')}
          ${unitBars(e, e.hp, e.maxHp, i)}
          <div class="ename">${esc(e.name)}</div>
        </div>`;
      }).join('');
      const p = C.player;
      let inc = 0;
      FD.alive().forEach(e => { const ii = FD.intentInfo(e); if (ii && ii.dmg !== null) inc += ii.dmg * ii.hits; });
      const net = Math.max(0, inc - p.block);
      const incHtml = inc > 0 && C.phase === 'player' ? `<div class="incoming ${net === 0 ? 'safe' : ''}">${net === 0 ? `敵の攻撃${inc}を防げる` : `被ダメ予測 ${net}`}</div>` : '';
      const player = `<div class="unit player" id="up" data-act="tapPlayer">
        ${UI.spr(FD.CHARS[S.char].spr, null, { cls: 'body' })}
        ${unitBars(p, S.hp, S.maxHp, 'p')}
        ${incHtml}
      </div>`;

      // 情報欄
      let info;
      if (potTgt) {
        info = `<div><b>${esc(potTgt.name)}</b>　${esc(potTgt.desc)}<br><b>▶ 対象の敵をタップ</b>（ポーションをもう一度タップでやめる）</div>`;
      } else if (selCard) {
        const chk = FD.canPlay(UI.sel);
        const d = FD.cardDef(selCard);
        let hint = '';
        if (!chk.ok) hint = `<span style="color:#ff8080">（${chk.why}）</span>`;
        else if (FD.needsTarget(selCard)) hint = FD.alive().length > 1 ? '<br><b>▶ 対象の敵をタップ</b>' : '<br><b>▶ もう一度タップで使用</b>';
        else hint = '<br><b>▶ もう一度タップで使用</b>';
        info = `<div><b>${esc(FD.cardName(selCard))}</b>（${FD.typeJP(d.type)}）${esc(FD.cardDesc(selCard))}${hint}</div>`;
      } else {
        info = `<div class="dim">ターン${C.turn}　カードをタップして選択</div>`;
      }

      // 手札
      const hn = C.hand.length;
      const cw = window.innerHeight >= 780 ? 80 : 76;
      const step = hn > 1 ? Math.min(cw + 4, (W - 12 - cw) / (hn - 1)) : 0;
      const total = cw + step * (hn - 1);
      const left0 = (W - total) / 2;
      const hand = C.hand.map((c, i) => {
        const isNew = !UI.prevHand.has(c.uid);
        return UI.cardHtml(c, {
          act: 'tapCard', i, sel: UI.sel === i, cant: !FD.canPlay(i).ok, extra: isNew ? 'drawn' : '',
          style: `left:${left0 + step * i}px;z-index:${i + 1};${isNew ? `animation-delay:${(i % 10) * 0.04}s` : ''}`,
        });
      }).join('');
      UI.prevHand = new Set(C.hand.map(c => c.uid));

      const anyPlayable = C.hand.some((c, i) => FD.canPlay(i).ok);
      const actCls = S.act === 2 ? 'act2' : S.act === 3 ? 'act3' : '';
      return `<div class="scr combat ${actCls}">${UI.topbar()}
        <div class="field">
          <canvas class="backdrop" id="backdrop" width="8" height="8"></canvas>
          <div class="enemies">${enemies}</div>
          <div class="prow">${player}</div>
        </div>
        <div class="info">${info}</div>
        <div class="ctrl">
          <div class="energy ${C.energy === 0 ? 'zero' : ''}" id="energy">${C.energy}/${3 + FD.relicSum('energy') + (p.st.mana || 0)}</div>
          <div class="pile" data-act="viewDraw" data-free="1">山札<b>${C.draw.length}</b></div>
          <div class="pile" data-act="viewDiscard" data-free="1">捨て札<b>${C.discard.length}</b></div>
          ${(() => { const g = p.gauge || 0, full = g >= FD.GAUGE_MAX; return `<div class="ult ${full ? 'full' : ''}" id="ultbtn" data-act="ultInfo" style="--g:${g / FD.GAUGE_MAX * 100}%"><span>奥義</span><b>${full ? 'MAX' : g + '/' + FD.GAUGE_MAX}</b></div>`; })()}
          <span class="sp"></span>
          <button class="btn endturn ${!anyPlayable && C.phase === 'player' ? 'flash' : ''} ${C.phase !== 'player' ? 'disabled' : ''}" data-act="endTurn">${C.phase === 'player' ? 'ターン終了' : '敵のターン'}</button>
        </div>
        <div class="hand">${hand}</div>
      </div>`;
    },
  };

  // ===== 操作 =====
  A.tapCard = d => {
    const C = FD.C, i = +d.i;
    if (C.phase !== 'player' || C.over) return;
    if (UI.sel === i) {
      const chk = FD.canPlay(i);
      if (!chk.ok) { FD.sfx('debuff'); UI.toast(chk.why); return; }
      if (FD.needsTarget(C.hand[i])) {
        const alive = FD.alive();
        if (alive.length === 1) { UI.doPlay(i, C.enemies.indexOf(alive[0])); return; }
        UI.toast('対象の敵をタップ');
        return;
      }
      UI.doPlay(i, 0);
      return;
    }
    FD.sfx('tap');
    UI.sel = i; UI.potSel = -1;
    UI.render();
  };
  A.tapEnemy = d => {
    const C = FD.C, i = +d.i, e = C.enemies[i];
    if (!e || e.dead) return;
    if (UI.potSel >= 0 && C.phase === 'player') { UI.doPotion(UI.potSel, i); return; }
    if (UI.sel >= 0 && C.hand[UI.sel] && FD.needsTarget(C.hand[UI.sel]) && FD.canPlay(UI.sel).ok && C.phase === 'player') {
      UI.doPlay(UI.sel, i);
      return;
    }
    FD.sfx('tap');
    const tr = (e.traits || []).map(k => `<div class="trait"><b>特性：${FD.TRAITS[k].n}</b>　${FD.TRAITS[k].d}</div>`).join('');
    UI.modal(`<div class="tip">${UI.enemySpr(e, 56)}<div><div class="tn">${esc(e.name)}　HP ${e.hp}/${e.maxHp}${e.block ? `　ブロック${e.block}` : ''}</div><div class="td">${esc(intentText(e))}</div></div></div>${tr}<hr style="border-color:#0006">` + UI.statusTipHtml(e.st));
  };
  A.tapPlayer = () => {
    FD.sfx('tap');
    const S = FD.S, p = FD.C.player;
    UI.modal(`<h3>${FD.CHARS[S.char].name}　HP ${S.hp}/${S.maxHp}${p.block ? `　ブロック${p.block}` : ''}</h3>` + UI.statusTipHtml(p.st));
  };
  A.viewDraw = () => {
    const C = FD.C;
    UI.modal(`<h3>山札（${C.draw.length}枚・順不同）</h3>` + UI.deckListHtml(C.draw));
  };
  A.viewDiscard = () => {
    const C = FD.C;
    UI.modal(`<h3>捨て札（${C.discard.length}枚）</h3>` + UI.deckListHtml(C.discard) + (C.exhaust.length ? `<h3>廃棄（${C.exhaust.length}枚）</h3>` + UI.deckListHtml(C.exhaust) : ''));
  };
  A.ultInfo = () => {
    const u = FD.curUlt(), C = FD.C;
    const can = FD.canUlt();
    FD.sfx('tap');
    UI.mact.ultGo = () => { UI.closeModal(); UI.doUlt(); };
    UI.modal(`<h3 style="color:var(--gold)">奥義「${esc(u.name)}」</h3><p class="evtext">${esc(u.desc)}</p>
      <p class="dim" style="font-size:12px">カードを使うたび・攻撃でダメージを受けるたびにゲージが1溜まる（最大${FD.GAUGE_MAX}）。満タンでエネルギーを使わずに発動できる。ゲージは戦闘ごとにリセット。</p>
      <button class="btn primary ${can ? '' : 'disabled'}" data-mact="ultGo">${can ? '発動する' : `ゲージ ${C.player.gauge || 0}/${FD.GAUGE_MAX}`}</button>`);
  };
  UI.doUlt = async function () {
    const C = FD.C;
    if (!FD.canUlt() || UI.busy) return;
    UI.busy = true; UI.sel = -1;
    const snap = UI.snapshot();
    FD.useUlt();
    const fx = C.fx.splice(0);
    UI.prepDying(fx);
    UI.disp = snap;
    UI.render();
    await UI.playFx(fx);
    UI.disp = null;
    UI.dying.clear();
    if (stale(C)) return;
    FD.saveRun();
    if (C.over) { await UI.combatEnd(); return; }
    UI.render();
    UI.busy = false;
  };
  A.endTurn = () => {
    const C = FD.C;
    if (C.phase !== 'player' || C.over) return;
    UI.endTurn();
  };

  // ===== 進行 =====
  function el(tgt) { return document.getElementById(tgt === 'p' ? 'up' : 'u' + tgt); }
  function pulse(node, cls) { if (!node) return; node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }
  // 演出の途中でタイトルに戻った・冒険をやめた場合は中断する
  const stale = C => UI.view !== 'run' || FD.C !== C;
  UI.prepDying = fx => { UI.dying = new Set(fx.filter(f => f.t === 'die').map(f => f.tgt)); };

  UI.playFx = async function (fx) {
    for (const f of fx) {
      const node = f.tgt !== undefined ? el(f.tgt) : null;
      switch (f.t) {
        case 'dmg':
          if (f.n > 0) {
            UI.floatAt(node, f.n, 'dmg');
            pulse(node, 'hit');
            if (f.tgt === 'p') { pulse(document.querySelector('#app .scr'), 'shake'); pulse(document.querySelector('#app .field'), 'flashred'); }
            else UI.slashAt(node && node.querySelector('canvas.body'));
            FD.sfx(f.n >= 15 ? 'bighit' : 'hit');
          }
          if (f.blocked > 0) { UI.floatAt(node, 'ブロック' + f.blocked, 'blocked', -20); if (f.n === 0) FD.sfx('blocked'); }
          UI.setBar(f.tgt, f.hp, f.block);
          await UI.wait(110);
          break;
        case 'block': UI.setBar(f.tgt, null, f.block); if (f.n > 0) { UI.floatAt(node, '+' + f.n, 'blk'); FD.sfx('block'); await UI.wait(80); } break;
        case 'heal': UI.setBar(f.tgt, f.hp, null); if (f.n > 0) { UI.floatAt(node, '+' + f.n, 'heal'); FD.sfx('heal'); await UI.wait(80); } break;
        case 'st': {
          const def = FD.STATUS[f.st];
          if (!def || f.st === 'phase2') break;
          const txt = def.n + (f.n > 0 ? '+' + f.n : f.n);
          UI.floatAt(node, txt, 'msg', -30);
          FD.sfx(def.debuff ? 'debuff' : 'buff');
          await UI.wait(70);
          break;
        }
        case 'msg': UI.floatAt(node, f.text, 'msg', -40); if (f.big) { UI.banner(f.text); await UI.wait(700); } await UI.wait(80); break;
        case 'eact': pulse(node, 'lunge'); UI.floatAt(node, f.name, 'msg', -60); await UI.wait(220); break;
        case 'die': FD.sfx('die'); await UI.wait(150); break;
        case 'ult': UI.banner('奥義「' + f.name + '」', 'ultb'); FD.sfx('ult'); pulse(document.getElementById('up'), 'lunge'); await UI.wait(650); break;
        case 'summon': if (UI.disp) UI.disp[f.tgt] = { hp: f.hp, block: 0 }; UI.render(); FD.sfx('debuff'); UI.floatAt(el(f.tgt), f.name + '出現', 'msg'); await UI.wait(300); break;
        case 'potion': UI.floatAt(document.getElementById('up'), f.name, 'msg'); FD.sfx('heal'); await UI.wait(250); break;
        case 'gold': UI.floatAt(document.getElementById('energy'), '金貨+' + f.n, 'msg'); FD.sfx('coin'); break;
        case 'energy': UI.floatAt(document.getElementById('energy'), '+' + f.n, 'msg'); break;
      }
    }
  };

  UI.doPlay = async function (i, t) {
    const C = FD.C;
    const d = FD.cardDef(C.hand[i]);
    UI.busy = true; UI.sel = -1;
    FD.sfx('card');
    UI.flyCard(document.querySelector(`.hand .card[data-i="${i}"]`), FD.needsTarget(C.hand[i]) ? document.getElementById('u' + t) : null);
    const snap = UI.snapshot();
    if (!FD.playCard(i, t)) { UI.busy = false; UI.render(); return; }
    const fx = C.fx.splice(0);
    UI.prepDying(fx);
    UI.disp = snap;
    UI.render();
    if (d.type === 'attack') pulse(document.getElementById('up'), 'lunge');
    await UI.playFx(fx);
    UI.disp = null;
    UI.dying.clear();
    if (stale(C)) return;
    FD.saveRun();
    if (C.over) { await UI.combatEnd(); return; }
    UI.busy = false;
  };

  // 使ったカードが対象へ飛んでいく演出
  UI.flyCard = function (cardEl, targetEl) {
    if (!cardEl) return;
    const r = cardEl.getBoundingClientRect();
    const g = cardEl.cloneNode(true);
    g.classList.remove('sel', 'drawn');
    g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;bottom:auto;width:${r.width}px;height:${r.height}px;margin:0;z-index:95;transition:transform .28s ease-in, opacity .28s ease-in;`;
    document.getElementById('fxlayer').appendChild(g);
    let dx = 0, dy = -140;
    if (targetEl) { const t = targetEl.getBoundingClientRect(); dx = t.left + t.width / 2 - (r.left + r.width / 2); dy = t.top + t.height / 2 - (r.top + r.height / 2); }
    requestAnimationFrame(() => { g.style.transform = `translate(${dx}px, ${dy}px) scale(.45) rotate(${dx > 0 ? 12 : -12}deg)`; g.style.opacity = '0'; });
    setTimeout(() => g.remove(), 320);
  };

  UI.endTurn = async function () {
    const C = FD.C;
    UI.busy = true; UI.sel = -1;
    const snap = UI.snapshot();
    FD.endPlayerTurn();
    const fx = C.fx.splice(0);
    UI.disp = snap;
    UI.render();
    await UI.playFx(fx);
    UI.disp = null;
    if (stale(C)) return;
    FD.saveRun();
    if (C.over) { await UI.combatEnd(); return; }
    await UI.enemyPhase();
  };

  UI.enemyPhase = async function () {
    const C = FD.C;
    UI.busy = true;
    let guard = 0;
    while (C.phase === 'enemy' && !C.over && guard++ < 20) {
      await UI.wait(260);
      if (stale(C)) return;
      const snap = UI.snapshot();
      FD.enemyStep();
      const fx = C.fx.splice(0);
      UI.prepDying(fx);
      UI.disp = snap;
      UI.render();
      await UI.playFx(fx);
      UI.disp = null;
      UI.dying.clear();
      if (stale(C)) return;
      FD.saveRun();
    }
    if (C.over) { await UI.combatEnd(); return; }
    FD.sfx('turn');
    UI.render();
    UI.toast('あなたのターン');
    UI.busy = false;
  };

  UI.combatEnd = async function () {
    const C = FD.C;
    UI.busy = true;
    await UI.wait(300);
    if (C.over === 'win') {
      FD.sfx('win');
      UI.banner(C.kind === 'boss' ? 'ボス撃破！' : '勝利！');
      await UI.wait(1100);
    } else {
      FD.sfx('lose');
      UI.banner('力尽きた…', 'lose');
      await UI.wait(1500);
    }
    if (stale(C)) { UI.busy = false; return; }
    FD.finishCombat();
    FD.saveRun();
    UI.sel = -1;
    UI.busy = false;
    UI.render();
  };

  UI.combatIntro = function () {
    const C = FD.C;
    if (C.kind === 'boss') { UI.banner('ボス：' + C.enemies[0].name); FD.sfx('bighit'); }
    else if (C.kind === 'elite') { UI.banner('エリート：' + C.enemies[0].name); FD.sfx('hit'); }
    else {
      const tr = [...new Set(C.enemies.flatMap(e => e.traits || []))];
      if (tr.length) { UI.banner('特性：' + tr.map(k => FD.TRAITS[k].n).join('・')); FD.sfx('debuff'); }
    }
  };

  UI.resumeCombat = function () {
    const C = FD.C;
    if (!C) return;
    C.fx = [];
    if (C.over) { UI.combatEnd(); return; }
    if (C.phase === 'enemy') UI.enemyPhase();
  };
})();
