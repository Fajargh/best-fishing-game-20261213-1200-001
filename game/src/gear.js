// gear.js — the tackle shop catalogue: three lines of gear, each tier changes the cast.

export const GEAR_LINES = [
  { id: 'rod', name: 'Rod', icon: 'rod',
    tiers: [
      { name: 'Willow Switch', cost: 0,   note: 'A bent branch and hope.' },
      { name: 'Split-Cane Rod', cost: 60,  note: 'Casts farther, steadier aim.' },
      { name: 'Carbon Dawn Rod', cost: 160, note: 'Long casts, soft hands on the fight.' },
      { name: 'Mirrorlake Master', cost: 380, note: 'The lake feels smaller.' },
    ] },
  { id: 'lure', name: 'Lure', icon: 'lure',
    tiers: [
      { name: 'Bread Crumb', cost: 0,   note: 'The minnows approve.' },
      { name: 'Copper Spoon', cost: 50,  note: 'Flashes in the shallows. Faster bites.' },
      { name: 'Glass Minnow', cost: 140, note: 'Rare fish turn to look.' },
      { name: 'Ember Fly', cost: 320, note: 'Tied at dusk, feared by kings.' },
    ] },
  { id: 'line', name: 'Line', icon: 'line',
    tiers: [
      { name: 'Twine', cost: 0,   note: 'Snaps if you bully it.' },
      { name: 'Braided Silk', cost: 55,  note: 'A wider safe tension band.' },
      { name: 'Riversteel', cost: 150, note: 'Surges hurt less.' },
      { name: 'Kingsilk', cost: 340, note: 'Built for the Old King.' },
    ] },
];

export function freshGear() { return { rod: 0, lure: 0, line: 0 }; }

// Derived numbers the rest of the game reads, so balance lives in one place.
export function gearStats(gear) {
  return {
    castReach: 0.78 + gear.rod * 0.11,          // fraction of the lake a full cast covers
    aimSteady: 1 - gear.rod * 0.18,             // power-bar wobble multiplier
    biteWait: [1, 0.8, 0.62, 0.48][gear.lure],  // multiplier on time to a bite
    lureTier: gear.lure,
    tensionBand: 0.34 + gear.line * 0.07,       // width of the safe green zone
    surgeSoftness: 1 - gear.line * 0.14,        // how much a surge spikes tension
    reelPower: 1 + gear.rod * 0.16,             // distance gained while reeling well
  };
}

export function nextTier(lineId, gear) {
  const line = GEAR_LINES.find((g) => g.id === lineId);
  const tier = gear[lineId] + 1;
  return tier < line.tiers.length ? { line, tier, ...line.tiers[tier] } : null;
}
