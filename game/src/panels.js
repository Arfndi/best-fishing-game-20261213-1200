// Emberfin Lake interface: the day HUD, cast-power and line-tension
// meters, the counted-catch card, the tackle shop with the catch log,
// and the end-of-day results. Big legible type, panels kept off the
// water wherever the fishing itself needs the frame.


function starRow(stars) {
  return '★'.repeat(stars) + '☆'.repeat(5 - stars);
}

function coinBadge(ctx, x, y, amount, label) {
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a87c24'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#7a5510';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', x, y + 4);
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${amount}`, x + 15, y + 7);
  if (label) {
    ctx.fillStyle = 'rgba(220,235,240,0.85)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(label, x + 15 + ctx.measureText(`${amount}`).width + 7, y + 6);
  }
}

function drawHud(ctx, day, modeLabel) {
  ctx.fillStyle = 'rgba(16,30,42,0.86)';
  ctx.fillRect(0, 0, VIEW.width, 46);
  ctx.fillStyle = 'rgba(255,217,138,0.65)';
  ctx.fillRect(0, 46, VIEW.width, 2);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Emberfin Lake', 18, 31);
  ctx.fillStyle = 'rgba(220,235,240,0.9)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('one day, one rod, what is it worth?', 196, 30);

  // Sun-arc clock: where the day stands, dawn to dusk.
  const arcX = 560; const arcW = 210;
  const dayT = (day.hour - 6) / 14;
  ctx.strokeStyle = 'rgba(220,235,240,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(arcX + arcW / 2, 44, arcW / 2, 24, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  const sunAngle = Math.PI + dayT * Math.PI;
  ctx.fillStyle = '#ffca7a';
  ctx.beginPath();
  ctx.arc(arcX + arcW / 2 + Math.cos(sunAngle) * arcW / 2, 44 + Math.sin(sunAngle) * 24, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${clockLabel(day.hour)} · ${phaseAtHour(day.hour).name}`, arcX + arcW / 2, 30);

  coinBadge(ctx, 822, 23, day.coins, 'coins');
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Catch ${day.log.length}`, 968, 30);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`Day worth ${day.dayWorth}c`, 1082, 30);
  if (modeLabel) {
    ctx.fillStyle = 'rgba(16,30,42,0.72)';
    ctx.font = 'bold 14px Georgia, serif';
    const labelWidth = ctx.measureText(modeLabel).width + 20;
    roundRectPath(ctx, VIEW.width - labelWidth - 12, 54, labelWidth, 24, 12);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,217,138,0.95)';
    ctx.textAlign = 'right';
    ctx.fillText(modeLabel, VIEW.width - 22, 70);
  }
}

function drawControlsBar(ctx, hint) {
  ctx.fillStyle = 'rgba(16,30,42,0.88)';
  ctx.fillRect(0, VIEW.height - 34, VIEW.width, 34);
  ctx.fillStyle = '#e8f0f2';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(hint, VIEW.width / 2, VIEW.height - 12);
}

function drawPowerMeter(ctx, power, spot, band = [0.58, 0.88]) {
  const x = 430; const y = 96; const w = 420; const h = 30;
  panelBox(ctx, x - 16, y - 44, w + 32, 106);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Cast power — ${spot.name}`, x, y - 16);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRectPath(ctx, x, y, w, h, 8); ctx.fill();
  // Sweet band: land inside the chosen spot for the rarest fish.
  ctx.fillStyle = 'rgba(127,208,140,0.55)';
  roundRectPath(ctx, x + w * band[0], y, w * (band[1] - band[0]), h, 8); ctx.fill();
  const gradient = ctx.createLinearGradient(x, 0, x + w, 0);
  gradient.addColorStop(0, '#7fd08c');
  gradient.addColorStop(0.62, '#f2c14e');
  gradient.addColorStop(1, '#e05d44');
  ctx.fillStyle = gradient;
  if (power > 0.01) { roundRectPath(ctx, x, y, w * Math.min(1, power), h, 8); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6;
  roundRectPath(ctx, x, y, w, h, 8); ctx.stroke();
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('release in the green to land in the spot', x + w / 2, y + h + 20);
}

