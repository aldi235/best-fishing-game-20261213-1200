// The fourteen fish of Duskwater: every species has its own body plan, colours,
// pattern, favourite water and hours, so where and when you cast decides what
// can bite. Rarity runs common -> uncommon -> rare -> epic -> legendary.

export const RARITY = {
  common:    { label: 'Common',    color: '#b8c7ce', weight: 100 },
  uncommon:  { label: 'Uncommon',  color: '#7fd08a', weight: 46 },
  rare:      { label: 'Rare',      color: '#5fb6e8', weight: 18 },
  epic:      { label: 'Epic',      color: '#c792ea', weight: 6 },
  legendary: { label: 'Legendary', color: '#ffb347', weight: 1.6 },
};

// shape: round | long | flat | eel | bulky | sleek
// pattern: stripes | spots | bands | plain | glow | saddle
// spots/times list where the fish is active; depth: shallow | mid | deep | any
export const SPECIES = [
  { id: 'mudminnow', name: 'Mud Minnow', rarity: 'common', shape: 'sleek', pattern: 'plain',
    body: '#9db3a8', belly: '#e6ead9', fin: '#7d9484', accent: '#5f7a68',
    minKg: 0.1, maxKg: 0.6, pricePerKg: 14, fight: 0.25,
    spots: ['pier', 'lake', 'estuary'], times: ['dawn', 'day', 'dusk'], depth: 'shallow',
    blurb: 'A thumb-sized staple of every quiet bank.' },
  { id: 'sunperch', name: 'Sun Perch', rarity: 'common', shape: 'round', pattern: 'bands',
    body: '#e8a13c', belly: '#ffe3ae', fin: '#c46a1e', accent: '#8a4a12',
    minKg: 0.3, maxKg: 1.4, pricePerKg: 22, fight: 0.4,
    spots: ['pier', 'lake'], times: ['dawn', 'day'], depth: 'shallow',
    blurb: 'Painted like a dropped slice of morning.' },
  { id: 'reedcarp', name: 'Reed Carp', rarity: 'common', shape: 'bulky', pattern: 'spots',
    body: '#8a9a5b', belly: '#d9dfba', fin: '#66743f', accent: '#49542c',
    minKg: 0.8, maxKg: 4.5, pricePerKg: 18, fight: 0.55,
    spots: ['lake', 'estuary'], times: ['day', 'dusk'], depth: 'mid',
    blurb: 'Slow, heavy, and stubborn as a wet log.' },
  { id: 'glassdarter', name: 'Glass Darter', rarity: 'uncommon', shape: 'sleek', pattern: 'stripes',
    body: '#a8d8e8', belly: '#f2fbff', fin: '#6fb3cc', accent: '#2e7ea6',
    minKg: 0.2, maxKg: 0.9, pricePerKg: 55, fight: 0.5,
    spots: ['pier', 'reef'], times: ['dawn', 'day'], depth: 'shallow',
    blurb: 'Nearly invisible until it bolts.' },
  { id: 'embertetra', name: 'Ember Tetra', rarity: 'uncommon', shape: 'round', pattern: 'glow',
    body: '#e8542e', belly: '#ffc46b', fin: '#b03a1a', accent: '#ffd23c',
    minKg: 0.2, maxKg: 1.1, pricePerKg: 68, fight: 0.45,
    spots: ['estuary', 'reef'], times: ['dusk', 'night'], depth: 'shallow',
    blurb: 'Carries a coal of sunset under its ribs.' },
  { id: 'fogpike', name: 'Fog Pike', rarity: 'uncommon', shape: 'long', pattern: 'spots',
    body: '#6e8b8b', belly: '#cfdcd6', fin: '#4c6666', accent: '#33494a',
    minKg: 1.2, maxKg: 6.0, pricePerKg: 42, fight: 0.85,
    spots: ['lake'], times: ['dawn', 'dusk'], depth: 'mid',
    blurb: 'It hunts where the mist touches the water.' },
  { id: 'brinebream', name: 'Brine Bream', rarity: 'uncommon', shape: 'flat', pattern: 'bands',
    body: '#7fa6c9', belly: '#e3eef7', fin: '#4f7ba3', accent: '#33597c',
    minKg: 0.6, maxKg: 3.2, pricePerKg: 48, fight: 0.6,
    spots: ['pier', 'reef', 'estuary'], times: ['day', 'dusk'], depth: 'mid',
    blurb: 'A silver plate that swims sideways to the tide.' },
  { id: 'lanterneel', name: 'Lantern Eel', rarity: 'rare', shape: 'eel', pattern: 'glow',
    body: '#3d4a7a', belly: '#8fa3d9', fin: '#2a3460', accent: '#ffe98a',
    minKg: 0.8, maxKg: 3.8, pricePerKg: 130, fight: 0.95,
    spots: ['lake', 'estuary'], times: ['night'], depth: 'deep',
    blurb: 'Its tail-tip burns like a carried candle.' },
  { id: 'coralgrouper', name: 'Coral Grouper', rarity: 'rare', shape: 'bulky', pattern: 'spots',
    body: '#c95d63', belly: '#f3c1ae', fin: '#9c3f46', accent: '#6e2a30',
    minKg: 2.0, maxKg: 9.0, pricePerKg: 95, fight: 1.1,
    spots: ['reef'], times: ['day', 'dusk'], depth: 'deep',
    blurb: 'A reef landlord. Rent is paid in line.' },
  { id: 'tidehunter', name: 'Tide Hunter', rarity: 'rare', shape: 'sleek', pattern: 'saddle',
    body: '#4a7d8c', belly: '#eef6f4', fin: '#2f5561', accent: '#17323b',
    minKg: 1.5, maxKg: 7.5, pricePerKg: 110, fight: 1.25,
    spots: ['reef', 'estuary'], times: ['dawn', 'dusk'], depth: 'deep',
    blurb: 'Rides the turning tide like a thrown knife.' },
  { id: 'moonkoi', name: 'Moon Koi', rarity: 'epic', shape: 'long', pattern: 'saddle',
    body: '#f2ede2', belly: '#ffffff', fin: '#e8b4b8', accent: '#c94f5e',
    minKg: 1.0, maxKg: 5.0, pricePerKg: 320, fight: 1.0,
    spots: ['lake'], times: ['night', 'dawn'], depth: 'mid',
    blurb: 'White as the moon it surfaces to watch.' },
  { id: 'stormmarlin', name: 'Storm Marlin', rarity: 'epic', shape: 'sleek', pattern: 'stripes',
    body: '#3f6a8c', belly: '#cfe3ee', fin: '#2a4a63', accent: '#7fd4e8',
    minKg: 6.0, maxKg: 22.0, pricePerKg: 210, fight: 1.7,
    spots: ['reef'], times: ['day', 'dusk'], depth: 'deep',
    blurb: 'A spear with a sail, angry at the weather.' },
  { id: 'gildedsturgeon', name: 'Gilded Sturgeon', rarity: 'epic', shape: 'bulky', pattern: 'bands',
    body: '#b08a3e', belly: '#ecd9a8', fin: '#84652a', accent: '#5e4718',
    minKg: 5.0, maxKg: 18.0, pricePerKg: 260, fight: 1.5,
    spots: ['estuary'], times: ['dusk', 'night'], depth: 'deep',
    blurb: 'Armoured in old gold, older than the pier.' },
  { id: 'duskwaterking', name: 'Duskwater King', rarity: 'legendary', shape: 'long', pattern: 'glow',
    body: '#5b2a6e', belly: '#c9a0dc', fin: '#3c1a4a', accent: '#ffb347',
    minKg: 8.0, maxKg: 30.0, pricePerKg: 650, fight: 2.2,
    spots: ['lake', 'estuary', 'reef'], times: ['dusk', 'night'], depth: 'deep',
    blurb: 'The fish the whole lake is named for. Maybe.' },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Pick which fish takes the bait: spot, hour, cast depth and bait all bend
// the odds; luck (from gear) tilts the table toward rarer fish.
export function pickSpecies({ spotId, timeId, depth, bait, luck, rand }) {
  const pool = [];
  for (const sp of SPECIES) {
    let w = RARITY[sp.rarity].weight;
    if (!sp.spots.includes(spotId)) w *= 0.04;
    if (!sp.times.includes(timeId)) w *= 0.07;
    if (sp.depth !== 'any' && sp.depth !== depth) w *= 0.35;
    if (bait && bait.attracts && bait.attracts.includes(sp.rarity)) w *= bait.attractBoost;
    const rareBoost = { common: 1, uncommon: 1 + luck * 0.4, rare: 1 + luck * 1.1, epic: 1 + luck * 2.0, legendary: 1 + luck * 3.0 };
    w *= rareBoost[sp.rarity];
    pool.push({ sp, w });
  }
  let total = 0;
  for (const p of pool) total += p.w;
  let roll = rand() * total;
  for (const p of pool) {
    roll -= p.w;
    if (roll <= 0) return p.sp;
  }
  return pool[0].sp;
}

// Roll a specimen: weight skews small, giants are rare and worth bragging about.
export function rollSpecimen(sp, rand) {
  const t = Math.pow(rand(), 1.7);
  const kg = sp.minKg + (sp.maxKg - sp.minKg) * t;
  const giant = t > 0.92;
  const value = Math.round(kg * sp.pricePerKg * (giant ? 1.6 : 1));
  return { speciesId: sp.id, kg: Math.round(kg * 10) / 10, value, giant };
}
