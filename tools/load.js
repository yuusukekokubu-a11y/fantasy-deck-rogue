// Node から本体のスクリプトを読み込む（ブラウザと同じコードを使う）
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const FILES = [
  'js/core.js', 'js/data/status.js', 'js/data/cards.js', 'js/data/enemies.js', 'js/data/relics.js',
  'js/data/chars.js', 'js/data/events.js', 'js/data/potions.js', 'js/data/loot.js', 'js/engine/save.js', 'js/engine/combat.js', 'js/engine/run.js',
];
for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
module.exports = globalThis.FD;
module.exports.FILES = FILES;
