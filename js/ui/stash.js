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
      ${aff.length ? `<div class="panel" style="font-size:12px">${aff.map(a => `<div>${esc(a)}</div>`).join('')}</div>` : '<p class="center dim" style="font-size:12px">刻印なし</p>'}`;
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

  // 鑑定・錬成の結果を「めくる」演出つきで見せる
  UI.revealCard = function (c, title) {
    FD.sfx(c.gr >= 2 ? 'buff' : 'card');
    UI.modal(`<h3 class="center">${title}</h3><div class="reveal g${c.gr || 0}">${UI.lootDetailHtml(c)}</div>
      ${title === '鑑定' && FD.M.unid.length ? `<button class="btn primary" data-mact="appraiseNext">続けて鑑定（残り${FD.M.unid.length}）</button>` : ''}`);
    if (c.gr === 3) FD.sfx('ult');
  };
  A.appraise = () => {
    const M = FD.M;
    if (!M.unid.length) { UI.toast('未鑑定のカードがない'); return; }
    if (M.stash.length >= FD.STASH_MAX) { FD.sfx('debuff'); UI.toast('倉庫がいっぱい。分解して空けよう'); return; }
    const c = FD.appraise();
    UI.render();
    UI.mact.appraiseNext = () => A.appraise();
    UI.revealCard(c, '鑑定');
  };
  A.craftOpen = () => {
    const M = FD.M;
    if (M.mana < FD.CRAFT_COST) { UI.toast(`魔石が${FD.CRAFT_COST}個必要`); return; }
    if (M.stash.length >= FD.STASH_MAX) { UI.toast('倉庫がいっぱい'); return; }
    FD.sfx('tap');
    UI.mact.craft = d => {
      const c = FD.craft(d.ch);
      if (!c) return;
      UI.render();
      UI.revealCard(c, '錬成');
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
