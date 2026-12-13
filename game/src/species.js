// Emberfin Lake field guide: every fish, spot, hour and piece of gear.
// Original species invented for this lake; rarity, weight, value, the
// hours and water each fish loves, and how hard it fights on the line.

const RARITY = {
  common:    { label: 'Common',    stars: 1, color: '#b8c9c2' },
  uncommon:  { label: 'Uncommon',  stars: 2, color: '#7fd08c' },
  rare:      { label: 'Rare',      stars: 3, color: '#5fb6e8' },
  epic:      { label: 'Epic',      stars: 4, color: '#c792ea' },
  legendary: { label: 'Legendary', stars: 5, color: '#ffc857' },
};

// spot: reeds (shallow) | open (mid-water) | rocks (deep)
// phase: dawn | morning | midday | golden | dusk
const SPECIES = [
  { id: 'velvet-minnow', name: 'Velvet Minnow', rarity: 'common', kg: [0.05, 0.3], coinsPerKg: 26,
    fight: 0.35, spots: ['reeds', 'open'], phases: ['dawn', 'morning', 'midday', 'golden', 'dusk'],
    body: '#9fc6bd', belly: '#e8f3ec', fin: '#5f8f83', stripe: '#47776b', shape: 'slim',
    blurb: 'A thumb-sized silver shadow that travels in gossiping schools.' },
  { id: 'amber-perch', name: 'Amber Perch', rarity: 'common', kg: [0.2, 0.9], coinsPerKg: 34,
    fight: 0.5, spots: ['reeds', 'open'], phases: ['morning', 'midday', 'golden'],
    body: '#e0a458', belly: '#f7dfae', fin: '#b96f35', stripe: '#8a4f24', shape: 'perch',
    blurb: 'Striped like late sunlight through the pines. Bold at breakfast.' },
  { id: 'copperfin-dace', name: 'Copperfin Dace', rarity: 'common', kg: [0.15, 0.7], coinsPerKg: 38,
    fight: 0.55, spots: ['open', 'rocks'], phases: ['dawn', 'morning', 'golden', 'dusk'],
    body: '#c98a5e', belly: '#f2d7ba', fin: '#9c5a33', stripe: '#7c4525', shape: 'slim',
    blurb: 'Its fins flash copper when it turns under the bobber.' },
  { id: 'reed-pikelet', name: 'Bramble Pikelet', rarity: 'uncommon', kg: [0.6, 2.2], coinsPerKg: 46,
    fight: 0.85, spots: ['reeds'], phases: ['dawn', 'golden', 'dusk'],
    body: '#6f9a5b', belly: '#dfe8c8', fin: '#476b3a', stripe: '#39552e', shape: 'pike',
    blurb: 'A patient ambusher hiding where the reeds comb the shallows.' },
  { id: 'moonmirror-carp', name: 'Moonmirror Carp', rarity: 'uncommon', kg: [0.8, 3.4], coinsPerKg: 44,
    fight: 0.8, spots: ['open', 'reeds'], phases: ['midday', 'golden', 'dusk'],
    body: '#b9c4ce', belly: '#eef3f6', fin: '#7e93a4', stripe: '#93a9ba', shape: 'carp',
    blurb: 'Scales like a handful of dropped mirrors. Heavy and unhurried.' },
  { id: 'ember-trout', name: 'Ember Trout', rarity: 'rare', kg: [0.5, 2.0], coinsPerKg: 78,
    fight: 1.05, spots: ['rocks', 'open'], phases: ['dawn', 'golden'],
    body: '#d97b4f', belly: '#f6d9b8', fin: '#a34d2c', stripe: '#7e3a20', shape: 'trout',
    blurb: 'Speckled with coal-fire spots; only rises when the light is low.' },
  { id: 'glass-eel', name: 'Glass Eel', rarity: 'rare', kg: [0.3, 1.1], coinsPerKg: 92,
    fight: 0.95, spots: ['rocks'], phases: ['dusk', 'dawn'],
    body: '#a8d8d2', belly: '#e6f6f2', fin: '#6faea6', stripe: '#5d968e', shape: 'eel',
    blurb: 'Nearly see-through, except for a heart that glows like a bead.' },
  { id: 'rain-pearl', name: 'Rain Pearl', rarity: 'epic', kg: [0.4, 1.4], coinsPerKg: 125,
    fight: 1.15, spots: ['open'], phases: ['morning', 'golden'],
    body: '#e8d7ef', belly: '#fdf6ff', fin: '#b18fc9', stripe: '#9678b3', shape: 'carp',
    blurb: 'A round, opalescent rarity the ferrymen swear brings luck.' },
  { id: 'crown-sturgeon', name: 'Crown Sturgeon', rarity: 'epic', kg: [3.0, 9.0], coinsPerKg: 62,
    fight: 1.45, spots: ['rocks'], phases: ['midday', 'dusk'],
    body: '#7d8fa3', belly: '#d7e0e8', fin: '#55697e', stripe: '#42536a', shape: 'sturgeon',
    blurb: 'Armoured, ancient, and strong enough to tow a small boat.' },
  { id: 'old-lantern', name: 'Old Lantern', rarity: 'legendary', kg: [2.0, 5.5], coinsPerKg: 170,
    fight: 1.6, spots: ['rocks', 'open'], phases: ['dusk'],
    body: '#f2b04e', belly: '#ffe3a3', fin: '#c97e2c', stripe: '#9c5f1e', shape: 'carp',
    blurb: 'The lake’s one golden elder. At dusk its flank lights the water.' },
];

