// panels.js — everything the angler reads: HUD, meters, catch card, log and tackle shop.
// Panels hug the edges and open over the sky, so the water stays the picture.

import { SPOTS, PHASES, RARITY_STYLE, spotHint } from './species.js';
import { GEAR_LINES, nextTier } from './gear.js';
import { drawFish } from './fishArt.js';
import { safeBand, fightMood } from './fight.js';

const INK = '#f2f7f4';
const DIM = '#b9cfd6';
const GOLD = '#f6c177';

function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.fillStyle = `rgba(10,28,40,${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,193,119,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, state) {
  panel(ctx, 14, 12, 1252, 56, 0.72);
  text(ctx, 'DAWNLINE', 34, 34, 25, GOLD);
  text(ctx, 'Mirror Lake', 34, 56, 14, DIM, 'left', 'italic');
  const phase = PHASES[state.phaseIdx];
  text(ctx, `Day ${state.day}`, 250, 40, 22);
  text(ctx, `${phase.clock} · ${phase.name}`, 340, 40, 20, DIM);
  // Sun arc showing where the day stands.
  ctx.strokeStyle = 'rgba(246,193,119,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(590, 58, 34, Math.PI, 0); ctx.stroke();
  const sunA = Math.PI - (state.phaseIdx / (PHASES.length - 1)) * Math.PI;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(590 + Math.cos(sunA) * 34, 58 - Math.sin(sunA) * 34, 6, 0, 7);
  ctx.fill();
  text(ctx, `🪙 ${state.coins}`, 700, 40, 23, GOLD);
  text(ctx, `🐟 Caught ${state.caughtTotal}  (today ${state.caughtToday.length})`, 820, 40, 20);
  text(ctx, `Today's worth ${state.earnedToday} coins`, 820, 60, 14, DIM, 'left', 'normal');
  // Casts left as pips.
  for (let i = 0; i < state.castsPerDay; i++) {
    ctx.fillStyle = i < state.castsLeft ? GOLD : 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.arc(1096 + i * 10, 32, 4, 0, 7); ctx.fill();
  }
  text(ctx, 'casts left', 1096, 54, 12, DIM);
  text(ctx, state.muted ? '🔇 M' : '🔊 M', 1246, 40, 16, DIM, 'right');
}

export const TAB_RECTS = SPOTS.map((s, i) => ({ spot: s.id, x: 14 + i * 252, y: 78, w: 240, h: 52 }));

export function drawSpotTabs(ctx, state) {
  const phase = PHASES[state.phaseIdx];
  for (const r of TAB_RECTS) {
    const spot = SPOTS.find((s) => s.id === r.spot);
    const active = state.spot === r.spot;
    panel(ctx, r.x, r.y, r.w, r.h, active ? 0.92 : 0.55);
    if (active) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke(); }
    text(ctx, `${spot.key} · ${spot.name}`, r.x + 14, r.y + 17, 18, active ? GOLD : INK);
    text(ctx, `${spot.depth} — ${spotHint(r.spot, phase.id)}`, r.x + 14, r.y + 38, 13.5, DIM, 'left', 'normal');
  }
  panel(ctx, 1036, 78, 230, 52, 0.72);
  text(ctx, '📖 Log & Shop  [L]', 1151, 104, 19, INK, 'center');
}

export function drawHint(ctx, message, sub = '') {
  panel(ctx, 290, 656, 700, sub ? 54 : 42, 0.78);
  text(ctx, message, 640, sub ? 674 : 677, 21, INK, 'center');
  if (sub) text(ctx, sub, 640, 696, 14.5, DIM, 'center', 'normal');
}

export function drawPowerMeter(ctx, power, sweet) {
  const x = 1010, y = 210, w = 34, h = 330;
  panel(ctx, x - 52, y - 44, 150, h + 92, 0.8);
  text(ctx, 'CAST', x + w / 2, y - 24, 18, GOLD, 'center');
  // Sweet-water band on the power bar.
  ctx.fillStyle = 'rgba(110,220,150,0.85)';
  ctx.fillRect(x, y + h * (1 - sweet[1]), w, h * (sweet[1] - sweet[0]));
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x, y, w, h);
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, '#7fc4d8'); grad.addColorStop(0.7, '#f6c177'); grad.addColorStop(1, '#ff7a59');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y + h * (1 - power), w, h * power);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.strokeRect(x, y, w, h);
  text(ctx, 'sweet water', x + w / 2, y + h + 22, 13.5, '#9fe8b4', 'center', 'normal');
  text(ctx, 'release!', x + w / 2, y + h + 42, 14, DIM, 'center', 'italic');
}

