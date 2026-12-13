// main.js — Dawnline's state machine: aim, charge, cast, wait, strike, fight, land, log.
// Spots and hours change what bites; gear changes the cast; the fight is read, not mashed.

import { SPOTS, PHASES, SPECIES, pickSpecies, rollCatch } from './species.js';
import { freshGear, gearStats, nextTier } from './gear.js';
import { VIEW, drawSkyAndLake, drawDockAndAngler, drawRipples, drawDroplets } from './water.js';
import { drawFish } from './fishArt.js';
import { SWEET_WATER, planCast, castPointAt, landingQuality, planBite } from './casting.js';
import { startFight, tickFight } from './fight.js';
import { drawHud, drawSpotTabs, drawHint, drawPowerMeter, drawTensionMeter,
         drawCatchCard, drawLogShop, drawTitle, drawDaySummary, TAB_RECTS, SHOP_RECTS } from './panels.js';
import { wakeAudio, setMuted, sfx } from './audio.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const demoScene = params.get('scene'); // screenshot staging: fight | bite | catch | shop

const state = {
  mode: 'title',           // title | aim | charging | flying | waiting | bite | fight | landed | lost | dayend
  spot: 'reeds',
  phaseIdx: 0,
  day: 1,
  castsPerDay: 12,
  castsLeft: 12,
  coins: 25,
  caughtTotal: 0,
  earnedTotal: 0,
  caughtToday: [],
  earnedToday: 0,
  log: [],
  gear: freshGear(),
  shopOpen: false,
  muted: false,
  aimLift: 0,
  power: 0,
  powerDir: 1,
  cast: null,              // planCast result while flying
  castT: 0,
  bobber: null,            // { x, y, quality }
  bitePlan: null,
  waitT: 0,
  nibbleFlash: 0,
  fight: null,
  hooked: null,            // rollCatch result for the fish on the line
  landedInfo: null,
  lostText: '',
  lostT: 0,
  message: '',
  holding: false,
  ripples: [],
  droplets: [],
  ambient: [],
  t: 0,
};

// Ambient fish drift under the surface so the lake always feels inhabited.
for (let i = 0; i < 7; i++) {
  state.ambient.push({
    species: SPECIES[i % SPECIES.length],
    x: 480 + Math.random() * 720,
    y: 430 + Math.random() * 220,
    dir: Math.random() < 0.5 ? -1 : 1,
    speed: 14 + Math.random() * 26,
    size: 70 + Math.random() * 90,
  });
}

function stats() { return gearStats(state.gear); }
function phase() { return PHASES[state.phaseIdx]; }
function spotName(id) { return SPOTS.find((s) => s.id === id).name; }

function splash(x, y, count, power = 1) {
  state.ripples.push({ x, y, age: 0, life: 1.4 });
  for (let i = 0; i < count; i++) {
    state.droplets.push({
      x, y, r: 1.5 + Math.random() * 3,
      vx: (Math.random() - 0.5) * 190 * power,
      vy: -(60 + Math.random() * 190) * power,
    });
  }
}

function beginCharge() {
  if (state.mode !== 'aim' || state.shopOpen) return;
  state.mode = 'charging';
  state.power = 0;
  state.powerDir = 1;
}

function releaseCast(tip) {
  if (state.mode !== 'charging') return;
  const power = Math.max(0.08, state.power);
  state.cast = planCast(power, state.aimLift, stats(), tip.tipX, tip.tipY);
  state.castT = 0;
  state.mode = 'flying';
  sfx.castWhoosh();
}

function landBobber() {
  const { landX, landY } = state.cast;
  const quality = landingQuality(landX, state.spot, stats());
  state.bobber = { x: landX, y: landY, quality };
  state.bitePlan = planBite(Math.random, stats(), quality);
  state.waitT = 0;
  state.mode = 'waiting';
  state.castsLeft -= 1;
  splash(landX, landY, 16, 0.8);
  sfx.splash(false);
  state.message = quality > 0.92 ? 'Perfect — right in the sweet water…' : 'The bobber settles. Watch it…';
}

function strike() {
  if (state.mode === 'bite') {
    const species = pickSpecies(Math.random, state.spot, phase().id, stats().lureTier);
    state.hooked = rollCatch(Math.random, species);
    const metres = Math.max(4, (state.bobber.x - 430) / 27);
    state.fight = startFight(species, state.hooked.weightKg, metres);
    state.mode = 'fight';
    splash(state.bobber.x, state.bobber.y, 26, 1.2);
    sfx.strike();
    sfx.splash(true);
  } else if (state.mode === 'waiting') {
    loseFish('Too soon — you struck at a nibble and scared it off.');
  }
}

