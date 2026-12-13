// Emberfin Lake day state: the clock, the catch log, the purse and the
// shop. Pure logic with a seeded random source, so the self-test and the
// staged screenshots replay exactly, and a real day plays the same rules.


const DAY_START_HOUR = 6;
const DAY_END_HOUR = 20;
const DAY_SECONDS = 210; // one full day of fishing, dawn to dusk
const STARTING_COINS = 25;

function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createDay(gear = { rod: 0, bait: 0, line: 0 }, coins = STARTING_COINS) {
  return {
    hour: DAY_START_HOUR,
    coins,
    gear: { ...gear },
    log: [],            // { speciesId, name, rarity, kg, coins, hour, spotId }
    dayWorth: 0,        // coins the catch log is worth, spent or not
    best: null,
    casts: 0,
    hooked: 0,
    lost: 0,
  };
}

function clockLabel(hour) {
  const whole = Math.floor(hour);
  const minutes = Math.floor((hour - whole) * 60);
  return `${String(whole).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function catchCoins(species, kg) {
  const rarityBonus = 1 + (RARITY[species.rarity].stars - 1) * 0.12;
  return Math.max(2, Math.round(kg * species.coinsPerKg * rarityBonus));
}

function fishWeight(species, random) {
  const [low, high] = species.kg;
  const roll = Math.pow(random(), 1.35); // big fish are the exception
  return Math.round((low + (high - low) * roll) * 100) / 100;
}

// Which fish is down there? Spot and hour gate the pool, bait luck tilts
// it toward rarity, and cast accuracy (0..1) rewards landing in the spot.
function rollFish(day, spotId, accuracy, random) {
  const phase = phaseAtHour(day.hour).id;
  const luck = GEAR.bait[day.gear.bait].luck;
  const weighted = [];
  for (const species of SPECIES) {
    if (!species.spots.includes(spotId)) continue;
    const inPhase = species.phases.includes(phase);
    const rarityWeight = [100, 46, 20, 8, 3][RARITY[species.rarity].stars - 1];
    let weight = rarityWeight * (inPhase ? 1 : 0.12);
    if (RARITY[species.rarity].stars >= 3) weight *= luck * (0.55 + accuracy * 0.9);
    weighted.push({ species, weight });
  }
  const total = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  let pick = random() * total;
  for (const entry of weighted) {
    pick -= entry.weight;
    if (pick <= 0) return entry.species;
  }
  return weighted[weighted.length - 1].species;
}

function recordCatch(day, species, kg, spotId) {
  const coins = catchCoins(species, kg);
  const entry = {
    speciesId: species.id, name: species.name, rarity: species.rarity,
    kg, coins, hour: day.hour, spotId,
  };
  day.log.push(entry);
  day.dayWorth += coins;
  day.coins += coins;
  if (!day.best || coins > day.best.coins) day.best = entry;
  return entry;
}

function nextUpgrade(day, kind) {
  const tier = day.gear[kind] + 1;
  return tier < GEAR[kind].length ? { kind, tier, ...GEAR[kind][tier] } : null;
}

function buyUpgrade(day, kind) {
  const offer = nextUpgrade(day, kind);
  if (!offer) return { ok: false, reason: 'already the finest' };
  if (day.coins < offer.price) return { ok: false, reason: `needs ${offer.price} coins` };
  day.coins -= offer.price;
  day.gear[kind] = offer.tier;
  return { ok: true, offer };
}

function distinctSpecies(day) {
  return new Set(day.log.map((entry) => entry.speciesId)).size;
}

function gradeDay(day) {
  const worth = day.dayWorth;
  const variety = distinctSpecies(day);
  const score = worth + variety * 18 + day.log.length * 4;
  if (score >= 620) return { grade: 'S', title: 'Legend of Emberfin', score };
  if (score >= 430) return { grade: 'A', title: 'Master Angler', score };
  if (score >= 280) return { grade: 'B', title: 'Seasoned Fisher', score };
  if (score >= 150) return { grade: 'C', title: 'Pleasant Day Out', score };
  return { grade: 'D', title: 'The Fish Won Today', score };
}

function daySummary(day) {
  return {
    catches: day.log.length,
    dayWorth: day.dayWorth,
    coins: day.coins,
    best: day.best,
    variety: distinctSpecies(day),
    ...gradeDay(day),
  };
}
