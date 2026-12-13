// water.js — Mirror Lake itself: sky by hour, far shore, surface light, and the dock.
// The interface stays out of this water; panels.js draws only on the edges.

export const VIEW = { w: 1280, h: 720, surfaceY: 338, dockY: 452, anglerX: 238 };

export const PALETTES = {
  dawn:    { sky: ['#2e4a72', '#c96f5a', '#f6c177'], sun: '#ffd9a0', sunY: 262, hills: '#3d5a6e',
             pines: '#24404a', water: ['#7fa8b8', '#2e5d74', '#16374c'], glint: '#ffd9a0', mist: 0.5 },
  morning: { sky: ['#6fb3d9', '#bfe0ec', '#eaf6f2'], sun: '#fff3c4', sunY: 150, hills: '#5d84a0',
             pines: '#2e5a4a', water: ['#8fc6cf', '#3d7d96', '#1d4c63'], glint: '#ffffff', mist: 0.15 },
  noon:    { sky: ['#4f9fd8', '#a8d8f0', '#e8f7ff'], sun: '#fffbe8', sunY: 84, hills: '#6d97b0',
             pines: '#2f6b4c', water: ['#9fd3d9', '#4590a8', '#22607c'], glint: '#ffffff', mist: 0 },
  golden:  { sky: ['#5a5a9e', '#d97b4f', '#f9c784'], sun: '#ffb36b', sunY: 248, hills: '#4c5570',
             pines: '#2c4450', water: ['#c99a7a', '#4a6d84', '#223f56'], glint: '#ffc98a', mist: 0.2 },
  dusk:    { sky: ['#1d2447', '#5a3d6e', '#c96f5a'], sun: '#ff9a76', sunY: 300, hills: '#2c3550',
             pines: '#182a38', water: ['#5a6d96', '#2c4468', '#12263e'], glint: '#ffb38a', mist: 0.35 },
};

// Small deterministic random so the treeline is the same lake every visit.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function pine(ctx, x, baseY, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, baseY - h * 0.18, 4, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1), y = baseY - h * (0.12 + i * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - h * 0.42); ctx.lineTo(x + w / 2, y);
    ctx.closePath(); ctx.fill();
  }
}

