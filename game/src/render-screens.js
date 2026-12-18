'use strict';
/* Title, draft, victory, defeat and help screens. */
LD.heroCard = function (id) {
  const b = LD.CARDS[id];
  return { uid: id.length * 7 + id.charCodeAt(0), id: id, name: b.name,
    suit: b.suit, kind: b.kind, cost: b.cost, flare: b.flare, wick: b.wick,
    maxWick: b.wick, kw: b.kw, art: b.art, text: b.text, born: 0, lunge: 0, hurt: 0 };
};
LD.drawTitle = function (ctx, g) {
  const t = g.time;
  LD.drawBackdrop(ctx, t, false);
  for (let l = 0; l < 3; l++) LD.drawShrine(ctx, LD.laneX(l), 560, 2, 0, t);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,211,77,0.9)';
  ctx.font = '800 17px Verdana, sans-serif';
  ctx.fillText('· THE LONGEST NIGHT · THREE SHRINES · ONE RIVER ·', 640, 108);
  ctx.save();
  ctx.shadowColor = 'rgba(255,150,50,0.85)'; ctx.shadowBlur = 34;
  ctx.fillStyle = '#fff3cf';
  ctx.font = '900 104px Georgia, serif';
  ctx.fillText('LANTERN DUEL', 640, 182);
  ctx.restore();
  ctx.fillStyle = '#e8defc'; ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('Hang living lanterns in three lanes. Flare them through the rival —', 640, 244);
  ctx.fillText('kindle every shrine twice, or snuff the keeper to zero.', 640, 272);
  /* hero cards fanned */
  const heroes = ['phoenix', 'whale', 'dragon'];
  heroes.forEach(function (id, i) {
    ctx.save();
    ctx.translate(640 + (i - 1) * 190, 428);
    ctx.rotate((i - 1) * 0.09 + Math.sin(t * 1.3 + i * 2) * 0.015);
    LD.drawCardFace(ctx, LD.heroCard(id), -82, -114, 164, 228, t, {});
    ctx.restore();
  });
  const start = { id: 'start', x: 490, y: 606, w: 300, h: 66, label: '▶  BEGIN THE DUEL' };
  const help = { id: 'help', x: 490, y: 686, w: 300, h: 48, label: 'HOW TO PLAY' };
  LD.addButton(start.id, start.x, start.y, start.w, start.h, start.label);
  LD.addButton(help.id, help.x, help.y, help.w, help.h, help.label);
  LD.drawButton(ctx, start, { primary: true, focus: g.menuFocus === 0, font: 24 });
  LD.drawButton(ctx, help, { focus: g.menuFocus === 1, font: 17 });
  ctx.fillStyle = 'rgba(232,222,252,0.85)';
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText('Beat Mina, Old Tam and the Pale Abbess · draft a card after each win', 640, 762);
  ctx.fillText('Mouse or keyboard: 1–7 pick a card · Q/W/E lane · Space end turn', 640, 784);
};
LD.drawEndScreen = function (ctx, g) {
  const t = g.time, won = g.result.won;
  const champion = won && g.campaign.keeperIdx >= 2;
  LD.drawBackdrop(ctx, t, won);
  for (let l = 0; l < 3; l++) {
    LD.drawShrine(ctx, LD.laneX(l), 470, won ? 2 : g.you.shrines[l],
      won ? 0 : 2, t);
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = won ? '#ffd34d' : '#9aa3c8';
  ctx.font = '800 17px Verdana, sans-serif';
  ctx.fillText(won ? (g.result.byShrines ? 'ALL THREE SHRINES BLAZE' : 'THE RIVAL KEEPER IS SNUFFED')
    : (g.result.byShrines ? 'THE RIVAL KINDLED EVERY SHRINE' : 'YOUR LIGHT IS SNUFFED'), 640, 120);
  ctx.save();
  ctx.shadowColor = won ? 'rgba(255,170,60,0.9)' : 'rgba(90,100,180,0.8)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = won ? '#fff3cf' : '#dfe4ff';
  if (champion || !won) {
    ctx.font = '900 68px Georgia, serif';
    ctx.fillText(champion ? 'KEEPER OF THE' : 'YOUR LANTERNS', 640, 176);
    ctx.fillText(champion ? 'LONG NIGHT' : 'GO DARK', 640, 248);
  } else {
    ctx.font = '900 92px Georgia, serif';
    ctx.fillText('VICTORY!', 640, 206);
  }
  ctx.restore();
  /* surviving board lanterns as a tableau */
  let shown = 0;
  for (let l = 0; l < 3; l++) {
    const c = won ? g.you.lanes[l] : g.foe.lanes[l];
    if (c) {
      ctx.save();
      ctx.translate(640 + (shown - 1) * 190, 352);
      ctx.rotate((shown - 1) * 0.06);
      LD.drawCardFace(ctx, c, -72, -100, 144, 200, t, {});
      ctx.restore();
      shown++;
    }
  }
  if (!shown) {
    const ids = won ? ['sun', 'phoenix', 'whale'] : ['owl', 'abbess', 'whale'];
    ids.forEach(function (id, i) {
      ctx.save();
      ctx.translate(640 + (i - 1) * 190, 352);
      ctx.rotate((i - 1) * 0.06);
      LD.drawCardFace(ctx, LD.heroCard(id), -72, -100, 144, 200, t, { dim: !won });
      ctx.restore();
    });
  }
  /* score ledger */
  ctx.fillStyle = 'rgba(13,9,30,0.85)';
  LD.roundRect(ctx, 440, 516, 400, 108, 14); ctx.fill();
  ctx.strokeStyle = won ? '#ffd34d' : '#5a64a0'; ctx.lineWidth = 2;
  LD.roundRect(ctx, 441, 517, 398, 106, 13); ctx.stroke();
  ctx.fillStyle = '#fff6e0'; ctx.font = '800 17px Verdana, sans-serif';
  ctx.fillText('SCORE  ' + g.campaign.score, 640, 544);
  ctx.font = '14px Verdana, sans-serif'; ctx.fillStyle = '#e8defc';
  ctx.fillText('damage dealt ' + g.campaign.damage + ' · shrines kindled ' +
    g.campaign.kindled + ' · keepers beaten ' + g.campaign.wins + '/3', 640, 574);
  ctx.fillText(won && !champion ? 'You mend 6 life. Draft a card, then face ' +
    LD.KEEPERS[g.campaign.keeperIdx + 1].name + '.' :
    champion ? 'Every shrine on the river burns for you tonight.' :
    g.keeper.name + ' keeps the crossing… this time.', 640, 600);
  const label = champion ? 'PLAY AGAIN' : won ? 'DRAFT A CARD ▸' : 'TRY AGAIN';
  const btn = { id: 'next', x: 490, y: 648, w: 300, h: 62, label: label };
  const menu = { id: 'menu', x: 490, y: 722, w: 300, h: 44, label: 'TITLE SCREEN' };
  LD.addButton(btn.id, btn.x, btn.y, btn.w, btn.h, btn.label);
  LD.addButton(menu.id, menu.x, menu.y, menu.w, menu.h, menu.label);
  LD.drawButton(ctx, btn, { primary: true, focus: g.menuFocus === 0, font: 22 });
  LD.drawButton(ctx, menu, { focus: g.menuFocus === 1, font: 15 });
};
LD.drawDraft = function (ctx, g) {
  const t = g.time;
  LD.drawBackdrop(ctx, t, true);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd34d'; ctx.font = '800 16px Verdana, sans-serif';
  ctx.fillText('THE RIVER OFFERS ITS THANKS', 640, 104);
  ctx.fillStyle = '#fff3cf'; ctx.font = '900 58px Georgia, serif';
  ctx.fillText('DRAFT ONE CARD', 640, 158);
  ctx.fillStyle = '#e8defc'; ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('It joins your deck against ' +
    LD.KEEPERS[g.campaign.keeperIdx + 1].name + '. Keys 1–3 or click.', 640, 204);
  g.draft.forEach(function (id, i) {
    const x = 640 + (i - 1) * 270;
    const lift = g.menuFocus === i ? -16 : 0;
    ctx.save(); ctx.translate(x, 430 + lift);
    LD.drawCardFace(ctx, LD.heroCard(id), -104, -146, 208, 292, t,
      { selected: g.menuFocus === i });
    ctx.restore();
    LD.addButton('draft' + i, x - 104, 284 + lift, 208, 292, id);
    ctx.fillStyle = '#ffe9a8'; ctx.font = '900 20px Verdana, sans-serif';
    ctx.fillText(String(i + 1), x, 618);
  });
  ctx.fillStyle = 'rgba(232,222,252,0.9)';
  ctx.font = '14px Verdana, sans-serif';
  ctx.fillText('Your life mends to ' + g.campaign.playerLife +
    ' · deck grows to ' + (g.campaign.deck.length + 1) + ' cards', 640, 668);
};
LD.drawHelp = function (ctx, g) {
  ctx.fillStyle = 'rgba(8,6,22,0.88)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#1c1436';
  LD.roundRect(ctx, 290, 84, 700, 632, 18); ctx.fill();
  ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.5;
  LD.roundRect(ctx, 291, 85, 698, 630, 17); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff3cf'; ctx.font = '900 40px Georgia, serif';
  ctx.fillText('HOW TO PLAY', 640, 134);
  const lines = [
    ['GOAL', 'Kindle all 3 shrines twice (hit the keeper through a lane),'],
    ['', 'or reduce the rival keeper to 0 life. Beat 3 keepers in a row.'],
    ['YOUR TURN', 'Spend ember (gold orbs) to hang lanterns in empty lanes'],
    ['', 'and cast spells. Both hands are face-up — read and counter.'],
    ['FLARE', 'END TURN: each of your lanterns strikes across its lane.'],
    ['', 'It burns the facing lantern (spill-over hits the keeper)'],
    ['', 'or hits the keeper directly through an open lane.'],
    ['BURN-DOWN', 'A lantern loses 1 wick every time it strikes. Big lanterns'],
    ['', 'are clocks, not walls — Rekindle them or let them burst.'],
    ['SUITS', 'Ember › Leaf › River › Ember: +2 flare with the edge.'],
    ['', 'Moon is wild. Colour and shape tell the suit at a glance.'],
    ['KEYS', '1–7 pick card · Q/W/E lane · Space end turn · arrows+Enter'],
    ['', 'menus · P pause · M mute · R restart · H close help'],
  ];
  ctx.textAlign = 'left';
  lines.forEach(function (row, i) {
    const y = 196 + i * 34;
    if (row[0]) {
      ctx.fillStyle = '#ffd34d'; ctx.font = '900 15px Verdana, sans-serif';
      ctx.fillText(row[0], 348, y);
    }
    ctx.fillStyle = '#f2eaff'; ctx.font = '16px Verdana, sans-serif';
    ctx.fillText(row[1], 492, y);
  });
  const btn = { id: 'closehelp', x: 520, y: 648, w: 240, h: 48, label: 'CLOSE  (H)' };
  LD.addButton(btn.id, btn.x, btn.y, btn.w, btn.h, btn.label);
  LD.drawButton(ctx, btn, { primary: true, font: 17 });
};
LD.drawPaused = function (ctx) {
  ctx.fillStyle = 'rgba(8,6,22,0.72)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff3cf'; ctx.font = '900 64px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', 640, 380);
  ctx.font = '17px Verdana, sans-serif'; ctx.fillStyle = '#e8defc';
  ctx.fillText('Press P to return to the river.', 640, 436);
};
