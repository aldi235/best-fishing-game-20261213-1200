// Gear and bait: rods throw farther, reels wind faster, line holds more
// tension before it sings, and bait bends which fish notice you. Every tier
// is bought with coins from selling the day's catch in the shop.

export const RODS = [
  { tier: 0, name: 'Bamboo Cane',    price: 0,    cast: 1.0,  note: 'Grandfather\'s cane. Honest.' },
  { tier: 1, name: 'Willow Rod',     price: 180,  cast: 1.18, note: 'Bends like it means it.' },
  { tier: 2, name: 'Carbon Arc',     price: 520,  cast: 1.38, note: 'Feather-light, casts to the drop.' },
  { tier: 3, name: 'Duskwater Rod',  price: 1400, cast: 1.62, note: 'Built for the King. Probably.' },
];

export const REELS = [
  { tier: 0, name: 'Wooden Spool',   price: 0,    wind: 1.0,  note: 'Clicks. Complains. Works.' },
  { tier: 1, name: 'Brass Reel',     price: 220,  wind: 1.25, note: 'Smooth as poured tea.' },
  { tier: 2, name: 'Tide Runner',    price: 640,  wind: 1.55, note: 'Winds against a surge.' },
  { tier: 3, name: 'Moonwheel',      price: 1600, wind: 1.95, note: 'It hums at night. Ignore it.' },
];

export const LINES = [
  { tier: 0, name: 'Hemp Line',      price: 0,    hold: 1.0,  luck: 0,    note: 'Snaps if you bully it.' },
  { tier: 1, name: 'Braided Line',   price: 160,  hold: 1.35, luck: 0.15, note: 'Forgives a heavy hand.' },
  { tier: 2, name: 'Silksteel Line', price: 480,  hold: 1.8,  luck: 0.35, note: 'Nearly invisible. Nearly.' },
  { tier: 3, name: 'Kingsline',      price: 1200, hold: 2.5,  luck: 0.6,  note: 'They say it has never snapped.' },
];

export const BAITS = [
  { id: 'worm',    name: 'Garden Worms',  price: 0,   perPack: 0,
    attracts: ['common', 'uncommon'], attractBoost: 1.2, biteSpeed: 1.0,
    note: 'Free, wriggly, dependable.' },
  { id: 'shrimp',  name: 'River Shrimp',  price: 40,  perPack: 6,
    attracts: ['uncommon', 'rare'], attractBoost: 2.0, biteSpeed: 1.25,
    note: 'Rare fish cannot resist.' },
  { id: 'glow',    name: 'Glow Lures',    price: 90,  perPack: 5,
    attracts: ['rare', 'epic'], attractBoost: 2.6, biteSpeed: 1.1,
    note: 'They shine where the sun cannot.' },
  { id: 'royal',   name: 'Royal Roe',     price: 220, perPack: 3,
    attracts: ['epic', 'legendary'], attractBoost: 4.0, biteSpeed: 0.95,
    note: 'Smells like a coronation.' },
];

export function baitById(id) {
  return BAITS.find((b) => b.id === id) || BAITS[0];
}

export const GEAR_TRACKS = [
  { id: 'rod',  label: 'Rod',  items: RODS },
  { id: 'reel', label: 'Reel', items: REELS },
  { id: 'line', label: 'Line', items: LINES },
];
