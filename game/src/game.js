// Emberfin Lake — one day of fishing, dawn to dusk.
// Pick a spot, charge the cast into its green band, wait for the bite,
// set the hook, then read the fish: reel while it rests, ease off when
// it surges, keep the tension in the sweet spot. Sell nothing — every
// catch is counted in the log at once, and the day's worth buys better
// rod, bait and line in the tackle shop before dusk grades the day.
//
// Controls: mouse aims the spot, hold mouse / Space to charge & reel,
// 1/2/3 or A/D choose spot, S shop, Q/W/E buy, R new day, M mute.
// Staging: ?shot=1..4 freezes four deterministic scenes for screenshots;
// ?test=1 runs the logic self-test and titles the page TEST PASS.


const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const SHOT = params.get('shot');
const TEST = params.get('test') === '1';

const CAST_MIN_X = 340;
const CAST_SPAN_X = 880;

function landingXForPower(power) {
  return CAST_MIN_X + Math.min(1, Math.max(0, power)) * CAST_SPAN_X;
}

function powerBandForSpot(spot) {
  return [(spot.x[0] - CAST_MIN_X) / CAST_SPAN_X, (spot.x[1] - CAST_MIN_X) / CAST_SPAN_X];
}

function spotForLanding(x) {
  return SPOTS.find((spot) => x >= spot.x[0] && x <= spot.x[1])
    ?? SPOTS.reduce((best, spot) => {
      const centre = (spot.x[0] + spot.x[1]) / 2;
      const bestCentre = (best.x[0] + best.x[1]) / 2;
      return Math.abs(x - centre) < Math.abs(x - bestCentre) ? spot : best;
    }, SPOTS[0]);
}

function castAccuracy(spot, landingX) {
  const centre = (spot.x[0] + spot.x[1]) / 2;
  const half = (spot.x[1] - spot.x[0]) / 2;
  return Math.max(0, 1 - Math.abs(landingX - centre) / (half * 1.6));
}

class EmberfinGame {
  constructor() {
    this.sound = new SoundBank();
    this.random = makeSeededRandom(20261213);
    this.day = createDay();
    this.mode = 'aim'; // aim | charging | casting | waiting | bite | reeling | caught | results
    this.shopOpen = false;
    this.shopMessage = '';
    this.spotId = 'open';
    this.power = 0;
    this.held = false;
    this.time = 0;
    this.cast = null;
    this.bobber = null;
    this.waitTimer = 0;
    this.biteTimer = 0;
    this.pending = null;
    this.fight = null;
    this.caughtEntry = null;
    this.caughtTimer = 0;
    this.banner = null;
    this.particles = [];
    this.shadows = [];
    this.birdTimer = 4;
    this.reelClickTimer = 0;
    this.frozen = false;
    for (let i = 0; i < 8; i += 1) {
      this.shadows.push({
        x: 380 + this.random() * 830,
        y: VIEW.waterline + 42 + this.random() * 88,
        dir: this.random() < 0.5 ? -1 : 1,
        size: 0.55 + this.random() * 0.8,
        speed: 9 + this.random() * 17,
        phase: this.random() * 9,
      });
    }
  }

  get spot() { return spotById(this.spotId); }

  say(text, sub = '', seconds = 2.2, color = '#ffd98a') {
    this.banner = { text, sub, until: this.time + seconds, color };
  }

