// 戦闘以外の画面
(function () {
  'use strict';
  const UI = FD.UI, esc = UI.esc, SC = UI.screens, A = UI.act;

  const NODE_ICON = { fight: ['swords'], elite: ['skull', '#ff6060'], event: ['quest'], shop: ['coin'], rest: ['fire'], treasure: ['chest'], boss: ['crown'] };
  const NODE_JP = { fight: '戦闘', elite: 'エリート', event: 'イベント', shop: '商店', rest: '休憩', treasure: '宝箱', boss: 'ボス' };
  const ASC_DESC = ['通常の難易度', '特性つきの敵が増える・エリートのHP+20%', '通常の敵のHP+10%・攻撃+1', 'エリートの特性が2つ・休憩所の回復量20%・ポーション枠-1', 'ボスにも特性・ボスのHP+15%・攻撃+2', '呪縛入りデッキ・エリートの攻撃+2'];

  // ===== タイトル =====
  SC.title = {
    html() {
      const M = FD.M;
      const cont = FD.hasRun();
      return `<div class="scr title-scr">
        <div class="logo">
          <div class="t1">FANTASY DECK ROGUE</div>
          <div class="t2">ドット勇者の<br>迷宮デッキ</div>
          <div class="t3">ローグライト・デッキ構築</div>
        </div>
        <div class="title-art">
          ${UI.spr('knight', 96, { cls: 'bob' })}
          ${M.chars.mage ? UI.spr('mage', 80, { cls: 'bob2' }) : ''}
          ${UI.spr('demon', 130, { pal: 'lord', crown: true, cls: 'boss bob3', flip: false })}
        </div>
        <div class="title-btns">
          <div class="title-meta">名声ランク ${M.rank}「${FD.RANK_NAMES[M.rank]}」・名声 ${M.fame}・クリア ${M.wins}回</div>
          ${cont ? `<button class="btn primary" data-act="continue">続きから</button>` : ''}
          <button class="btn ${cont ? '' : 'primary'}" data-act="newGame">新しい冒険</button>
          <button class="btn" data-act="stash">倉庫${M.unid && M.unid.length ? `<span class="badge">未鑑定 ${M.unid.length}</span>` : ''}</button>
          <div class="row">
            <button class="btn" data-act="codex">図鑑・記録</button>
            <button class="btn" data-act="titleHelp">遊び方</button>
          </div>
          <button class="btn small" data-act="settings">設定</button>
        </div>
      </div>`;
    },
  };
  A.continue = () => {
    FD.sfx('tap');
    UI.prevHand = new Set();
    if (!FD.loadRun()) { UI.render(); return; }
    UI.view = 'run'; UI.sel = -1;
    UI.render();
    if (FD.S.screen === 'combat') UI.resumeCombat();
  };
  A.newGame = () => {
    FD.sfx('tap');
    if (FD.hasRun()) {
      UI.confirm('進行中の冒険があります。<br>新しく始めると、今の冒険は失われます。', '新しく始める', () => { FD.clearRun(); UI.go('chars'); });
      return;
    }
    UI.go('chars');
  };
  A.titleHelp = () => UI.modal(UI.helpHtml());
  A.codex = () => { UI.codexTab = 'cards'; UI.go('codex'); };
  A.settings = () => {
    const M = FD.M;
    UI.mact.sound = () => { M.settings.sound = !M.settings.sound; FD.saveMeta(); A.settings(); };
    UI.mact.speed = () => { M.settings.speed = M.settings.speed === 2 ? 1 : 2; FD.saveMeta(); A.settings(); };
    UI.mact.reset = () => UI.confirm('すべての記録（名声・解放・進行中の冒険）を消去します。<br>元に戻せません。', '消去する', () => { FD.resetMeta(); UI.go('title'); });
    UI.modal(`<h3>設定</h3>
      <button class="btn" data-mact="sound">効果音：${M.settings.sound ? 'オン' : 'オフ'}</button>
      <button class="btn" data-mact="speed">演出速度：${M.settings.speed === 2 ? '速い' : '普通'}</button>
      <button class="btn red" data-mact="reset">記録をすべて消去</button>`);
  };
  A.back = () => { FD.sfx('tap'); UI.go('title'); };

  // ===== キャラ選択 =====
  SC.chars = {
    html() {
      const M = FD.M;
      if (!M.chars[UI.charSel]) UI.charSel = 'knight';
      UI.ascSel = Math.min(UI.ascSel, M.maxAsc[UI.charSel] || 0);
      const list = FD.CHAR_ORDER.map(id => {
        const c = FD.CHARS[id], ok = M.chars[id];
        const relic = FD.RELICS[FD.STARTER_RELIC[id]];
        return `<div class="panel charcard ${ok ? '' : 'locked'} ${UI.charSel === id ? 'sel' : ''}" data-act="pickChar" data-id="${id}">
          ${UI.spr(c.spr, 72, ok ? {} : { style: 'filter:brightness(0) opacity(.7)' })}
          <div><div class="nm" style="color:${ok ? c.col : '#888'}">${ok ? c.name : '？？？'} <span class="dim" style="font-size:12px">HP ${ok ? c.hp : '??'}</span></div>
          <div class="ds">${ok ? esc(c.desc) : '解放条件：' + esc(c.unlockText)}</div>
          ${ok ? `<div class="ds">初期レリック：${esc(relic.name)}</div>` : ''}
          ${ok && M.maxAsc[id] ? `<div class="ds gold">試練 ${M.maxAsc[id]} まで解放済み</div>` : ''}</div>
        </div>`;
      }).join('');
      const maxA = M.maxAsc[UI.charSel] || 0;
      return `<div class="scr"><div class="scroll pad">
        <h2>キャラクター選択</h2>
        ${list}
        <div class="panel">
          <div class="center" style="font-weight:bold">試練レベル</div>
          <div class="ascsel">
            <button class="btn small" data-act="asc" data-d="-1" ${UI.ascSel <= 0 ? 'disabled' : ''}>－</button>
            <div style="font-size:22px;font-weight:900;min-width:40px;text-align:center">${UI.ascSel}</div>
            <button class="btn small" data-act="asc" data-d="1" ${UI.ascSel >= maxA ? 'disabled' : ''}>＋</button>
          </div>
          <div class="ascdesc">${UI.ascSel === 0 ? ASC_DESC[0] : ASC_DESC.slice(1, UI.ascSel + 1).join(' / ')}${maxA < 5 ? `<br>このキャラでクリアすると次の試練が解放` : ''}</div>
        </div>
        ${UI.equipPanelHtml(UI.charSel, UI.ascSel)}
        <div class="panel">
          <div class="center" style="font-weight:bold">奥義</div>
          ${FD.ULT_SETS[UI.charSel].map((u, i) => `<div class="ultopt ${(M.ultSel[UI.charSel] || 0) === i ? 'sel' : ''}" data-act="pickUlt" data-i="${i}"><b>${esc(u.name)}</b><span>${esc(u.desc)}</span></div>`).join('')}
        </div>
        <button class="btn primary" data-act="startRun">冒険に出発！</button>
        <button class="btn small" data-act="back">戻る</button>
      </div></div>`;
    },
  };
  A.pickChar = d => {
    if (!FD.M.chars[d.id]) { FD.sfx('debuff'); UI.toast('まだ解放されていない'); return; }
    FD.sfx('tap'); UI.charSel = d.id; UI.ascSel = FD.M.maxAsc[d.id] || 0; UI.render();
  };
  A.pickUlt = d => { FD.sfx('tap'); FD.M.ultSel[UI.charSel] = +d.i; FD.saveMeta(); UI.render(); };
  A.asc = d => { FD.sfx('tap'); UI.ascSel = FD.clamp(UI.ascSel + (+d.d), 0, FD.M.maxAsc[UI.charSel] || 0); UI.render(); };
  A.startRun = () => {
    FD.sfx('open');
    FD.newRun(UI.charSel, UI.ascSel);
    FD.S.ult = FD.M.ultSel[UI.charSel] || 0;
    FD.S.actBanner = true;
    UI.view = 'run';
    UI.commit();
    if (!FD.M.tutorialSeen) { FD.M.tutorialSeen = true; FD.saveMeta(); UI.modal(UI.helpHtml()); }
  };

  // ===== 図鑑 =====
  SC.codex = {
    html() {
      const M = FD.M, t = UI.codexTab;
      let body = '';
      if (t === 'cards') {
        for (const cls of FD.CHAR_ORDER.concat(['neutral'])) {
          const label = cls === 'neutral' ? '共通' : FD.CHARS[cls].name;
          const list = Object.values(FD.CARDS).filter(d => d.cls === cls && d.rar !== 'special');
          body += `<h3>${label}</h3><div class="cardgrid">` + list.map(d => d.lock <= M.rank
            ? UI.cardHtml({ id: d.id, up: 0 }, { big: true, act: 'codexCard', i: 0, uid: d.id })
            : `<div class="locked-card">？？？<br>名声ランク${d.lock}で解放</div>`).join('') + '</div>';
        }
      } else if (t === 'potions') {
        body = Object.values(FD.POTIONS).map(p => `<div class="panel"><div class="tip">${UI.icon('flask', 40, p.col)}<div><div class="tn">${esc(p.name)}</div><div class="td">${esc(p.desc)}</div></div></div></div>`).join('')
          + `<h3>奥義</h3>` + FD.CHAR_ORDER.map(c => FD.ULT_SETS[c].map(u => `<div class="panel"><div class="tn" style="color:${FD.CHARS[c].col}">${FD.CHARS[c].name}「${esc(u.name)}」</div><div class="td">${esc(u.desc)}</div></div>`).join('')).join('');
      } else if (t === 'relics') {
        body = Object.values(FD.RELICS).map(r => r.lock <= M.rank
          ? `<div class="panel">${UI.relicTipHtml(r.id)}</div>`
          : `<div class="panel dim">？？？（名声ランク${r.lock}で解放）</div>`).join('');
      } else {
        const next = FD.RANKS[M.rank + 1];
        body = `<div class="panel">
          <div class="stat"><span>名声ランク</span><b>${M.rank}「${FD.RANK_NAMES[M.rank]}」</b></div>
          <div class="stat"><span>名声</span><b>${M.fame}${next ? ` / 次まで${next - M.fame}` : '（最大）'}</b></div>
          <div class="stat"><span>冒険した回数</span><b>${M.runs}</b></div>
          <div class="stat"><span>クリア回数</span><b>${M.wins}</b></div>
          <div class="stat"><span>最高到達</span><b>${M.bestFloor}部屋</b></div>
          ${FD.CHAR_ORDER.map(c => `<div class="stat"><span>${FD.CHARS[c].name}</span><b>${M.chars[c] ? `クリア${M.winsBy[c] || 0}回・試練${M.maxAsc[c]}` : '未解放'}</b></div>`).join('')}
        </div><h3>最近の冒険</h3>` + (M.history.length ? M.history.map(h =>
          `<div class="stat"><span>${FD.CHARS[h.char].name}${h.asc ? `(試練${h.asc})` : ''}</span><span class="${h.victory ? 'gold' : 'dim'}">${h.victory ? 'クリア！' : `第${h.act}幕で力尽きた`}・名声+${h.fame}</span></div>`).join('') : '<p class="dim">まだ記録がない</p>');
      }
      return `<div class="scr"><div class="pad" style="padding-bottom:0">
        <h2>図鑑・記録</h2>
        <div class="tabs">
          <button class="btn ${t === 'cards' ? 'on' : ''}" data-act="ctab" data-t="cards">カード</button>
          <button class="btn ${t === 'relics' ? 'on' : ''}" data-act="ctab" data-t="relics">レリック</button>
          <button class="btn ${t === 'potions' ? 'on' : ''}" data-act="ctab" data-t="potions">薬・奥義</button>
          <button class="btn ${t === 'records' ? 'on' : ''}" data-act="ctab" data-t="records">記録</button>
        </div></div>
        <div class="scroll pad" style="padding-top:0">${body}</div>
        <div class="pad" style="padding-top:4px"><button class="btn small" data-act="back">戻る</button></div>
      </div>`;
    },
  };
  A.ctab = d => { FD.sfx('tap'); UI.codexTab = d.t; UI.render(); };
  A.codexCard = d => {
    UI.modal(`<div class="cardgrid">${UI.cardHtml({ id: d.uid, up: 0 }, { big: true })}${FD.canUpgrade({ id: d.uid, up: 0 }) ? UI.cardHtml({ id: d.uid, up: 1 }, { big: true }) : ''}</div><p class="center dim">左：通常　右：強化後</p>`);
  };

  // ===== マップ =====
  SC.map = {
    html() {
      const S = FD.S, rows = S.map.rows;
      const W = Math.min(430, document.getElementById('app').clientWidth || 390);
      const RH = 78, top = 120, H = top + (FD.S.map.rows.length - 1) * RH + 80;
      const pos = n => n.r === 'boss' ? { x: W / 2, y: 62 } : { x: W * (0.14 + n.c * 0.24 + n.jx * 0.12), y: H - 50 - n.r * RH + n.jy * 20 };
      const avail = FD.availableNodes();
      const isAvail = n => avail.some(a => a.r === n.r && a.c === n.c);
      const visited = new Set(S.visited || []);
      const marks = new Set(UI.routeMarks());
      // 印をつけた部屋（と今いる部屋・ボス）同士をつなぐ道を光らせる
      const onRoute = n => n.r === 'boss' ? marks.size > 0 && rows[rows.length - 1].some(m => marks.has(m.r + ',' + m.c)) : marks.has(n.r + ',' + n.c) || (S.pos && S.pos.r === n.r && S.pos.c === n.c);
      let lines = '', route = '';
      for (const row of rows) for (const n of row) {
        const p = pos(n);
        const targets = n.r === FD.S.map.rows.length - 1 ? [{ r: 'boss', c: 0 }] : n.nx.map(c => FD.nodeAt(n.r + 1, c));
        for (const t of targets) {
          const q = pos(t);
          const walked = visited.has(n.r + ',' + n.c) && (visited.has(t.r + ',' + t.c) || (S.pos && S.pos.r === t.r && S.pos.c === t.c));
          lines += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="${walked ? '#f0c040' : '#5a4a8a'}" stroke-width="${walked ? 4 : 3}" stroke-dasharray="${walked ? '' : '6 6'}"/>`;
          if (!walked && marks.size && (onRoute(n) || isAvail(n)) && onRoute(t) && t.r !== 'boss' || !walked && t.r === 'boss' && marks.has(n.r + ',' + n.c)) route += `<line class="route" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>`;
        }
      }
      let nodes = '';
      for (const row of rows) for (const n of row) {
        const p = pos(n);
        const [ic, tint] = NODE_ICON[n.t];
        const cls = ['node'];
        if (visited.has(n.r + ',' + n.c)) cls.push('done');
        if (S.pos && S.pos.r === n.r && S.pos.c === n.c) cls.push('cur');
        if (isAvail(n)) cls.push('avail');
        const mk = marks.has(n.r + ',' + n.c);
        if (mk) cls.push('marked');
        nodes += `<button class="${cls.join(' ')}" style="left:${p.x}px;top:${p.y}px" ${isAvail(n) ? `data-act="enter" data-r="${n.r}" data-c="${n.c}"` : `data-act="nodeInfo" data-t="${n.t}" data-r="${n.r}" data-c="${n.c}" data-free="1"`}>${UI.icon(ic, 30, tint)}${mk ? '<i class="flag"></i>' : ''}</button>`;
      }
      const bp = pos({ r: 'boss' });
      const boss = FD.ENEMIES[FD.bossEnc()[0]];
      const bossAvail = avail.some(a => a.r === 'boss');
      nodes += `<button class="node boss ${bossAvail ? 'avail' : ''}" style="left:${bp.x}px;top:${bp.y}px" ${bossAvail ? 'data-act="enter" data-r="boss" data-c="0"' : 'data-act="nodeInfo" data-t="boss" data-free="1"'}>${UI.spr(boss.spr, 72, { pal: boss.pal, crown: boss.crown })}</button>`;
      const legend = Object.keys(NODE_JP).filter(k => k !== 'boss').map(k => `<span>${UI.icon(NODE_ICON[k][0], 16, NODE_ICON[k][1])}${NODE_JP[k]}</span>`).join('');
      return `<div class="scr">${UI.topbar()}
        <div class="map-wrap" id="mapwrap"><div class="map" style="height:${H}px">
          <svg width="${W}" height="${H}">${lines}${route}</svg>${nodes}
          <div style="position:absolute;left:8px;top:8px;font-size:12px;color:var(--dim)">第${S.act}幕「${FD.ACT_NAMES[S.act]}」<br>ボス：${boss.name}</div>
        </div></div>
        ${marks.size ? '<button class="btn small mapclr" data-act="clearMarks" data-free="1">印をすべて消す</button>' : ''}
        <div class="map-legend">${legend}<span class="dim">先の部屋をタップで印</span></div>
        ${S.actBanner ? `<div class="actbanner"><div class="a1">第${S.act}幕</div><div class="a2">${FD.ACT_NAMES[S.act]}</div></div>` : ''}
      </div>`;
    },
    after() {
      const S = FD.S;
      const wrap = document.getElementById('mapwrap');
      const el = wrap.querySelector('.node.avail') || wrap.querySelector('.node.cur');
      if (el) wrap.scrollTop = Math.max(0, el.offsetTop - wrap.clientHeight * 0.6);
      else wrap.scrollTop = wrap.scrollHeight;
      if (S.actBanner) { S.actBanner = false; FD.saveRun(); FD.sfx('open'); }
    },
  };
  // ===== ルートの印（通る予定の部屋に旗を立てる） =====
  UI.routeMarks = function () {
    const S = FD.S;
    if (!S.marks || S.marks.act !== S.act) return [];
    return S.marks.list;
  };
  const canMark = r => {
    const S = FD.S;
    if (r === 'boss' || r === undefined || r === '') return false;
    const cur = S.pos && S.pos.r !== 'boss' ? S.pos.r : -1;
    return +r > cur;
  };
  A.nodeInfo = d => {
    const S = FD.S, name = NODE_JP[d.t] + (d.t === 'boss' ? '（最上階の先）' : '');
    if (!canMark(d.r)) { UI.toast(name); return; }
    const key = d.r + ',' + d.c;
    const list = UI.routeMarks().slice();
    const i = list.indexOf(key);
    if (i >= 0) list.splice(i, 1); else list.push(key);
    S.marks = { act: S.act, list };
    FD.sfx('tap');
    UI.commit();
    UI.toast(name + (i >= 0 ? '：印を外した' : '：印をつけた'));
  };
  A.clearMarks = () => { FD.sfx('tap'); FD.S.marks = null; UI.commit(); };
  A.enter = d => {
    const r = d.r === 'boss' ? 'boss' : +d.r, c = +d.c;
    FD.sfx('tap');
    // 通り過ぎた段の印は自動で外す
    if (FD.S.marks) FD.S.marks.list = r === 'boss' ? [] : FD.S.marks.list.filter(k => +k.split(',')[0] > r);
    UI.prevHand = new Set();
    if (!FD.enterNode(r, c)) return;
    UI.sel = -1;
    UI.commit();
    if (FD.S.screen === 'combat') UI.combatIntro();
  };

  // ===== 報酬 =====
  SC.reward = {
    html() {
      const S = FD.S, R = S.reward;
      let items = '';
      if (R.gold) items += `<div class="panel ritem ${R.goldTaken ? 'done' : ''}" data-act="rGold">${UI.icon('coin', 36)}<div><div class="rt gold">金貨 ${R.gold}</div><div class="rd">${R.goldTaken ? '受け取った' : 'タップで受け取る'}</div></div></div>`;
      if (R.relic) items += `<div class="panel ritem ${R.relicTaken ? 'done' : ''}" data-act="rRelic">${UI.icon(FD.RELICS[R.relic].icon, 36)}<div><div class="rt">${esc(FD.RELICS[R.relic].name)}</div><div class="rd">${esc(FD.RELICS[R.relic].desc)}</div></div></div>`;
      if (R.potion) { const pd = FD.POTIONS[R.potion], full = !R.potionTaken && (S.potions || []).length >= FD.potionSlots();
        items += `<div class="panel ritem ${R.potionTaken ? 'done' : ''}" data-act="rPotion">${UI.icon('flask', 36, pd.col)}<div><div class="rt">${esc(pd.name)}</div><div class="rd">${R.potionTaken ? '受け取った' : full ? '<span style="color:#ff8080">所持枠がいっぱい（上のポーションをタップで捨てられる）</span>' : esc(pd.desc)}</div></div></div>`; }
      if (R.loot && R.loot.length) items += `<div class="panel ritem done-not lootitem">${UI.icon('quest', 36, '#ffd040')}<div><div class="rt gold">未鑑定のカード ×${R.loot.length}</div><div class="rd">冒険の後、倉庫で鑑定できる（自動で持ち帰る）</div></div></div>`;
      if (R.boss) items += `<div class="panel ritem ${R.bossDone ? 'done' : ''}" data-act="rBoss">${UI.icon('crown', 36)}<div><div class="rt gold">ボスレリックを選ぶ</div><div class="rd">${R.bossDone ? '選択済み' : '3つから1つ'}</div></div></div>`;
      if (R.cards.length) items += `<div class="panel ritem ${R.cardsDone ? 'done' : ''}" data-act="rCards">${UI.icon('book', 36)}<div><div class="rt">カードを1枚選ぶ</div><div class="rd">${R.cardsDone ? '選択済み' : `${R.cards.length}枚の候補から`}</div></div></div>`;
      const title = R.kind === 'boss' ? 'ボス撃破！' : R.kind === 'elite' ? 'エリート撃破！' : '勝利！';
      return `<div class="scr">${UI.topbar()}<div class="scroll pad">
        <h2 class="center gold">${title}</h2>
        ${items}
        <button class="btn primary" data-act="rLeave">${R.kind === 'boss' ? '次の幕へ進む' : '先へ進む'}</button>
      </div></div>`;
    },
    after() {
      const R = FD.S.reward;
      // 未鑑定カードを手に入れた瞬間の演出（1回だけ）
      if (R.loot && R.loot.length && !R.lootFx) { R.lootFx = true; FD.saveRun(); UI.dropFx(document.querySelector('.lootitem'), R.loot.length); }
    },
  };
  UI.dropFx = function (target, n) {
    const layer = document.getElementById('fxlayer');
    if (!layer || !layer.animate) return;
    const wrap = document.createElement('div');
    wrap.className = 'dropfx';
    wrap.innerHTML = `<div class="drays"></div><div class="dcard"><div class="cback"><div class="cbk-in">${UI.icon('quest', 28)}</div></div></div><div class="dlabel">未鑑定のカード${n > 1 ? ' ×' + n : ''}！</div>`;
    layer.appendChild(wrap);
    FD.paintAll(wrap);
    const card = wrap.querySelector('.dcard');
    const W = window.innerWidth, H = window.innerHeight;
    const cx = W / 2, cy = H * 0.42;
    wrap.style.left = cx + 'px'; wrap.style.top = cy + 'px';
    FD.sfx('open');
    card.animate([
      { transform: 'translateY(-' + (cy + 120) + 'px) rotate(-200deg) scale(.6)', opacity: 1 },
      { transform: 'translateY(0) rotate(8deg) scale(1.05)', offset: .55 },
      { transform: 'translateY(-14px) rotate(-3deg) scale(1)', offset: .75 },
      { transform: 'translateY(0) rotate(0) scale(1)' },
    ], { duration: 700, easing: 'ease-out' });
    setTimeout(() => { UI.burst(cx, cy, ['#ffd040', '#fff0a0', '#ff9a40'], 20, 110); FD.sfx('buff'); wrap.classList.add('landed'); }, 520);
    setTimeout(() => {
      const r = target && target.getBoundingClientRect();
      const tx = r ? r.left + 30 - cx : 0, ty = r ? r.top + r.height / 2 - cy : H;
      wrap.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${tx}px,${ty}px) scale(.3)`, opacity: .2 }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => { wrap.remove(); if (target) { target.classList.add('pulse'); FD.sfx('coin'); } }, 450);
    }, 1700);
  };
  A.rGold = () => { FD.takeGold(); FD.sfx('coin'); UI.commit(); };
  A.rPotion = () => { if (FD.takeRewardPotion()) { FD.sfx('buff'); UI.commit(); } else { FD.sfx('debuff'); UI.toast('ポーションの所持枠がいっぱい'); } };
  A.rRelic = () => { FD.takeRewardRelic(); FD.sfx('buff'); UI.commit(); };
  A.rCards = () => { UI.rewardCardSel = -1; UI.cardPick(); };
  UI.cardPick = function () {
    const R = FD.S.reward;
    UI.mact.rc = d => { UI.rewardCardSel = +d.i; FD.sfx('tap'); UI.cardPick(); };
    UI.mact.rcTake = () => { if (UI.rewardCardSel < 0) return; FD.takeCard(UI.rewardCardSel); FD.sfx('card'); UI.closeModal(); UI.commit(); };
    UI.mact.rcSkip = () => { FD.takeCard(-1); UI.closeModal(); UI.commit(); };
    const sel = UI.rewardCardSel;
    UI.modal(`<h3>カードを1枚選ぶ</h3><div class="cardgrid">${R.cards.map((c, i) => `<div class="cw" data-mact="rc" data-i="${i}">${UI.cardHtml(c, { big: true, chosen: sel === i })}</div>`).join('')}</div>
      <p class="center dim" style="font-size:12px">${sel >= 0 ? `「${esc(FD.cardName(R.cards[sel]))}」${esc(FD.cardDesc(R.cards[sel]))}` : 'カードをタップして選択'}</p>
      <button class="btn primary ${sel < 0 ? 'disabled' : ''}" data-mact="rcTake">デッキに加える</button>
      <button class="btn small" data-mact="rcSkip">スキップ</button>`, { noClose: false });
  };
  A.rBoss = () => { UI.bossSel = -1; UI.bossPick(); };
  UI.bossPick = function () {
    const R = FD.S.reward;
    UI.mact.bs = d => { UI.bossSel = +d.i; FD.sfx('tap'); UI.bossPick(); };
    UI.mact.bsTake = () => { if (UI.bossSel < 0) return; FD.takeBossRelic(UI.bossSel); FD.sfx('buff'); UI.closeModal(); UI.commit(); };
    UI.modal(`<h3>ボスレリックを選ぶ</h3>${R.boss.map((id, i) => `<div class="panel ritem" data-mact="bs" data-i="${i}" style="${UI.bossSel === i ? 'box-shadow:0 0 0 3px var(--gold)' : ''}">${UI.icon(FD.RELICS[id].icon, 36)}<div><div class="rt">${esc(FD.RELICS[id].name)}</div><div class="rd">${esc(FD.RELICS[id].desc)}</div></div></div>`).join('')}
      <button class="btn primary ${UI.bossSel < 0 ? 'disabled' : ''}" data-mact="bsTake">これにする</button>`);
  };
  A.rLeave = () => {
    const R = FD.S.reward;
    const go = () => { FD.sfx('tap'); const boss = R.kind === 'boss'; FD.leaveReward(); UI.commit(); if (boss) FD.sfx('open'); };
    if (!R.bossDone) { A.rBoss(); return; }
    if (!R.cardsDone && R.cards.length) { UI.confirm('カードをまだ選んでいません。<br>スキップして進みますか？', '進む', () => { FD.takeCard(-1); go(); }); return; }
    if (R.relic && !R.relicTaken) FD.takeRewardRelic();
    go();
  };

  // ===== 宝箱 =====
  SC.treasure = {
    html() {
      const T = FD.S.treasure;
      const r = T.relic && FD.RELICS[T.relic];
      return `<div class="scr">${UI.topbar()}<div class="scroll pad center">
        <h2>宝箱</h2>
        <div class="illus" ${T.opened ? '' : 'data-act="openChest"'}>${UI.spr('chest', 128, { cls: T.opened ? '' : 'bob' })}</div>
        ${T.opened ? `<div class="panel" style="text-align:left">${r ? UI.relicTipHtml(T.relic) : ''}<div class="gold" style="margin-top:6px">金貨 +${T.gold}</div></div>
          <button class="btn primary" data-act="leaveRoom">先へ進む</button>`
        : `<p class="dim">古びた宝箱がある。</p><button class="btn primary" data-act="openChest">開ける</button>`}
      </div></div>`;
    },
  };
  A.openChest = () => { FD.openTreasure(); FD.sfx('open'); UI.commit(); };
  A.leaveRoom = () => { FD.sfx('tap'); FD.leaveRoom(); UI.commit(); };

  // ===== 休憩所 =====
  SC.rest = {
    html() {
      const S = FD.S;
      const heal = FD.restHealAmount();
      const canUp = S.deck.some(FD.canUpgrade);
      return `<div class="scr">${UI.topbar()}<div class="scroll pad center">
        <h2>休憩所</h2>
        <div class="illus">${UI.spr('campfire', 128, { cls: 'bob' })}</div>
        ${S.restDone ? `<p class="dim">たき火のぬくもりで、少し元気が出た。</p><button class="btn primary" data-act="leaveRoom">先へ進む</button>`
        : `<p class="dim">たき火がぱちぱちと燃えている。</p>
          <button class="btn green ${heal <= 0 ? 'disabled' : ''}" data-act="restHeal">休む<span class="sub">${heal > 0 ? `HPを${heal}回復（${S.hp}→${Math.min(S.maxHp, S.hp + heal)}）` : '竜の心臓のせいで眠れない'}</span></button>
          <button class="btn ${canUp ? '' : 'disabled'}" data-act="restUp">鍛える<span class="sub">カード1枚を強化</span></button>`}
      </div></div>`;
    },
  };
  A.restHeal = () => { FD.rest(); FD.sfx('heal'); UI.commit(); };
  A.restUp = () => { FD.sfx('tap'); FD.restUpgradeStart(); UI.commit(); };

  // ===== カード選択（強化・削除） =====
  SC.select = {
    html() {
      const S = FD.S, k = S.select.kind;
      const list = FD.selectable();
      const title = k === 'upgrade' ? '強化するカードを選ぶ' : '削除するカードを選ぶ';
      return `<div class="scr">${UI.topbar()}<div class="pad" style="padding-bottom:0"><h2>${title}</h2></div>
        <div class="scroll" style="padding:0 6px">${UI.deckListHtml(list, { act: 'selCard' })}</div>
        <div class="pad" style="padding-top:4px"><button class="btn small" data-act="selCancel">やめる</button></div></div>`;
    },
  };
  A.selCard = d => {
    const S = FD.S, uid = +d.uid, k = S.select.kind;
    const c = S.deck.find(x => x.uid === uid);
    if (!c) return;
    FD.sfx('tap');
    UI.mact.selOk = () => { UI.closeModal(); FD.selectCard(uid); FD.sfx(k === 'upgrade' ? 'buff' : 'debuff'); UI.commit(); };
    const preview = k === 'upgrade'
      ? `<div class="cardgrid">${UI.cardHtml(c, { big: true })}<div style="align-self:center;font-size:24px">▶</div>${UI.cardHtml({ id: c.id, up: 1 }, { big: true })}</div>`
      : `<div class="cardgrid">${UI.cardHtml(c, { big: true })}</div>`;
    UI.modal(`${preview}<button class="btn primary" data-mact="selOk">${k === 'upgrade' ? '強化する' : '削除する'}</button>`);
  };
  A.selCancel = () => { FD.sfx('tap'); FD.selectCard(null); UI.commit(); };

  // ===== 商店 =====
  SC.shop = {
    html() {
      const S = FD.S, sh = S.shop;
      const cards = sh.cards.map((it, i) => `<div class="cw ${it.sold ? 'sold' : ''}" data-act="shopCard" data-i="${i}">${UI.cardHtml({ id: it.id, up: 0 }, { big: true })}<div class="price ${S.gold < it.price ? 'no' : ''}">●${it.price}</div></div>`).join('');
      const relics = sh.relics.map((it, i) => `<div class="panel ritem ${it.sold ? 'sold' : ''}" data-act="shopRelic" data-i="${i}">${UI.icon(FD.RELICS[it.id].icon, 36)}<div style="flex:1"><div class="rt">${esc(FD.RELICS[it.id].name)}</div><div class="rd">${esc(FD.RELICS[it.id].desc)}</div></div><div class="price ${S.gold < it.price ? 'no' : ''}">●${it.price}</div></div>`).join('');
      return `<div class="scr">${UI.topbar()}<div class="scroll pad">
        <div class="row" style="align-items:flex-end">${UI.spr('merchant', 80)}<div class="panel" style="flex:1">「いらっしゃい！ 良い品が揃ってるよ」</div></div>
        <h3>カード</h3><div class="cardgrid">${cards}</div>
        <h3>レリック</h3>${relics}
        ${sh.potions ? `<h3>ポーション</h3>${sh.potions.map((it, i) => `<div class="panel ritem ${it.sold ? 'sold' : ''}" data-act="shopPotion" data-i="${i}">${UI.icon('flask', 36, FD.POTIONS[it.id].col)}<div style="flex:1"><div class="rt">${esc(FD.POTIONS[it.id].name)}</div><div class="rd">${esc(FD.POTIONS[it.id].desc)}</div></div><div class="price ${S.gold < it.price ? 'no' : ''}">●${it.price}</div></div>`).join('')}` : ''}
        <h3>サービス</h3>
        <div class="panel ritem ${sh.removed ? 'sold' : ''}" data-act="shopRemove">${UI.icon('fire', 36)}<div style="flex:1"><div class="rt">カード削除</div><div class="rd">デッキからカードを1枚取り除く</div></div><div class="price ${S.gold < sh.removePrice ? 'no' : ''}">●${sh.removePrice}</div></div>
        <button class="btn primary" data-act="leaveRoom">店を出る</button>
      </div></div>`;
    },
  };
  A.shopCard = d => {
    const S = FD.S, it = S.shop.cards[+d.i];
    if (!it || it.sold) return;
    FD.sfx('tap');
    UI.mact.buy = () => { if (FD.buyCard(+d.i)) { FD.sfx('coin'); UI.closeModal(); UI.commit(); } };
    UI.modal(`<div class="cardgrid">${UI.cardHtml({ id: it.id, up: 0 }, { big: true })}</div><button class="btn primary ${S.gold < it.price ? 'disabled' : ''}" data-mact="buy">●${it.price} で買う</button>${S.gold < it.price ? '<p class="center dim">金貨が足りない</p>' : ''}`);
  };
  A.shopRelic = d => {
    const S = FD.S, it = S.shop.relics[+d.i];
    if (!it || it.sold) return;
    FD.sfx('tap');
    UI.mact.buy = () => { if (FD.buyRelic(+d.i)) { FD.sfx('coin'); UI.closeModal(); UI.commit(); } };
    UI.modal(`${UI.relicTipHtml(it.id)}<button class="btn primary ${S.gold < it.price ? 'disabled' : ''}" data-mact="buy">●${it.price} で買う</button>${S.gold < it.price ? '<p class="center dim">金貨が足りない</p>' : ''}`);
  };
  A.shopPotion = d => {
    const S = FD.S, it = S.shop.potions[+d.i];
    if (!it || it.sold) return;
    if (S.gold < it.price) { FD.sfx('debuff'); UI.toast('金貨が足りない'); return; }
    if ((S.potions || []).length >= FD.potionSlots()) { FD.sfx('debuff'); UI.toast('ポーションの所持枠がいっぱい'); return; }
    if (FD.buyPotion(+d.i)) { FD.sfx('coin'); UI.commit(); }
  };
  A.shopRemove = () => {
    if (!FD.shopRemoveStart()) { UI.toast('金貨が足りない'); return; }
    FD.sfx('tap'); UI.commit();
  };

  // ===== イベント =====
  SC.event = {
    html() {
      const S = FD.S, e = S.event, def = FD.EVENTS[e.id];
      let body;
      if (e.stage === 'start') {
        body = `<p class="evtext">${esc(def.text)}</p>` + FD.eventChoices().map((c, i) =>
          `<button class="btn ${c.enabled ? '' : 'disabled'}" data-act="evChoose" data-i="${i}">${esc(c.label)}${c.sub ? `<span class="sub">${esc(c.sub)}</span>` : ''}</button>`).join('');
      } else {
        body = `<p class="evtext">${esc(e.text)}</p><button class="btn primary" data-act="leaveRoom">先へ進む</button>`;
      }
      const sp = def.spr === 'child' ? ['goblin', ''] : def.spr === 'gambler' ? ['rogue', 'bandit'] : def.spr === 'inn' ? ['campfire', ''] : def.spr === 'pit' ? ['eye', ''] : [def.spr, ''];
      return `<div class="scr">${UI.topbar()}<div class="scroll pad">
        <h2 class="center">${esc(def.title)}</h2>
        <div class="illus">${UI.spr(sp[0], 120, { pal: sp[1], flip: sp[0] === 'rogue' })}</div>
        ${body}
      </div></div>`;
    },
  };
  A.evChoose = d => {
    FD.sfx('tap');
    FD.chooseEvent(+d.i);
    UI.commit();
    if (FD.S.screen === 'combat') UI.combatIntro();
  };

  // ===== 結果 =====
  SC.result = {
    html() {
      const S = FD.S, R = S.result, M = FD.M;
      const cur = FD.RANKS[M.rank], next = FD.RANKS[M.rank + 1];
      const pct = next ? Math.floor((M.fame - cur) / (next - cur) * 100) : 100;
      const unl = [];
      if (R.rank > R.rankBefore) unl.push(`名声ランク ${R.rank}「${FD.RANK_NAMES[R.rank]}」に上がった！`);
      R.newChars.forEach(c => unl.push(`新キャラクター「${FD.CHARS[c].name}」が解放された！`));
      if (R.newAsc) unl.push(`${FD.CHARS[S.char].name}の試練${R.newAsc}が解放された！`);
      R.newCards.forEach(id => unl.push(`カード「${FD.CARDS[id].name}」が出現するようになった`));
      R.newRelics.forEach(id => unl.push(`レリック「${FD.RELICS[id].name}」が出現するようになった`));
      return `<div class="scr"><div class="scroll pad">
        <div class="result-title ${R.victory ? 'win' : 'lose'}">${R.victory ? (R.bossName ? esc(R.bossName) + '討伐！' : '魔王討伐！') : '冒険の終わり'}</div>
        <div class="illus">${R.victory ? UI.spr(FD.CHARS[S.char].spr, 120, { cls: 'bob' }) : UI.spr(FD.CHARS[S.char].spr, 120, { style: 'filter:grayscale(1) brightness(.6)' })}</div>
        <p class="center dim">${R.victory ? '世界に平和が戻った。あなたの名は語り継がれるだろう。' : `第${S.act}幕「${FD.ACT_NAMES[S.act]}」で力尽きた…`}</p>
        <div class="panel">
          <div class="stat"><span>キャラクター</span><b>${FD.CHARS[S.char].name}${S.asc ? `（試練${S.asc}）` : ''}</b></div>
          <div class="stat"><span>進んだ部屋</span><b>${S.floor}</b></div>
          <div class="stat"><span>倒した敵</span><b>${S.stats.kills}</b></div>
          <div class="stat"><span>エリート撃破</span><b>${S.stats.elites}</b></div>
          <div class="stat"><span>ボス撃破</span><b>${S.stats.bosses}</b></div>
          <div class="stat"><span>与えたダメージ</span><b>${S.stats.dmg}</b></div>
          <div class="stat"><span>最終デッキ</span><b>${S.deck.length}枚</b></div>
        </div>
        <div class="panel">
          <div class="stat"><span>獲得した名声</span><b class="gold">+${R.fame}</b></div>
          <div class="dim" style="font-size:12px;margin-top:4px">名声ランク ${M.rank}「${FD.RANK_NAMES[M.rank]}」 ${next ? `次のランクまで ${next - M.fame}` : '最高ランク'}</div>
          <div class="rankbar"><div class="fill" style="width:${pct}%"></div></div>
          ${unl.map(u => `<div class="unlock">★ ${esc(u)}</div>`).join('')}
        </div>
        ${R.lootN ? `<div class="panel center lootitem"><div class="gold" style="font-weight:bold">未鑑定のカード ×${R.lootN} を持ち帰った</div><div class="dim" style="font-size:12px">倉庫で鑑定できる</div></div>
        <button class="btn primary" data-act="toStash">倉庫で鑑定する</button>` : ''}
        <button class="btn ${R.lootN ? '' : 'primary'}" data-act="toTitle">タイトルへ戻る</button>
      </div></div>`;
    },
    after() {
      const R = FD.S.result;
      if (R.lootN && !R.lootFx) { R.lootFx = true; setTimeout(() => UI.dropFx(document.querySelector('.lootitem'), R.lootN), 600); }
    },
  };
  A.toStash = () => { FD.sfx('tap'); FD.clearRun(); UI.go('stash'); };
  A.toTitle = () => { FD.sfx('tap'); FD.clearRun(); UI.go('title'); };
})();
