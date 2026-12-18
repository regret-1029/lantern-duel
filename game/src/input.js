'use strict';
/* Mouse and keyboard: every screen is playable both ways. */
LD.handleClick = function (g, x, y) {
  LD.Audio.unlock();
  for (let i = LD.buttons.length - 1; i >= 0; i--) {
    const b = LD.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      LD.pressButton(g, b.id);
      return;
    }
  }
  if (g.screen !== 'play' || g.help || g.paused) return;
  if (g.turn !== 'you' || g.busy || g.result) return;
  /* your hand */
  const pos = LD.handLayout(g.you.hand.length, 128, 10, 640);
  for (let i = 0; i < g.you.hand.length; i++) {
    if (x >= pos[i] && x <= pos[i] + 128 && y >= 580 && y <= 790) {
      LD.pickCard(g, i);
      return;
    }
  }
  /* lanes */
  for (let l = 0; l < 3; l++) {
    if (Math.abs(x - LD.laneX(l)) <= 88 && y >= 196 && y <= 568) {
      LD.chooseLane(g, l);
      return;
    }
  }
};
LD.pickCard = function (g, i) {
  const card = g.you.hand[i];
  if (!card) return;
  if (g.selected === i && card.kind === 'spell' && card.target === 'none') {
    if (LD.playSpell(g, g.you, g.foe, i, -1, true)) g.selected = -1;
    return;
  }
  g.selected = g.selected === i ? -1 : i;
  LD.Audio.select();
  if (card.cost > g.you.ember) LD.say(g, card.name + ' costs ' + card.cost +
    ' ember — you have ' + g.you.ember + '.');
};
LD.chooseLane = function (g, lane) {
  if (g.selected < 0) return;
  const card = g.you.hand[g.selected];
  if (!card) { g.selected = -1; return; }
  let ok = false;
  if (card.kind === 'lantern') ok = LD.playLantern(g, g.you, g.foe, g.selected, lane, true);
  else if (card.target === 'enemy') ok = LD.playSpell(g, g.you, g.foe, g.selected, lane, true);
  else if (card.target === 'ally') ok = LD.playSpell(g, g.you, g.foe, g.selected, lane, true);
  else ok = LD.playSpell(g, g.you, g.foe, g.selected, -1, true);
  if (ok) g.selected = -1;
};
LD.pressButton = function (g, id) {
  LD.Audio.unlock();
  if (id === 'start') { LD.startCampaign(g); return; }
  if (id === 'help') { g.help = true; LD.Audio.select(); return; }
  if (id === 'closehelp') { g.help = false; LD.Audio.select(); return; }
  if (id === 'end') { LD.endTurn(g); return; }
  if (id === 'menu') {
    const fresh = LD.freshTitle();
    Object.assign(g, fresh);
    return;
  }
  if (id === 'next') { LD.advanceAfterEnd(g); return; }
  if (id.indexOf('draft') === 0) {
    LD.takeDraft(g, Number(id.slice(5)));
    return;
  }
};
LD.startCampaign = function (g) {
  const campaign = LD.newCampaign();
  const duel = LD.newDuel(campaign);
  Object.assign(g, duel);
  g.banner = 'DUEL 1 — MINA THE WICK-KEEPER'; g.bannerT = 1.6;
  LD.Audio.bell();
};
LD.advanceAfterEnd = function (g) {
  if (!g.result) return;
  if (!g.result.won || g.campaign.keeperIdx >= 2) { LD.startCampaign(g); return; }
  const pool = LD.shuffle(LD.DRAFT_POOL, g.rng);
  g.draft = pool.slice(0, 3);
  g.screen = 'draft';
  g.menuFocus = 0;
  LD.Audio.flip();
};
LD.takeDraft = function (g, i) {
  if (!g.draft || !g.draft[i]) return;
  g.campaign.deck.push(g.draft[i]);
  g.campaign.keeperIdx++;
  const duel = LD.newDuel(g.campaign);
  Object.assign(g, duel);
  g.banner = 'DUEL ' + (g.campaign.keeperIdx + 1) + ' — ' +
    g.keeper.name.toUpperCase();
  g.bannerT = 1.8;
  LD.Audio.bell();
};
LD.handleKey = function (g, key) {
  LD.Audio.unlock();
  const k = key.toLowerCase();
  if (k === 'm') { LD.Audio.toggleMute(); return; }
  if (k === 'h') { g.help = !g.help; return; }
  if (g.help) { if (k === 'escape' || k === 'enter') g.help = false; return; }
  if (k === 'p' && g.screen === 'play') { g.paused = !g.paused; return; }
  if (g.paused) return;
  if (k === 'r' && (g.screen === 'play' || g.screen === 'win' || g.screen === 'loss')) {
    LD.startCampaign(g); return;
  }
  if (g.screen === 'title') {
    if (k === 'arrowup' || k === 'arrowdown') g.menuFocus = 1 - g.menuFocus;
    if (k === 'enter' || k === ' ') {
      LD.pressButton(g, g.menuFocus === 0 ? 'start' : 'help');
    }
    return;
  }
  if (g.screen === 'win' || g.screen === 'loss') {
    if (k === 'arrowup' || k === 'arrowdown') g.menuFocus = 1 - g.menuFocus;
    if (k === 'enter' || k === ' ') {
      LD.pressButton(g, g.menuFocus === 0 ? 'next' : 'menu');
    }
    return;
  }
  if (g.screen === 'draft') {
    if (k === 'arrowleft') g.menuFocus = (g.menuFocus + 2) % 3;
    if (k === 'arrowright') g.menuFocus = (g.menuFocus + 1) % 3;
    if (k >= '1' && k <= '3') LD.takeDraft(g, Number(k) - 1);
    if (k === 'enter' || k === ' ') LD.takeDraft(g, g.menuFocus);
    return;
  }
  if (g.screen === 'play') {
    if (g.turn !== 'you' || g.busy || g.result) return;
    if (k >= '1' && k <= '7') LD.pickCard(g, Number(k) - 1);
    else if (k === 'q') LD.chooseLane(g, 0);
    else if (k === 'w') LD.chooseLane(g, 1);
    else if (k === 'e') LD.chooseLane(g, 2);
    else if (k === ' ') LD.endTurn(g);
    else if (k === 'escape') g.selected = -1;
    else if (k === 'arrowleft' || k === 'arrowright') {
      const n = g.you.hand.length;
      if (n) {
        const cur = g.selected < 0 ? 0 : g.selected;
        g.selected = (cur + (k === 'arrowright' ? 1 : n - 1)) % n;
        LD.Audio.select();
      }
    } else if (k === 'enter' && g.selected >= 0) {
      const card = g.you.hand[g.selected];
      if (card && card.kind === 'spell' && card.target === 'none') {
        if (LD.playSpell(g, g.you, g.foe, g.selected, -1, true)) g.selected = -1;
      }
    }
  }
};
LD.handleHover = function (g, x, y) {
  g.hover = -1;
  if (g.screen !== 'play') return;
  const pos = LD.handLayout(g.you.hand.length, 128, 10, 640);
  for (let i = 0; i < g.you.hand.length; i++) {
    if (x >= pos[i] && x <= pos[i] + 128 && y >= 580 && y <= 790) g.hover = i;
  }
};
