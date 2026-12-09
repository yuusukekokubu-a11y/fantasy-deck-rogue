// イベント定義。choices() は毎回 S から再計算される（保存できるよう関数は状態に入れない）
(function () {
  'use strict';
  const EV = FD.EVENTS = {};
  const S = () => FD.S;
  function ev(id, o) { EV[id] = Object.assign({ id, acts: [1, 2, 3] }, o); }
  const lose = n => { S().hp = Math.max(1, S().hp - n); };
  const heal = n => { S().hp = Math.min(S().maxHp, S().hp + n); };

  ev('spring', { title: '怪しい泉', spr: 'fountain',
    text: '森の奥に、青白く光る泉が湧いている。水面から甘い香りが漂ってくる。',
    choices: () => [
      { label: '飲む', sub: '何かが起こる', run: () => {
        if (FD.R() < 0.6) { heal(20); return '冷たい水が傷を癒やした。（HP+20）'; }
        S().maxHp += 6; S().hp += 6; return '体の奥から力が湧いてくる！（最大HP+6）';
      } },
      { label: '立ち去る', sub: '', run: () => 'あなたは泉を後にした。' },
    ] });
  ev('shrine', { title: '古い祠', spr: 'shrine',
    text: '苔むした祠に古い神像が祀られている。供物台には乾いた血の跡がある。',
    choices: () => {
      const n = Math.max(6, Math.floor(S().maxHp * 0.12));
      return [
        { label: '血を捧げて祈る', sub: `HPを${n}失い、レリックを得る`, ok: () => S().hp > n, run: () => {
          lose(n); const id = FD.takeRelic(); FD.gainRelic(id);
          return id ? `神像の目が光り、${FD.RELICS[id].name}が現れた！` : '何も起こらなかった…';
        } },
        { label: '立ち去る', sub: '', run: () => '祠に一礼して先へ進んだ。' },
      ];
    } });
  ev('smith', { title: '旅の鍛冶屋', spr: 'anvil',
    text: '「おう、旅の人！ 武器の手入れはどうだい？」陽気なドワーフが金槌を振っている。',
    choices: () => [
      { label: '1枚鍛えてもらう', sub: 'カード1枚を選んで強化', ok: () => S().deck.some(FD.canUpgrade), run: () => ({ select: 'upgrade', text: '「いい仕事ができたぜ！」' }) },
      { label: 'まとめて頼む（金貨60）', sub: 'ランダムに3枚強化', ok: () => S().gold >= 60 && S().deck.some(FD.canUpgrade), run: () => {
        S().gold -= 60;
        const cs = FD.shuffle(S().deck.filter(FD.canUpgrade)).slice(0, 3);
        cs.forEach(c => { c.up = 1; });
        return `${cs.map(FD.cardName).join('、')} が強化された！`;
      } },
      { label: '断る', sub: '', run: () => '「また会おうぜ！」' },
    ] });
  ev('child', { title: '迷子の子供', spr: 'child',
    text: '泣いている子供が魔物に囲まれている。助ければ怪我は免れないだろう。',
    choices: () => [
      { label: '助ける', sub: 'HPを8失う。お礼がもらえるかも', ok: () => S().hp > 8, run: () => {
        lose(8); S().gold += 70; return '魔物を追い払った。子供の親から金貨70を受け取った。';
      } },
      { label: '見なかったことにする', sub: '', run: () => '胸が少し痛んだ。' },
    ] });
  ev('cursedchest', { title: '呪われた宝箱', spr: 'chest',
    text: '黒い鎖で縛られた宝箱がある。中から何かがこちらを呼んでいる…。',
    choices: () => [
      { label: '開ける', sub: 'レリックを得る。呪い「苦悶」を得る', run: () => {
        const id = FD.takeRelic('rare') || FD.takeRelic(); FD.gainRelic(id); FD.addCardToDeck('c_agony', 0);
        return `${id ? FD.RELICS[id].name : '何か'}を手に入れたが、体に呪いが絡みついた…`;
      } },
      { label: '立ち去る', sub: '', run: () => '嫌な予感がしたので放っておいた。' },
    ] });
  ev('gambler', { title: '賭博師', spr: 'gambler',
    text: '「サイコロ一振り、勝てば倍だ。どうだい？」怪しげな男がにやりと笑う。',
    choices: () => [
      { label: '賭ける（金貨50）', sub: '50%で金貨100', ok: () => S().gold >= 50, run: () => {
        if (FD.R() < 0.5) { S().gold += 50; return '勝った！ 金貨100を受け取った。'; }
        S().gold -= 50; return '負けた…。男は高笑いして消えた。';
      } },
      { label: '断る', sub: '', run: () => '「つまらねえな」' },
    ] });
  ev('monastery', { title: '静かな修道院', spr: 'shrine',
    text: '修道士たちが静かに祈りを捧げている。「迷いを捨てるのも修行です」',
    choices: () => [
      { label: '迷いを捨てる', sub: 'カードを1枚削除', ok: () => S().deck.length > 1, run: () => ({ select: 'remove', text: '心が軽くなった。' }) },
      { label: '共に祈る', sub: 'HPを15回復', run: () => { heal(15); return '穏やかな時間を過ごした。（HP+15）'; } },
    ] });
  ev('wisdom', { title: '知恵の泉', spr: 'fountain',
    text: '水面に古の技が映し出されている。覗き込めば何かを学べそうだ。',
    choices: () => [
      { label: '技を学ぶ', sub: 'アンコモンカードを1枚得る', run: () => {
        const id = FD.pick(FD.cardPool('uncommon')); FD.addCardToDeck(id, 0);
        return `「${FD.CARDS[id].name}」を習得した！`;
      } },
      { label: '水を飲む', sub: 'HPを12回復', run: () => { heal(12); return '体が軽くなった。（HP+12）'; } },
    ] });
  ev('spirit', { title: '戦士の霊', spr: 'ghost',
    text: '朽ちた鎧をまとう霊が剣を構える。「我を倒せば、宝を授けよう」',
    choices: () => [
      { label: '戦う', sub: 'エリート戦。勝てばレリック', run: () => ({ combat: true }) },
      { label: '立ち去る', sub: '', run: () => '霊は静かに消えていった。' },
    ] });
  ev('pit', { title: '落とし穴', spr: 'pit',
    text: '足元が崩れ、穴に落ちてしまった！ 上から何かが覗いている。',
    choices: () => [
      { label: 'よじ登る', sub: `HPを${6 + S().act * 2}失う`, run: () => { lose(6 + S().act * 2); return '傷だらけになりながら脱出した。'; } },
      { label: '金貨を投げて気を引く', sub: '金貨35を失う', ok: () => S().gold >= 35, run: () => { S().gold -= 35; return '金貨に群がる魔物の隙に脱出した。'; } },
    ] });
  ev('inn', { title: '街道の宿屋', spr: 'inn',
    text: '温かな灯りの宿屋だ。「一泊いかがです？ ふかふかのベッドがありますよ」',
    choices: () => [
      { label: '泊まる（金貨35）', sub: 'HPを50%回復', ok: () => S().gold >= 35, run: () => { S().gold -= 35; heal(Math.floor(S().maxHp / 2)); return 'ぐっすり眠った。'; } },
      { label: '立ち去る', sub: '', run: () => '先を急ごう。' },
    ] });
  ev('altar', { title: '戦神の祭壇', spr: 'shrine', acts: [2, 3],
    text: '血のように赤い祭壇。「命を捧げよ。さすれば力を与えん」',
    choices: () => [
      { label: '命を捧げる', sub: '最大HP-6、レアカードを1枚得る', ok: () => S().maxHp > 20, run: () => {
        S().maxHp -= 6; S().hp = Math.min(S().hp, S().maxHp);
        const id = FD.pick(FD.cardPool('rare')); FD.addCardToDeck(id, 0);
        return `力が流れ込む…「${FD.CARDS[id].name}」を得た。`;
      } },
      { label: '立ち去る', sub: '', run: () => '祭壇に背を向けた。' },
    ] });
  ev('merchantghost', { title: '亡霊の商人', spr: 'ghost', acts: [2, 3],
    text: '「生者の金は要らぬ…欲しいのは記憶だ」半透明の商人が手を差し出す。',
    choices: () => [
      { label: '記憶を差し出す', sub: 'ランダムなカード1枚を失い、レリックを得る', ok: () => S().deck.length > 5, run: () => {
        const c = FD.pick(S().deck); S().deck = S().deck.filter(x => x !== c);
        const id = FD.takeRelic(); FD.gainRelic(id);
        return `「${FD.cardName(c)}」の記憶が消え、${id ? FD.RELICS[id].name : '何か'}を手にしていた。`;
      } },
      { label: '断る', sub: '', run: () => '商人は霧の中へ消えた。' },
    ] });

  ev('library', { title: '古い図書館', spr: 'shrine',
    text: '崩れかけた書庫に、魔力を帯びた本が一冊だけ残っている。',
    choices: () => [
      { label: '読みふける', sub: '強化済みのカードを1枚得る。HPを5失う', ok: () => S().hp > 5, run: () => {
        lose(5); const id = FD.pick(FD.cardPool(FD.R() < 0.3 ? 'rare' : 'uncommon')); FD.addCardToDeck(id, 1);
        return `夜通し読みふけり、「${FD.CARDS[id].name}+」を習得した。`;
      } },
      { label: '持ち帰って売る', sub: '金貨+45', run: () => { S().gold += 45; return '古書商に金貨45で売れた。'; } },
    ] });
  ev('mine', { title: '廃坑', spr: 'anvil', acts: [1, 2],
    text: '壁に金色の鉱脈が光っている。掘り出すには骨が折れそうだ。',
    choices: () => [
      { label: '掘る', sub: 'HPを7失い、金貨+75', ok: () => S().hp > 7, run: () => { lose(7); S().gold += 75; return '汗だくになって金を掘り出した。（金貨+75）'; } },
      { label: '立ち去る', sub: '', run: () => '先を急ごう。' },
    ] });
  ev('alchemist', { title: '流れの錬金術師', spr: 'merchant',
    text: '「新しい薬の試飲を手伝ってくれないか？ 礼ははずむよ」大釜から怪しい湯気が立ちのぼる。',
    choices: () => [
      { label: '試飲する', sub: 'HPを6失い、ポーションを2つ得る', ok: () => S().hp > 6, run: () => {
        lose(6); const got = [FD.randPotion(), FD.randPotion()].filter(id => FD.gainPotion(id));
        return got.length ? `少しめまいがしたが、${got.map(id => FD.POTIONS[id].name).join('と')}をもらった。` : '礼の薬をもらったが、持ちきれなかった…。';
      } },
      { label: '薬を買う（金貨40）', sub: 'ポーションを1つ得る', ok: () => S().gold >= 40 && (S().potions || []).length < FD.potionSlots(), run: () => {
        S().gold -= 40; const id = FD.randPotion(); FD.gainPotion(id); return `${FD.POTIONS[id].name}を手に入れた。`;
      } },
      { label: '立ち去る', sub: '', run: () => '「またどこかで」' },
    ] });
  ev('waterfall', { title: '瞑想の滝', spr: 'fountain',
    text: '轟々と落ちる滝の前に、平らな岩がある。ここで心を研ぎ澄ませば…。',
    choices: () => [
      { label: '滝に打たれる', sub: '次の戦闘、奥義ゲージ満タンで始まる', run: () => { S().nextGaugeFull = true; return '心が澄みわたり、力が満ちていくのを感じる。'; } },
      { label: '休む', sub: 'HPを10回復', run: () => { heal(10); return '水音を聞きながら体を休めた。（HP+10）'; } },
    ] });
  ev('fairy', { title: '妖精の輪', spr: 'fountain', acts: [1, 2],
    text: 'キノコが輪になって生えている。中に入ると、小さな光がくるくると踊りだした。',
    choices: () => {
      const curse = S().deck.find(c => FD.CARDS[c.id].cls === 'curse');
      return [
        curse ? { label: '呪いを祓ってもらう', sub: `「${FD.cardName(curse)}」を取り除く`, run: () => { S().deck = S().deck.filter(x => x !== curse); return '光に包まれ、呪いが消えていった。'; } }
          : { label: '一緒に踊る', sub: '最大HP+5', run: () => { S().maxHp += 5; S().hp += 5; return '楽しいひとときだった。（最大HP+5）'; } },
        { label: '願いをかける', sub: 'ランダムなカード1枚を強化', ok: () => S().deck.some(FD.canUpgrade), run: () => {
          const c = FD.pick(S().deck.filter(FD.canUpgrade)); c.up = 1; return `「${FD.cardName(c)}」が輝きだした！`;
        } },
      ];
    } });
  ev('pilgrim', { title: '傷ついた巡礼者', spr: 'shrine', acts: [2, 3],
    text: '道端に倒れた巡礼者がうめいている。「どうか…水を…」',
    choices: () => [
      { label: '介抱する', sub: '回復薬があれば1つ渡す。お礼にレリック', ok: () => (S().potions || []).includes('heal'), run: () => {
        S().potions.splice(S().potions.indexOf('heal'), 1); const id = FD.takeRelic(); FD.gainRelic(id);
        return `巡礼者は元気を取り戻し、お礼に${id ? FD.RELICS[id].name : '祈り'}を授けてくれた。`;
      } },
      { label: '祈りを捧げる', sub: 'HPを8回復', run: () => { heal(8); return '共に祈ると、不思議と体が軽くなった。'; } },
      { label: '立ち去る', sub: '', run: () => '先を急いだ。' },
    ] });
  ev('trainer', { title: '老剣士の稽古', spr: 'knight', acts: [1, 2, 3],
    text: '「若いの、少し稽古をつけてやろう」白髭の老剣士が木剣を差し出す。',
    choices: () => [
      { label: '稽古を受ける', sub: 'カード1枚を強化。HPを4失う', ok: () => S().hp > 4 && S().deck.some(FD.canUpgrade), run: () => { lose(4); return { select: 'upgrade', text: '「筋がいいな」老剣士は満足げに頷いた。' }; } },
      { label: '技を見せてもらう', sub: 'デッキの初期カードを1枚削除', ok: () => S().deck.some(c => FD.CARDS[c.id].rar === 'starter'), run: () => {
        const c = FD.pick(S().deck.filter(x => FD.CARDS[x.id].rar === 'starter')); S().deck = S().deck.filter(x => x !== c);
        return `無駄のない動きに目を奪われた。「${FD.cardName(c)}」はもう必要ない。`;
      } },
    ] });

  FD.startEvent = function () {
    const s = S();
    let pool = Object.keys(EV).filter(id => EV[id].acts.includes(s.act) && !s.seenEvents.includes(id));
    if (!pool.length) pool = Object.keys(EV).filter(id => EV[id].acts.includes(s.act));
    const id = FD.pick(pool);
    s.seenEvents.push(id);
    s.event = { id, stage: 'start', text: '' };
    s.screen = 'event';
  };
  FD.eventChoices = function () {
    const e = S().event; return EV[e.id].choices().map(c => Object.assign({}, c, { enabled: !c.ok || c.ok() }));
  };
  FD.chooseEvent = function (i) {
    const s = S(), e = s.event;
    if (e.stage !== 'start') return;
    const ch = FD.eventChoices()[i];
    if (!ch || !ch.enabled) return;
    const res = ch.run();
    if (typeof res === 'string') { e.text = res; e.stage = 'result'; return; }
    if (res.select) { e.text = res.text; s.select = { kind: res.select, from: 'event' }; e.stage = 'selecting'; return; }
    if (res.combat) {
      s.eliteEvent = true; s.event = null;
      FD.startCombat(['knightghost'], 'elite');
    }
  };
})();
