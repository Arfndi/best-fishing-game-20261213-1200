// Emberfin Lake scenery: a painted canvas lake that turns through the
// day — dawn rose, morning blue, midday glare, golden hour, dusk violet.
// Layered hills, pine shore, reeds, animated water with sun glitter and
// fish shadows sliding under the surface. All drawn, no image assets.

const VIEW = { width: 1280, height: 480, waterline: 302, dockDeck: 330 };

const PALETTES = [
  { hour: 6,    skyTop: '#5d6fa8', skyMid: '#c98aa0', skyLow: '#f6c48b', sun: '#ffd9a0', hillFar: '#6d7fa3', hillNear: '#44597a', pine: '#2c4258', waterTop: '#7d9db4', waterDeep: '#33566e', glitter: '#ffd9a0' },
  { hour: 8.5,  skyTop: '#5fa8d8', skyMid: '#9fd0e8', skyLow: '#e8f2dc', sun: '#fff3c4', hillFar: '#7fa3a8', hillNear: '#4d7a6e', pine: '#2e5a44', waterTop: '#6fb3c4', waterDeep: '#2c6478', glitter: '#fff3c4' },
  { hour: 12.5, skyTop: '#3f96d8', skyMid: '#8fd0f0', skyLow: '#eaf7ee', sun: '#ffffff', hillFar: '#86b3a4', hillNear: '#55836c', pine: '#2c5f42', waterTop: '#63b8c9', waterDeep: '#256a80', glitter: '#ffffff' },
  { hour: 16.5, skyTop: '#6d8fc0', skyMid: '#e8b07e', skyLow: '#ffd9a0', sun: '#ffca7a', hillFar: '#7d7f92', hillNear: '#4c5f63', pine: '#2c463e', waterTop: '#7aa3ae', waterDeep: '#2e5568', glitter: '#ffca7a' },
  { hour: 19,   skyTop: '#3d3a6e', skyMid: '#a85f7d', skyLow: '#f2996b', sun: '#ff9e64', hillFar: '#565077', hillNear: '#37355a', pine: '#22223e', waterTop: '#5d6f92', waterDeep: '#27354f', glitter: '#ffb37a' },
  { hour: 20,   skyTop: '#232448', skyMid: '#5d4470', skyLow: '#c97a6b', sun: '#ff8a5c', hillFar: '#3d3a5c', hillNear: '#292745', pine: '#191830', waterTop: '#46587a', waterDeep: '#1d2a42', glitter: '#ff9e7a' },
];

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function mixColor(a, b, t) {
  const ca = hexRgb(a); const cb = hexRgb(b);
  const mixed = ca.map((value, i) => Math.round(value + (cb[i] - value) * t));
  return `rgb(${mixed[0]},${mixed[1]},${mixed[2]})`;
}

function paletteForHour(hour) {
  let before = PALETTES[0];
  let after = PALETTES[PALETTES.length - 1];
  for (let i = 0; i < PALETTES.length - 1; i += 1) {
    if (hour >= PALETTES[i].hour && hour <= PALETTES[i + 1].hour) {
      before = PALETTES[i]; after = PALETTES[i + 1]; break;
    }
  }
  const span = Math.max(0.001, after.hour - before.hour);
  const t = Math.min(1, Math.max(0, (hour - before.hour) / span));
  const palette = {};
  for (const key of Object.keys(before)) {
    if (key !== 'hour') palette[key] = mixColor(before[key], after[key], t);
  }
  return palette;
}

