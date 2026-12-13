// fight.js — the fight on the line: read the fish, hold to reel, ease off on the surge.
// Tension lives in a band: too hot snaps the line, too slack lets the hook shake free.

export function startFight(species, weightKg, startDistance) {
  return {
    species,
    distance: startDistance,      // metres of line still out
    startDistance,
    tension: 0.42,                // 0 slack .. 1 snapping
    strain: 0,                    // seconds spent in the red
    slack: 0,                     // seconds spent too loose
    surgeIn: 1.6 + Math.random() * 1.6,
    surgeLeft: 0,                 // >0 while the fish lunges
    warnLeft: 0,                  // telegraph before a lunge: the tail beats hard
    surgeDir: 1,
    fishX: 0, fishY: 0,          // filled by main.js for drawing
    jumps: 0,
    elapsed: 0,
  };
}

// Advance one tick. reeling = player holds. Returns 'landed' | 'snapped' | 'shook' | null.
export function tickFight(fight, dt, reeling, stats) {
  const s = fight.species;
  fight.elapsed += dt;

  // Surge rhythm: warn (read it), lunge (ease off), settle (reel).
  if (fight.surgeLeft > 0) {
    fight.surgeLeft -= dt;
  } else if (fight.warnLeft > 0) {
    fight.warnLeft -= dt;
    if (fight.warnLeft <= 0) {
      fight.surgeLeft = 0.75 + s.surge * 0.9;
      fight.surgeDir = Math.random() < 0.5 ? -1 : 1;
    }
  } else {
    fight.surgeIn -= dt * (0.7 + s.surge * 1.6);
    if (fight.surgeIn <= 0) {
      fight.warnLeft = 0.55;
      fight.surgeIn = 2.0 + Math.random() * 2.2;
    }
  }
  const surging = fight.surgeLeft > 0;

  // Tension: reeling and surges load the line, easing and distance unload it.
  const load = (reeling ? 0.34 : -0.30)
    + (surging ? (0.30 + s.fight * 0.035) * stats.surgeSoftness : 0)
    + (fight.warnLeft > 0 ? 0.06 : 0)
    - 0.045; // water drag always bleeds a little
  fight.tension = clamp(fight.tension + load * dt, 0, 1);

  // Distance: clean reeling in the band gains line; a surge steals it back.
  const band = safeBand(stats);
  const inBand = fight.tension >= band.lo && fight.tension <= band.hi;
  if (reeling && !surging) {
    fight.distance -= dt * (2.6 + stats.reelPower * 1.7) * (inBand ? 1 : 0.45);
  }
  if (surging) fight.distance += dt * (1.1 + s.fight * 0.34);
  if (!reeling && !surging) fight.distance += dt * 0.35; // a resting fish drifts out
  fight.distance = Math.max(0, fight.distance);

  // Danger accumulates only while you misread the fish.
  fight.strain = fight.tension > 0.92 ? fight.strain + dt : Math.max(0, fight.strain - dt * 1.6);
  fight.slack = fight.tension < 0.14 ? fight.slack + dt : Math.max(0, fight.slack - dt * 1.6);

  if (fight.distance <= 0.4) return 'landed';
  if (fight.strain > 0.85) return 'snapped';
  if (fight.slack > 1.5) return 'shook';
  return null;
}

export function safeBand(stats) {
  const half = stats.tensionBand / 2;
  return { lo: 0.52 - half, hi: 0.52 + half };
}

export function fightMood(fight) {
  if (fight.surgeLeft > 0) return 'SURGE — ease off!';
  if (fight.warnLeft > 0) return 'It is about to lunge…';
  if (fight.tension > 0.92) return 'Line screaming!';
  if (fight.tension < 0.14) return 'Too slack — reel!';
  return 'Steady… reel it in';
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