function loseFish(text) {
  state.mode = 'lost';
  state.lostText = text;
  state.lostT = 0;
  state.fight = null;
  state.bobber = null;
}

function landFish() {
  const c = state.hooked;
  state.coins += c.coins;
  state.caughtTotal += 1;
  state.earnedTotal += c.coins;
  state.earnedToday += c.coins;
  const entry = { ...c, spotName: spotName(state.spot), phaseName: phase().name, day: state.day };
  state.caughtToday.push(entry);
  state.log.push(entry);
  state.landedInfo = { ...c, count: state.caughtTotal, dayWorth: state.earnedToday, age: 0 };
  state.mode = 'landed';
  state.fight = null;
  state.bobber = null;
  splash(430, VIEW.surfaceY + 60, 34, 1.3);
  sfx.landed();
  sfx.coin();
}

function nextCastOrDayEnd() {
  state.landedInfo = null;
  const used = state.castsPerDay - state.castsLeft;
  state.phaseIdx = Math.min(PHASES.length - 1, Math.floor(used / 3));
  state.mode = state.castsLeft <= 0 ? 'dayend' : 'aim';
  if (state.mode === 'aim') state.message = 'Choose a spot, then hold SPACE to cast.';
}

function newDay() {
  state.day += 1;
  state.castsLeft = state.castsPerDay;
  state.caughtToday = [];
  state.earnedToday = 0;
  state.phaseIdx = 0;
  state.mode = 'aim';
  state.message = 'First light again. The lake has forgotten yesterday.';
  sfx.dawnBird();
}

function buyGear(lineId) {
  const next = nextTier(lineId, state.gear);
  if (!next) return;
  if (state.coins < next.cost) { sfx.denied(); return; }
  state.coins -= next.cost;
  state.gear[lineId] = next.tier;
  sfx.buy();
}

// ---- per-mode updates -------------------------------------------------------

function update(dt) {
  state.t += dt;
  const t = state.t;
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter((r) => r.age < r.life);
  for (const d of state.droplets) {
    d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 620 * dt;
  }
  state.droplets = state.droplets.filter((d) => d.y < VIEW.h);
  for (const a of state.ambient) {
    a.x += a.dir * a.speed * dt;
    if (a.x > 1230) a.dir = -1;
    if (a.x < 450) a.dir = 1;
    a.y += Math.sin(t * 0.9 + a.x * 0.01) * 6 * dt;
  }
  if (demoScene) return; // staged scenes hold their pose while the water lives

  if (state.mode === 'charging') {
    state.power += state.powerDir * dt * 0.85 * stats().aimSteady;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.mode === 'flying') {
    state.castT += dt / state.cast.flightTime;
    if (state.castT >= 1) landBobber();
  } else if (state.mode === 'waiting') {
    state.waitT += dt;
    const plan = state.bitePlan;
    if (plan.nibbles.length && state.waitT >= plan.nibbles[0]) {
      plan.nibbles.shift();
      state.nibbleFlash = 0.35;
      splash(state.bobber.x, state.bobber.y, 3, 0.35);
      sfx.nibble();
    }
    state.nibbleFlash = Math.max(0, state.nibbleFlash - dt);
    if (state.waitT >= plan.biteAt) {
      state.mode = 'bite';
      state.waitT = 0;
      splash(state.bobber.x, state.bobber.y, 18, 0.9);
      sfx.bite();
    }
  } else if (state.mode === 'bite') {
    state.waitT += dt;
    if (state.waitT > state.bitePlan.strikeWindow) {
      loseFish('The bobber resurfaces. It spat the hook — strike faster next time.');
    }
  } else if (state.mode === 'fight') {
    const outcome = tickFight(state.fight, dt, state.holding, stats());
    if (state.holding && Math.random() < dt * 9) sfx.reelClick();
    if (state.fight.surgeLeft > 0 && Math.random() < dt * 2.2) {
      splash(state.fight.fishX, VIEW.surfaceY + 30, 12, 1);
      sfx.splash(true);
    }
    if (outcome === 'landed') landFish();
    else if (outcome === 'snapped') { sfx.snap(); loseFish('SNAP — the line parted. Ease off when it surges.'); }
    else if (outcome === 'shook') loseFish('Too much slack — it shook the hook free.');
  } else if (state.mode === 'landed') {
    if (state.landedInfo) state.landedInfo.age += dt;
  } else if (state.mode === 'lost') {
    state.lostT += dt;
    if (state.lostT > 1.9) nextCastOrDayEnd();
  }
}

