// Four fishing spots and the four moods of the day. The spot changes the
// backdrop (pier, misty lake, reef rocks, ember estuary) and which species
// live there; the hour changes the sky, the light on the water, and which
// fish are awake. Both are shown in the HUD so the choice always reads.

export const TIMES = [
  { id: 'dawn',  label: 'Dawn',  from: 5,  to: 9,
    skyTop: '#5a6fae', skyMid: '#e8a37c', skyLow: '#ffd9a0',
    waterTop: '#7d93a8', waterDeep: '#33566b', sun: '#fff0c8', sunY: 0.30, glow: 'rgba(255,214,150,0.55)' },
  { id: 'day',   label: 'Midday', from: 9, to: 16,
    skyTop: '#3f8fd2', skyMid: '#8fcbe8', skyLow: '#dff3f7',
    waterTop: '#3f9db8', waterDeep: '#14506e', sun: '#fffbe8', sunY: 0.14, glow: 'rgba(255,250,220,0.45)' },
  { id: 'dusk',  label: 'Sunset', from: 16, to: 20,
    skyTop: '#3b2d5e', skyMid: '#c94f5e', skyLow: '#ffb347',
    waterTop: '#8c5a6e', waterDeep: '#2c2a4e', sun: '#ffd23c', sunY: 0.42, glow: 'rgba(255,150,80,0.65)' },
  { id: 'night', label: 'Night', from: 20, to: 29,
    skyTop: '#0b1026', skyMid: '#1c2a4a', skyLow: '#33506e',
    waterTop: '#1d3a52', waterDeep: '#081826', sun: '#f4f0dc', sunY: 0.18, glow: 'rgba(220,230,255,0.35)' },
];

export function timeForHour(hour) {
  for (const t of TIMES) if (hour >= t.from && hour < t.to) return t;
  return TIMES[3];
}

export const SPOTS = [
  { id: 'pier', name: 'Lantern Pier', key: '1',
    note: 'Lanterns, planks and easy perch. A kind first cast.',
    hill: '#2e4a4a', shore: '#5a4632', accent: '#ffb347', depthBias: 'shallow' },
  { id: 'lake', name: 'Mistfall Lake', key: '2',
    note: 'Fog, pines and pike. Moon koi rise after dark.',
    hill: '#24382e', shore: '#3d4a3a', accent: '#a8d8c8', depthBias: 'mid' },
  { id: 'reef', name: 'Coral Reef Edge', key: '3',
    note: 'Warm shallows, then a blue drop. Grouper country.',
    hill: '#2a5a6e', shore: '#c9b18a', accent: '#ff8a7a', depthBias: 'deep' },
  { id: 'estuary', name: 'Ember Estuary', key: '4',
    note: 'River meets sea under a burning sky. Sturgeon run at dusk.',
    hill: '#4a2d3a', shore: '#6e4a3a', accent: '#ff7a3c', depthBias: 'deep' },
];

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[0];
}

// How lively a spot feels at this hour: drives bite speed and is drawn as
// the "activity" pips in the HUD, so moving spots is an informed choice.
export function spotActivity(spotId, timeId, speciesTable) {
  let score = 0;
  for (const sp of speciesTable) {
    if (sp.spots.includes(spotId) && sp.times.includes(timeId)) {
      score += sp.rarity === 'common' ? 1 : sp.rarity === 'uncommon' ? 0.8 : 0.45;
    }
  }
  return Math.max(1, Math.min(5, Math.round(score)));
}
