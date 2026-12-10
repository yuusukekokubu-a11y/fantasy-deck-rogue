// 状態（バフ・デバフ）の定義
(function () {
  'use strict';
  FD.STATUS = {
    str:      { n: '筋力', c: '#e85b4a', icon: 'fist',   d: x => `アタックのダメージ+${x}` },
    dex:      { n: '敏捷', c: '#5bc0e8', icon: 'boot',   d: x => `得るブロック+${x}` },
    vuln:     { n: '脆弱', c: '#e8a33a', icon: 'crack',  debuff: true, d: x => `受けるアタックダメージ1.5倍（残り${x}ターン）` },
    weak:     { n: '弱体', c: '#9b7de0', icon: 'down',   debuff: true, d: x => `与えるアタックダメージ0.75倍（残り${x}ターン）` },
    poison:   { n: '毒',   c: '#6ed14a', icon: 'drop',   debuff: true, d: x => `ターン開始時に${x}ダメージ、その後1減る` },
    burn:     { n: '火傷', c: '#ff7a2a', icon: 'fire',   debuff: true, d: x => `アタックを受けるたび、1ヒットごとに追加で${x}ダメージ。ターン開始時に半減` },
    thorns:   { n: '棘',   c: '#b5c46a', icon: 'spike',  d: x => `アタックを受けると攻撃者に${x}ダメージ` },
    metal:    { n: '金属化', c: '#aab4c4', icon: 'shield', d: x => `ターン終了時にブロック+${x}` },
    ritual:   { n: '儀式', c: '#c04ae8', icon: 'eye',    d: x => `ターン終了時に筋力+${x}` },
    demon:    { n: '鬼神', c: '#c0304a', icon: 'skull',  d: x => `ターン開始時に筋力+${x}` },
    regen:    { n: '再生', c: '#5be88a', icon: 'heart',  d: x => `ターン終了時にHPを${x}回復し、1減る` },
    artifact: { n: '結界', c: '#f0e070', icon: 'star',   d: x => `次に受けるデバフを${x}回無効化` },
    barricade:{ n: '不屈', c: '#7a8cf0', icon: 'shield', d: () => `ブロックがターン開始時に消えない` },
    firePow:  { n: '炎の加護', c: '#ff9a3a', icon: 'fire', d: x => `ターン開始時、敵全体に火傷${x}` },
    noxious:  { n: '毒の加護', c: '#8ad14a', icon: 'drop', d: x => `ターン開始時、敵全体に毒${x}` },
    blades:   { n: '刃の雨', c: '#c8d0e0', icon: 'dagger', d: x => `ターン開始時、投げナイフを${x}枚得る` },
    mana:     { n: 'マナの泉', c: '#5a8cff', icon: 'orb', d: x => `ターン開始時、エネルギー+${x}` },
    wisdom:   { n: '叡智', c: '#8ab4ff', icon: 'book', d: x => `ターン開始時、${x}枚多く引く` },
    afterImage:{ n: '残像', c: '#b0b8ff', icon: 'wind', d: x => `カードを使うたびブロック+${x}` },
    accuracy: { n: '影の刃舞', c: '#d0d8ff', icon: 'dagger', d: x => `投げナイフのダメージ+${x}` },
    envenom:  { n: '猛毒の心得', c: '#6ed14a', icon: 'poisondagger', d: x => `アタックでHPにダメージを与えるたび毒${x}` },
    enrage:   { n: '激昂', c: '#ff5050', icon: 'fist', d: x => `プレイヤーがスキルを使うたび筋力+${x}` },
    devotion: { n: '献身', c: '#ffe080', icon: 'cup', d: x => `ターン開始時、奥義ゲージ+${x}` },
    halo:     { n: '光輪', c: '#fff0a0', icon: 'crown', d: x => `奥義を使うたびエネルギー+${x}、${x}枚引く` },
    phase2:   { n: '真の姿', c: '#a020c0', icon: 'skull', d: () => `HPが半分を切ると覚醒する` },
  };
  FD.DEBUFFS = ['vuln', 'weak', 'poison', 'burn'];
})();
