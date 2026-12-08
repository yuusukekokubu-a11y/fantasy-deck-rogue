// 起動
(function () {
  'use strict';
  function start() {
    FD.loadMeta();
    FD.UI.init();
    FD.UI.view = 'title';
    FD.UI.render();
    // 画面サイズ変更（回転など）で描き直す
    let rt = null;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!FD.UI.busy) FD.UI.render(); }, 200); });
    // 閉じる直前にも保存
    window.addEventListener('pagehide', () => { if (FD.S && FD.UI.view === 'run') FD.saveRun(); });
  }
  window.addEventListener('error', e => {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;background:#a02030;color:#fff;font-size:11px;padding:4px;z-index:999';
    d.textContent = 'エラー: ' + e.message;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 6000);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