  splash(x, y, count = 16, power = 1) {
    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (this.random() - 0.5) * 1.7;
      const speed = (55 + this.random() * 130) * power;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.6 + this.random() * 3.2,
        age: 0,
        life: 0.45 + this.random() * 0.5,
        foam: this.random() < 0.3,
      });
    }
  }

  chooseSpot(spotId) {
    if (this.mode !== 'aim' && this.mode !== 'charging') return;
    this.spotId = spotId;
  }

  press() {
    this.sound.wake();
    if (this.shopOpen) return;
    if (this.mode === 'results') { this.newDay(); return; }
    if (this.mode === 'caught') { this.finishCatchCard(); return; }
    if (this.mode === 'aim') {
      this.mode = 'charging';
      this.power = 0;
      this.held = true;
    } else if (this.mode === 'waiting') {
      // Struck too soon: the fish spooks and the cast is wasted.
      this.day.lost += 1;
      this.splash(this.bobber.x, VIEW.waterline + 4, 12, 0.7);
      this.say('Too soon!', 'wait for the bobber to dive and the bell to ring', 1.8, '#ff9a7a');
      this.mode = 'aim';
      this.bobber = null;
      this.pending = null;
    } else if (this.mode === 'bite') {
      this.setHook();
    } else if (this.mode === 'reeling') {
      this.held = true;
    }
  }

  release() {
    if (this.mode === 'charging') this.launchCast();
    this.held = false;
  }

  launchCast() {
    const rod = GEAR.rod[this.day.gear.rod];
    const landingX = Math.min(1240, landingXForPower(this.power) * (0.94 + rod.cast * 0.06));
    const landedSpot = spotForLanding(landingX);
    const accuracy = landedSpot.id === this.spotId ? castAccuracy(this.spot, landingX) : 0.15;
    this.day.casts += 1;
    this.cast = {
      t: 0, duration: 0.72,
      fromX: rodTip(0, 0.7).x, fromY: rodTip(0, 0.7).y,
      toX: landingX, toY: VIEW.waterline + 4,
      spotId: landedSpot.id, accuracy,
    };
    this.mode = 'casting';
    this.sound.castWhoosh();
  }

  landCast() {
    const { toX, spotId, accuracy } = this.cast;
    this.bobber = { x: toX, y: VIEW.waterline + 4 };
    this.splash(toX, VIEW.waterline + 4, 18, 0.9);
    this.sound.bobberPlop();
    const species = rollFish(this.day, spotId, accuracy, this.random);
    const bait = GEAR.bait[this.day.gear.bait];
    this.pending = { species, spotId, accuracy };
    this.waitTimer = (2.4 + this.random() * 3.8) * bait.bite * (1.25 - accuracy * 0.45);
    this.mode = 'waiting';
    if (accuracy > 0.82) this.say('Perfect cast!', `right in the ${spotById(spotId).name}`, 1.5, '#a8e0b0');
    else if (spotId !== this.spotId) this.say(`Landed in ${spotById(spotId).name}`, 'the green band is your chosen spot', 1.6, '#ffb37a');
    this.cast = null;
  }

  startBite() {
    this.mode = 'bite';
    const stars = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5 }[this.pending.species.rarity];
    this.biteTimer = 0.95 - stars * 0.07;
    this.splash(this.bobber.x, VIEW.waterline + 4, 14, 0.8);
    this.sound.biteBell();
  }

  setHook() {
    const { species, spotId } = this.pending;
    const kg = fishWeight(species, this.random);
    const distance = Math.max(3, (this.bobber.x - 330) / 52);
    this.fight = {
      species, kg, spotId,
      distance, startDistance: distance,
      tension: 0.34, mood: 'calm', moodTimer: 1.7,
      fishX: this.bobber.x, leap: 0,
    };
    this.day.hooked += 1;
    this.mode = 'reeling';
    this.held = true;
    this.pending = null;
    this.bobber = null;
    this.splash(this.fight.fishX, VIEW.waterline + 4, 26, 1.25);
    this.sound.hookSet();
    this.say('Hooked!', `${species.name} — hold to reel, ease off when it surges`, 1.7);
  }

  loseFish(reason) {
    this.day.lost += 1;
    if (this.fight) this.splash(this.fight.fishX, VIEW.waterline + 4, 22, 1.1);
    this.fight = null;
    this.held = false;
    this.mode = 'aim';
    this.say(reason, 'the lake keeps that one — cast again', 2.1, '#ff9a7a');
  }

  landFish() {
    const { species, kg, spotId } = this.fight;
    this.caughtEntry = recordCatch(this.day, species, kg, spotId);
    this.splash(352, VIEW.waterline + 6, 34, 1.4);
    this.sound.catchFanfare({ common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5 }[species.rarity]);
    this.fight = null;
    this.held = false;
    this.mode = 'caught';
    this.caughtTimer = 4.2;
  }

  finishCatchCard() {
    this.caughtEntry = null;
    this.mode = this.day.hour >= DAY_END_HOUR ? 'results' : 'aim';
  }

  newDay() {
    const { gear, coins } = this.day;
    this.day = createDay(gear, coins);
    this.mode = 'aim';
    this.shopOpen = false;
    this.fight = null;
    this.bobber = null;
    this.pending = null;
    this.say('A new dawn on Emberfin Lake', 'gear kept — what will today be worth?', 2.4);
  }

  buy(kind) {
    const result = buyUpgrade(this.day, kind);
    if (result.ok) {
      this.shopMessage = `${result.offer.name} is yours — ${result.offer.note}.`;
      this.sound.coin();
    } else {
      this.shopMessage = `Not yet: ${result.reason}.`;
      this.sound.denied();
    }
    return result;
  }

  update(dt) {
    if (this.frozen) return;
    this.time += dt;
    for (const shadow of this.shadows) {
      shadow.x += shadow.dir * shadow.speed * dt;
      shadow.y += Math.sin(this.time * 1.4 + shadow.phase) * 3.2 * dt;
      if (shadow.x > 1260) shadow.dir = -1;
      if (shadow.x < 350) shadow.dir = 1;
    }
    this.particles = this.particles.filter((p) => {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 430 * dt;
      return p.age < p.life;
    });
    this.birdTimer -= dt;
    if (this.birdTimer <= 0) {
      this.birdTimer = 5 + this.random() * 8;
      if (this.day.hour < 11 || this.day.hour > 16.5) this.sound.birdsong();
    }
    if (this.banner && this.time > this.banner.until) this.banner = null;

    const clockRuns = !this.shopOpen && this.mode !== 'results';
    if (clockRuns) {
      this.day.hour += dt * (14 / DAY_SECONDS);
      if (this.day.hour >= DAY_END_HOUR && (this.mode === 'aim' || this.mode === 'waiting' || this.mode === 'charging')) {
        this.day.hour = DAY_END_HOUR;
        this.mode = 'results';
        this.bobber = null;
        this.pending = null;
        this.sound.catchFanfare(3);
      }
    }

    if (this.mode === 'charging') {
      this.power = Math.min(1, this.power + dt / 1.15);
    } else if (this.mode === 'casting' && this.cast) {
      this.cast.t += dt / this.cast.duration;
      if (this.cast.t >= 1) this.landCast();
    } else if (this.mode === 'waiting') {
      this.waitTimer -= dt;
      // The interested fish shadow slides toward the bobber.
      const nearest = this.shadows[0];
      nearest.x += Math.sign(this.bobber.x - nearest.x) * Math.min(Math.abs(this.bobber.x - nearest.x), 46 * dt);
      nearest.y += ((VIEW.waterline + 34) - nearest.y) * dt * 1.6;
      if (this.waitTimer <= 0) this.startBite();
    } else if (this.mode === 'bite') {
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) {
        this.day.lost += 1;
        this.say('It slipped the hook…', 'strike the instant the bobber dives', 1.9, '#ff9a7a');
        this.mode = 'aim';
        this.bobber = null;
        this.pending = null;
      }
    } else if (this.mode === 'reeling' && this.fight) {
      this.updateFight(dt);
    } else if (this.mode === 'caught') {
      this.caughtTimer -= dt;
      if (this.caughtTimer <= 0) this.finishCatchCard();
    }
  }

  updateFight(dt) {
    const fight = this.fight;
    const rod = GEAR.rod[this.day.gear.rod];
    const line = GEAR.line[this.day.gear.line];
    fight.moodTimer -= dt;
    if (fight.moodTimer <= 0) {
      const roll = this.random();
      if (fight.mood === 'surge') { fight.mood = 'rest'; fight.moodTimer = 1.1 + this.random() * 0.7; }
      else if (roll < 0.42) {
        fight.mood = 'surge';
        fight.moodTimer = 0.85 + this.random() * 0.6;
        this.splash(fight.fishX, VIEW.waterline + 4, 20, 1.2);
        this.sound.splash();
      } else if (roll < 0.72) { fight.mood = 'rest'; fight.moodTimer = 1.0 + this.random() * 0.8; }
      else { fight.mood = 'calm'; fight.moodTimer = 1.4 + this.random() * 1.1; }
    }
    const inSweetSpot = fight.tension >= 0.42 && fight.tension <= 0.76;
    if (this.held) {
      const reelRate = 1.55 * rod.reel * (inSweetSpot ? 1.55 : 1) / (0.7 + fight.species.fight * 0.45);
      fight.distance -= reelRate * dt;
      const strain = { surge: 2.25, calm: 1, rest: 0.5 }[fight.mood];
      fight.tension += (0.30 * fight.species.fight * strain / line.strength) * dt;
      this.reelClickTimer -= dt;
      if (this.reelClickTimer <= 0) { this.reelClickTimer = 0.09; this.sound.reelClick(); }
    } else {
      fight.tension -= 0.52 * dt;
      const pull = { surge: 1.05, calm: 0.34, rest: 0.1 }[fight.mood];
      fight.distance += pull * fight.species.fight * dt;
    }
    fight.tension = Math.max(0, fight.tension);
    fight.fishX = 338 + fight.distance * 52;
    fight.leap = fight.mood === 'surge'
      ? Math.max(0, Math.sin(this.time * 6.2)) * 30
      : Math.max(0, Math.sin(this.time * 2.4)) * 7;
    if (fight.tension >= 1) {
      this.sound.lineSnap();
      this.loseFish('The line snapped!');
    } else if (fight.distance <= 0.35) {
      this.landFish();
    } else if (fight.distance > fight.startDistance + 6.5) {
      this.loseFish('It ran to the deep and shook free…');
    }
  }

  bendAmount() {
    if (this.mode === 'reeling' && this.fight) return Math.min(1, 0.25 + this.fight.tension * 0.75);
    if (this.mode === 'bite') return 0.42;
    if (this.mode === 'charging') return 0.12 + this.power * 0.2;
    return 0.05;
  }

  hintText() {
    if (this.shopOpen) return 'Q rod · W bait · E line — or click a row · S / Esc back to the water · M mute';
    switch (this.mode) {
      case 'aim': return 'Mouse or 1/2/3 picks the spot · hold mouse / Space to charge the cast · S shop · M mute';
      case 'charging': return 'Release in the green band to land in your spot — rarer fish, faster bites';
      case 'casting': return '…';
      case 'waiting': return 'Watch the bobber — strike with click / Space the instant it dives';
      case 'bite': return 'NOW! Click or Space to set the hook!';
      case 'reeling': return 'Hold to reel · keep tension in the green sweet spot · release when it surges';
      case 'caught': return 'Counted in the log · click / Space to cast again · S to spend earnings in the shop';
      case 'results': return 'R or click for a new dawn — gear and coins carry over';
      default: return '';
    }
  }

  draw() {
    const { day } = this;
    const shadows = this.shadows.map((s) => ({
      x: s.x, y: s.y + Math.sin(this.time * 1.7 + s.phase) * 2.4,
      dir: s.dir, size: s.size,
    }));
    drawLakeScene(ctx, day.hour, this.time, shadows);
    if (this.mode === 'aim' || this.mode === 'charging') {
      drawSpotMarkers(ctx, SPOTS, this.spotId, this.time);
    }

    const swing = this.mode === 'casting' && this.cast
      ? Math.sin(Math.min(1, this.cast.t) * Math.PI) * 0.9
      : this.mode === 'charging' ? -0.35 - this.power * 0.3 : 0;
    const tip = drawDockAndAngler(ctx, this.bendAmount(), swing, this.time);

    if (this.mode === 'aim') {
      const centre = (this.spot.x[0] + this.spot.x[1]) / 2;
      drawAimGuide(ctx, tip, centre, 0.45);
    } else if (this.mode === 'charging') {
      drawAimGuide(ctx, tip, landingXForPower(this.power), this.power);
    } else if (this.mode === 'casting' && this.cast) {
      const t = Math.min(1, this.cast.t);
      const peakY = Math.min(this.cast.fromY, VIEW.waterline) - 120;
      const x = this.cast.fromX + (this.cast.toX - this.cast.fromX) * t;
      const y = (1 - t) * (1 - t) * this.cast.fromY + 2 * (1 - t) * t * peakY + t * t * this.cast.toY;
      drawLineTo(ctx, tip, x, y, 26);
      drawBobber(ctx, x, y + 4, 0);
    } else if ((this.mode === 'waiting' || this.mode === 'bite') && this.bobber) {
      const dipped = this.mode === 'bite' ? 1 : Math.max(0, Math.sin(this.time * 2.2)) * 0.22;
      drawLineTo(ctx, tip, this.bobber.x, this.bobber.y - 12, 34);
      drawBobber(ctx, this.bobber.x, this.bobber.y, dipped);
      if (this.mode === 'bite') {
        ctx.fillStyle = '#ffdf6b';
        ctx.font = 'bold 52px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(10,20,30,0.8)';
        ctx.shadowBlur = 8;
        ctx.fillText('!', this.bobber.x, VIEW.waterline - 34);
        ctx.shadowBlur = 0;
      }
    } else if (this.mode === 'reeling' && this.fight) {
      const fight = this.fight;
      const fishY = VIEW.waterline + 16 - fight.leap;
      const size = 44 + Math.min(52, fight.kg * 13);
      drawFish(ctx, fight.species, fight.fishX, fishY, size, true, this.time * 7);
      drawLineTo(ctx, tip, fight.fishX - size * 0.92, fishY - 4, 8, true);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(fight.fishX, VIEW.waterline + 6, size * 1.15, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.mode === 'caught' && this.caughtEntry) {
      const species = speciesById(this.caughtEntry.speciesId);
      drawLineTo(ctx, tip, 372, 238, 6, true);
      drawFish(ctx, species, 404, 252, 58, false, this.time * 5);
    }

    drawSplashParticles(ctx, this.particles);
    const showSpotTag = ['aim', 'charging', 'waiting', 'bite', 'reeling'].includes(this.mode);
    drawHud(ctx, day, showSpotTag ? `${phaseAtHour(day.hour).name} · ${this.spot.name}` : '');
    drawGearStrip(ctx, day);
    if (!this.shopOpen && this.mode !== 'results' && this.mode !== 'caught'
      && this.mode !== 'aim' && this.mode !== 'charging') drawMiniLog(ctx, day);
    if (this.mode === 'charging') drawPowerMeter(ctx, this.power, this.spot, powerBandForSpot(this.spot));
    if (this.mode === 'aim') {
      ctx.fillStyle = 'rgba(253,243,216,0.96)';
      ctx.font = 'italic 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(10,20,30,0.7)';
      ctx.shadowBlur = 6;
      ctx.fillText(`${this.spot.name}: ${this.spot.hint}`, 800, 92);
      ctx.shadowBlur = 0;
    }
    if (this.mode === 'reeling' && this.fight) drawTensionMeter(ctx, this.fight);
    if (this.banner && !this.shopOpen) drawBanner(ctx, this.banner.text, this.banner.sub, this.banner.color);
    if (this.mode === 'caught' && this.caughtEntry) drawCatchCard(ctx, day, this.caughtEntry, this.time);
    if (this.shopOpen) drawShopAndLog(ctx, day, this.shopMessage);
    if (this.mode === 'results') drawResults(ctx, day);
    drawControlsBar(ctx, this.hintText());
  }
}

