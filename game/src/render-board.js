'use strict';
/* The table: night river, shrines, both hands, life totals, ember. */
LD.drawBackdrop = function (ctx, t, lit) {
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#0b1030'); sky.addColorStop(0.45, '#1c1745');
  sky.addColorStop(0.72, '#33204d'); sky.addColorStop(1, '#120d26');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 800);
  /* stars */
  ctx.fillStyle = 'rgba(255,246,220,0.8)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % 1280, sy = (i * 97) % 330;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  /* moon */
  const mg = ctx.createRadialGradient(1130, 86, 8, 1130, 86, 90);
  mg.addColorStop(0, 'rgba(255,244,200,0.9)');
  mg.addColorStop(0.35, 'rgba(230,220,255,0.35)');
  mg.addColorStop(1, 'rgba(230,220,255,0)');
  ctx.fillStyle = mg; ctx.fillRect(1020, 0, 220, 200);
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath(); ctx.arc(1130, 86, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1745';
  ctx.beginPath(); ctx.arc(1148, 74, 30, 0, Math.PI * 2); ctx.fill();
  /* mountains */
  ctx.fillStyle = '#171233';
  ctx.beginPath(); ctx.moveTo(0, 400);
  const peaks = [[0, 330], [150, 250], [300, 340], [470, 230], [640, 330],
    [810, 240], [980, 345], [1130, 265], [1280, 350], [1280, 400]];
  peaks.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
  ctx.closePath(); ctx.fill();
  /* river band behind the shrines */
  const river = ctx.createLinearGradient(0, 356, 0, 420);
  river.addColorStop(0, '#1d3a63'); river.addColorStop(1, '#101d3d');
  ctx.fillStyle = river; ctx.fillRect(0, 356, 1280, 64);
  ctx.strokeStyle = 'rgba(160,210,255,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const rx = (i * 211 + Math.sin(t * 0.8 + i) * 14) % 1280;
    const ry = 366 + (i * 37) % 46;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 34, ry); ctx.stroke();
  }
  /* festival string lanterns across the top */
  for (let s = 0; s < 2; s++) {
    ctx.strokeStyle = 'rgba(20,12,30,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, 6 + s * 26);
    ctx.quadraticCurveTo(640, 84 + s * 26, 1290, 6 + s * 26); ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const u = i / 12;
      const lx = -10 + u * 1300;
      const ly = (1 - u) * (1 - u) * (6 + s * 26) + 2 * (1 - u) * u * (84 + s * 26) +
        u * u * (6 + s * 26) + 12;
      const cols = ['#ff7a2f', '#ffd34d', '#57c84e', '#3fa9e0', '#b78cff'];
      const c = cols[(i + s * 2) % cols.length];
      const g2 = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
      g2.addColorStop(0, 'rgba(255,240,200,0.95)');
      g2.addColorStop(0.5, c); g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(lx, ly, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(lx, ly, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  /* wooden table */
  const table = ctx.createLinearGradient(0, 420, 0, 800);
  table.addColorStop(0, '#3a2340'); table.addColorStop(1, '#1d1229');
  ctx.fillStyle = table; ctx.fillRect(0, 420, 1280, 380);
  ctx.strokeStyle = 'rgba(255,210,140,0.07)'; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(0, 452 + i * 62); ctx.lineTo(1280, 452 + i * 62); ctx.stroke();
  }
  if (lit) { /* victory warmth */
    const warm = ctx.createRadialGradient(640, 380, 60, 640, 380, 700);
    warm.addColorStop(0, 'rgba(255,190,90,0.28)');
    warm.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = warm; ctx.fillRect(0, 0, 1280, 800);
  }
};
LD.drawShrine = function (ctx, x, y, pips, foePips, t) {
  /* stone shrine gate on the river, pips in one readable row:
     your two flames on the left, the rival's two moons on the right */
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#241a3d';
  ctx.fillRect(-58, -2, 12, 30); ctx.fillRect(46, -2, 12, 30);
  ctx.fillStyle = '#3a2a5e';
  ctx.beginPath(); ctx.moveTo(-72, -4); ctx.quadraticCurveTo(0, -30, 72, -4);
  ctx.lineTo(60, 4); ctx.quadraticCurveTo(0, -14, -60, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(13,9,30,0.78)';
  LD.roundRect(ctx, -52, 6, 104, 26, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255,211,77,0.5)'; ctx.lineWidth = 1.5;
  LD.roundRect(ctx, -52, 6, 104, 26, 9); ctx.stroke();
  for (let i = 0; i < 2; i++) {
    const px = -36 + i * 24;
    const on = pips > i;
    if (on) {
      const g = ctx.createRadialGradient(px, 19, 2, px, 19, 20);
      g.addColorStop(0, 'rgba(255,240,190,1)');
      g.addColorStop(0.5, 'rgba(255,150,50,0.85)');
      g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, 19, 20, 0, Math.PI * 2); ctx.fill();
    }
    LD.drawSuitIcon(ctx, 'ember', px, 19, 9, on ? '#ffd34d' : 'rgba(200,190,230,0.35)');
    const mx = 14 + i * 24;
    const fon = foePips > i;
    if (fon) {
      const g2 = ctx.createRadialGradient(mx, 19, 2, mx, 19, 18);
      g2.addColorStop(0, 'rgba(230,215,255,0.95)');
      g2.addColorStop(0.5, 'rgba(160,120,255,0.7)');
      g2.addColorStop(1, 'rgba(160,120,255,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(mx, 19, 18, 0, Math.PI * 2); ctx.fill();
    }
    LD.drawSuitIcon(ctx, 'moon', mx, 19, 8, fon ? '#d9c2ff' : 'rgba(200,190,230,0.3)');
  }
  ctx.restore();
};
LD.drawKeeperBadge = function (ctx, x, y, name, life, maxLife, hue, alignRight) {
  ctx.save();
  ctx.fillStyle = 'rgba(13,9,30,0.82)';
  LD.roundRect(ctx, x, y, 252, 86, 14); ctx.fill();
  ctx.strokeStyle = hue; ctx.lineWidth = 2.5;
  LD.roundRect(ctx, x + 1, y + 1, 250, 84, 13); ctx.stroke();
  /* portrait lantern */
  const px = alignRight ? x + 216 : x + 36;
  const g = ctx.createRadialGradient(px, y + 40, 3, px, y + 40, 34);
  g.addColorStop(0, 'rgba(255,240,200,0.95)');
  g.addColorStop(0.55, hue); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(px, y + 40, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hue;
  ctx.beginPath(); ctx.ellipse(px, y + 40, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241335';
  ctx.beginPath(); ctx.arc(px - 6, y + 36, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(px + 6, y + 36, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241335'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px, y + 44, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  const tx = alignRight ? x + 190 : x + 62;
  ctx.textAlign = alignRight ? 'right' : 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff6e0'; ctx.font = '800 16px Georgia, serif';
  ctx.fillText(name, tx, y + 22);
  ctx.font = '900 34px Georgia, serif';
  ctx.fillStyle = life <= 6 ? '#ff6b5c' : '#ffd34d';
  ctx.fillText('♥ ' + Math.max(0, life), tx, y + 56);
  ctx.font = '700 11px Verdana, sans-serif'; ctx.fillStyle = '#cbb8ff';
  ctx.textAlign = alignRight ? 'left' : 'left';
  ctx.fillText('/ ' + maxLife + ' LIFE',
    alignRight ? x + 18 : tx + 96, y + 60);
  ctx.restore();
};
LD.drawEmberOrbs = function (ctx, x, y, ember, emberMax, label) {
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = '800 13px Verdana, sans-serif';
  ctx.fillText(label, x, y);
  for (let i = 0; i < Math.max(emberMax, ember); i++) {
    const ox = x + 64 + i * 24;
    if (i < ember) {
      const g = ctx.createRadialGradient(ox, y, 2, ox, y, 13);
      g.addColorStop(0, '#fff3cf'); g.addColorStop(0.6, '#ff9d2f');
      g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(ox, y, 13, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = i < ember ? '#ffd34d' : 'rgba(203,184,255,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ox, y, 8, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
};
LD.handLayout = function (count, cardW, gap, cx) {
  const total = count * cardW + (count - 1) * gap;
  const start = cx - total / 2;
  const pos = [];
  for (let i = 0; i < count; i++) pos.push(start + i * (cardW + gap));
  return pos;
};