function drawTensionMeter(ctx, fight) {
  const x = 400; const y = 84; const w = 480; const h = 34;
  panelBox(ctx, x - 16, y - 46, w + 32, 130);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  const mood = fight.mood === 'surge' ? 'IT SURGES — ease off!' : fight.mood === 'rest' ? 'it rests — reel now!' : 'steady… read the line';
  ctx.fillText(`${fight.species.name} on the line!`, x, y - 18);
  ctx.textAlign = 'right';
  ctx.fillStyle = fight.mood === 'surge' ? '#ff9a7a' : '#a8e0b0';
  ctx.fillText(mood, x + w, y - 18);
  // Tension bar with the sweet spot painted in.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRectPath(ctx, x, y, w, h, 9); ctx.fill();
  ctx.fillStyle = 'rgba(127,208,140,0.6)';
  roundRectPath(ctx, x + w * 0.42, y, w * 0.34, h, 9); ctx.fill();
  ctx.fillStyle = 'rgba(224,93,68,0.55)';
  roundRectPath(ctx, x + w * 0.86, y, w * 0.14, h, 9); ctx.fill();
  const tension = Math.min(1, fight.tension);
  const gradient = ctx.createLinearGradient(x, 0, x + w, 0);
  gradient.addColorStop(0, '#5fb6e8');
  gradient.addColorStop(0.55, '#7fd08c');
  gradient.addColorStop(0.82, '#f2c14e');
  gradient.addColorStop(1, '#e05d44');
  ctx.fillStyle = gradient;
  if (tension > 0.01) { roundRectPath(ctx, x, y, w * tension, h, 9); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
  roundRectPath(ctx, x, y, w, h, 9); ctx.stroke();
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LINE TENSION', x + 8, y + 22);
  ctx.textAlign = 'right';
  ctx.fillText(tension > 0.86 ? 'ABOUT TO SNAP!' : 'sweet spot = faster reel', x + w - 8, y + 22);
  // Distance-to-dock progress under the tension bar.
  const progress = 1 - fight.distance / fight.startDistance;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRectPath(ctx, x, y + h + 10, w, 13, 6); ctx.fill();
  ctx.fillStyle = '#5fb6e8';
  if (progress > 0.01) { roundRectPath(ctx, x, y + h + 10, w * Math.min(1, progress), 13, 6); ctx.fill(); }
  ctx.fillStyle = '#dcebf0';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`fish ${Math.max(0, fight.distance).toFixed(1)} m out — hold to reel, release when it surges`, x, y + h + 40);
}

function drawBanner(ctx, text, sub = '', color = '#ffd98a') {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.shadowColor = 'rgba(10,20,30,0.75)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = color;
  ctx.fillText(text, VIEW.width / 2, 128);
  if (sub) {
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillStyle = '#fdf3d8';
    ctx.fillText(sub, VIEW.width / 2, 156);
  }
  ctx.restore();
}