// --- Deterministic screenshot staging (?shot=1..4) ---------------------
function seedLog(game, entries) {
  for (const [speciesId, kg, spotId] of entries) {
    recordCatch(game.day, speciesById(speciesId), kg, spotId);
  }
}

function stageShot(game, shot) {
  game.frozen = true;
  game.time = 12.4;
  if (shot === '1') {
    // Cover: golden hour, an Ember Trout leaping on a taut line.
    game.day.hour = 16.8;
    seedLog(game, [
      ['amber-perch', 0.62, 'open'], ['moonmirror-carp', 2.1, 'open'],
      ['copperfin-dace', 0.44, 'rocks'], ['reed-pikelet', 1.35, 'reeds'],
      ['amber-perch', 0.81, 'open'],
    ]);
    game.day.coins = 86;
    game.day.gear = { rod: 1, bait: 1, line: 0 };
    game.spotId = 'rocks';
    game.mode = 'reeling';
    const species = speciesById('ember-trout');
    game.fight = {
      species, kg: 1.46, spotId: 'rocks',
      distance: 7.9, startDistance: 11.4, tension: 0.62,
      mood: 'rest', moodTimer: 1, fishX: 338 + 7.9 * 52, leap: 26,
    };
    game.splash(game.fight.fishX - 30, VIEW.waterline + 6, 16, 1.1);
    game.splash(game.fight.fishX + 46, VIEW.waterline + 6, 12, 0.9);
    for (const p of game.particles) { p.age = 0.42; p.x += p.vx * 0.42; p.y += p.vy * 0.42 + 34; }
  } else if (shot === '2') {
    // Dawn: charging a long cast at the Deep Rocks.
    game.day.hour = 6.7;
    seedLog(game, [['velvet-minnow', 0.18, 'reeds']]);
    game.spotId = 'rocks';
    game.mode = 'charging';
    game.power = 0.79;
  } else if (shot === '3') {
    // Midday: a Rain Pearl counted, card and log on show.
    game.day.hour = 12.4;
    seedLog(game, [
      ['amber-perch', 0.55, 'open'], ['copperfin-dace', 0.6, 'rocks'],
      ['moonmirror-carp', 2.6, 'open'], ['ember-trout', 0.94, 'rocks'],
      ['reed-pikelet', 1.1, 'reeds'],
    ]);
    game.caughtEntry = recordCatch(game.day, speciesById('rain-pearl'), 0.92, 'open');
    game.day.coins = 164;
    game.mode = 'caught';
    game.splash(372, VIEW.waterline + 6, 26, 1.2);
    for (const p of game.particles) { p.age = 0.14; p.x += p.vx * 0.14; p.y += p.vy * 0.14 + 5; }
  } else if (shot === '4') {
    // Dusk: the shop and log — what the day was worth.
    game.day.hour = 19.05;
    seedLog(game, [
      ['amber-perch', 0.7, 'open'], ['ember-trout', 1.32, 'rocks'],
      ['moonmirror-carp', 3.05, 'open'], ['glass-eel', 0.74, 'rocks'],
      ['copperfin-dace', 0.51, 'rocks'], ['crown-sturgeon', 5.6, 'rocks'],
      ['reed-pikelet', 1.58, 'reeds'],
    ]);
    game.day.gear = { rod: 1, bait: 1, line: 1 };
    game.day.coins = 212;
    game.shopOpen = true;
    game.shopMessage = 'Cedar Rod, Honey Worm and Braided Line already bought today.';
    game.mode = 'aim';
  }
}

