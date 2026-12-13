// species.js — the fish of Mirror Lake: who lives where, when they feed, and what a day pays.
// Every species carries its own silhouette data so fishArt.js can draw it true to kind.

export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', key: '1', depth: 'shallow, warm',
    blurb: 'Sunperch and minnows drift between the reeds. Easy casts, quick bites.' },
  { id: 'dock', name: 'Sunken Dock', key: '2', depth: 'posts and shade',
    blurb: 'Catfish sulk under the old posts; carp cruise the shadow line.' },
  { id: 'deep', name: 'Deep Channel', key: '3', depth: 'cold and dark',
    blurb: 'Pike hunt the drop-off. Something older moves down there at dusk.' },
];

export const PHASES = [
  { id: 'dawn',   name: 'First Light', clock: '05:40' },
  { id: 'morning',name: 'Morning',     clock: '08:15' },
  { id: 'noon',   name: 'High Sun',    clock: '12:30' },
  { id: 'golden', name: 'Golden Hour', clock: '17:45' },
  { id: 'dusk',   name: 'Last Light',  clock: '19:20' },
];

// weightKg / lengthCm are [min, max]; value is coins per kilogram, rounded up.
// fight: pull strength 1..10. surge: how often it lunges. rarity drives the card colour.
export const SPECIES = [
  { id: 'minnow', name: 'Reed Minnow', latin: 'Phoxinus ripa', rarity: 'common',
    spots: { reeds: 10, dock: 3, deep: 0 }, phases: { dawn: 3, morning: 4, noon: 4, golden: 3, dusk: 1 },
    weightKg: [0.05, 0.22], lengthCm: [7, 14], coinsPerKg: 14, fight: 1, surge: 0.10,
    body: '#b9c9a8', back: '#6d8a5f', belly: '#eef3df', fin: '#8fae7c', pattern: 'stripe', shape: 'slim' },
  { id: 'sunperch', name: 'Sunperch', latin: 'Perca aurora', rarity: 'common',
    spots: { reeds: 9, dock: 5, deep: 1 }, phases: { dawn: 5, morning: 5, noon: 3, golden: 5, dusk: 2 },
    weightKg: [0.2, 0.9], lengthCm: [14, 28], coinsPerKg: 22, fight: 2.4, surge: 0.18,
    body: '#e8a13c', back: '#b85f1e', belly: '#ffe3ae', fin: '#d97b2b', pattern: 'bars', shape: 'deep' },
  { id: 'carp', name: 'Mirror Carp', latin: 'Cyprinus speculum', rarity: 'fine',
    spots: { reeds: 4, dock: 8, deep: 3 }, phases: { dawn: 4, morning: 3, noon: 2, golden: 5, dusk: 3 },
    weightKg: [0.8, 3.6], lengthCm: [30, 58], coinsPerKg: 18, fight: 4.2, surge: 0.16,
    body: '#c9a24d', back: '#8a6a26', belly: '#f2dfae', fin: '#a8832f', pattern: 'scales', shape: 'round' },
  { id: 'catfish', name: 'Dock Catfish', latin: 'Silurus umbra', rarity: 'fine',
    spots: { reeds: 1, dock: 9, deep: 4 }, phases: { dawn: 2, morning: 1, noon: 1, golden: 3, dusk: 6 },
    weightKg: [1.2, 5.5], lengthCm: [38, 78], coinsPerKg: 20, fight: 5.4, surge: 0.22,
    body: '#5d6d7a', back: '#33414d', belly: '#c3ced4', fin: '#46545f', pattern: 'mottle', shape: 'broad' },
  { id: 'pike', name: 'Glass Pike', latin: 'Esox vitreus', rarity: 'rare',
    spots: { reeds: 2, dock: 3, deep: 9 }, phases: { dawn: 5, morning: 4, noon: 1, golden: 4, dusk: 3 },
    weightKg: [1.5, 6.8], lengthCm: [48, 96], coinsPerKg: 30, fight: 6.6, surge: 0.34,
    body: '#7fae8e', back: '#3c6b4c', belly: '#e6f0dc', fin: '#5d8a68', pattern: 'spots', shape: 'long' },
  { id: 'koi', name: 'Ember Koi', latin: 'Cyprinus ignis', rarity: 'rare',
    spots: { reeds: 5, dock: 4, deep: 1 }, phases: { dawn: 6, morning: 2, noon: 1, golden: 6, dusk: 2 },
    weightKg: [0.7, 2.8], lengthCm: [28, 52], coinsPerKg: 64, fight: 4.8, surge: 0.28,
    body: '#f3ede0', back: '#e2542e', belly: '#fffaf0', fin: '#e88a5a', pattern: 'patches', shape: 'round' },
  { id: 'eel', name: 'Moon Eel', latin: 'Anguilla luna', rarity: 'rare',
    spots: { reeds: 1, dock: 5, deep: 7 }, phases: { dawn: 1, morning: 0, noon: 0, golden: 2, dusk: 8 },
    weightKg: [0.6, 2.4], lengthCm: [55, 105], coinsPerKg: 46, fight: 5.8, surge: 0.30,
    body: '#8d9bb8', back: '#4a5878', belly: '#dfe6f4', fin: '#6d7ea3', pattern: 'sheen', shape: 'eel' },
  { id: 'king', name: 'Old King Sturgeon', latin: 'Acipenser rex', rarity: 'legendary',
    spots: { reeds: 0, dock: 1, deep: 6 }, phases: { dawn: 2, morning: 0, noon: 0, golden: 2, dusk: 5 },
    weightKg: [7, 18], lengthCm: [105, 168], coinsPerKg: 58, fight: 9.2, surge: 0.40,
    body: '#7c7668', back: '#4c463c', belly: '#d8d2c2', fin: '#5f594d', pattern: 'plates', shape: 'armored' },
];

export const RARITY_STYLE = {
  common:    { label: 'Common',    color: '#b9c9a8' },
  fine:      { label: 'Fine',      color: '#7fc4d8' },
  rare:      { label: 'Rare',      color: '#e8a13c' },
  legendary: { label: 'Legendary', color: '#ff7a59' },
};

// Weighted pick: spot and phase both matter, lure quality lifts the rare tail.
export function pickSpecies(rng, spotId, phaseId, lureTier) {
  const lureLift = [1, 1.35, 1.8, 2.5][lureTier] || 1;
  let total = 0;
  const weights = SPECIES.map((s) => {
    const rare = s.rarity === 'rare' || s.rarity === 'legendary';
    const w = (s.spots[spotId] || 0) * (0.35 + (s.phases[phaseId] || 0) / 4) * (rare ? lureLift : 1);
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

// A caught individual: size skews small, a trophy is a story, value follows weight.
export function rollCatch(rng, species) {
  const skew = Math.pow(rng(), 1.35);
  const weightKg = species.weightKg[0] + skew * (species.weightKg[1] - species.weightKg[0]);
  const lengthCm = species.lengthCm[0] + skew * (species.lengthCm[1] - species.lengthCm[0]);
  const coins = Math.max(2, Math.round(weightKg * species.coinsPerKg));
  return { species, weightKg, lengthCm, coins, trophy: skew > 0.86 };
}

// Which species a spot/time is famous for, shown on the spot tabs as a hint.
export function spotHint(spotId, phaseId) {
  let best = null, bestScore = -1;
  for (const s of SPECIES) {
    const score = (s.spots[spotId] || 0) * (0.35 + (s.phases[phaseId] || 0) / 4);
    if (score > bestScore) { bestScore = score; best = s; }
  }
  return best ? best.name : '—';
}
