// 共通: 名前空間・乱数・小道具
var FD = globalThis.FD || (globalThis.FD = {});
(function () {
  'use strict';
  // mulberry32（状態 st.s を進める）
  FD.rand = function (st) {
    let t = (st.s = (st.s + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // 現在のランの乱数
  FD.R = function () { return FD.rand(FD.S.rng); };
  FD.ri = function (a, b) { return a + Math.floor(FD.R() * (b - a + 1)); };
  FD.pick = function (arr) { return arr[Math.floor(FD.R() * arr.length)]; };
  FD.shuffle = function (arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(FD.R() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  };
  FD.wpick = function (obj) { // {key:weight}
    let tot = 0; for (const k in obj) tot += obj[k];
    let r = FD.R() * tot;
    for (const k in obj) { r -= obj[k]; if (r < 0) return k; }
    return Object.keys(obj)[0];
  };
  FD.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  FD.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  FD.uid = function () { FD.S.uidc = (FD.S.uidc || 0) + 1; return FD.S.uidc; };
})();