// --- Self-test (?test=1) ------------------------------------------------
function runSelfTests() {
  const checks = [];
  const check = (name, ok) => checks.push({ name, ok: Boolean(ok) });

  check('ten species across five rarities',
    SPECIES.length === 10 && new Set(SPECIES.map((s) => s.rarity)).size === 5);
  check('every species has a spot, an hour and a weight range',
    SPECIES.every((s) => s.spots.length > 0 && s.phases.length > 0 && s.kg[1] > s.kg[0]));
  check('three spots, three gear lines, three tiers each',
    SPOTS.length === 3 && Object.values(GEAR).every((tiers) => tiers.length === 3));
  check('clock and phases', clockLabel(6.5) === '06:30' && phaseAtHour(19).id === 'dusk'
    && phaseAtHour(12).id === 'midday');
  check('cast bands cover the lake', SPOTS.every((spot) => {
    const [low, high] = powerBandForSpot(spot);
    return low >= 0 && high <= 1 && high > low;
  }) && spotForLanding(landingXForPower(0.8)).id === 'rocks');

  const day = createDay();
  const random = makeSeededRandom(42);
  const rolled = rollFish(day, 'reeds', 0.9, random);
  check('rolled fish belongs to the spot', rolled.spots.includes('reeds'));
  check('weights stay in range', SPECIES.every((s) => {
    const kg = fishWeight(s, makeSeededRandom(7));
    return kg >= s.kg[0] - 0.01 && kg <= s.kg[1] + 0.01;
  }));

  const worthBefore = day.dayWorth;
  const entry = recordCatch(day, speciesById('ember-trout'), 1.2, 'rocks');
  check('catch is counted, valued and logged',
    day.log.length === 1 && entry.coins === catchCoins(speciesById('ember-trout'), 1.2)
    && day.dayWorth === worthBefore + entry.coins && day.best === entry);
  check('rarer fish pay more per kilo',
    catchCoins(speciesById('old-lantern'), 1) > catchCoins(speciesById('velvet-minnow'), 1));

  day.coins = 500;
  const bought = buyUpgrade(day, 'rod');
  check('shop sells the next tier and takes the coins',
    bought.ok && day.gear.rod === 1 && day.coins === 500 - GEAR.rod[1].price);
  day.coins = 1;
  check('shop refuses what the purse cannot cover', !buyUpgrade(day, 'bait').ok && day.gear.bait === 0);

  const richDay = createDay();
  recordCatch(richDay, speciesById('crown-sturgeon'), 8, 'rocks');
  recordCatch(richDay, speciesById('old-lantern'), 4, 'rocks');
  check('a legendary day grades S or A', ['S', 'A'].includes(gradeDay(richDay).grade));
  check('an empty day grades D', gradeDay(createDay()).grade === 'D');

  return checks;
}

