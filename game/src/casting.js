// casting.js — the cast: aim, charge, flight of the bobber, and the wait for a bite.
// A good cast lands in the spot's sweet water; distance is read, not mashed.

import { VIEW } from './water.js';

// Where each spot's sweet water sits, as a fraction of the castable lake.
export const SWEET_WATER = { reeds: [0.62, 0.9], dock: [0.45, 0.78], deep: [0.72, 1.0] };

export function castRange(stats) {
  return { minX: 470, maxX: 470 + 730 * stats.castReach };
}

// Power 0..1 and aim lift -1..1 become a landing point and a flight arc.
export function planCast(power, aimLift, stats, fromX, fromY) {
  const { minX, maxX } = castRange(stats);
  const landX = minX + (maxX - minX) * Math.pow(power, 0.92);
  const landY = VIEW.surfaceY + 6 + power * 46; // farther casts land lower on the surface plane
  const peakY = Math.min(fromY, landY) - 120 - power * 170 + aimLift * -40;
  return { fromX, fromY, landX, landY, peakY, flightTime: 0.75 + power * 0.65 };
}

export function castPointAt(plan, k) {
  const x = plan.fromX + (plan.landX - plan.fromX) * k;
  const baseY = plan.fromY + (plan.landY - plan.fromY) * k;
  const arc = Math.sin(k * Math.PI) * (baseY - plan.peakY);
  return { x, y: baseY - arc };
}

// How well the bobber landed: 1 in the sweet water, fading outside it.
export function landingQuality(landX, spotId, stats) {
  const { minX, maxX } = castRange(stats);
  const frac = (landX - minX) / (maxX - minX);
  const [lo, hi] = SWEET_WATER[spotId];
  if (frac >= lo && frac <= hi) return 1;
  const outside = frac < lo ? lo - frac : frac - hi;
  return Math.max(0.25, 1 - outside * 2.4);
}

// The wait: nibbles telegraph, then a real bite opens a short strike window.
export function planBite(rng, stats, quality) {
  const base = (2.6 + rng() * 3.6) * stats.biteWait / (0.55 + quality * 0.7);
  const nibbles = [];
  let at = base * (0.3 + rng() * 0.25);
  while (at < base - 0.7 && nibbles.length < 3) {
    nibbles.push(at);
    at += 0.8 + rng() * 1.1;
  }
  return { biteAt: base, nibbles, strikeWindow: 0.85 };
}
