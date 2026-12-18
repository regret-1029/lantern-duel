'use strict';
/* Duel state: decks, hands, lanes, shrines, combat resolution. */
let uidSeq = 1;
function makeCard(id) {
  const base = LD.CARDS[id];
  return { uid: uidSeq++, id: id, name: base.name, suit: base.suit,
    kind: base.kind, cost: base.cost, flare: base.flare || 0,
    wick: base.wick || 0, maxWick: base.wick || 0, kw: base.kw || [],
    art: base.art, text: base.text, target: base.target || null,
    born: 0, lunge: 0, hurt: 0 };
}
function makeSide(name, life, deckIds, rng) {
  return { name: name, life: life, maxLife: life,
    deck: LD.shuffle(deckIds, rng), hand: [], lanes: [null, null, null],
    shrines: [0, 0, 0], ember: 3, emberMax: 3, banked: 0, discard: 0 };
}
LD.newCampaign = function () {
  return { keeperIdx: 0, playerLife: 22, deck: LD.PLAYER_DECK.slice(),
    score: 0, wins: 0, damage: 0, kindled: 0 };
};
LD.newDuel = function (campaign, seed) {
  const rng = LD.makeRng(seed || (Date.now() % 2147483647));
  const keeper = LD.KEEPERS[campaign.keeperIdx];
  const g = {
    screen: 'play', campaign: campaign, keeper: keeper, rng: rng,
    you: makeSide('YOU', campaign.playerLife, campaign.deck, rng),
    foe: makeSide(keeper.short, keeper.life, keeper.deck, rng),
    round: 1, turn: 'you', selected: -1, hover: -1, busy: false,
    log: [], particles: [], floaters: [], shake: 0, time: 0,
    banner: '', bannerT: 0, result: null, draft: null, paused: false,
    help: false, menuFocus: 0, anim: [], aiTimer: 0, aiStep: 0,
  };
  g.you.maxLife = 22;
  for (let i = 0; i < 5; i++) { LD.drawCard(g, g.you); LD.drawCard(g, g.foe); }
  LD.say(g, keeper.name + ': "' + keeper.line + '"');
  LD.say(g, 'Round 1 — hang lanterns, then END TURN to flare.');
  return g;
};
LD.say = function (g, msg) {
  g.log.push(msg);
  if (g.log.length > 6) g.log.shift();
};
LD.drawCard = function (g, side) {
  if (!side.deck.length || side.hand.length >= 7) return null;
  const card = makeCard(side.deck.pop());
  card.born = g.time;
  side.hand.push(card);
  return card;
};
LD.suitBonus = function (attacker, defender) {
  if (!defender) return 0;
  const s = LD.SUITS[attacker.suit];
  return s && s.beats === defender.suit ? 2 : 0;
};
LD.laneX = function (lane) { return 430 + lane * 210; };
LD.burst = function (g, x, y, color, n, speed) {
  for (let i = 0; i < (n || 18); i++) {
    const a = g.rng() * Math.PI * 2, v = (speed || 120) * (0.3 + g.rng());
    g.particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      life: 0.5 + g.rng() * 0.7, age: 0, color: color, r: 1.5 + g.rng() * 2.5 });
  }
};
LD.floatText = function (g, x, y, text, color, big) {
  g.floaters.push({ x: x, y: y, text: text, color: color || '#fff',
    age: 0, big: !!big });
};
/* One lantern strikes across its lane. Returns true if the duel ended.
   A Swift lantern's entry strike does not burn its wick (freeBurn). */
