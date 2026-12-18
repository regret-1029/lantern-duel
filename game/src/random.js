'use strict';
/* Seeded randomness so staged screenshots and tests are reproducible. */
LD.makeRng = function (seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
};
LD.rng = LD.makeRng(20261218);
LD.shuffle = function (arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};
LD.clamp = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
LD.lerp = function (a, b, t) { return a + (b - a) * t; };
LD.easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
LD.easeInOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