function sunPosition(hour) {
  const dayT = (hour - 6) / 14; // 06:00 left horizon -> 20:00 right horizon
  return { x: 140 + dayT * 1000, y: 292 - Math.sin(Math.min(1, Math.max(0, dayT)) * Math.PI) * 205, dayT };
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

function drawSkyAndSun(ctx, hour, palette, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.waterline);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.55, palette.skyMid);
  sky.addColorStop(1, palette.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.waterline + 2);

  const sun = sunPosition(hour);
  const glow = ctx.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, 130);
  glow.addColorStop(0, palette.sun);
  glow.addColorStop(0.25, 'rgba(255,214,150,0.55)');
  glow.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sun.x - 140, sun.y - 140, 280, 280);
  ctx.fillStyle = palette.sun;
  ctx.beginPath(); ctx.arc(sun.x, sun.y, 26, 0, Math.PI * 2); ctx.fill();

  // Drifting clouds: soft overlapping ellipses, seeded by index.
  ctx.fillStyle = 'rgba(255,252,246,0.75)';
  for (let i = 0; i < 7; i += 1) {
    const cx = ((i * 213 + time * (4 + i)) % 1420) - 70;
    const cy = 58 + (i % 3) * 34 + Math.sin(i * 7.3) * 8;
    const scale = 0.7 + (i % 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * scale, cy + 4, 42 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 38 * scale, cy + 5, 38 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds crossing in the morning and evening.
  ctx.strokeStyle = 'rgba(38,44,64,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const bx = ((i * 260 + time * 22) % 1380) - 50;
    const by = 84 + i * 17 + Math.sin(time * 2 + i * 2.1) * 5;
    const flap = Math.sin(time * 7 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 9, by + flap);
    ctx.stroke();
  }
}

function hillPath(ctx, baseY, peaks) {
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterline + 2);
  ctx.lineTo(0, baseY);
  for (const [x, y] of peaks) ctx.quadraticCurveTo(x - 90, y - 26, x, y);
  ctx.lineTo(VIEW.width, baseY + 18);
  ctx.lineTo(VIEW.width, VIEW.waterline + 2);
  ctx.closePath();
}