// --- Boot, input and the frame loop -------------------------------------
const game = new EmberfinGame();
if (SHOT) stageShot(game, SHOT);

if (TEST) {
  const checks = runSelfTests();
  const passed = checks.every((entry) => entry.ok);
  document.title = passed ? 'TEST PASS' : 'TEST FAIL';
  game.frozen = true;
  game.draw();
  panelBox(ctx, 340, 70, 600, 330, 'Emberfin Lake self-test');
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  checks.forEach((entry, i) => {
    ctx.fillStyle = entry.ok ? '#a8e0b0' : '#ff9a7a';
    ctx.fillText(`${entry.ok ? 'PASS' : 'FAIL'}  ${entry.name}`, 368, 122 + i * 24);
  });
  ctx.fillStyle = passed ? '#a8e0b0' : '#ff9a7a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(passed ? 'TEST PASS' : 'TEST FAIL', 640, 382);
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.update(dt);
    game.draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  if (game.mode !== 'aim') return;
  const point = canvasPoint(event);
  if (point.x > 340) game.chooseSpot(spotForLanding(point.x).id);
});

canvas.addEventListener('pointerdown', (event) => {
  game.sound.wake();
  const point = canvasPoint(event);
  if (game.shopOpen) {
    const rows = [
      { kind: 'rod', y: 128 }, { kind: 'bait', y: 194 }, { kind: 'line', y: 260 },
    ];
    const row = rows.find((r) => point.x >= 356 && point.x <= 924 && point.y >= r.y && point.y <= r.y + 56);
    if (row) game.buy(row.kind);
    return;
  }
  if (game.mode === 'aim' && point.x > 340) game.chooseSpot(spotForLanding(point.x).id);
  game.press();
});

