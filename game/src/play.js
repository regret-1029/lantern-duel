'use strict';
/* Playing cards, spells, end-of-turn combat and the keeper AI. */
LD.canPlay = function (g, side, card) {
  return card && card.cost <= side.ember;
};
LD.playLantern = function (g, side, other, handIdx, lane, isYou) {
  const card = side.hand[handIdx];
  if (!card || card.kind !== 'lantern' || side.lanes[lane]) return false;
  if (!LD.canPlay(g, side, card)) { if (isYou) LD.Audio.error(); return false; }
  side.hand.splice(handIdx, 1);
  side.ember -= card.cost;
  card.born = g.time;
  side.lanes[lane] = card;
  LD.Audio.slide(); LD.Audio.snap();
  LD.burst(g, LD.laneX(lane), isYou ? 478 : 282, LD.SUITS[card.suit].color, 14, 110);
  LD.say(g, side.name + ' hangs ' + card.name + ' in lane ' + (lane + 1) + '.');
  if (card.kw.indexOf('soothe') >= 0) {
    side.life = Math.min(side.maxLife, side.life + 2);
    LD.Audio.heal();
    LD.floatText(g, isYou ? 150 : 1130, isYou ? 610 : 150, '+2', '#8dff9a', true);
  }
  if (card.kw.indexOf('kindling') >= 0) side.banked += 1;
  if (card.kw.indexOf('swift') >= 0) {
    LD.say(g, card.name + ' is Swift — it strikes now, wick unburned!');
    LD.strike(g, side, other, lane, isYou, true);
  }
  return true;
};
LD.playSpell = function (g, side, other, handIdx, lane, isYou) {
  const card = side.hand[handIdx];
  if (!card || card.kind !== 'spell') return false;
  if (!LD.canPlay(g, side, card)) { if (isYou) LD.Audio.error(); return false; }
  const foeCard = lane >= 0 ? other.lanes[lane] : null;
  const allyCard = lane >= 0 ? side.lanes[lane] : null;
  if (card.target === 'enemy' && !foeCard) { if (isYou) LD.Audio.error(); return false; }
  if (card.target === 'ally' && !allyCard) { if (isYou) LD.Audio.error(); return false; }
  if (card.id === 'snuff' && foeCard.wick > 3) {
    if (isYou) { LD.Audio.error(); LD.say(g, 'Snuff only kills wick 3 or less.'); }
    return false;
  }
  side.hand.splice(handIdx, 1);
  side.ember -= card.cost;
  side.discard++;
  LD.Audio.flip();
  LD.say(g, side.name + ' casts ' + card.name + '.');
  const yFoe = isYou ? 282 : 478, yAlly = isYou ? 478 : 282;
  if (card.id === 'gust') {
    foeCard.wick -= 3; foeCard.hurt = 1;
    LD.burst(g, LD.laneX(lane), yFoe, '#bfe9ff', 22, 180);
    LD.floatText(g, LD.laneX(lane), yFoe - 84, '-3 GUST', '#bfe9ff', true);
    LD.Audio.flare();
    LD.killIfDark(g, other, side, lane, isYou);
  } else if (card.id === 'snuff') {
    LD.burst(g, LD.laneX(lane), yFoe, '#9aa3b2', 26, 130);
    LD.floatText(g, LD.laneX(lane), yFoe - 84, 'SNUFFED', '#cfd6e4', true);
    foeCard.wick = 0;
    LD.killIfDark(g, other, side, lane, isYou);
  } else if (card.id === 'rekindle') {
    allyCard.wick = Math.min(allyCard.maxWick + 2, allyCard.wick + 4);
    LD.burst(g, LD.laneX(lane), yAlly, '#ffb35c', 20, 110);
    LD.floatText(g, LD.laneX(lane), yAlly - 84, '+4 WICK', '#ffb35c', true);
    LD.Audio.heal();
  } else if (card.id === 'festival') {
    LD.drawCard(g, side); LD.drawCard(g, side);
    side.life = Math.min(side.maxLife, side.life + 1);
    LD.Audio.bell(); LD.Audio.draw();
    LD.burst(g, 640, 380, '#ffd34d', 34, 200);
  } else if (card.id === 'oil') {
    for (let l = 0; l < 3; l++) {
      const c = other.lanes[l];
      if (c) {
        c.wick -= 2; c.hurt = 1;
        LD.burst(g, LD.laneX(l), yFoe, '#ff7a2f', 18, 160);
        LD.floatText(g, LD.laneX(l), yFoe - 84, '-2 OIL', '#ff9d5c', true);
        LD.killIfDark(g, other, side, l, isYou);
      }
    }
    LD.Audio.flare();
  } else if (card.id === 'bell') {
    let dim = 0;
    for (let l = 1; l < 3; l++) if (side.shrines[l] < side.shrines[dim]) dim = l;
    if (side.shrines[dim] < 2) side.shrines[dim]++;
    LD.Audio.bell();
    LD.burst(g, LD.laneX(dim), 380, '#ffe9a8', 30, 180);
    LD.floatText(g, LD.laneX(dim), 352, 'SHRINE KINDLED!', '#ffe9a8', true);
    if (isYou) g.campaign.kindled++;
  }
  LD.checkEnd(g);
  return true;
};
LD.killIfDark = function (g, owner, other, lane, attackerIsYou) {
  const c = owner.lanes[lane];
  if (!c || c.wick > 0) return;
  owner.lanes[lane] = null; owner.discard++;
  LD.say(g, c.name + ' gutters out!');
  if (c.kw.indexOf('bright') >= 0) {
    other.life -= 2;
    LD.say(g, c.name + ' bursts — ' + other.name + ' takes 2.');
  }
};
/* End turn: your lanterns flare lane by lane, then the keeper acts. */
LD.endTurn = function (g) {
  if (g.busy || g.turn !== 'you' || g.result) return;
  g.selected = -1;
  g.busy = true;
  g.anim.push({ kind: 'combat', side: 'you', lane: 0, t: 0 });
};
LD.startFoeTurn = function (g) {
  g.turn = 'foe';
  g.foe.emberMax = Math.min(7, 2 + g.round);
  g.foe.ember = g.foe.emberMax + g.foe.banked; g.foe.banked = 0;
  LD.drawCard(g, g.foe);
  g.banner = g.keeper.short + ' PLAYS'; g.bannerT = 1.1;
  g.aiTimer = 0.7; g.aiStep = 0;
};
LD.startYourTurn = function (g) {
  g.round++;
  g.turn = 'you';
  g.you.emberMax = Math.min(7, 2 + g.round);
  g.you.ember = g.you.emberMax + g.you.banked; g.you.banked = 0;
  const drawn = LD.drawCard(g, g.you);
  if (drawn) LD.Audio.draw();
  g.banner = 'ROUND ' + g.round + ' — YOUR TURN'; g.bannerT = 1.1;
  LD.say(g, 'Round ' + g.round + '. Ember refills to ' + g.you.ember + '.');
  g.busy = false;
};
/* Keeper AI: one visible action per tick so the player can read it. */
LD.aiTick = function (g) {
  const foe = g.foe, you = g.you, skill = g.keeper.skill;
  /* 1. lethal or value spells */
  for (let i = 0; i < foe.hand.length; i++) {
    const c = foe.hand[i];
    if (c.kind !== 'spell' || c.cost > foe.ember) continue;
    if (c.id === 'snuff' || c.id === 'gust') {
      let best = -1, bestVal = -1;
      for (let l = 0; l < 3; l++) {
        const t = you.lanes[l]; if (!t) continue;
        const kills = c.id === 'snuff' ? t.wick <= 3 : t.wick <= 3;
        const val = (kills ? 10 : 0) + t.flare + (skill >= 2 && !foe.lanes[l] ? 3 : 0);
        if (val > bestVal) { bestVal = val; best = l; }
      }
      if (best >= 0 && (skill >= 2 || bestVal >= 10)) {
        if (LD.playSpell(g, foe, you, i, best, false)) return 'acted';
      }
    }
    if (c.id === 'oil' && you.lanes.filter(Boolean).length >= 2) {
      if (LD.playSpell(g, foe, you, i, -1, false)) return 'acted';
    }
    if (c.id === 'festival' && foe.hand.length <= 4) {
      if (LD.playSpell(g, foe, you, i, -1, false)) return 'acted';
    }
    if (c.id === 'bell' && foe.shrines.some(function (s) { return s < 2; })) {
      if (LD.playSpell(g, foe, you, i, -1, false)) return 'acted';
    }
    if (c.id === 'rekindle') {
      for (let l = 0; l < 3; l++) {
        const t = foe.lanes[l];
        if (t && t.wick <= 2 && t.flare >= 3) {
          if (LD.playSpell(g, foe, you, i, l, false)) return 'acted';
        }
      }
    }
  }
  /* 2. hang the best lantern: block strength, chase open shrines */
  let bestPlay = null, bestScore = -1;
  for (let i = 0; i < foe.hand.length; i++) {
    const c = foe.hand[i];
    if (c.kind !== 'lantern' || c.cost > foe.ember) continue;
    for (let l = 0; l < 3; l++) {
      if (foe.lanes[l]) continue;
      let score = c.flare * 2 + c.wick + c.cost;
      const opp = you.lanes[l];
      if (opp) {
        score += opp.flare * 1.6;                       /* block */
        score += LD.suitBonus(c, opp) * 2;              /* suit edge */
        if (c.flare + LD.suitBonus(c, opp) >= opp.wick) score += 6;
      } else {
        score += 5 + (foe.shrines[l] < 2 ? 4 : 0);      /* open lane */
      }
      if (c.kw.indexOf('swift') >= 0) score += 3;
      if (skill === 1) score += g.rng() * 8;            /* Mina is gentle */
      if (score > bestScore) { bestScore = score; bestPlay = { i: i, lane: l }; }
    }
  }
  if (bestPlay) {
    LD.playLantern(g, foe, you, bestPlay.i, bestPlay.lane, false);
    return 'acted';
  }
  return 'done';
};