// ---- drawing ----------------------------------------------------------------

function rodPose() {
  switch (state.mode) {
    case 'charging': return { angle: -0.62 - state.power * 0.55, bend: state.power * 0.25 };
    case 'flying': return { angle: -0.35 + state.castT * 0.3, bend: 0.1 };
    case 'waiting': case 'bite': return { angle: -0.52, bend: state.mode === 'bite' ? 0.55 : 0.16 };
    case 'fight': return { angle: -0.72, bend: 0.35 + state.fight.tension * 0.85 };
    case 'landed': return { angle: -0.95, bend: 0.3 };
    default: return { angle: -0.58 + state.aimLift * -0.12, bend: 0.08 };
  }
}

function drawLine(tip, toX, toY, tension) {
  const sag = (1 - tension) * 90;
  ctx.strokeStyle = 'rgba(240,248,252,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + toX) / 2, (tip.tipY + toY) / 2 + sag, toX, toY);
  ctx.stroke();
}

function drawBobber(x, y, plunge) {
  ctx.save();
  ctx.translate(x, y + plunge);
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8432f';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(-1.6, -24, 3.2, 15);
  ctx.fillStyle = '#f6c177';
  ctx.beginPath(); ctx.arc(0, -26, 4, 0, 7); ctx.fill();
  ctx.restore();
}