LD.strike = function (g, side, other, lane, isYou, freeBurn) {
  const atk = side.lanes[lane];
  if (!atk) return false;
  const def = other.lanes[lane];
  const yAtk = isYou ? 478 : 282, yDef = isYou ? 282 : 478;
  atk.lunge = 1;
  LD.Audio.flare();
  let dmg = atk.flare + LD.suitBonus(atk, def);
  if (def) {
    let dealt = dmg;
    if (def.kw.indexOf('sturdy') >= 0) dealt = Math.max(1, dealt - 1);
    const wickBefore = def.wick;
    def.wick -= dealt; def.hurt = 1;
    LD.burst(g, LD.laneX(lane), yDef, LD.SUITS[atk.suit].color, 16, 140);
    LD.floatText(g, LD.laneX(lane), yDef - 84, '-' + dealt +
      (LD.suitBonus(atk, def) ? ' SUIT!' : ''), '#ffd34d', true);
    LD.say(g, atk.name + ' flares ' + def.name + ' for ' + dealt + '.');
    const spill = Math.max(0, dealt - wickBefore);
    if (def.wick <= 0) {
      other.lanes[lane] = null; other.discard++;
      LD.burst(g, LD.laneX(lane), yDef, '#ffffff', 30, 190);
      LD.say(g, def.name + ' gutters out!');
      if (def.kw.indexOf('bright') >= 0) {
        side.life -= 2;
        LD.floatText(g, isYou ? 150 : 1130, isYou ? 640 : 120, '-2 BRIGHT', '#ff9d5c', true);
        LD.say(g, def.name + ' bursts — ' + side.name + ' takes 2.');
      }
      /* spill-over wounds the keeper but does not kindle the shrine;
         only a clean hit through an open lane kindles it */
      if (spill > 0) LD.keeperHit(g, side, other, lane, spill, isYou, false);
    }
  } else {
    /* a Swift entry strike wounds but does not kindle; the end-of-turn
       flare is what lights shrines */
    LD.keeperHit(g, side, other, lane, dmg, isYou, !freeBurn);
  }
  if (!freeBurn) atk.wick -= 1; /* burn-down */
  if (atk.wick <= 0 && side.lanes[lane] === atk) {
    side.lanes[lane] = null; side.discard++;
    LD.burst(g, LD.laneX(lane), yAtk, LD.SUITS[atk.suit].color, 22, 150);
    LD.say(g, atk.name + ' burns down to ash.');
    if (atk.kw.indexOf('bright') >= 0) {
      other.life -= 2;
      LD.say(g, atk.name + ' bursts — ' + other.name + ' takes 2.');
    }
  }
  return LD.checkEnd(g);
};
LD.keeperHit = function (g, side, other, lane, dmg, isYou, kindles) {
  if (dmg <= 0) return;
  other.life -= dmg;
  g.shake = Math.min(10, 3 + dmg);
  LD.Audio.keeperHit();
  const x = isYou ? 1130 : 150, y = isYou ? 120 : 640;
  LD.floatText(g, x, y, '-' + dmg, '#ff6b5c', true);
  LD.burst(g, LD.laneX(lane), 380, '#ffd34d', 24, 170);
  if (kindles && side.shrines[lane] < 2) {
    side.shrines[lane]++;
    if (isYou) g.campaign.kindled++;
    LD.Audio.bell();
    LD.floatText(g, LD.laneX(lane), 352, 'SHRINE KINDLED!', '#ffe9a8', true);
    LD.say(g, side.name + ' kindles shrine ' + (lane + 1) + ' (' + side.shrines[lane] + '/2).');
  }
  if (isYou) { g.campaign.damage += dmg; g.campaign.score += dmg * 10; }
  LD.say(g, atkName(side, lane) + ' hits ' + other.name + ' for ' + dmg + '.');
};
function atkName(side, lane) {
  return side.lanes[lane] ? side.lanes[lane].name : side.name;
}
LD.checkEnd = function (g) {
  if (g.result) return true;
  const youLit = g.you.shrines.every(function (s) { return s >= 2; });
  const foeLit = g.foe.shrines.every(function (s) { return s >= 2; });
  if (g.foe.life <= 0 || youLit) { LD.finishDuel(g, true, youLit); return true; }
  if (g.you.life <= 0 || foeLit) { LD.finishDuel(g, false, foeLit); return true; }
  return false;
};
LD.finishDuel = function (g, won, byShrines) {
  g.result = { won: won, byShrines: !!byShrines };
  g.screen = won ? 'win' : 'loss';
  g.busy = false;
  if (won) {
    g.campaign.wins++;
    g.campaign.score += 300 + Math.max(0, g.you.life) * 15;
    g.campaign.playerLife = Math.min(22, g.you.life + 6);
    LD.Audio.win(); LD.Audio.bell();
    for (let l = 0; l < 3; l++) LD.burst(g, LD.laneX(l), 380, '#ffd34d', 42, 230);
  } else {
    LD.Audio.lose();
  }
};