const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', key: '1', x: [400, 640], depth: 'shallow',
    hint: 'small, eager fish · pikelets at dawn' },
  { id: 'open', name: 'Open Water', key: '2', x: [660, 920], depth: 'mid-water',
    hint: 'carp & perch · a pearl may pass' },
  { id: 'rocks', name: 'Deep Rocks', key: '3', x: [950, 1210], depth: 'deep',
    hint: 'trout, eel & sturgeon · long casts' },
];

const PHASES = [
  { id: 'dawn',    name: 'Dawn',        from: 6,  to: 8.5 },
  { id: 'morning', name: 'Morning',     from: 8.5, to: 11.5 },
  { id: 'midday',  name: 'Midday',      from: 11.5, to: 15 },
  { id: 'golden',  name: 'Golden Hour', from: 15, to: 18 },
  { id: 'dusk',    name: 'Dusk',        from: 18, to: 20 },
];

const GEAR = {
  rod: [
    { name: 'Willow Switch', price: 0,   reel: 1.0,  cast: 1.0,  note: 'a bent branch & hope' },
    { name: 'Cedar Rod',     price: 60,  reel: 1.35, cast: 1.12, note: 'reels 35% faster' },
    { name: 'Emberglass Rod', price: 160, reel: 1.8, cast: 1.25, note: 'reels 80% faster' },
  ],
  bait: [
    { name: 'Bread Crumb',   price: 0,   bite: 1.0,  luck: 1.0,  note: 'the ducks approve' },
    { name: 'Honey Worm',    price: 45,  bite: 0.65, luck: 1.6,  note: 'bites sooner, rarer fish' },
    { name: 'Lantern Moth',  price: 130, bite: 0.45, luck: 2.6,  note: 'dusk fish cannot resist' },
  ],
  line: [
    { name: 'Twine Line',    price: 0,   strength: 1.0,  note: 'snaps if you bully it' },
    { name: 'Braided Line',  price: 50,  strength: 1.45, note: '45% more tension' },
    { name: 'Silksteel Line', price: 140, strength: 2.0, note: 'double the tension' },
  ],
};

function speciesById(id) {
  return SPECIES.find((fish) => fish.id === id) ?? SPECIES[0];
}

function phaseAtHour(hour) {
  return PHASES.find((phase) => hour >= phase.from && hour < phase.to) ?? PHASES[PHASES.length - 1];
}

function spotById(id) {
  return SPOTS.find((spot) => spot.id === id) ?? SPOTS[1];
}