function draw() {
  const t = state.t;
  drawSkyAndLake(ctx, phase().id, state.spot, t);
  for (const a of state.ambient) {
    drawFish(ctx, a.species, a.x, a.y, a.size, a.dir, t, { silhouette: 0.60, alpha: 0.62 });
  }
  const pose = rodPose();
  const tip = drawDockAndAngler(ctx, t, pose.angle, pose.bend);

  if (state.mode === 'flying' && state.cast) {
    const p = castPointAt(state.cast, Math.min(1, state.castT));
    drawLine(tip, p.x, p.y, 0.25);
    drawBobber(p.x, p.y, 0);
  } else if ((state.mode === 'waiting' || state.mode === 'bite') && state.bobber) {
    const bob = Math.sin(t * 2.6) * 3;
    const nibbleDip = state.nibbleFlash > 0 ? 7 : 0;
    const plunge = state.mode === 'bite' ? 20 + Math.sin(t * 18) * 3 : bob + nibbleDip;
    drawLine(tip, state.bobber.x, state.bobber.y + plunge - 8, state.mode === 'bite' ? 0.85 : 0.3);
    drawBobber(state.bobber.x, state.bobber.y, plunge);
    // The interested fish, nosing up under the bobber.
    const curious = SPECIES.find((s) => s.id === (state.spot === 'deep' ? 'pike' : state.spot === 'dock' ? 'catfish' : 'sunperch'));
    drawFish(ctx, curious, state.bobber.x - 66, state.bobber.y + 74 + Math.sin(t * 2) * 5,
      150, 1, t, { silhouette: state.mode === 'bite' ? 0.18 : 0.5, tilt: -0.22 });
    if (state.nibbleFlash > 0 && state.mode === 'waiting') {
      ctx.fillStyle = '#f6c177';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('…nibble…', state.bobber.x, state.bobber.y - 56);
    }
    if (state.mode === 'bite') {
      const ring = 26 + Math.sin(t * 10) * 7;
      ctx.strokeStyle = '#ff7a59';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(state.bobber.x, state.bobber.y + plunge, ring, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ffdf6b';
      ctx.font = 'bold 52px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(10,28,40,0.85)';
      ctx.lineWidth = 7;
      ctx.strokeText('STRIKE!', state.bobber.x, state.bobber.y - 74);
      ctx.fillText('STRIKE!', state.bobber.x, state.bobber.y - 74);
    }
  } else if (state.mode === 'fight' && state.fight) {
    const f = state.fight;
    f.fishX = 438 + f.distance * 27 + (f.surgeLeft > 0 ? Math.sin(t * 16) * 14 * f.surgeDir : Math.sin(t * 2.2) * 8);
    const depthY = 468 + Math.sin(t * 1.8) * 26 - (f.surgeLeft > 0 ? 52 : 0) - f.tension * 30;
    f.fishY = Math.max(VIEW.surfaceY + 44, depthY);
    const size = Math.min(300, 130 + state.hooked.lengthCm * 1.55);
    drawLine(tip, f.fishX + size * 0.42, f.fishY - 6, 0.35 + f.tension * 0.65);
    drawFish(ctx, f.species, f.fishX, f.fishY, size, -1, t * 1.7,
      { tilt: f.surgeLeft > 0 ? -0.3 : 0.1, silhouette: 0.08 });
    if (f.warnLeft > 0) {
      ctx.fillStyle = '#ffdf6b';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(10,28,40,0.85)';
      ctx.lineWidth = 6;
      ctx.strokeText('⚠ surge coming — ease off!', f.fishX, f.fishY - size * 0.34 - 26);
      ctx.fillText('⚠ surge coming — ease off!', f.fishX, f.fishY - size * 0.34 - 26);
    }
    // Spray where the line cuts the surface.
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse((tip.tipX + f.fishX) / 2 + 90, VIEW.surfaceY + 16, 30 + f.tension * 26, 8, 0, 0, 7);
    ctx.stroke();
  } else if (state.mode === 'landed' && state.landedInfo) {
    drawFish(ctx, state.landedInfo.species, 438, 420 + Math.sin(t * 4) * 8,
      Math.min(260, 120 + state.landedInfo.lengthCm * 1.4), -1, t * 2, { tilt: -0.5 });
  }

  drawRipples(ctx, state.ripples);
  drawDroplets(ctx, state.droplets);
  drawHud(ctx, state);
  drawSpotTabs(ctx, state);

  if (state.mode === 'charging') drawPowerMeter(ctx, state.power, SWEET_WATER[state.spot]);
  if (state.mode === 'fight' && state.fight) drawTensionMeter(ctx, state.fight, stats(), state.holding);
  if (state.mode === 'landed' && state.landedInfo) drawCatchCard(ctx, state.landedInfo, t);
  if (state.mode === 'dayend') drawDaySummary(ctx, state);
  if (state.shopOpen) drawLogShop(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, t);

  const hints = {
    aim: ['Hold SPACE or mouse to charge your cast — release into the sweet water',
          '1/2/3 spots · ↑/↓ aim · L log & shop · M sound'],
    charging: ['Release in the green sweet water…', ''],
    flying: ['Away it goes…', ''],
    waiting: [state.message || 'Watch the bobber…', 'Nibbles lie. Strike only on the plunge.'],
    bite: ['STRIKE! Press SPACE or click NOW!', ''],
    fight: ['', ''],
    landed: ['', ''],
    lost: [state.lostText, ''],
    dayend: ['', ''],
    title: ['', ''],
  };
  const hint = hints[state.mode];
  if (hint && hint[0] && !state.shopOpen) drawHint(ctx, hint[0], hint[1]);
}

// ---- input ------------------------------------------------------------------

function pressAction() {
  wakeAudio();
  if (state.shopOpen) return;
  if (state.mode === 'title') { state.mode = 'aim'; state.message = ''; sfx.dawnBird(); return; }
  if (state.mode === 'dayend') { newDay(); return; }
  if (state.mode === 'landed') { nextCastOrDayEnd(); return; }
  if (state.mode === 'aim') beginCharge();
  else if (state.mode === 'waiting' || state.mode === 'bite') strike();
}

function releaseAction() {
  if (state.mode === 'charging') {
    const pose = rodPose();
    const tip = drawDockTipOnly(pose);
    releaseCast(tip);
  }
}

// Rod tip without redrawing the dock (same maths as water.js).
function drawDockTipOnly(pose) {
  const handX = VIEW.anglerX + 44, handY = VIEW.dockY - 92;
  return {
    tipX: handX + Math.cos(pose.angle) * 248,
    tipY: handY + Math.sin(pose.angle) * 248 + pose.bend * 46,
  };
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    e.preventDefault();
    state.holding = true;
    pressAction();
  } else if (key === 'l' || key === 'tab') {
    e.preventDefault();
    wakeAudio();
    state.shopOpen = !state.shopOpen;
  } else if (key === 'escape') {
    state.shopOpen = false;
  } else if (key === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
  } else if (['1', '2', '3'].includes(key) && (state.mode === 'aim' || state.mode === 'title')) {
    state.spot = SPOTS[Number(key) - 1].id;
  } else if (key === 'arrowup' || key === 'w') {
    state.aimLift = Math.min(1, state.aimLift + 0.25);
  } else if (key === 'arrowdown' || key === 's') {
    state.aimLift = Math.max(-1, state.aimLift - 0.25);
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    state.holding = false;
    releaseAction();
  }
});

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (VIEW.w / rect.width),
    y: (e.clientY - rect.top) * (VIEW.h / rect.height),
  };
}
canvas.addEventListener('pointerdown', (e) => {
  wakeAudio();
  const p = canvasPoint(e);
  if (state.shopOpen) {
    for (const r of SHOP_RECTS) {
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) buyGear(r.line);
    }
    return;
  }
  if (p.x >= 1036 && p.x <= 1266 && p.y >= 78 && p.y <= 130) { state.shopOpen = true; return; }
  for (const r of TAB_RECTS) {
    if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h
        && (state.mode === 'aim' || state.mode === 'title')) {
      state.spot = r.spot;
      return;
    }
  }
  state.holding = true;
  pressAction();
});
canvas.addEventListener('pointerup', () => {
  state.holding = false;
  releaseAction();
});
canvas.addEventListener('pointermove', (e) => {
  const p = canvasPoint(e);
  state.aimLift = Math.max(-1, Math.min(1, (430 - p.y) / 260));
});

