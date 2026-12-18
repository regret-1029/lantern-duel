'use strict';
/* Card faces: suit colour + shape, big cost / flare / wick numerals. */
LD.roundRect = function (ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
LD.drawSuitIcon = function (ctx, suit, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.strokeStyle = color;
  if (suit === 'ember') {           /* flame triangle */
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.9, s * 0.2, s * 0.45, s * 0.8);
    ctx.quadraticCurveTo(0, s * 1.05, -s * 0.45, s * 0.8);
    ctx.quadraticCurveTo(-s * 0.9, s * 0.2, 0, -s);
    ctx.fill();
  } else if (suit === 'leaf') {     /* leaf */
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s, -s * 0.2, 0, s);
    ctx.quadraticCurveTo(-s, -s * 0.2, 0, -s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.8); ctx.lineTo(0, s * 0.9); ctx.stroke();
  } else if (suit === 'river') {    /* droplet */
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.85, s * 0.1, s * 0.7, s, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s, -s * 0.85, s * 0.1, 0, -s);
    ctx.fill();
  } else if (suit === 'moon') {     /* crescent, even-odd cut */
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, Math.PI * 2);
    ctx.arc(s * 0.45, -s * 0.25, s * 0.82, 0, Math.PI * 2);
    ctx.fill('evenodd');
  } else {                          /* spell star */
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? s * 0.45 : s;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
};
/* A glowing paper lantern with a simple creature silhouette inside. */
LD.drawLanternArt = function (ctx, card, cx, cy, w, h, t) {
  const suit = LD.SUITS[card.suit];
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.85);
  glow.addColorStop(0, 'rgba(255,236,180,0.95)');
  glow.addColorStop(0.55, suit.color + 'cc');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - w * 0.85, cy - h * 0.85, w * 1.7, h * 1.7);
  const flick = 1 + Math.sin(t * 7 + card.uid * 1.7) * 0.02;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(flick, flick);
  const lw = w * 0.62, lh = h * 0.78;
  const body = ctx.createLinearGradient(0, -lh / 2, 0, lh / 2);
  body.addColorStop(0, '#fff3cf'); body.addColorStop(0.5, suit.color);
  body.addColorStop(1, suit.deep);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 0, lw / 2, lh / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,5,0.55)'; ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.abs(lw / 2 * Math.cos(i * 0.42)) + 1, lh / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(-lw * 0.22, -lh / 2 - 4, lw * 0.44, 6);
  ctx.fillRect(-lw * 0.22, lh / 2 - 2, lw * 0.44, 6);
  ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, lh / 2 + 4); ctx.lineTo(0, lh / 2 + 14); ctx.stroke();
  /* creature silhouette */
  ctx.fillStyle = 'rgba(35,16,40,0.88)';
  const s = Math.min(w, h) * 0.30;
  LD.drawCreature(ctx, card.art, s, card.suit);
  ctx.restore();
};
LD.drawCreature = function (ctx, art, s, suit) {
  ctx.save();
  if (art === 'fish' || art === 'dragon' || art === 'whale') {
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.9, 0); ctx.lineTo(-s * 1.45, -s * 0.55);
    ctx.lineTo(-s * 1.45, s * 0.55); ctx.closePath(); ctx.fill();
    if (art === 'dragon') {
      ctx.beginPath(); ctx.moveTo(s * 0.4, -s * 0.35); ctx.lineTo(s * 0.9, -s * 1.0);
      ctx.lineTo(s * 0.95, -s * 0.2); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(s * 0.55, -s * 0.12, s * 0.1, 0, Math.PI * 2); ctx.fill();
  } else if (art === 'owl' || art === 'heron' || art === 'phoenix' || art === 'moth') {
    ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 0.55, s * 0.75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.4, 0); ctx.quadraticCurveTo(-s * 1.5, -s * 0.9, -s * 1.25, s * 0.35);
    ctx.quadraticCurveTo(-s * 0.7, s * 0.3, -s * 0.35, s * 0.45); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.4, 0); ctx.quadraticCurveTo(s * 1.5, -s * 0.9, s * 1.25, s * 0.35);
    ctx.quadraticCurveTo(s * 0.7, s * 0.3, s * 0.35, s * 0.45); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.35, s * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.22, -s * 0.35, s * 0.11, 0, Math.PI * 2); ctx.fill();
  } else if (art === 'fox') {
    ctx.beginPath(); ctx.ellipse(0, s * 0.3, s * 0.85, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.55, s * 0.1); ctx.lineTo(s * 1.15, -s * 0.25);
    ctx.lineTo(s * 0.95, s * 0.35); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.6, -s * 0.05); ctx.lineTo(s * 0.72, -s * 0.62);
    ctx.lineTo(s * 0.95, -s * 0.12); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.25);
    ctx.quadraticCurveTo(-s * 1.7, -s * 0.5, -s * 1.25, s * 0.55);
    ctx.quadraticCurveTo(-s * 1.0, s * 0.6, -s * 0.8, s * 0.45); ctx.fill();
  } else if (art === 'turtle') {
    ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 1.05, s * 0.62, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 1.15, s * 0.05, s * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-s * 0.9, s * 0.35, s * 0.35, s * 0.4);
    ctx.fillRect(s * 0.45, s * 0.35, s * 0.35, s * 0.4);
  } else if (art === 'sun') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(s * 0.8, -s * 0.16); ctx.lineTo(s * 1.45, 0);
      ctx.lineTo(s * 0.8, s * 0.16); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  } else if (art === 'boat') {
    ctx.beginPath(); ctx.moveTo(-s * 1.25, s * 0.45); ctx.lineTo(s * 1.25, s * 0.45);
    ctx.lineTo(s * 0.8, s * 0.95); ctx.lineTo(-s * 0.8, s * 0.95); ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * 0.06, -s * 1.05, s * 0.12, s * 1.5);
    ctx.beginPath(); ctx.moveTo(s * 0.08, -s * 1.0); ctx.lineTo(s * 0.95, s * 0.35);
    ctx.lineTo(s * 0.08, s * 0.35); ctx.closePath(); ctx.fill();
  } else if (art === 'willow') {
    ctx.fillRect(-s * 0.14, -s * 0.2, s * 0.28, s * 1.15);
    ctx.strokeStyle = 'rgba(35,16,40,0.88)'; ctx.lineWidth = s * 0.13;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(0, -s * 0.75);
      ctx.quadraticCurveTo(i * s * 0.42, -s * 0.95, i * s * 0.5, s * 0.55); ctx.stroke();
    }
  } else {
    /* cup, jar, coal, abbess, spells: a bold suit glyph in the glass */
    ctx.restore();
    LD.drawSuitIcon(ctx, suit || 'spell', 0, 0, s * 0.95, 'rgba(35,16,40,0.88)');
    return;
  }
  ctx.restore();
};
/* Full card face. opts: {selected, dim, small} */
LD.drawCardFace = function (ctx, card, x, y, w, h, t, opts) {
  opts = opts || {};
  const suit = LD.SUITS[card.suit];
  ctx.save();
  if (opts.shadow !== false) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    LD.roundRect(ctx, x + 4, y + 6, w, h, 12); ctx.fill();
  }
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#2b2140'); grad.addColorStop(1, '#171126');
  ctx.fillStyle = grad;
  LD.roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.lineWidth = opts.selected ? 4 : 2.5;
  ctx.strokeStyle = opts.selected ? '#ffe9a8' : suit.color;
  LD.roundRect(ctx, x + 1, y + 1, w - 2, h - 2, 11); ctx.stroke();
  /* art window */
  const aw = w - 14, ah = h * 0.46;
  ctx.save();
  LD.roundRect(ctx, x + 7, y + 7, aw, ah, 8); ctx.clip();
  const sky = ctx.createLinearGradient(x, y, x, y + ah);
  sky.addColorStop(0, suit.deep); sky.addColorStop(1, '#0d0a1e');
  ctx.fillStyle = sky; ctx.fillRect(x + 7, y + 7, aw, ah);
  LD.drawLanternArt(ctx, card, x + w / 2, y + 7 + ah / 2, aw, ah, t);
  ctx.restore();
  /* cost orb */
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(x + 17, y + 17, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a05'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#3a2403';
  ctx.font = '900 19px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), x + 17, y + 18);
  /* suit icon */
  LD.drawSuitIcon(ctx, card.suit, x + w - 18, y + 18, 10, suit.color);
  /* name */
  ctx.fillStyle = '#fff6e0';
  ctx.font = '700 ' + Math.max(11, w * 0.098) + 'px Georgia, serif';
  ctx.fillText(card.name, x + w / 2, y + ah + 20);
  if (card.kind === 'lantern') {
    /* flare / wick numerals, huge */
    const ny = y + h - 24;
    ctx.font = '900 ' + Math.max(17, w * 0.19) + 'px Georgia, serif';
    ctx.fillStyle = '#ff9d5c';
    ctx.fillText('⚔ ' + card.flare, x + w * 0.27, ny);
    const hurt = card.wick < card.maxWick;
    ctx.fillStyle = hurt ? '#ff6b5c' : '#8dff9a';
    ctx.fillText('♥ ' + card.wick, x + w * 0.74, ny);
    ctx.font = '700 9px Verdana, sans-serif'; ctx.fillStyle = '#cbb8ff';
    ctx.fillText('FLARE        WICK', x + w / 2, y + h - 6);
    if (card.kw.length && w >= 105) {
      ctx.font = '800 10px Verdana, sans-serif'; ctx.fillStyle = suit.color;
      ctx.fillText(card.kw.map(function (k) { return LD.KEYWORD_LABEL[k]; }).join(' · '),
        x + w / 2, y + ah + 36);
    }
  } else {
    ctx.font = '800 10px Verdana, sans-serif'; ctx.fillStyle = '#ffd34d';
    ctx.fillText('SPELL', x + w / 2, y + ah + 36);
    if (w >= 105) {
      ctx.font = '11px Verdana, sans-serif'; ctx.fillStyle = '#e8defc';
      LD.wrapText(ctx, card.text, x + w / 2, y + ah + 54, w - 16, 13, 3);
    }
  }
  if (opts.dim) {
    ctx.fillStyle = 'rgba(8,6,20,0.55)';
    LD.roundRect(ctx, x, y, w, h, 12); ctx.fill();
  }
  ctx.restore();
};
LD.wrapText = function (ctx, text, cx, y, maxW, lineH, maxLines) {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, cx, y + lines * lineH);
      lines++; line = words[i];
      if (lines >= maxLines) return;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, cx, y + lines * lineH);
};