window.addEventListener('pointerup', () => game.release());

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'arrowup' || key === 'arrowdown') event.preventDefault();
  game.sound.wake();
  if (key === 'm') { game.say(game.sound.toggleMute() ? 'Sound off' : 'Sound on', '', 1.1); return; }
  if (key === 's' || key === 'tab') {
    event.preventDefault();
    if (game.mode === 'aim' || game.mode === 'caught' || game.shopOpen) {
      game.shopOpen = !game.shopOpen;
      game.shopMessage = '';
    }
    return;
  }
  if (key === 'escape') { game.shopOpen = false; return; }
  if (game.shopOpen) {
    if (key === 'q') game.buy('rod');
    if (key === 'w') game.buy('bait');
    if (key === 'e') game.buy('line');
    return;
  }
  if (key === '1') game.chooseSpot('reeds');
  else if (key === '2') game.chooseSpot('open');
  else if (key === '3') game.chooseSpot('rocks');
  else if (key === 'a' || key === 'arrowleft') {
    const index = Math.max(0, SPOTS.findIndex((s) => s.id === game.spotId) - 1);
    game.chooseSpot(SPOTS[index].id);
  } else if (key === 'd' || key === 'arrowright') {
    const index = Math.min(SPOTS.length - 1, SPOTS.findIndex((s) => s.id === game.spotId) + 1);
    game.chooseSpot(SPOTS[index].id);
  } else if (key === 'r' && game.mode === 'results') game.newDay();
  else if (key === ' ') game.press();
});

window.addEventListener('keyup', (event) => {
  if (event.key === ' ') game.release();
});

// Exposed for the maker's headless play-test; harmless in normal play.
window.__emberfin = game;
