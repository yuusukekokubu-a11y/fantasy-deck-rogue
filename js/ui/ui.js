// 画面の土台：描画の振り分け・共通部品・モーダル・演出
(function () {
  'use strict';
  const UI = FD.UI = {
    view: 'title', sel: -1, busy: false, charSel: 'knight', ascSel: 0, codexTab: 'cards',
    rewardCardSel: -1, bossSel: -1, screens: {}, act: {},
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  UI.esc = esc;
  UI.wait = ms => new Promise(r => setTimeout(r, ms / (FD.M && FD.M.settings.speed === 2 ? 2 : 1)));

  // ===== canvas タグ =====
  UI.spr = function (name, px, o) {
    o = o || {};
    const k = 6;
    return `<canvas class="${o.cls || ''}" width="${18 * k}" height="${18 * k}" data-spr="${name}"${o.pal ? ` data-pal="${o.pal}"` : ''}${o.flip ? ' data-flip="1"' : ''}${o.crown ? ' data-crown="1"' : ''}${o.horns ? ' data-horns="1"' : ''} style="${px ? `width:${px}px;height:${px}px;` : ''}${o.style || ''}"></canvas>`;
  };
  UI.icon = function (name, px, tint, cls) {
    return `<canvas class="${cls || ''}" width="36" height="36" data-icon="${name}"${tint ? ` data-tint="${tint}"` : ''}${px ? ` style="width:${px}px;height:${px}px"` : ''}></canvas>`;
  };
  UI.enemySpr = function (e, px, cls) {
    const d = FD.ENEMIES[e.id];
    return UI.spr(d.spr, px, { pal: d.pal, flip: ['knight', 'mage', 'rogue', 'priest'].includes(d.spr), crown: d.crown, horns: d.horns, cls });
  };

  // ===== カード =====
  UI.cardHtml = function (card, o) {
    o = o || {};
    const d = FD.cardDef(card);
    const cls = ['card', d.color || d.type, 'r-' + d.rar, 't-' + d.type, 'k-' + (d.cls || 'neutral')];
    if (card.up) cls.push('up');
    if (card.gr) cls.push('g' + card.gr);
    if (o.big) cls.push('big');
    if (o.sel) cls.push('sel');
    if (o.cant) cls.push('cant');
    if (o.chosen) cls.push('chosen');
    if (o.extra) cls.push(o.extra);
    const cost = d.cost === -1 ? 'X' : d.cost === -2 ? '' : d.cost;
    const attrs = o.act ? ` data-act="${o.act}" data-i="${o.i}"${o.uid !== undefined ? ` data-uid="${o.uid}"` : ''}` : '';
    const aw = o.big ? 88 : 66, ah = o.big ? 52 : 39;
    const art = `<canvas width="${aw}" height="${ah}" data-cart="${d.art}" data-cid="${card.id}" data-ccls="${d.color || d.cls || 'neutral'}" data-ctype="${d.type}" data-motif="${FD.cardMotifs(d).join(',')}"></canvas>`;
    // 刻印の小さな印（漢字1文字）
    let ins = '';
    if (card.ins && card.ins.length || card.uq) {
      ins = '<div class="ins">' + (card.uq ? `<i class="uq">${FD.UNIQUE_AFFIXES[card.uq].n[0]}</i>` : '') +
        (card.ins || []).map(a => FD.AFFIXES[a.k] ? `<i>${FD.AFFIXES[a.k].n[0]}</i>` : '').join('') + '</div>';
    }
    return `<div class="${cls.join(' ')}"${attrs}${o.style ? ` style="${o.style}"` : ''}>` +
      (cost !== '' ? `<div class="cost">${cost}</div>` : '') +
      `<div class="cname">${esc(FD.cardName(card))}</div>` +
      `<div class="art">${art}</div>` +
      `<div class="cdesc">${esc(FD.cardDesc(card))}</div>` +
      (o.big ? `<div class="ctype">${FD.typeJP(d.type)}・${FD.rarJP(d.rar)}</div>` : '') +
      ins + (card.gr >= 2 ? '<div class="holo"></div>' : '') +
      `</div>`;
  };

  // ===== 上部バー =====
  UI.topbar = function () {
    const S = FD.S;
    const fl = S.pos ? (S.pos.r === 'boss' ? 'ボス' : (S.pos.r + 1) + '階') : '入口';
    return `<div class="topbar">
      <span class="hp">♥${UI.disp && UI.disp.p ? UI.disp.p.hp : S.hp}/${S.maxHp}</span>
      <span class="gd">●${S.gold}</span>
      <span class="fl">第${S.act}幕 ${fl}</span>
      <span class="sp"></span>
      <button class="tb" data-act="showDeck" data-free="1">デッキ ${S.deck.length}</button>
      <button class="tb" data-act="menu" data-free="1">≡</button>
    </div>` + UI.relicbar();
  };
  UI.relicbar = function () {
    const S = FD.S;
    return `<div class="relicrow"><div class="relicbar">${S.relics.map(id => `<div class="relic" data-act="relicTip" data-id="${id}" data-free="1">${UI.icon(FD.RELICS[id].icon, 28, null)}</div>`).join('')}</div>${UI.potbar()}</div>`;
  };
  UI.potSel = -1;
  UI.potbar = function () {
    const S = FD.S, pots = S.potions || [], n = FD.potionSlots();
    let h = '';
    for (let i = 0; i < n; i++) {
      const id = pots[i];
      h += id ? `<div class="pot ${UI.potSel === i ? 'sel' : ''}" data-act="potTip" data-i="${i}">${UI.icon('flask', 26, FD.POTIONS[id].col)}</div>` : '<div class="pot empty"></div>';
    }
    return `<div class="potbar">${h}</div>`;
  };
  UI.act.potTip = d => {
    const S = FD.S, i = +d.i, id = S.potions[i];
    if (!id) return;
    const p = FD.POTIONS[id];
    FD.sfx('tap');
    if (UI.potSel === i) { UI.potSel = -1; UI.render(); return; }
    const can = FD.canUsePotion(i);
    UI.mact.potUse = () => {
      UI.closeModal();
      const C = FD.C;
      if (p.tgt === 'enemy' && C) {
        const alive = FD.alive();
        if (alive.length === 1) { UI.doPotion(i, C.enemies.indexOf(alive[0])); return; }
        UI.sel = -1; UI.potSel = i; UI.render(); UI.toast('対象の敵をタップ');
        return;
      }
      UI.doPotion(i, 0);
    };
    UI.mact.potDrop = () => { FD.discardPotion(i); UI.potSel = -1; UI.closeModal(); FD.sfx('tap'); UI.commit(); };
    UI.modal(`<div class="tip">${UI.icon('flask', 48, p.col)}<div><div class="tn">${esc(p.name)}</div><div class="td">${esc(p.desc)}</div></div></div>
      <div class="row" style="gap:8px;justify-content:center;margin-top:10px">
        <button class="btn primary ${can ? '' : 'disabled'}" data-mact="potUse">${can ? '使う' : (FD.C ? '自分のターンに使える' : '戦闘中に使える')}</button>
        <button class="btn small red" data-mact="potDrop">捨てる</button>
      </div>`);
  };
  // ポーション使用（戦闘外は回復薬のみ）
  UI.doPotion = async function (i, ti) {
    const C = FD.C;
    UI.potSel = -1;
    if (!C) { if (FD.usePotion(i, ti)) FD.sfx('heal'); UI.commit(); return; }
    if (UI.busy || !FD.canUsePotion(i)) return;
    UI.busy = true; UI.sel = -1;
    const snap = UI.snapshot();
    if (!FD.usePotion(i, ti)) { UI.busy = false; UI.render(); return; }
    const fx = C.fx.splice(0);
    UI.prepDying(fx);
    UI.disp = snap;
    UI.render();
    await UI.playFx(fx);
    UI.disp = null;
    UI.dying.clear();
    if (FD.C !== C) return;
    FD.saveRun();
    if (C.over) { await UI.combatEnd(); return; }
    UI.render();
    UI.busy = false;
  };

  // ===== モーダル =====
  UI.modal = function (html, opts) {
    const m = document.getElementById('modal');
    m.innerHTML = `<div class="mbox"><div class="mbody">${html}</div>${opts && opts.noClose ? '' : '<button class="btn small" data-mact="close">閉じる</button>'}</div>`;
    m.classList.remove('hidden');
    FD.paintAll(m);
    UI.modalOpen = true;
  };
  UI.closeModal = function () {
    const m = document.getElementById('modal');
    m.classList.add('hidden'); m.innerHTML = '';
    UI.modalOpen = false;
  };
  UI.mact = {
    close: () => UI.closeModal(),
  };
  UI.confirm = function (text, yesLabel, onYes) {
    UI.mact._yes = () => { UI.closeModal(); onYes(); };
    UI.modal(`<p class="evtext">${text}</p><div class="row"><button class="btn red" data-mact="_yes">${yesLabel}</button><button class="btn" data-mact="close">やめる</button></div>`, { noClose: true });
  };

  UI.relicTipHtml = function (id) {
    const r = FD.RELICS[id];
    return `<div class="tip">${UI.icon(r.icon, 32)}<div><div class="tn">${esc(r.name)}</div><div class="td">${esc(r.desc)}</div></div></div>`;
  };
  UI.statusTipHtml = function (st) {
    let h = '';
    for (const k in st) {
      const def = FD.STATUS[k]; if (!def) continue;
      h += `<div class="tip">${UI.icon(def.icon, 24, def.c)}<div><div class="tn" style="color:${def.c}">${def.n} ${st[k]}</div><div class="td">${esc(def.d(st[k]))}</div></div></div>`;
    }
    return h || '<div class="dim">状態変化なし</div>';
  };
  UI.stsHtml = function (st) {
    let h = '';
    for (const k in st) {
      const def = FD.STATUS[k]; if (!def) continue;
      const showN = !['barricade', 'phase2'].includes(k);
      h += `<div class="st">${UI.icon(def.icon, 14, def.c)}${showN ? `<b style="color:${def.c}">${st[k]}</b>` : ''}</div>`;
    }
    return h;
  };

  UI.deckListHtml = function (cards, opts) {
    opts = opts || {};
    const sorted = cards.slice().sort((a, b) => {
      const da = FD.CARDS[a.id], db = FD.CARDS[b.id];
      const t = { attack: 0, skill: 1, power: 2 };
      return (t[da.type] - t[db.type]) || (da.cost - db.cost) || da.name.localeCompare(db.name);
    });
    if (!sorted.length) return '<p class="dim center">カードがない</p>';
    return `<div class="cardgrid">${sorted.map(c => UI.cardHtml(c, { big: true, act: opts.act, i: 0, uid: c.uid, chosen: opts.chosen === c.uid })).join('')}</div>`;
  };

  // ===== 演出 =====
  UI.floatAt = function (el, text, cls, dy) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'fnum ' + (cls || '');
    d.textContent = text;
    d.style.left = (r.left + r.width / 2 + (Math.random() * 24 - 12)) + 'px';
    d.style.top = (r.top + r.height * 0.4 + (dy || 0)) + 'px';
    document.getElementById('fxlayer').appendChild(d);
    setTimeout(() => d.remove(), 1000);
  };
  UI.slashAt = function (el) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'slash';
    d.style.left = (r.left + r.width / 2) + 'px';
    d.style.top = (r.top + r.height / 2) + 'px';
    document.getElementById('fxlayer').appendChild(d);
    setTimeout(() => d.remove(), 350);
  };
  UI.banner = function (text, cls) {
    const scr = document.querySelector('#app .scr');
    if (!scr) return;
    const b = document.createElement('div');
    b.className = 'banner ' + (cls || '');
    b.textContent = text;
    scr.appendChild(b);
    setTimeout(() => b.remove(), 1200);
  };
  UI.toast = function (text) {
    const scr = document.querySelector('#app .scr');
    if (!scr) return;
    const b = document.createElement('div');
    b.className = 'banner small';
    b.textContent = text;
    scr.appendChild(b);
    setTimeout(() => b.remove(), 900);
  };

  // ===== 描画の振り分け =====
  UI.current = function () {
    if (UI.view !== 'run' || !FD.S) return UI.view;
    if (FD.S.select) return 'select';
    return FD.S.screen;
  };
  UI.render = function () {
    const app = document.getElementById('app');
    const name = UI.current();
    const scr = UI.screens[name];
    if (!scr) { app.innerHTML = `<div class="scr pad">不明な画面: ${esc(name)}</div>`; return; }
    app.innerHTML = scr.html();
    FD.paintAll(app);
    if (scr.after) scr.after();
  };
  UI.go = function (view) { UI.view = view; UI.render(); };

  // 進行を保存して再描画
  UI.commit = function () { FD.saveRun(); UI.render(); };

  UI.init = function () {
    const app = document.getElementById('app');
    app.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (!el || !app.contains(el)) return;
      if (UI.busy && !el.dataset.free) return;
      const fn = UI.act[el.dataset.act];
      if (fn) { e.preventDefault(); fn(el.dataset, el); }
    });
    const m = document.getElementById('modal');
    m.addEventListener('click', e => {
      const el = e.target.closest('[data-mact]');
      if (el) { const fn = UI.mact[el.dataset.mact]; if (fn) fn(el.dataset, el); return; }
      if (e.target === m) UI.closeModal();
    });
  };

  // ===== 共通の操作 =====
  UI.act.relicTip = d => { FD.sfx('tap'); UI.modal(UI.relicTipHtml(d.id)); };
  UI.act.showDeck = () => { FD.sfx('tap'); UI.modal(`<h3>デッキ（${FD.S.deck.length}枚）</h3>` + UI.deckListHtml(FD.S.deck)); };
  UI.act.menu = () => {
    FD.sfx('tap');
    const M = FD.M;
    UI.mact.toTitle = () => { UI.closeModal(); FD.saveRun(); UI.busy = false; UI.go('title'); };
    UI.mact.sound = () => { M.settings.sound = !M.settings.sound; FD.saveMeta(); UI.act.menu(); };
    UI.mact.speed = () => { M.settings.speed = M.settings.speed === 2 ? 1 : 2; FD.saveMeta(); UI.act.menu(); };
    UI.mact.abandon = () => UI.confirm('この冒険をあきらめますか？<br>（ここまでの到達度で名声を得ます）', 'あきらめる', () => { UI.busy = false; FD.endRun(false); UI.render(); });
    UI.mact.help = () => UI.modal(UI.helpHtml());
    UI.modal(`<h3>メニュー</h3>
      <button class="btn" data-mact="help">遊び方</button>
      <button class="btn" data-mact="sound">効果音：${M.settings.sound ? 'オン' : 'オフ'}</button>
      <button class="btn" data-mact="speed">演出速度：${M.settings.speed === 2 ? '速い' : '普通'}</button>
      <button class="btn" data-mact="toTitle">中断してタイトルへ<span class="sub">続きから再開できます</span></button>
      <button class="btn red" data-mact="abandon">冒険をあきらめる</button>`);
  };
  UI.helpHtml = function () {
    return `<h3>遊び方</h3><div class="evtext" style="font-size:13px">
<b>目的</b>：3つの幕を進み、最後の魔王を倒すこと。
<b>マップ</b>：光っている部屋をタップして進む。上へ行くほどボスに近づく。先の部屋をタップすると旗の印がつき、通る予定の道が光る。
<b>戦闘</b>：
・カードをタップで選択、もう一度タップ（または敵をタップ）で使う
・カードの左上の数字はエネルギー。毎ターン3回復
・敵の頭上の表示が次の行動。剣のマークと数字は攻撃ダメージ
・ブロックはそのターンだけダメージを防ぐ
・使い終わったら「ターン終了」
<b>奥義ゲージ</b>：カードを使うたび・攻撃でHPが減るたびにたまる。MAXでタップするとキャラ固有の奥義を発動（エネルギー不要）。
<b>毒と火傷</b>：毒はターン開始時にダメージ。火傷は攻撃を受けるたび1ヒットごとに追加ダメージ（連続攻撃と好相性）。
<b>敵の特性</b>：「凶暴な」「棘の」など二つ名の付いた敵は特別な強化を持つ。敵をタップで内容を確認。倒すと金貨が多め。
<b>成長</b>：戦闘の報酬でカードを増やし、休憩所で強化、商店で削除。
<b>周回</b>：冒険が終わると名声を得て、新しいカード・レリック・キャラクターが解放される。
<b>倉庫</b>：ボスを倒すと他キャラの「未鑑定のカード」が手に入る。冒険の後に倉庫で鑑定し、キャラ選択画面で装備すると初期デッキに加えて始められる。分解した魔石で錬成もできる。
敵・自分・レリックをタップすると説明が見られる。</div>`;
  };
})();
