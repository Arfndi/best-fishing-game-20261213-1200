// Emberfin Lake actors: the dock, the angler and a rod that bends with
// the fight, every fish drawn to its species' shape and colours, the
// line, the bobber and splash particles. Pure canvas, no assets.


const ANGLER = { x: 208, deckY: VIEW.dockDeck, handX: 238, handY: 272 };

function rodTip(bend = 0, castSwing = 0) {
  // bend 0..1 pulls the tip down toward the water under a fighting fish;
  // castSwing -1..1 sweeps it back and forward through a cast.
  return {
    x: 352 - bend * 34 + castSwing * 46,
    y: 196 + bend * 66 - Math.abs(castSwing) * 14,
  };
}

function drawDockAndAngler(ctx, bend, castSwing, time) {
  // Dock planks and posts over the shallows.
  ctx.fillStyle = 'rgba(20,36,46,0.35)';
  ctx.beginPath();
  ctx.ellipse(150, VIEW.waterline + 44, 180, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const postX of [36, 128, 224, 292]) {
    ctx.fillStyle = '#4e3826';
    ctx.fillRect(postX, VIEW.dockDeck, 13, 96);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(postX + 6, VIEW.waterline + 30 + Math.sin(time * 2 + postX) * 1.5, 17, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(0, VIEW.dockDeck - 8, 318, 13);
  ctx.fillStyle = '#8d6a46';
  for (let x = 4; x < 314; x += 38) ctx.fillRect(x, VIEW.dockDeck - 8, 33, 5);
  ctx.strokeStyle = 'rgba(52,34,20,0.55)';
  ctx.lineWidth = 1.4;
  for (let x = 38; x < 318; x += 38) {
    ctx.beginPath(); ctx.moveTo(x, VIEW.dockDeck - 8); ctx.lineTo(x, VIEW.dockDeck + 5); ctx.stroke();
  }

  // Tackle crate, lantern and a bucket waiting for the catch.
  ctx.fillStyle = '#96683f';
  ctx.fillRect(58, VIEW.dockDeck - 34, 44, 27);
  ctx.strokeStyle = '#5f4025'; ctx.lineWidth = 2;
  ctx.strokeRect(58, VIEW.dockDeck - 34, 44, 27);
  ctx.beginPath(); ctx.moveTo(58, VIEW.dockDeck - 21); ctx.lineTo(102, VIEW.dockDeck - 21); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(126, VIEW.dockDeck - 22, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d2c22'; ctx.strokeRect(118, VIEW.dockDeck - 34, 16, 24);
  ctx.fillStyle = '#5d7d8c';
  ctx.beginPath();
  ctx.moveTo(146, VIEW.dockDeck - 26); ctx.lineTo(176, VIEW.dockDeck - 26);
  ctx.lineTo(171, VIEW.dockDeck - 6); ctx.lineTo(151, VIEW.dockDeck - 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9fc6d4';
  ctx.beginPath(); ctx.ellipse(161, VIEW.dockDeck - 26, 15, 4, 0, 0, Math.PI * 2); ctx.fill();

  const bob = Math.sin(time * 1.6) * 1.2;
  const hipY = VIEW.dockDeck - 52 + bob;
  const shoulderY = hipY - 42;
  // Legs and boots, seated on the crate edge facing the lake.
  ctx.strokeStyle = '#3e4a5a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ANGLER.x, hipY); ctx.lineTo(ANGLER.x + 30, hipY + 8); ctx.lineTo(ANGLER.x + 34, VIEW.dockDeck - 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ANGLER.x - 6, hipY + 2); ctx.lineTo(ANGLER.x + 18, hipY + 16); ctx.lineTo(ANGLER.x + 16, VIEW.dockDeck - 10); ctx.stroke();
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(ANGLER.x + 26, VIEW.dockDeck - 15, 22, 8);
  ctx.fillRect(ANGLER.x + 8, VIEW.dockDeck - 15, 22, 8);
  // Jacket torso leaning into the rod.
  const lean = bend * 9;
  ctx.fillStyle = '#b3543e';
  ctx.beginPath();
  ctx.moveTo(ANGLER.x - 17, hipY + 6);
  ctx.quadraticCurveTo(ANGLER.x - 20, shoulderY + 8, ANGLER.x - 4 + lean, shoulderY - 4);
  ctx.lineTo(ANGLER.x + 20 + lean, shoulderY + 2);
  ctx.quadraticCurveTo(ANGLER.x + 24, hipY - 6, ANGLER.x + 15, hipY + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96452f';
  ctx.fillRect(ANGLER.x - 16, hipY - 2, 33, 7); // belt
  // Head, hair and a wide fishing hat.
  const headX = ANGLER.x + 8 + lean;
  const headY = shoulderY - 18;
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(headX, headY, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3226';
  ctx.beginPath(); ctx.arc(headX - 3, headY - 4, 13, Math.PI * 0.95, Math.PI * 1.85); ctx.fill();
  ctx.fillStyle = '#d9b36c';
  ctx.beginPath(); ctx.ellipse(headX + 2, headY - 10, 26, 6.5, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(headX, headY - 15, 15, 9, -0.08, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(headX - 15, headY - 13, 30, 4);
  ctx.fillStyle = '#2c2620';
  ctx.beginPath(); ctx.arc(headX + 9, headY + 1, 2, 0, Math.PI * 2); ctx.fill(); // eye

  // Arms reaching to the rod grip; reel under the front hand.
  const gripX = ANGLER.handX + lean;
  const gripY = ANGLER.handY + bob;
  ctx.strokeStyle = '#b3543e'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ANGLER.x + 14 + lean, shoulderY + 8); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ANGLER.x + 8 + lean, shoulderY + 16); ctx.lineTo(gripX - 18, gripY + 15); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(gripX, gripY, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 18, gripY + 15, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#37424e';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 13, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d4dc';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 13, 3.4, 0, Math.PI * 2); ctx.fill();

  // The rod itself: a tapered curve that bends toward the fish.
  const tip = rodTip(bend, castSwing);
  const midX = (gripX + tip.x) / 2 + 12;
  const midY = (gripY + tip.y) / 2 - 16 + bend * 30;
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gripX - 26, gripY + 18); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.strokeStyle = '#7c5a38'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,220,180,0.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(gripX, gripY - 2);
  ctx.quadraticCurveTo(midX, midY - 2, tip.x, tip.y);
  ctx.stroke();
  // Line guides along the blank.
  ctx.fillStyle = '#d8c9a3';
  for (const t of [0.3, 0.55, 0.78, 0.94]) {
    const gx = (1 - t) * (1 - t) * gripX + 2 * (1 - t) * t * midX + t * t * tip.x;
    const gy = (1 - t) * (1 - t) * gripY + 2 * (1 - t) * t * midY + t * t * tip.y;
    ctx.beginPath(); ctx.arc(gx, gy + 3, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  return tip;
}

const SHAPE_PROFILES = {
  slim:     { length: 1.0, depth: 0.30, tail: 0.34, dorsal: 0.20 },
  perch:    { length: 0.92, depth: 0.44, tail: 0.36, dorsal: 0.34 },
  pike:     { length: 1.25, depth: 0.27, tail: 0.32, dorsal: 0.18 },
  carp:     { length: 1.0, depth: 0.48, tail: 0.40, dorsal: 0.26 },
  trout:    { length: 1.05, depth: 0.36, tail: 0.38, dorsal: 0.26 },
  eel:      { length: 1.45, depth: 0.17, tail: 0.20, dorsal: 0.10 },
  sturgeon: { length: 1.3, depth: 0.34, tail: 0.44, dorsal: 0.24 },
};

// Draw one fish centred at (x, y), `size` = half-length in pixels,
// facing right unless flip. Used underwater, on the line and on cards.
function drawFish(ctx, species, x, y, size, flip = false, wiggle = 0) {
  const profile = SHAPE_PROFILES[species.shape] ?? SHAPE_PROFILES.slim;
  const len = size * profile.length;
  const depth = size * profile.depth;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.rotate(Math.sin(wiggle) * 0.06);

  // Tail fin, forked, sweeping with the wiggle.
  const tailSweep = Math.sin(wiggle * 1.6) * size * 0.10;
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.82, 0);
  ctx.lineTo(-len * (0.82 + profile.tail), -depth * 1.15 + tailSweep);
  ctx.quadraticCurveTo(-len * 0.95, tailSweep * 0.4, -len * (0.82 + profile.tail), depth * 1.15 + tailSweep);
  ctx.closePath(); ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.35, -depth * 0.82);
  ctx.quadraticCurveTo(-len * 0.05, -depth * (0.82 + profile.dorsal * 2), len * 0.3, -depth * 0.78);
  ctx.quadraticCurveTo(0, -depth * 0.55, -len * 0.35, -depth * 0.82);
  ctx.closePath(); ctx.fill();

  // Body: back colour over a pale belly, clipped to the silhouette.
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(-len * 0.88, 0);
    ctx.quadraticCurveTo(-len * 0.3, -depth * 1.12, len * 0.45, -depth * 0.72);
    ctx.quadraticCurveTo(len * 0.95, -depth * 0.34, len, 0);
    ctx.quadraticCurveTo(len * 0.95, depth * 0.4, len * 0.45, depth * 0.8);
    ctx.quadraticCurveTo(-len * 0.3, depth * 1.12, -len * 0.88, 0);
    ctx.closePath();
  };
  bodyPath();
  ctx.fillStyle = species.body;
  ctx.fill();
  ctx.save();
  bodyPath();
  ctx.clip();
  ctx.fillStyle = species.belly;
  ctx.beginPath();
  ctx.ellipse(len * 0.1, depth * 1.18, len * 0.95, depth * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  // Flank stripes / speckles by species character.
  ctx.fillStyle = species.stripe;
  if (species.shape === 'perch' || species.shape === 'carp') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i += 1) {
      const sx = -len * 0.55 + i * len * 0.27;
      ctx.beginPath();
      ctx.ellipse(sx, 0, len * 0.055, depth * 0.95, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (species.shape === 'trout' || species.shape === 'pike') {
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 16; i += 1) {
      const sx = -len * 0.7 + ((i * 53) % 100) / 100 * len * 1.45;
      const sy = -depth * 0.6 + ((i * 31) % 100) / 100 * depth * 1.1;
      ctx.beginPath(); ctx.arc(sx, sy, size * 0.045, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (species.shape === 'sturgeon') {
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 7; i += 1) { // bony scutes along the flank
      const sx = -len * 0.65 + i * len * 0.2;
      ctx.beginPath();
      ctx.moveTo(sx, -depth * 0.34); ctx.lineTo(sx + size * 0.09, 0); ctx.lineTo(sx, depth * 0.34); ctx.lineTo(sx - size * 0.09, 0);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Scale sheen arcs.
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = Math.max(1, size * 0.02);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const sx = -len * 0.5 + col * len * 0.2 + (row % 2) * len * 0.1;
      const sy = -depth * 0.45 + row * depth * 0.45;
      ctx.beginPath();
      ctx.arc(sx, sy, size * 0.11, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Pectoral fin, gill curve, eye and mouth.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.32, depth * 0.25);
  ctx.quadraticCurveTo(len * 0.08, depth * 0.95, -len * 0.08, depth * 0.72);
  ctx.quadraticCurveTo(len * 0.12, depth * 0.3, len * 0.32, depth * 0.25);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,50,55,0.45)';
  ctx.lineWidth = Math.max(1.2, size * 0.028);
  ctx.beginPath();
  ctx.arc(len * 0.52, 0, depth * 0.72, -1.05, 1.05);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.72, -depth * 0.28, size * 0.085, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d2733';
  ctx.beginPath(); ctx.arc(len * 0.74, -depth * 0.28, size * 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(40,50,55,0.6)';
  ctx.beginPath();
  ctx.moveTo(len * 0.99, depth * 0.1);
  ctx.quadraticCurveTo(len * 0.88, depth * 0.2, len * 0.8, depth * 0.12);
  ctx.stroke();
  if (species.shape === 'pike') { // long duck-bill jaw
    ctx.fillStyle = species.body;
    ctx.beginPath();
    ctx.moveTo(len * 0.62, -depth * 0.3);
    ctx.lineTo(len * 1.18, -depth * 0.05);
    ctx.lineTo(len * 0.66, depth * 0.34);
    ctx.closePath(); ctx.fill();
  }
  if (species.id === 'old-lantern') { // the legendary glow
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 1.7);
    glow.addColorStop(0, 'rgba(255,205,110,0.55)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-size * 1.7, -size * 1.7, size * 3.4, size * 3.4);
  }
  ctx.restore();
}

function drawLineTo(ctx, tip, targetX, targetY, sag, taut = false) {
  ctx.strokeStyle = taut ? 'rgba(255,246,220,0.95)' : 'rgba(240,244,240,0.75)';
  ctx.lineWidth = taut ? 2 : 1.5;
  const midX = (tip.x + targetX) / 2;
  const midY = Math.max(tip.y, targetY) + sag;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, Math.min(midY, VIEW.waterline + 26), targetX, targetY);
  ctx.stroke();
}

function drawBobber(ctx, x, y, dipped = 0) {
  const bobY = y + dipped * 7;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  for (const r of [13, 22]) {
    ctx.beginPath();
    ctx.ellipse(x, VIEW.waterline + 3, r, r * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#d84f3d';
  ctx.beginPath(); ctx.arc(x, bobY, 8, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf6e8';
  ctx.beginPath(); ctx.arc(x, bobY, 8, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#7a3527'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, bobY, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d84f3d';
  ctx.fillRect(x - 1.6, bobY - 17, 3.2, 10);
  ctx.beginPath(); ctx.arc(x, bobY - 18, 3.6, 0, Math.PI * 2); ctx.fill();
}

function drawSplashParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.foam ? `rgba(250,253,252,${alpha * 0.9})` : `rgba(190,228,240,${alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (p.foam ? 1 + p.age * 1.6 : 1), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAimGuide(ctx, tip, targetX, power) {
  // Dotted cast arc preview while aiming / charging.
  const peakY = Math.min(tip.y, VIEW.waterline) - 70 - power * 90;
  ctx.fillStyle = 'rgba(255,236,190,0.9)';
  for (let i = 1; i < 16; i += 1) {
    const t = i / 16;
    const x = tip.x + (targetX - tip.x) * t;
    const y = (1 - t) * (1 - t) * tip.y + 2 * (1 - t) * t * peakY + t * t * (VIEW.waterline + 4);
    ctx.beginPath();
    ctx.arc(x, y, 2.6 - t * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,205,110,0.95)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(targetX, VIEW.waterline + 5, 20, 5.5, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function panelBox(ctx, x, y, w, h, title = '') {
  ctx.save();
  ctx.shadowColor = 'rgba(8,18,26,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = 'rgba(22,38,50,0.92)';
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,217,138,0.75)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 18, y + 30);
    ctx.strokeStyle = 'rgba(255,217,138,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 18, y + 40); ctx.lineTo(x + w - 18, y + 40); ctx.stroke();
  }
  ctx.restore();
}