// ---- screenshot staging: real game states, posed for the camera -------------

function stageDemo(scene) {
  const byId = (id) => SPECIES.find((s) => s.id === id);
  state.mode = 'aim';
  state.day = 2;
  state.coins = 186;
  state.caughtTotal = 7;
  state.earnedTotal = 412;
  state.earnedToday = 164;
  state.castsLeft = 6;
  state.gear = { rod: 1, lure: 1, line: 1 };
  const demoLog = [
    { species: byId('sunperch'), weightKg: 0.62, lengthCm: 24, coins: 14, trophy: false, spotName: 'Reed Shallows', phaseName: 'First Light' },
    { species: byId('carp'), weightKg: 2.41, lengthCm: 47, coins: 43, trophy: false, spotName: 'Sunken Dock', phaseName: 'Morning' },
    { species: byId('koi'), weightKg: 1.88, lengthCm: 44, coins: 120, trophy: true, spotName: 'Reed Shallows', phaseName: 'Golden Hour' },
    { species: byId('catfish'), weightKg: 3.15, lengthCm: 61, coins: 63, trophy: false, spotName: 'Sunken Dock', phaseName: 'Last Light' },
    { species: byId('pike'), weightKg: 4.02, lengthCm: 79, coins: 121, trophy: false, spotName: 'Deep Channel', phaseName: 'First Light' },
  ];
  state.log = demoLog;
  state.caughtToday = demoLog.slice(2);
  if (scene === 'fight') {
    state.spot = 'deep';
    state.phaseIdx = 0;
    state.hooked = { species: byId('pike'), weightKg: 4.02, lengthCm: 79, coins: 121, trophy: false };
    state.fight = startFight(byId('pike'), 4.02, 14.5);
    state.fight.tension = 0.58;
    state.fight.warnLeft = 0.4;
    state.mode = 'fight';
    state.holding = true;
    splash(830, VIEW.surfaceY + 24, 22, 1.1);
  } else if (scene === 'bite') {
    state.spot = 'reeds';
    state.phaseIdx = 3;
    state.bobber = { x: 905, y: VIEW.surfaceY + 34, quality: 1 };
    state.mode = 'bite';
    splash(905, VIEW.surfaceY + 34, 18, 0.9);
  } else if (scene === 'catch') {
    state.spot = 'reeds';
    state.phaseIdx = 3;
    state.landedInfo = { species: byId('koi'), weightKg: 1.88, lengthCm: 44, coins: 120,
      trophy: true, count: 8, dayWorth: 284, age: 1 };
    state.mode = 'landed';
  } else if (scene === 'shop') {
    state.spot = 'dock';
    state.phaseIdx = 4;
    state.shopOpen = true;
  }
  state.t = 2.4;
}
if (demoScene) stageDemo(demoScene);

// ---- main loop ---------------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
