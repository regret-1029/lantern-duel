'use strict';
/* The duel table screen: lanes, hands, HUD, log and buttons. */
LD.buttons = [];
LD.addButton = function (id, x, y, w, h, label) {
  LD.buttons.push({ id: id, x: x, y: y, w: w, h: h, label: label });
};
LD.drawButton = function (ctx, b, opts) {
  opts = opts || {};
  ctx.save();
  const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  if (opts.primary) { grad.addColorStop(0, '#ffb35c'); grad.addColorStop(1, '#e0641e'); }
  else { grad.addColorStop(0, '#3d2c63'); grad.addColorStop(1, '#241a42'); }
  ctx.fillStyle = grad;
  LD.roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  ctx.strokeStyle = opts.focus ? '#ffffff' : 'rgba(255,233,168,0.75)';
  ctx.lineWidth = opts.focus ? 3.5 : 2;
  LD.roundRect(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 11); ctx.stroke();
  ctx.fillStyle = opts.primary ? '#331a02' : '#fff6e0';
  ctx.font = '900 ' + (opts.font || 19) + 'px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();
};
LD.drawDuel = function (ctx, g) {
  const t = g.time;
  LD.drawBackdrop(ctx, t, false);
  /* lane slots */
  for (let l = 0; l < 3; l++) {
    const x = LD.laneX(l);
    ctx.fillStyle = 'rgba(255,233,168,0.05)';
    LD.roundRect(ctx, x - 86, 196, 172, 372, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,168,0.16)'; ctx.lineWidth = 1.5;
    LD.roundRect(ctx, x - 86, 196, 172, 372, 16); ctx.stroke();
    ctx.fillStyle = 'rgba(255,246,224,0.55)';
    ctx.font = '800 12px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('LANE ' + (l + 1) + '  ·  ' + 'QWE'[l], x, 208);
    LD.drawShrine(ctx, x, 368, g.you.shrines[l], g.foe.shrines[l], t);
    /* empty-slot ghosts */
    if (!g.foe.lanes[l]) LD.drawEmptySlot(ctx, x, 282, g, l, false);
    if (!g.you.lanes[l]) LD.drawEmptySlot(ctx, x, 478, g, l, true);
  }
  /* board lanterns */
  for (let l = 0; l < 3; l++) {
    if (g.foe.lanes[l]) LD.drawBoardCard(ctx, g, g.foe.lanes[l], l, false);
    if (g.you.lanes[l]) LD.drawBoardCard(ctx, g, g.you.lanes[l], l, true);
  }
  /* opponent hand, face-up and readable */
  ctx.fillStyle = 'rgba(255,246,224,0.85)';
  ctx.font = '800 13px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(g.keeper.short + "'S HAND — READ IT AND COUNTER", 640, 58);
  const foePos = LD.handLayout(g.foe.hand.length, 96, 8, 640);
  g.foe.hand.forEach(function (card, i) {
    LD.drawCardFace(ctx, card, foePos[i], 68, 96, 124, t, {});
  });
  /* keeper badges + ember */
  LD.drawKeeperBadge(ctx, 1004, 44, g.keeper.short + ' — RIVAL', g.foe.life,
    g.foe.maxLife, g.keeper.hue, true);
  LD.drawEmberOrbs(ctx, 1012, 152, g.foe.ember, g.foe.emberMax, 'EMBER');
  ctx.fillStyle = '#cbb8ff'; ctx.font = '700 12px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('deck ' + g.foe.deck.length + ' · discard ' + g.foe.discard, 1248, 178);
  LD.drawKeeperBadge(ctx, 24, 596, 'YOU — KEEPER', g.you.life, g.you.maxLife, '#ffd34d', false);
  LD.drawEmberOrbs(ctx, 32, 706, g.you.ember, g.you.emberMax, 'EMBER');
  ctx.fillStyle = '#cbb8ff'; ctx.font = '700 12px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('deck ' + g.you.deck.length + ' · discard ' + g.you.discard, 32, 734);
  ctx.fillText('SCORE ' + g.campaign.score + ' · keeper ' +
    (g.campaign.keeperIdx + 1) + '/3', 32, 758);
  /* round + turn banner */
  ctx.fillStyle = 'rgba(13,9,30,0.8)';
  LD.roundRect(ctx, 24, 44, 252, 64, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,211,77,0.6)'; ctx.lineWidth = 2;
  LD.roundRect(ctx, 25, 45, 250, 62, 11); ctx.stroke();
  ctx.fillStyle = '#fff6e0'; ctx.font = '900 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROUND ' + g.round, 150, 68);
  ctx.font = '800 13px Verdana, sans-serif';
  ctx.fillStyle = g.turn === 'you' && !g.busy ? '#8dff9a' : '#ffb35c';
  ctx.fillText(g.turn === 'you' && !g.busy ? 'YOUR TURN' :
    g.turn === 'you' ? 'YOUR LANTERNS FLARE…' : g.keeper.short + ' PLAYS…', 150, 92);
  /* log */
  ctx.fillStyle = 'rgba(13,9,30,0.72)';
  LD.roundRect(ctx, 24, 124, 252, 158, 12); ctx.fill();
  ctx.textAlign = 'left'; ctx.font = '12px Verdana, sans-serif';
  g.log.slice(-5).forEach(function (line, i) {
    ctx.fillStyle = i === Math.min(4, g.log.length - 1) ? '#fff6e0' : 'rgba(232,222,252,0.75)';
    LD.wrapTextLeft(ctx, line, 36, 144 + i * 21, 228, 13);
  });
  ctx.strokeStyle = 'rgba(255,211,77,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(36, 252); ctx.lineTo(264, 252); ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '800 11px Verdana, sans-serif';
  ctx.fillText('GOAL: kindle 3 shrines ×2 or', 36, 266);
  ctx.fillText('snuff ' + g.keeper.short + ' to 0 life.', 36, 280);
  /* suit cycle reminder */
  ctx.fillStyle = 'rgba(13,9,30,0.72)';
  LD.roundRect(ctx, 24, 290, 252, 92, 12); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '800 12px Verdana, sans-serif';
  ctx.fillText('SUIT EDGE = +2 FLARE', 36, 310);
  LD.drawSuitIcon(ctx, 'ember', 52, 338, 11, '#ff7a2f');
  ctx.fillStyle = '#fff6e0'; ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText('›', 72, 338);
  LD.drawSuitIcon(ctx, 'leaf', 94, 338, 11, '#57c84e');
  ctx.fillText('›', 114, 338);
  LD.drawSuitIcon(ctx, 'river', 136, 338, 11, '#3fa9e0');
  ctx.fillText('›', 156, 338);
  LD.drawSuitIcon(ctx, 'ember', 178, 338, 11, '#ff7a2f');
  ctx.fillStyle = '#cbb8ff'; ctx.font = '11px Verdana, sans-serif';
  ctx.fillText('Moon is wild. Lanterns burn', 36, 362);
  ctx.fillText('1 wick each time they strike.', 36, 376);
  /* your hand */
  const sel = g.selected >= 0 ? g.you.hand[g.selected] : null;
  ctx.fillStyle = 'rgba(255,246,224,0.9)';
  ctx.font = '800 13px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(sel ? (sel.kind === 'lantern'
      ? 'CHOOSE A LANE FOR ' + sel.name.toUpperCase() + '  (Q / W / E)'
      : sel.target === 'none' ? 'CLICK AGAIN TO CAST ' + sel.name.toUpperCase()
      : 'CHOOSE A TARGET LANE FOR ' + sel.name.toUpperCase())
    : 'YOUR HAND — CLICK A CARD (OR KEYS 1–7)', 640, 590);
  const youPos = LD.handLayout(g.you.hand.length, 128, 10, 640);
  g.you.hand.forEach(function (card, i) {
    const lift = i === g.selected ? -26 : i === g.hover ? -12 : 0;
    LD.drawCardFace(ctx, card, youPos[i], 606 + lift, 128, 178, t,
      { selected: i === g.selected, dim: card.cost > g.you.ember });
    ctx.fillStyle = 'rgba(13,9,30,0.85)';
    ctx.beginPath(); ctx.arc(youPos[i] + 64, 606 + lift - 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = '900 13px Verdana, sans-serif';
    ctx.fillText(String(i + 1), youPos[i] + 64, 606 + lift - 1);
  });
  /* end turn + controls, right rail */
  const endBtn = { id: 'end', x: 1004, y: 596, w: 252, h: 64, label: 'END TURN ▸ FLARE' };
  LD.addButton(endBtn.id, endBtn.x, endBtn.y, endBtn.w, endBtn.h, endBtn.label);
  LD.drawButton(ctx, endBtn, { primary: g.turn === 'you' && !g.busy, font: 20 });
  ctx.fillStyle = 'rgba(232,222,252,0.8)';
  ctx.font = '11px Verdana, sans-serif'; ctx.textAlign = 'left';
  ['Space end turn · H help', 'P pause · M mute · R restart',
   'Kindle all 3 shrines twice,', 'or snuff the keeper to 0.'].forEach(function (s, i) {
    ctx.fillText(s, 1012, 692 + i * 18);
  });
  if (sel) {
    ctx.fillStyle = 'rgba(13,9,30,0.88)';
    LD.roundRect(ctx, 1004, 404, 252, 176, 12); ctx.fill();
    ctx.strokeStyle = LD.SUITS[sel.suit].color; ctx.lineWidth = 2;
    LD.roundRect(ctx, 1005, 405, 250, 174, 11); ctx.stroke();
    ctx.fillStyle = '#fff6e0'; ctx.font = '800 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(sel.name, 1130, 432);
    ctx.font = '12px Verdana, sans-serif'; ctx.fillStyle = '#e8defc';
    LD.wrapText(ctx, sel.text, 1130, 462, 224, 16, 4);
    if (sel.kind === 'lantern') {
      ctx.font = '900 20px Georgia, serif';
      ctx.fillStyle = '#ff9d5c'; ctx.fillText('⚔ ' + sel.flare, 1066, 540);
      ctx.fillStyle = '#8dff9a'; ctx.fillText('♥ ' + sel.wick, 1194, 540);
    }
  }
  if (g.bannerT > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, g.bannerT);
    ctx.fillStyle = 'rgba(13,9,30,0.78)';
    LD.roundRect(ctx, 390, 338, 500, 64, 16); ctx.fill();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.5;
    LD.roundRect(ctx, 391, 339, 498, 62, 15); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = '900 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(g.banner, 640, 372);
    ctx.restore();
  }
};
LD.drawEmptySlot = function (ctx, x, y, g, lane, isYou) {
  const sel = g.selected >= 0 ? g.you.hand[g.selected] : null;
  const inviting = isYou && sel && g.turn === 'you' && !g.busy &&
    ((sel.kind === 'lantern') || (sel.kind === 'spell' && sel.target === 'ally'));
  const foeTarget = !isYou && sel && sel.kind === 'spell' && sel.target === 'enemy';
  ctx.save();
  ctx.strokeStyle = inviting || foeTarget ? '#ffe9a8' : 'rgba(203,184,255,0.35)';
  ctx.lineWidth = inviting || foeTarget ? 3 : 1.5;
  ctx.setLineDash([7, 6]);
  LD.roundRect(ctx, x - 62, y - 72, 124, 144, 12); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = inviting ? '#ffe9a8' : 'rgba(203,184,255,0.5)';
  ctx.font = '800 12px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(inviting ? 'HANG HERE' : isYou ? 'EMPTY' : 'OPEN LANE', x, y);
  if (!isYou) {
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillText('hits keeper + shrine', x, y + 20);
  }
  ctx.restore();
};
LD.drawBoardCard = function (ctx, g, card, lane, isYou) {
  const x = LD.laneX(lane);
  const baseY = isYou ? 478 : 282;
  const lunge = card.lunge > 0 ? Math.sin(card.lunge * Math.PI) * (isYou ? -34 : 34) : 0;
  const age = g.time - card.born;
  const pop = age < 0.35 ? LD.easeOut(age / 0.35) : 1;
  const w = 124 * (0.7 + 0.3 * pop), h = 144 * (0.7 + 0.3 * pop);
  ctx.save();
  if (card.hurt > 0) ctx.translate((g.rng() - 0.5) * 6 * card.hurt, 0);
  LD.drawCardFace(ctx, card, x - w / 2, baseY - h / 2 + lunge, w, h, g.time, {});
  ctx.restore();
  /* suit-edge marker against the facing lantern */
  const foe = isYou ? g.foe.lanes[lane] : g.you.lanes[lane];
  if (foe && LD.suitBonus(card, foe) > 0) {
    /* corner badge, clear of the shrine pips between the rows */
    ctx.fillStyle = '#ffd34d';
    LD.roundRect(ctx, x + 30, baseY - 86, 58, 20, 9); ctx.fill();
    ctx.fillStyle = '#3a2403'; ctx.font = '900 12px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+2 EDGE', x + 59, baseY - 75);
  }
};
LD.wrapTextLeft = function (ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', dy = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + dy); dy += lineH; line = words[i];
      if (dy > lineH) break;
    } else line = test;
  }
  if (line && dy <= lineH) ctx.fillText(line, x, y + dy);
};
LD.drawFx = function (ctx, g) {
  g.particles.forEach(function (p) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  g.floaters.forEach(function (f) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.4);
    ctx.font = '900 ' + (f.big ? 27 : 18) + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(10,6,24,0.9)'; ctx.lineWidth = 5;
    ctx.strokeText(f.text, f.x, f.y - f.age * 42);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - f.age * 42);
    ctx.restore();
  });
};