export function drawTensionMeter(ctx, fight, stats, reeling) {
  const x = 330, y = 596, w = 620, h = 30;
  const band = safeBand(stats);
  panel(ctx, x - 18, y - 52, w + 36, 104, 0.85);
  text(ctx, `${fight.species.name} on the line — ${fight.distance.toFixed(1)} m out`, x, y - 32, 20, GOLD);
  text(ctx, fightMood(fight), x + w, y - 32, 18, fight.surgeLeft > 0 ? '#ff9a76' : INK, 'right');
  // Track: slack blue, safe green, danger red.
  ctx.fillStyle = '#3d7d96'; ctx.fillRect(x, y, w * band.lo, h);
  ctx.fillStyle = '#57b96e'; ctx.fillRect(x + w * band.lo, y, w * (band.hi - band.lo), h);
  ctx.fillStyle = '#c94f38'; ctx.fillRect(x + w * band.hi, y, w * (1 - band.hi), h);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x, y, w, 8);
  // Needle.
  const nx = x + w * fight.tension;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 20); ctx.lineTo(nx + 9, y - 20);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y - 4, 5, h + 8);
  text(ctx, 'slack', x + 4, y + h + 16, 13, DIM);
  text(ctx, 'KEEP THE NEEDLE IN THE GREEN', x + w / 2, y + h + 16, 14, '#9fe8b4', 'center');
  text(ctx, 'snap', x + w - 4, y + h + 16, 13, '#ff9a76', 'right');
  if (reeling) text(ctx, 'REELING…', x + w / 2, y + h / 2, 15, '#0b1c2c', 'center');
}

// The landed fish, big and counted: this card is the catch landing with weight.
export function drawCatchCard(ctx, info, t) {
  const { species, weightKg, lengthCm, coins, trophy, count, dayWorth } = info;
  const x = 330, y = 128, w = 620, h = 400;
  const pop = Math.min(1, info.age * 3);
  ctx.save();
  ctx.translate(640, y + h / 2);
  ctx.scale(0.92 + pop * 0.08, 0.92 + pop * 0.08);
  ctx.translate(-640, -(y + h / 2));
  panel(ctx, x, y, w, h, 0.94);
  const rare = RARITY_STYLE[species.rarity];
  text(ctx, trophy ? '★ TROPHY CATCH ★' : 'LANDED!', 640, y + 40, 30, GOLD, 'center');
  drawFish(ctx, species, 640, y + 158, Math.min(430, 190 + lengthCm * 1.7), 1, t, { tilt: Math.sin(t * 3) * 0.05 });
  text(ctx, species.name, 640, y + 252, 36, INK, 'center');
  text(ctx, `${species.latin} · ${rare.label}`, 640, y + 284, 17, rare.color, 'center', 'italic');
  text(ctx, `${weightKg.toFixed(2)} kg   ·   ${Math.round(lengthCm)} cm   ·   🪙 ${coins} coins`, 640, y + 322, 24, GOLD, 'center');
  text(ctx, `Catch #${count} counted in the log · today's worth now ${dayWorth} coins`, 640, y + 352, 16, DIM, 'center', 'normal');
  text(ctx, 'press SPACE to cast again', 640, y + 380, 15, INK, 'center', 'italic');
  ctx.restore();
}

export const SHOP_RECTS = GEAR_LINES.map((g, i) => ({ line: g.id, x: 716, y: 280 + i * 118, w: 300, h: 44 }));