export function drawSkyAndLake(ctx, phaseId, spotId, t) {
  const p = PALETTES[phaseId] || PALETTES.dawn;
  const { w, h, surfaceY } = VIEW;

  const sky = ctx.createLinearGradient(0, 0, 0, surfaceY);
  sky.addColorStop(0, p.sky[0]); sky.addColorStop(0.62, p.sky[1]); sky.addColorStop(1, p.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, surfaceY);

  // Sun (or its last ember) with a halo, and dawn/dusk stars fading overhead.
  const sunX = phaseId === 'noon' ? 1010 : phaseId === 'morning' ? 940 : 905;
  const halo = ctx.createRadialGradient(sunX, p.sunY, 4, sunX, p.sunY, 150);
  halo.addColorStop(0, p.sun); halo.addColorStop(0.25, p.sun + '88'); halo.addColorStop(1, p.sun + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 160, p.sunY - 160, 320, 320);
  ctx.fillStyle = p.sun;
  ctx.beginPath(); ctx.arc(sunX, p.sunY, phaseId === 'noon' ? 30 : 38, 0, 7); ctx.fill();
  if (phaseId === 'dawn' || phaseId === 'dusk') {
    const rnd = seeded(77);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w, y = rnd() * 150;
      ctx.globalAlpha = 0.25 + rnd() * 0.6;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // Two ridges of hills, snow catching the light on the far one.
  const ridge = (base, amp, color, seed) => {
    const rnd = seeded(seed);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, surfaceY);
    for (let x = 0; x <= w; x += 80) ctx.lineTo(x, base - rnd() * amp);
    ctx.lineTo(w, surfaceY);
    ctx.closePath(); ctx.fill();
  };
  ridge(300, 120, p.hills, 11);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  const snow = seeded(11);
  for (let x = 0; x <= w; x += 80) {
    const y = 300 - snow() * 120;
    if (y < 215) { ctx.beginPath(); ctx.moveTo(x - 16, y + 18); ctx.lineTo(x, y); ctx.lineTo(x + 16, y + 18); ctx.closePath(); ctx.fill(); }
  }
  ridge(332, 62, p.pines, 23);
  const trees = seeded(41);
  for (let x = 8; x < w; x += 26) pine(ctx, x + trees() * 12, surfaceY + 4, 34 + trees() * 46, p.pines);

  // Water column: bright skin at the surface, cold dark at the bottom.
  const water = ctx.createLinearGradient(0, surfaceY, 0, h);
  water.addColorStop(0, p.water[0]); water.addColorStop(0.35, p.water[1]); water.addColorStop(1, p.water[2]);
  ctx.fillStyle = water;
  ctx.fillRect(0, surfaceY, w, h - surfaceY);
  if (spotId === 'deep') { // the channel drops away on the right
    const deep = ctx.createLinearGradient(620, 0, w, 0);
    deep.addColorStop(0, 'rgba(4,20,38,0)'); deep.addColorStop(1, 'rgba(4,20,38,0.55)');
    ctx.fillStyle = deep;
    ctx.fillRect(620, surfaceY, w - 620, h - surfaceY);
  }

  // Sun glitter path and drifting surface lines.
  ctx.fillStyle = p.glint;
  const glint = seeded(99);
  for (let i = 0; i < 90; i++) {
    const gy = surfaceY + 4 + Math.pow(glint(), 1.6) * 120;
    const spread = 30 + (gy - surfaceY) * 1.5;
    const gx = sunX + (glint() - 0.5) * spread * 2 + Math.sin(t * 1.4 + i) * 5;
    ctx.globalAlpha = 0.12 + glint() * 0.4;
    ctx.fillRect(gx, gy, 8 + glint() * 26, 2);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 32) {
      const y = surfaceY + 10 + row * 26 + Math.sin(x * 0.02 + t * 1.6 + row * 2) * 2.4;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Bright surface line where sky meets lake.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(0, surfaceY - 1, w, 2);

  if (p.mist > 0) {
    ctx.fillStyle = `rgba(240,246,250,${p.mist * 0.35})`;
    for (let i = 0; i < 4; i++) {
      const mx = ((i * 380 + t * 9) % (w + 420)) - 210;
      ctx.beginPath();
      ctx.ellipse(mx, surfaceY - 8 - i * 7, 230, 13, 0, 0, 7);
      ctx.fill();
    }
  }

  drawSpotDressing(ctx, spotId, t, p);
}

// What makes each spot read at a glance: reeds, sunken posts, or the dark drop-off.
function drawSpotDressing(ctx, spotId, t, p) {
  const { surfaceY, h } = VIEW;
  if (spotId === 'reeds') {
    const rnd = seeded(7);
    for (let x = 760; x < 1270; x += 25) {
      const sway = Math.sin(t * 1.3 + x * 0.05) * 6;
      const rh = 92 + rnd() * 104;
      ctx.strokeStyle = x % 50 < 25 ? 'rgba(63,107,69,0.9)' : 'rgba(89,133,79,0.9)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x, h - 40);
      ctx.quadraticCurveTo(x + sway * 0.4, surfaceY + 60, x + sway, surfaceY + 90 - rh);
      ctx.stroke();
      if (rnd() > 0.55) { // cattail head
        ctx.fillStyle = '#6b4a2f';
        ctx.beginPath();
        ctx.ellipse(x + sway, surfaceY + 78 - rh, 5, 17, sway * 0.02, 0, 7);
        ctx.fill();
      }
    }
    // Lily pads with one bloom.
    for (const [x, y, r] of [[820, 392, 34], [930, 418, 26], [1085, 398, 40], [1180, 430, 28]]) {
      ctx.fillStyle = '#3f7d4c';
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0.35, 6.1); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - 3, r * 0.45, r * 0.14, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#f6c6d8';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(1085 + Math.cos(i * 1.26) * 9, 388 + Math.sin(i * 1.26) * 4, 8, 5, i, 0, 7);
      ctx.fill();
    }
  } else if (spotId === 'dock') {
    // The old sunken dock: tilted posts and a drowned plank walkway.
    ctx.fillStyle = 'rgba(52,40,30,0.9)';
    for (const [x, tilt, ph] of [[700, 0.06, 210], [820, -0.1, 260], [950, 0.14, 190], [1080, -0.05, 240], [1190, 0.09, 170]]) {
      ctx.save();
      ctx.translate(x, surfaceY + 40);
      ctx.rotate(tilt);
      ctx.fillRect(-9, -ph * 0.35, 18, ph);
      ctx.fillStyle = 'rgba(120,96,66,0.9)';
      ctx.fillRect(-9, -ph * 0.35, 18, 8);
      ctx.fillStyle = 'rgba(52,40,30,0.9)';
      ctx.restore();
    }
    ctx.save();
    ctx.translate(640, 520); ctx.rotate(0.16);
    ctx.fillStyle = 'rgba(74,56,38,0.85)';
    for (let i = 0; i < 9; i++) ctx.fillRect(i * 62, 0, 54, 12);
    ctx.restore();
    // Weed strands waving off the posts.
    ctx.strokeStyle = 'rgba(70,130,90,0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const x = 690 + i * 42, sway = Math.sin(t * 1.8 + i * 1.7) * 10;
      ctx.beginPath();
      ctx.moveTo(x, 640);
      ctx.quadraticCurveTo(x + sway, 560, x - sway, 500 + (i % 3) * 26);
      ctx.stroke();
    }
  } else {
    // Deep channel: rock ledge, rising bubbles, god-rays slanting down.
    ctx.fillStyle = 'rgba(30,44,56,0.95)';
    ctx.beginPath();
    ctx.moveTo(560, h); ctx.lineTo(760, 560); ctx.lineTo(900, 600); ctx.lineTo(1040, 545);
    ctx.lineTo(1280, 620); ctx.lineTo(1280, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    for (const x of [700, 860, 1020]) {
      ctx.beginPath();
      ctx.moveTo(x, surfaceY); ctx.lineTo(x + 60, surfaceY); ctx.lineTo(x + 170, h); ctx.lineTo(x + 40, h);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(220,240,250,0.65)';
    ctx.lineWidth = 1.5;
    const rnd = seeded(31);
    for (let i = 0; i < 26; i++) {
      const bx = 760 + rnd() * 460;
      const by = h - ((t * (14 + rnd() * 22) + rnd() * 400) % 360);
      ctx.beginPath(); ctx.arc(bx + Math.sin(t * 2 + i) * 4, by, 2 + rnd() * 4, 0, 7); ctx.stroke();
    }
  }
  // Lake bed stones along the bottom, every spot.
  const stones = seeded(53);
  ctx.fillStyle = 'rgba(16,34,46,0.8)';
  for (let x = 330; x < 1280; x += 54) {
    const r = 18 + stones() * 30;
    ctx.beginPath();
    ctx.ellipse(x + stones() * 20, h - 6, r, r * 0.42, 0, 3.14, 6.29);
    ctx.fill();
  }
}

// The home dock and the angler. rodAngle/rodBend pose the rod; returns the rod tip.
export function drawDockAndAngler(ctx, t, rodAngle, rodBend) {
  const { dockY, anglerX } = VIEW;
  // Dock planks reaching from the left bank.
  ctx.fillStyle = '#6b4e33';
  ctx.fillRect(0, dockY, 392, 16);
  ctx.fillStyle = '#7d5c3d';
  for (let x = 6; x < 386; x += 48) ctx.fillRect(x, dockY + 2, 42, 12);
  ctx.fillStyle = '#4e3823';
  for (const x of [52, 196, 348]) ctx.fillRect(x, dockY + 16, 16, 150);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, dockY, 392, 3);
  // Tackle box, bucket, coiled spare line.
  ctx.fillStyle = '#b84a32'; ctx.fillRect(96, dockY - 30, 54, 30);
  ctx.fillStyle = '#8f3623'; ctx.fillRect(96, dockY - 38, 54, 10);
  ctx.fillStyle = '#d8d2c2'; ctx.fillRect(116, dockY - 46, 14, 8);
  ctx.fillStyle = '#3d6d8a';
  ctx.beginPath();
  ctx.moveTo(316, dockY - 34); ctx.lineTo(352, dockY - 34); ctx.lineTo(346, dockY); ctx.lineTo(322, dockY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,246,250,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(334, dockY - 34, 18, 5, 0, 0, 7); ctx.stroke();

  const bob = Math.sin(t * 1.7) * 1.6;
  const hipY = dockY - 58 + bob, shoulderY = dockY - 108 + bob;
  // Legs and boots.
  ctx.strokeStyle = '#33414d'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(anglerX - 4, hipY); ctx.lineTo(anglerX - 14, dockY - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(anglerX + 8, hipY); ctx.lineTo(anglerX + 24, dockY - 6); ctx.stroke();
  ctx.fillStyle = '#22303a';
  ctx.fillRect(anglerX - 26, dockY - 9, 26, 9);
  ctx.fillRect(anglerX + 14, dockY - 9, 28, 9);
  // Jacket torso, leaning into the rod.
  ctx.fillStyle = '#2e6d6a';
  ctx.beginPath();
  ctx.moveTo(anglerX - 20, hipY + 8);
  ctx.quadraticCurveTo(anglerX - 24, shoulderY, anglerX - 2, shoulderY - 8);
  ctx.quadraticCurveTo(anglerX + 24, shoulderY - 4, anglerX + 22, hipY + 4);
  ctx.quadraticCurveTo(anglerX, hipY + 14, anglerX - 20, hipY + 8);
  ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.fillRect(anglerX - 20, hipY - 2, 42, 7); // belt of the jacket
  // Head, cap, scarf.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(anglerX + 6, shoulderY - 26, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#b84a32';
  ctx.beginPath(); ctx.arc(anglerX + 6, shoulderY - 30, 18, 3.3, 6.5); ctx.fill();
  ctx.fillRect(anglerX + 14, shoulderY - 36, 26, 6); // cap brim toward the lake
  ctx.fillStyle = '#e8a13c';
  ctx.fillRect(anglerX - 8, shoulderY - 14, 30, 9); // scarf
  ctx.beginPath();
  ctx.moveTo(anglerX - 8, shoulderY - 8);
  ctx.quadraticCurveTo(anglerX - 30, shoulderY + 8 + Math.sin(t * 2.4) * 4, anglerX - 24, shoulderY + 30);
  ctx.lineTo(anglerX - 12, shoulderY + 28);
  ctx.closePath(); ctx.fill();

  // Arms to the rod handle, then the rod itself, bending under load.
  const handX = anglerX + 44, handY = shoulderY + 16;
  ctx.strokeStyle = '#2e6d6a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(anglerX + 12, shoulderY + 4); ctx.quadraticCurveTo(anglerX + 34, shoulderY + 22, handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(anglerX + 2, shoulderY + 10); ctx.quadraticCurveTo(anglerX + 26, shoulderY + 34, handX - 8, handY + 12); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(handX, handY, 7, 0, 7); ctx.fill();

  const rodLen = 248;
  const tipX = handX + Math.cos(rodAngle) * rodLen;
  const tipY = handY + Math.sin(rodAngle) * rodLen + rodBend * 46;
  const midX = handX + Math.cos(rodAngle) * rodLen * 0.55;
  const midY = handY + Math.sin(rodAngle) * rodLen * 0.55 + rodBend * 10;
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(handX - 26, handY + 14); ctx.lineTo(handX + 6, handY - 3); ctx.stroke(); // cork grip
  ctx.strokeStyle = '#2c3e46'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(handX, handY); ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  // Reel under the handle.
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 16, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#33414d';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 16, 4.5, 0, 7); ctx.fill();
  return { tipX, tipY, handX, handY };
}

// Expanding rings where something touched the surface.
export function drawRipples(ctx, ripples) {
  for (const r of ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.55 * (1 - r.age / r.life))})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 6 + r.age * 46, (6 + r.age * 46) * 0.30, 0, 0, 7);
    ctx.stroke();
  }
}

// Droplets thrown by a splash, a jump, or a landed fish.
export function drawDroplets(ctx, drops) {
  ctx.fillStyle = 'rgba(225,243,250,0.9)';
  for (const d of drops) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, 7);
    ctx.fill();
  }
}
