// 効果音（WebAudioで合成。音声ファイルは使わない）
(function () {
  'use strict';
  let ac = null;
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, dur, type, vol, slide, delay) {
    const a = ctx(); if (!a) return;
    const t0 = a.currentTime + (delay || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
    g.gain.setValueAtTime((vol || 0.08), t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, delay) {
    const a = ctx(); if (!a) return;
    const t0 = a.currentTime + (delay || 0);
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = buf; g.gain.value = vol || 0.08;
    src.connect(g); g.connect(a.destination); src.start(t0);
  }
  const S = {
    tap: () => tone(660, 0.05, 'square', 0.04),
    card: () => { tone(520, 0.06, 'square', 0.05); tone(780, 0.07, 'square', 0.04, 1, 0.04); },
    hit: () => { noise(0.12, 0.12); tone(180, 0.12, 'sawtooth', 0.06, 0.4); },
    bighit: () => { noise(0.25, 0.18); tone(120, 0.25, 'sawtooth', 0.08, 0.3); },
    block: () => { tone(300, 0.08, 'triangle', 0.08); tone(450, 0.1, 'triangle', 0.06, 1, 0.05); },
    blocked: () => tone(900, 0.08, 'triangle', 0.06, 0.6),
    buff: () => { tone(400, 0.08, 'square', 0.04); tone(600, 0.08, 'square', 0.04, 1, 0.07); tone(800, 0.1, 'square', 0.04, 1, 0.14); },
    debuff: () => { tone(500, 0.12, 'square', 0.04, 0.5); },
    heal: () => { tone(500, 0.1, 'sine', 0.08); tone(750, 0.15, 'sine', 0.08, 1, 0.08); },
    coin: () => { tone(988, 0.06, 'square', 0.04); tone(1319, 0.12, 'square', 0.04, 1, 0.06); },
    die: () => { tone(400, 0.4, 'sawtooth', 0.06, 0.2); noise(0.3, 0.08, 0.05); },
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.05, 1, i * 0.11)); },
    lose: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, 1, i * 0.2)); },
    turn: () => tone(440, 0.08, 'triangle', 0.05),
    ult: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'square', 0.05, 1, i * 0.06)); noise(0.4, 0.08, 0.3); },
    open: () => { tone(300, 0.1, 'square', 0.04); tone(600, 0.1, 'square', 0.04, 1, 0.1); tone(1200, 0.2, 'square', 0.04, 1, 0.2); },
  };
  FD.sfx = function (name) {
    if (!FD.M || !FD.M.settings.sound) return;
    try { if (S[name]) S[name](); } catch (e) { /* 無視 */ }
  };
})();
