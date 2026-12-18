'use strict';
/* Boot, fixed-size canvas scaling, update loop and combat sequencing. */
LD.freshTitle = function () {
  const campaign = LD.newCampaign();
  const g = LD.newDuel(campaign, 20261218);
  g.screen = 'title';
  g.menuFocus = 0;
  return g;
};
LD.update = function (g, dt) {
  if (g.paused) return;
  g.time += dt;
  if (g.bannerT > 0) g.bannerT -= dt;
  g.shake = Math.max(0, g.shake - dt * 26);
  g.particles = g.particles.filter(function (p) {
    p.age += dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 130 * dt; p.vx *= 0.985;
    return p.age < p.life;
  });
  g.floaters = g.floaters.filter(function (f) {
    f.age += dt;
    return f.age < 1.4;
  });
  [g.you, g.foe].forEach(function (side) {
    side.lanes.forEach(function (c) {
      if (!c) return;
      c.lunge = Math.max(0, c.lunge - dt * 2.4);
      c.hurt = Math.max(0, c.hurt - dt * 3);
    });
  });
  /* combat sequence: one lane every 0.55s */
  if (g.anim.length && !g.result) {
    const a = g.anim[0];
    a.t += dt;
    if (a.t >= 0.55) {
      a.t = 0;
      const isYou = a.side === 'you';
      const side = isYou ? g.you : g.foe;
      const other = isYou ? g.foe : g.you;
      if (side.lanes[a.lane]) LD.strike(g, side, other, a.lane, isYou);
      a.lane++;
      if (g.result) { g.anim.length = 0; return; }
      if (a.lane >= 3) {
        g.anim.shift();
        if (isYou) LD.startFoeTurn(g);
        else LD.startYourTurn(g);
      }
    }
    return;
  }
  /* keeper AI acts one visible step at a time, then flares */
  if (g.screen === 'play' && g.turn === 'foe' && !g.result) {
    g.aiTimer -= dt;
    if (g.aiTimer <= 0) {
      const step = LD.aiTick(g);
      if (g.result) return;
      if (step === 'done') {
        g.banner = g.keeper.short + "'S LANTERNS FLARE"; g.bannerT = 1.0;
        g.anim.push({ kind: 'combat', side: 'foe', lane: 0, t: 0.2 });
      } else {
        g.aiTimer = 0.75;
      }
    }
  }
};
LD.render = function (ctx, g) {
  LD.buttons = [];
  ctx.save();
  if (g.shake > 0) {
    ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  }
  if (g.screen === 'title') LD.drawTitle(ctx, g);
  else if (g.screen === 'draft') LD.drawDraft(ctx, g);
  else if (g.screen === 'win' || g.screen === 'loss') LD.drawEndScreen(ctx, g);
  else LD.drawDuel(ctx, g);
  LD.drawFx(ctx, g);
  ctx.restore();
  if (g.help) LD.drawHelp(ctx, g);
  if (g.paused) LD.drawPaused(ctx);
};
(function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const g = LD.freshTitle();
  window.__lanternDuel = g;
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot && LD.stageShot) LD.stageShot(g, Number(shot));
  function fit() {
    const scale = Math.min(window.innerWidth / LD.W, window.innerHeight / LD.H);
    canvas.style.width = Math.floor(LD.W * scale) + 'px';
    canvas.style.height = Math.floor(LD.H * scale) + 'px';
  }
  window.addEventListener('resize', fit);
  fit();
  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * LD.W / r.width,
             y: (ev.clientY - r.top) * LD.H / r.height };
  }
  canvas.addEventListener('pointerdown', function (ev) {
    const p = toGame(ev);
    LD.handleClick(g, p.x, p.y);
  });
  canvas.addEventListener('pointermove', function (ev) {
    const p = toGame(ev);
    LD.handleHover(g, p.x, p.y);
  });
  window.addEventListener('keydown', function (ev) {
    if (ev.key === ' ' || ev.key.indexOf('Arrow') === 0) ev.preventDefault();
    LD.handleKey(g, ev.key);
  });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!shot) LD.update(g, dt);
    else g.time += dt * 0.25; /* gentle life in staged shots */
    LD.render(ctx, g);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
