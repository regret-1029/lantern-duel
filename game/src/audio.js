'use strict';
/* WebAudio synth: paper, glass, flame and bells. No audio files. */
LD.Audio = (function () {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted) return;
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(vol || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, filterFreq, delay) {
    if (muted) return;
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass';
    f.frequency.value = filterFreq || 1200; f.Q.value = 0.8;
    const g = c.createGain(); g.gain.value = vol || 0.1;
    src.connect(f).connect(g).connect(c.destination);
    src.start(t0);
  }
  return {
    unlock: function () { ensure(); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    select: function () { tone(660, 0.07, 'triangle', 0.06); },
    slide: function () { noise(0.16, 0.08, 2400); },
    snap: function () { noise(0.08, 0.14, 900); tone(220, 0.12, 'triangle', 0.1, 160); },
    flip: function () { noise(0.1, 0.07, 3200); },
    flare: function () { noise(0.28, 0.16, 600); tone(180, 0.25, 'sawtooth', 0.05, 90); },
    hit: function () { noise(0.12, 0.18, 500); tone(120, 0.18, 'square', 0.07, 70); },
    keeperHit: function () { tone(98, 0.4, 'sine', 0.22, 55); noise(0.3, 0.14, 350); },
    bell: function () { tone(880, 0.9, 'sine', 0.14); tone(1320, 0.7, 'sine', 0.07, null, 0.02); tone(1760, 0.5, 'sine', 0.04, null, 0.04); },
    heal: function () { tone(523, 0.18, 'sine', 0.08); tone(784, 0.24, 'sine', 0.08, null, 0.1); },
    draw: function () { noise(0.09, 0.06, 2800); },
    error: function () { tone(160, 0.16, 'square', 0.06, 130); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.5, 'triangle', 0.12, null, i * 0.14); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.55, 'triangle', 0.11, null, i * 0.18); }); },
  };
})();
