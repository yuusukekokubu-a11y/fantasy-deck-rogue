// 倉庫：鑑定・分解・錬成・装備
(function () {
  'use strict';
  const UI = FD.UI, SC = UI.screens, A = UI.act, esc = UI.esc;

  function gradeLabel(c) { return `<span style="color:${FD.GRADE_COLS[c.gr || 0]};font-weight:bold">${FD.GRADE_NAMES[c.gr || 0]}</span>`; }
  // カード詳細（刻印の一覧つき）
  UI.lootDetailHtml = function (c) {
    const aff = FD.affixText(c);
    return `<div class="cardgrid">${UI.cardHtml(c, { big: true })}</div>
      <div class="center" style="margin:4px 0">${gradeLabel(c)}・${FD.CHARS[FD.CARDS[c.id].cls].name}のカード</div>
      ${aff.length ? `<div class="panel" style="font-size:12px">${aff.map(a => `<div>${esc(a)}</div>`).join('')}<div class="dim" style="margin-top:4px">※刻印つきのカードは強化できない</div></div>` : '<p class="center dim" style="font-size:12px">刻印なし</p>'}`;
  };

  SC.stash = {
    html() {
      const M = FD.M;
      const byChar = FD.CHAR_ORDER.map(ch => {
        const list = M.stash.filter(c => FD.CARDS[c.id].cls === ch).sort((a, b) => (b.gr || 0) - (a.gr || 0));
        if (!list.length) return '';
        return `<h3>${FD.CHARS[ch].name}（${list.length}）</h3><div class="cardgrid">${list.map(c =>
          `<div class="cw ${UI.isEquipped(c.uid) ? 'eqd' : ''}" data-act="stashCard" data-uid="${c.uid}">${UI.cardHtml(c, { big: true })}${UI.isEquipped(c.uid) ? '<div class="eqmark">装備中</div>' : ''}</div>`).join('')}</div>`;
      }).join('');
      return `<div class="scr"><div class="scroll pad">
        <h2>倉庫</h2>
        <div class="panel">
          <div class="stat"><span>倉庫</span><b>${M.stash.length} / ${FD.STASH_MAX}</b></div>
          <div class="stat"><span>魔石</span><b style="color:#c080ff">◆ ${M.mana}</b></div>
          <p class="dim" style="font-size:12px;margin:6px 0 0">ボスを倒すと他のキャラの「未鑑定のカード」が手に入る。鑑定したカードはキャラ選択画面で装備して、冒険に持ち込める。いらないカードは分解して魔石にし、魔石${FD.CRAFT_COST}個で好きなキャラのカードを錬成できる。</p>
        </div>
        <div class="row">
          <button class="btn ${M.unid.length ? 'primary' : 'disabled'}" data-act="appraise">鑑定する（${M.unid.length}）</button>
          <button class="btn ${M.mana >= FD.CRAFT_COST ? '' : 'disabled'}" data-act="craftOpen">錬成（◆${FD.CRAFT_COST}）</button>
        </div>
        ${byChar || '<p class="center dim">まだカードがない</p>'}
        <button class="btn small" data-act="back">戻る</button>
      </div></div>`;
    },
  };
  UI.isEquipped = uid => Object.values(FD.M.equip || {}).some(l => l.includes(uid));

  // ===== 鑑定の演出：裏向きのカードを並べ、タップで1枚ずつめくる =====
  // めくる前から等級で光の色が変わる（魔法＝青、レア＝金、ユニーク＝橙で震える）
  UI.burst = function (x, y, color, n, spread) {
    const layer = document.getElementById('fxlayer');
    for (let i = 0; i < n; i++) {
      const p = document.createElement('div');
      const a = Math.random() * Math.PI * 2, r = (spread || 90) * (0.4 + Math.random() * 0.6);
      p.className = 'pt';
      p.style.cssText = `left:${x}px;top:${y}px;background:${Array.isArray(color) ? color[i % color.length] : color};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 20}px;animation-delay:${Math.random() * 0.08}s`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 1100);
    }
  };
  UI.closeStage = function () { const el = document.getElementById('appr'); if (el) el.remove(); };
  UI.appraiseStage = function (cards, title) {
    UI.closeStage();
    const el = document.createElement('div');
    el.id = 'appr';
    const back = `<div class="cback"><div class="cbk-in">${UI.icon('quest', 36)}<span>未鑑定</span></div></div>`;
    el.innerHTML = `<div class="ap-title">${title}</div>
      <div class="ap-grid">${cards.map((c, i) => `<div class="flip gl${c.gr || 0}" data-i="${i}"><div class="fin"><div class="fface fback">${back}</div><div class="fface ffront">${UI.cardHtml(c, { big: true })}</div></div></div>`).join('')}</div>
      <div class="ap-hint">カードをタップしてめくる</div>
      <div class="ap-btns"><button class="btn" data-ap="all">すべてめくる</button></div>`;
    document.body.appendChild(el);
    FD.paintAll(el);
    let opened = 0, busy = false;
    const finish = () => {
      const M = FD.M, more = M.unid.length && M.stash.length < FD.STASH_MAX && title.startsWith('鑑定');
      el.querySelector('.ap-hint').textContent = 'めくったカードをタップすると詳しく見られる';
      el.querySelector('.ap-btns').innerHTML = (more ? `<button class="btn primary" data-ap="next">続けて鑑定（残り${M.unid.length}）</button>` : '') +
        `<button class="btn ${more ? '' : 'primary'}" data-ap="done">倉庫へ</button>`;
    };
    const flip = i => {
      const f = el.querySelector(`.flip[data-i="${i}"]`);
      if (!f || f.classList.contains('open')) return;
      const c = cards[i], gr = c.gr || 0;
      f.classList.add('open');
      FD.sfx('card');
      setTimeout(() => {
        const r = f.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (gr === 1) { UI.burst(x, y, ['#6ab0ff', '#c0e0ff'], 10, 70); FD.sfx('block'); }
        if (gr === 2) { UI.burst(x, y, ['#ffd040', '#fff0a0', '#ffffff'], 18, 100); FD.sfx('buff'); }
        if (gr === 3) {
          UI.burst(x, y, ['#ff9a40', '#ffd040', '#ff5a5a', '#ffffff', '#b060ff'], 34, 150);
          FD.sfx('ult');
          const fl = document.createElement('div'); fl.className = 'ap-flash'; el.appendChild(fl); setTimeout(() => fl.remove(), 700);
          el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
          const bn = document.createElement('div'); bn.className = 'ap-banner';
          bn.innerHTML = `<small>ユニーク</small>${esc(FD.cardName(c))}<small>${esc(FD.UNIQUE_AFFIXES[c.uq].t())}</small>`;
          el.appendChild(bn); setTimeout(() => bn.remove(), 2200);
        }
      }, 260);
      if (++opened === cards.length) setTimeout(finish, 300);
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-ap]');
      if (b) {
        const k = b.dataset.ap;
        if (k === 'all') {
          if (busy) return; busy = true;
          cards.forEach((c, i) => setTimeout(() => flip(i), i * 380));
        } else if (k === 'done') { FD.sfx('tap'); UI.closeStage(); UI.render(); }
        else if (k === 'next') { UI.closeStage(); A.appraise(); }
        return;
      }
      const f = e.target.closest('.flip');
      if (!f) return;
      if (f.classList.contains('open')) { FD.sfx('tap'); UI.modal(UI.lootDetailHtml(cards[+f.dataset.i])); }
      else flip(+f.dataset.i);
    });
  };
  // 互換：1枚だけ見せる
  UI.revealCard = function (c, title) { UI.appraiseStage([c], title); };
  A.appraise = () => {
    const M = FD.M;
    if (!M.unid.length) { UI.toast('未鑑定のカードがない'); return; }
    if (M.stash.length >= FD.STASH_MAX) { FD.sfx('debuff'); UI.toast('倉庫がいっぱい。分解して空けよう'); return; }
    // 一度に最大6枚まで並べる
    const n = Math.min(6, M.unid.length, FD.STASH_MAX - M.stash.length);
    const cards = [];
    for (let i = 0; i < n; i++) { const c = FD.appraise(); if (c) cards.push(c); }
    UI.render();
    FD.sfx('open');
    UI.appraiseStage(cards, `鑑定（${cards.length}枚）`);
  };
  A.craftOpen = () => {
    const M = FD.M;
    if (M.mana < FD.CRAFT_COST) { UI.toast(`魔石が${FD.CRAFT_COST}個必要`); return; }
    if (M.stash.length >= FD.STASH_MAX) { UI.toast('倉庫がいっぱい'); return; }
    FD.sfx('tap');
    UI.mact.craft = d => {
      const c = FD.craft(d.ch);
      if (!c) return;
      UI.closeModal();
      UI.render();
      UI.appraiseStage([c], '錬成');
    };
    UI.modal(`<h3>錬成するキャラ</h3><p class="dim" style="font-size:12px">魔石${FD.CRAFT_COST}個で、選んだキャラのカードをランダムに1枚作る。</p>
      ${FD.CHAR_ORDER.filter(ch => M.chars[ch]).map(ch => `<button class="btn" data-mact="craft" data-ch="${ch}">${FD.CHARS[ch].name}</button>`).join('')}`);
  };
  A.stashCard = d => {
    const M = FD.M, c = M.stash.find(x => x.uid === d.uid);
    if (!c) return;
    FD.sfx('tap');
    UI.mact.salvage = () => {
      const go = () => { const n = FD.salvage(c.uid); FD.sfx('coin'); UI.closeModal(); UI.render(); UI.toast(`魔石+${n}`); };
      if ((c.gr || 0) >= 2) UI.confirm(`${FD.GRADE_NAMES[c.gr]}のカードを分解しますか？`, '分解する', go); else go();
    };
    UI.modal(`${UI.lootDetailHtml(c)}${UI.isEquipped(c.uid) ? '<p class="center gold" style="font-size:12px">装備中</p>' : ''}
      <button class="btn red" data-mact="salvage">分解する（魔石+${FD.SALVAGE[c.gr || 0]}）</button>`);
  };

  // ===== キャラ選択画面の装備欄 =====
  UI.equipPanelHtml = function (ch, asc) {
    const M = FD.M, slots = FD.equipSlots(asc);
    const eq = FD.equippedCards(ch, asc);
    const have = M.stash.filter(c => FD.CARDS[c.id].cls === ch).length;
    return `<div class="panel">
      <div class="center" style="font-weight:bold">装備（${eq.length}/${slots}）</div>
      <div class="eqlist">${eq.length ? eq.map(c => `<div class="eqitem" style="color:${FD.GRADE_COLS[c.gr || 0]}">◆ ${esc(FD.cardName(c))}</div>`).join('') : '<div class="dim" style="font-size:12px">装備なし（初期デッキに追加して冒険に持ち込める）</div>'}</div>
      <button class="btn small ${have && slots ? '' : 'disabled'}" data-act="equipOpen">${have ? `装備を変更（倉庫に${have}枚）` : 'このキャラのカードは倉庫にない'}</button>
    </div>`;
  };
  A.equipOpen = () => {
    const M = FD.M, ch = UI.charSel, asc = UI.ascSel;
    const list = M.stash.filter(c => FD.CARDS[c.id].cls === ch).sort((a, b) => (b.gr || 0) - (a.gr || 0));
    if (!list.length) return;
    FD.sfx('tap');
    const eqList = () => (M.equip[ch] || []).slice(0, FD.equipSlots(asc));
    UI.mact.eqTap = d => {
      if (!FD.toggleEquip(ch, d.uid, asc)) { FD.sfx('debuff'); UI.toast('装備枠がいっぱい'); return; }
      FD.sfx('tap'); A.equipOpen(); UI.render();
    };
    UI.mact.eqInfo = d => { const c = M.stash.find(x => x.uid === d.uid); UI.toast(FD.affixText(c).join(' ') || '刻印なし'); };
    const eq = eqList();
    UI.modal(`<h3>装備するカード（${eq.length}/${FD.equipSlots(asc)}）</h3><p class="dim" style="font-size:12px">タップで装備・解除。装備したカードは初期デッキに加わる。</p>
      <div class="cardgrid">${list.map(c => `<div class="cw ${eq.includes(c.uid) ? 'eqd' : ''}" data-mact="eqTap" data-uid="${c.uid}">${UI.cardHtml(c, { big: true, chosen: eq.includes(c.uid) })}${eq.includes(c.uid) ? '<div class="eqmark">装備中</div>' : ''}</div>`).join('')}</div>`);
  };
  A.stash = () => { FD.sfx('tap'); UI.go('stash'); };
})();