function drawPine(ctx, x, y, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, y - height * 0.18, 4, height * 0.18);
  for (let tier = 0; tier < 3; tier += 1) {
    const w = height * (0.42 - tier * 0.1);
    const top = y - height * (0.35 + tier * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, top + height * 0.3);
    ctx.lineTo(x, top);
    ctx.lineTo(x + w / 2, top + height * 0.3);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHillsAndShore(ctx, palette) {
  ctx.fillStyle = palette.hillFar;
  hillPath(ctx, 238, [[210, 168], [470, 205], [760, 150], [1040, 198], [1280, 172]]);
  ctx.fill();
  ctx.fillStyle = palette.hillNear;
  hillPath(ctx, 282, [[160, 226], [430, 258], [720, 222], [1010, 256], [1280, 238]]);
  ctx.fill();
  // Pine shore along the near hill crest.
  for (let i = 0; i < 46; i += 1) {
    const x = 18 + i * 28 + Math.sin(i * 12.9) * 7;
    const crest = 262 + Math.sin(i * 0.55) * 13 + Math.cos(i * 0.21) * 8;
    drawPine(ctx, x, crest + 26, 34 + ((i * 37) % 30), palette.pine);
  }
  // A little shore cabin with a lit window, far right.
  ctx.fillStyle = '#5a4232';
  ctx.fillRect(1152, 258, 54, 34);
  ctx.fillStyle = '#3d2c22';
  ctx.beginPath();
  ctx.moveTo(1144, 260); ctx.lineTo(1179, 238); ctx.lineTo(1214, 260); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(1170, 270, 13, 13);
  ctx.strokeStyle = '#3d2c22'; ctx.lineWidth = 2;
  ctx.strokeRect(1170, 270, 13, 13);
}

function drawWater(ctx, hour, palette, time, shadows) {
  const water = ctx.createLinearGradient(0, VIEW.waterline, 0, VIEW.height);
  water.addColorStop(0, palette.waterTop);
  water.addColorStop(0.35, mixColor('#4d8296', '#2c4a63', Math.min(1, Math.max(0, (hour - 15) / 5))));
  water.addColorStop(1, palette.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, VIEW.waterline, VIEW.width, VIEW.height - VIEW.waterline);

  // Reflected hills: a soft dark band hugging the far shore.
  ctx.fillStyle = 'rgba(24,44,58,0.28)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterline);
  for (let x = 0; x <= VIEW.width; x += 64) {
    ctx.lineTo(x, VIEW.waterline + 16 + Math.sin(x * 0.012 + time * 0.7) * 5);
  }
  ctx.lineTo(VIEW.width, VIEW.waterline);
  ctx.closePath();
  ctx.fill();

  // Sun glitter path under the sun.
  const sun = sunPosition(hour);
  ctx.strokeStyle = palette.glitter;
  for (let i = 0; i < 42; i += 1) {
    const row = i / 42;
    const y = VIEW.waterline + 8 + row * 128;
    const spread = 26 + row * 150;
    const wobble = Math.sin(time * 2.4 + i * 2.7) * 14;
    const cx = sun.x + wobble + Math.sin(i * 9.1) * spread * 0.5;
    const len = 10 + row * 34 + Math.sin(i * 5.3 + time * 3) * 6;
    ctx.globalAlpha = 0.5 - row * 0.3;
    ctx.lineWidth = 2 + row * 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - len / 2, y);
    ctx.lineTo(cx + len / 2, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Gentle ripple strokes across the whole lake.
  ctx.strokeStyle = 'rgba(240,250,252,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 34; i += 1) {
    const x = ((i * 173 + Math.sin(i * 8.4) * 60 + time * (6 + (i % 5))) % 1340) - 30;
    const y = VIEW.waterline + 14 + ((i * 47) % 128);
    const len = 16 + (i % 4) * 9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 2.5, x + len, y);
    ctx.stroke();
  }

  // Fish shadows cruising below the surface.
  for (const shadow of shadows) {
    ctx.save();
    ctx.translate(shadow.x, shadow.y);
    ctx.scale(shadow.dir * shadow.size, shadow.size);
    ctx.fillStyle = 'rgba(16,38,50,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-24, 0); ctx.lineTo(-38, -9); ctx.lineTo(-38, 9); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Waterline highlight.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(0, VIEW.waterline, VIEW.width, 2);
}

function drawReeds(ctx, palette, time) {
  // Foreground reeds framing the dock side and the far right.
  const clumps = [26, 58, 96, 1218, 1252];
  for (const baseX of clumps) {
    for (let i = 0; i < 9; i += 1) {
      const x = baseX + (i - 4) * 6 + Math.sin(i * 4.7 + baseX) * 3;
      const height = 74 + ((i * 29 + baseX) % 46);
      const sway = Math.sin(time * 1.3 + i * 0.9 + baseX * 0.05) * 6;
      ctx.strokeStyle = i % 2 ? palette.pine : '#3f6b4a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, VIEW.height);
      ctx.quadraticCurveTo(x + sway * 0.4, VIEW.height - height * 0.6, x + sway, VIEW.height - height);
      ctx.stroke();
      if (i % 3 === 0) { // cattail head
        ctx.fillStyle = '#6b4a2e';
        ctx.beginPath();
        ctx.ellipse(x + sway, VIEW.height - height - 8, 4.5, 13, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawLakeScene(ctx, hour, time, shadows) {
  const palette = paletteForHour(hour);
  drawSkyAndSun(ctx, hour, palette, time);
  drawHillsAndShore(ctx, palette);
  drawWater(ctx, hour, palette, time, shadows);
  drawReeds(ctx, palette, time);
  return palette;
}

function drawSpotMarkers(ctx, spots, activeSpotId, time) {
  for (const spot of spots) {
    const cx = (spot.x[0] + spot.x[1]) / 2;
    const active = spot.id === activeSpotId;
    const pulse = 0.5 + Math.sin(time * 2.6) * 0.18;
    ctx.save();
    ctx.strokeStyle = active ? `rgba(255,205,110,${0.75 + pulse * 0.25})` : 'rgba(255,255,255,0.34)';
    ctx.lineWidth = active ? 3 : 2;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.ellipse(cx, VIEW.waterline + 26, (spot.x[1] - spot.x[0]) / 2, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = active ? 'bold 16px Georgia, serif' : '14px Georgia, serif';
    ctx.textAlign = 'center';
    const label = `${spot.key} · ${spot.name}`;
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = active ? 'rgba(58,38,16,0.82)' : 'rgba(18,34,44,0.62)';
    roundRectPath(ctx, cx - w / 2, VIEW.waterline + 48, w, 24, 12);
    ctx.fill();
    ctx.fillStyle = active ? '#ffd98a' : '#dcebf0';
    ctx.fillText(label, cx, VIEW.waterline + 65);
    ctx.restore();
  }
}