// Log on the left (what the day was worth), tackle shop on the right (what it buys).
export function drawLogShop(ctx, state) {
  const x = 150, y = 96, w = 980, h = 540;
  panel(ctx, x, y, w, h, 0.95);
  text(ctx, `📖 Catch Log — Day ${state.day}`, x + 34, y + 42, 28, GOLD);
  text(ctx, `Today: ${state.caughtToday.length} fish · ${state.earnedToday} coins   |   All days: ${state.caughtTotal} fish · ${state.earnedTotal} coins earned`, x + 34, y + 76, 17, DIM, 'left', 'normal');
  if (state.log.length === 0) {
    text(ctx, 'No fish yet. The lake is waiting — hold SPACE to cast.', x + 34, y + 140, 18, DIM, 'left', 'italic');
  }
  state.log.slice(-9).reverse().forEach((entry, i) => {
    const ly = y + 118 + i * 42;
    drawFish(ctx, entry.species, x + 96, ly, 84, 1, 1.2, {});
    text(ctx, `${entry.species.name}${entry.trophy ? ' ★' : ''}`, x + 140, ly - 8, 18);
    text(ctx, `${entry.weightKg.toFixed(2)} kg · ${Math.round(entry.lengthCm)} cm · ${entry.spotName} · ${entry.phaseName}`, x + 140, ly + 14, 13.5, DIM, 'left', 'normal');
    text(ctx, `🪙 ${entry.coins}`, x + 520, ly, 19, GOLD, 'right');
  });

  const sx = 716;
  text(ctx, '🎣 Tackle Shop', sx, y + 42, 28, GOLD);
  text(ctx, `You hold 🪙 ${state.coins} coins`, sx, y + 76, 17, DIM, 'left', 'normal');
  GEAR_LINES.forEach((line, i) => {
    const tier = state.gear[line.id];
    const gy = y + 118 + i * 118;
    text(ctx, `${line.name}: ${line.tiers[tier].name}`, sx, gy, 19);
    text(ctx, line.tiers[tier].note, sx, gy + 24, 13.5, DIM, 'left', 'normal');
    // Tier pips.
    for (let p = 0; p < line.tiers.length; p++) {
      ctx.fillStyle = p <= tier ? GOLD : 'rgba(255,255,255,0.2)';
      ctx.beginPath(); ctx.arc(sx + 8 + p * 20, gy + 48, 6, 0, 7); ctx.fill();
    }
    const next = nextTier(line.id, state.gear);
    const r = SHOP_RECTS[i];
    if (next) {
      const afford = state.coins >= next.cost;
      ctx.fillStyle = afford ? 'rgba(87,185,110,0.85)' : 'rgba(120,130,140,0.5)';
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill();
      text(ctx, `Buy ${next.name} — 🪙 ${next.cost}`, r.x + r.w / 2, r.y + r.h / 2, 17, '#0b1c2c', 'center');
    } else {
      text(ctx, 'Best in the shop ✓', sx + 110, gy + 48, 15, '#9fe8b4', 'left', 'italic');
    }
  });
  text(ctx, 'Gear changes the cast: rods reach farther, lures draw rarer fish, line widens the green.', x + w / 2, y + h - 26, 15, DIM, 'center', 'italic');
  text(ctx, '[L] close', x + w - 34, y + 42, 16, DIM, 'right');
}

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(8,22,34,0.42)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'DAWNLINE', 640, 196, 92, GOLD, 'center');
  text(ctx, 'Mirror Lake Fishing', 640, 258, 34, INK, 'center', 'italic');
  text(ctx, 'Read the water. Time the strike. Keep the needle in the green.', 640, 316, 21, DIM, 'center', 'normal');
  const lines = [
    '1 / 2 / 3 — choose your spot: reeds, sunken dock, deep channel',
    'Hold SPACE (or mouse) to charge the cast, release into the sweet water',
    'Wait for the plunge, then STRIKE — nibbles are liars',
    'Hold to reel, ease off when the fish surges, land it and count it',
    'Sell the day in the log, buy better gear, chase the Old King at dusk',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 372 + i * 34, 19, INK, 'center', 'normal'));
  const pulse = 0.75 + Math.sin(t * 3) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, '— press SPACE or click to fish —', 640, 590, 26, GOLD, 'center');
  ctx.globalAlpha = 1;
}

export function drawDaySummary(ctx, state) {
  const x = 340, y = 150, w = 600, h = 380;
  panel(ctx, x, y, w, h, 0.95);
  text(ctx, `🌅 Day ${state.day} on Mirror Lake`, 640, y + 52, 32, GOLD, 'center');
  const best = state.caughtToday.reduce((a, b) => (!a || b.coins > a.coins ? b : a), null);
  text(ctx, `${state.caughtToday.length} fish counted · ${state.earnedToday} coins earned`, 640, y + 110, 23, INK, 'center');
  if (best) {
    drawFish(ctx, best.species, 640, y + 190, 300, 1, 1.4, {});
    text(ctx, `Best of the day: ${best.species.name}, ${best.weightKg.toFixed(2)} kg (🪙 ${best.coins})`, 640, y + 262, 19, DIM, 'center', 'normal');
  } else {
    text(ctx, 'The lake kept its secrets today.', 640, y + 200, 20, DIM, 'center', 'italic');
  }
  text(ctx, `Purse: 🪙 ${state.coins} · lifetime ${state.caughtTotal} fish`, 640, y + 306, 19, GOLD, 'center');
  text(ctx, 'press SPACE for first light tomorrow', 640, y + 348, 17, INK, 'center', 'italic');
}
