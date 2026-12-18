'use strict';
/* Staged states for the maker's screenshots (?shot=1..4).
   Each is a real render of the game's own code, arranged at a
   readable, representative moment. */
function stagedCard(id, wick, uid) {
  const c = LD.heroCard(id);
  c.uid = uid;
  if (wick != null) c.wick = wick;
  return c;
}
LD.stageShot = function (g, n) {
  const campaign = LD.newCampaign();
  if (n === 2) {
    Object.assign(g, LD.newDuel(campaign, 777));
    g.screen = 'title'; g.menuFocus = 0; g.time = 3.2;
    return;
  }
  if (n === 3 || n === 4) {
    campaign.keeperIdx = n === 3 ? 1 : 2;
    campaign.score = n === 3 ? 1840 : 2210;
    campaign.damage = n === 3 ? 47 : 58;
    campaign.kindled = n === 3 ? 9 : 11;
    campaign.wins = n === 3 ? 2 : 2;
    Object.assign(g, LD.newDuel(campaign, 4242));
    g.you.lanes = [stagedCard('phoenix', 4, 31), stagedCard('whale', 6, 32),
      stagedCard('dragon', 3, 33)];
    g.foe.lanes = [stagedCard('owl', 2, 34), stagedCard('abbess', 5, 36),
      stagedCard('fox', 1, 35)];
    if (n === 3) { g.you.shrines = [2, 2, 2]; g.foe.shrines = [1, 0, 1]; }
    else { g.you.shrines = [2, 1, 0]; g.foe.shrines = [2, 2, 2]; }
    g.you.life = n === 3 ? 14 : 0;
    g.foe.life = n === 3 ? 0 : 9;
    g.result = { won: n === 3, byShrines: n === 3 };
    g.screen = n === 3 ? 'win' : 'loss';
    g.menuFocus = 0; g.time = 5.1;
    for (let l = 0; l < 3; l++) {
      LD.burst(g, LD.laneX(l), 380, n === 3 ? '#ffd34d' : '#8a94c8', 26, 200);
    }
    g.particles.forEach(function (p, i) {
      p.x += (i % 9 - 4) * 16; p.y += (i % 7 - 3) * 14; p.age = 0.12;
    });
    return;
  }
  /* shot 1 (cover): mid-duel against Old Tam, round 4 */
  campaign.keeperIdx = 1;
  campaign.score = 860; campaign.damage = 31; campaign.kindled = 5;
  campaign.wins = 1; campaign.playerLife = 17;
  Object.assign(g, LD.newDuel(campaign, 20261218));
  g.screen = 'play'; g.round = 4; g.turn = 'you'; g.busy = false; g.time = 8.4;
  g.you.life = 17; g.foe.life = 15;
  g.you.ember = 4; g.you.emberMax = 6;
  g.foe.ember = 2; g.foe.emberMax = 5;
  g.you.shrines = [2, 1, 0]; g.foe.shrines = [0, 1, 1];
  g.you.lanes = [stagedCard('fox', 3, 11), stagedCard('willow', 5, 12),
    stagedCard('heron', 2, 13)];
  g.foe.lanes = [stagedCard('tortoise', 6, 14), stagedCard('coal', 2, 15), null];
  g.you.hand = [stagedCard('dragon', null, 16), stagedCard('gust', null, 17),
    stagedCard('owl', null, 18), stagedCard('festival', null, 19),
    stagedCard('firefly', null, 20)];
  g.foe.hand = [stagedCard('phoenix', null, 21), stagedCard('snuff', null, 22),
    stagedCard('ferry', null, 23), stagedCard('spark', null, 24)];
  g.you.deck = g.you.deck.slice(0, 13);
  g.foe.deck = g.foe.deck.slice(0, 11);
  g.selected = 0; g.hover = -1;
  g.log = [
    'Old Tam hangs Coal Sprite in lane 2.',
    'Foxfire flares Tortoise Hearth for 6 SUIT!',
    'Heron Lamp hits OLD TAM for 3.',
    'YOU kindles shrine 1 (2/2).',
    'Round 4 — your turn. Ember 4/6.',
  ];
  LD.floatText(g, LD.laneX(2), 332, 'SHRINE KINDLED!', '#ffe9a8', true);
  g.floaters[0].age = 0.25;
  LD.burst(g, LD.laneX(2), 368, '#ffd34d', 30, 190);
  LD.burst(g, LD.laneX(0), 282, '#ff7a2f', 16, 140);
  g.particles.forEach(function (p, i) {
    p.x += (i % 11 - 5) * 13; p.y += (i % 7 - 3) * 12; p.age = 0.15;
  });
};