function drawCatchCard(ctx, day, entry, time) {
  const species = speciesById(entry.speciesId);
  const rarity = RARITY[entry.rarity];
  const x = 742; const y = 62; const w = 500; const h = 252;
  panelBox(ctx, x, y, w, h, `Catch #${day.log.length} — counted!`);
  ctx.fillStyle = rarity.color;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${rarity.label} ${starRow(rarity.stars)}`, x + w - 18, y + 30);
  // The fish itself, large, over a painted water oval.
  ctx.fillStyle = 'rgba(95,182,232,0.22)';
  ctx.beginPath();
  ctx.ellipse(x + 150, y + 128, 132, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  drawFish(ctx, species, x + 150, y + 128, 90, false, time * 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(entry.name, x + 296, y + 96);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#dcebf0';
  ctx.fillText(`${entry.kg.toFixed(2)} kg`, x + 296, y + 126);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`+${entry.coins} coins`, x + 296, y + 160);
  ctx.fillStyle = '#a8e0b0';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`Day worth: ${day.dayWorth}c`, x + 296, y + 188);
  ctx.fillStyle = 'rgba(220,235,240,0.92)';
  ctx.font = 'italic 15px Georgia, serif';
  wrapText(ctx, species.blurb, x + 20, y + h - 38, w - 40, 19, 2);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      if (lines >= maxLines) return;
      line = word;
    } else line = trial;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

function drawLogRows(ctx, day, x, y, w, maxRows) {
  ctx.font = '16px Georgia, serif';
  const rows = day.log.slice(-maxRows).reverse();
  if (rows.length === 0) {
    ctx.fillStyle = 'rgba(220,235,240,0.8)';
    ctx.textAlign = 'left';
    ctx.fillText('Nothing yet — the lake is keeping its secrets.', x, y);
    return y + 24;
  }
  let cursorY = y;
  for (const entry of rows) {
    const rarity = RARITY[entry.rarity];
    ctx.fillStyle = rarity.color;
    ctx.textAlign = 'left';
    ctx.fillText(starRow(rarity.stars), x, cursorY);
    ctx.fillStyle = '#fdf3d8';
    ctx.fillText(entry.name, x + 82, cursorY);
    ctx.fillStyle = '#dcebf0';
    ctx.textAlign = 'right';
    ctx.fillText(`${entry.kg.toFixed(2)} kg`, x + w - 56, cursorY);
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(`${entry.coins}c`, x + w, cursorY);
    cursorY += 23;
  }
  return cursorY;
}

function drawMiniLog(ctx, day) {
  if (day.log.length === 0) return;
  const w = 372;
  const rows = Math.min(4, day.log.length);
  const h = 58 + rows * 23;
  const x = VIEW.width - w - 14;
  const y = VIEW.height - 34 - h - 10;
  panelBox(ctx, x, y, w, h, `Catch log · day worth ${day.dayWorth}c`);
  drawLogRows(ctx, day, x + 16, y + 62, w - 32, 4);
}

const SHOP_ROWS = [
  { kind: 'rod', label: 'Rod', key: 'Q' },
  { kind: 'bait', label: 'Bait', key: 'W' },
  { kind: 'line', label: 'Line', key: 'E' },
];

function shopRowRects() {
  return SHOP_ROWS.map((row, i) => ({ ...row, x: 356, y: 128 + i * 66, w: 568, h: 56 }));
}

function drawShopAndLog(ctx, day, message = '') {
  const x = 330; const y = 58; const w = 620; const h = 372;
  panelBox(ctx, x, y, w, h, 'Tackle shop — spend the day’s earnings');
  coinBadge(ctx, x + w - 150, y + 24, day.coins, 'coins');
  for (const rect of shopRowRects()) {
    const owned = GEAR[rect.kind][day.gear[rect.kind]];
    const offer = nextUpgrade(day, rect.kind);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    ctx.strokeStyle = offer && day.coins >= offer.price ? 'rgba(127,208,140,0.8)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(`${rect.label} [${rect.key}]`, rect.x + 14, rect.y + 24);
    ctx.fillStyle = '#fdf3d8';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`now: ${owned.name} — ${owned.note}`, rect.x + 14, rect.y + 46);
    ctx.textAlign = 'right';
    if (offer) {
      ctx.fillStyle = day.coins >= offer.price ? '#a8e0b0' : '#ff9a7a';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText(`buy ${offer.name} · ${offer.price}c`, rect.x + rect.w - 14, rect.y + 24);
      ctx.fillStyle = 'rgba(220,235,240,0.9)';
      ctx.font = '14px Georgia, serif';
      ctx.fillText(offer.note, rect.x + rect.w - 14, rect.y + 46);
    } else {
      ctx.fillStyle = '#ffd98a';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText('finest gear owned', rect.x + rect.w - 14, rect.y + 34);
    }
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`Catch log — the day is worth ${day.dayWorth} coins (${day.log.length} fish)`, x + 26, y + 272);
  drawLogRows(ctx, day, x + 26, y + 294, w - 52, 3);
  ctx.fillStyle = message ? '#ffb37a' : 'rgba(220,235,240,0.9)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(message || 'Q / W / E or click to buy · S or Esc to return to the water', x + w / 2, y + h - 14);
}

function drawResults(ctx, day) {
  const summary = daySummary(day);
  const x = 322; const y = 54; const w = 636; const h = 380;
  panelBox(ctx, x, y, w, h, 'Dusk — the day is done');
  // Grade medallion.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(x + 92, y + 118, 52, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a87c24'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 92, y + 118, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#5c3d08';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(summary.grade, x + 92, y + 138);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(summary.title, x + 92, y + 196);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(`The day was worth ${summary.dayWorth} coins`, x + 172, y + 92);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#dcebf0';
  ctx.fillText(`${summary.catches} fish counted · ${summary.variety} species · ${day.casts} casts`, x + 172, y + 124);
  if (summary.best) {
    ctx.fillText(`Best catch: ${summary.best.name}, ${summary.best.kg.toFixed(2)} kg (${summary.best.coins}c)`, x + 172, y + 152);
    drawFish(ctx, speciesById(summary.best.speciesId), x + 268, y + 196, 82, false, 1.2);
  } else {
    ctx.fillText('No fish today — even the minnows were elsewhere.', x + 172, y + 152);
  }
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Catch log', x + 26, y + 244);
  drawLogRows(ctx, day, x + 26, y + 268, w - 52, 4);
  ctx.fillStyle = '#a8e0b0';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press R or click — a new dawn, gear kept', x + w / 2, y + h - 16);
}

function drawGearStrip(ctx, day) {
  const text = `${GEAR.rod[day.gear.rod].name} · ${GEAR.bait[day.gear.bait].name} · ${GEAR.line[day.gear.line].name}`;
  ctx.font = '14px Georgia, serif';
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = 'rgba(16,30,42,0.78)';
  roundRectPath(ctx, 14, VIEW.height - 34 - 40, w, 30, 9);
  ctx.fill();
  ctx.fillStyle = '#dcebf0';
  ctx.textAlign = 'left';
  ctx.fillText(text, 26, VIEW.height - 34 - 20);
}
