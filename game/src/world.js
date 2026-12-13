// El estado del día de pesca y los peces que rondan bajo la superficie.
import { DAY_SECONDS, SPOTS, SPECIES, WATER_Y, W } from './config.js';
import { clamp, makeRng, pickWeighted } from './random.js';

export const MODE = {
  TITLE: 'title', AIM: 'aim', CHARGE: 'charge', FLY: 'fly', WAIT: 'wait',
  BITE: 'bite', FIGHT: 'fight', CAUGHT: 'caught', SHOP: 'shop', END: 'end',
};

export function newGame(seed = 1) {
  const rng = makeRng(seed);
  const state = {
    rng, seed, mode: MODE.TITLE, time: 0,
    dayLeft: DAY_SECONDS, dayTotal: DAY_SECONDS,
    spotIndex: 1, fisherX: SPOTS[1].x, facing: 1, walkPhase: 0,
    aimAngle: -0.9, power: 0, powerDir: 1,
    bobber: null, // {x,y,vx,vy,landed,ripple}
    biteTimer: 0, biteWindow: 0, nibbles: 0,
    hooked: null, // {species, kg, x, y, stamina, runT, runDir}
    tension: 0, lineDist: 0, reelHeld: false, lean: 0,
    bait: 14, baitKind: 'masa', coins: 20,
    gear: { line: false, rod: false },
    catches: [], // {species, kg, value}
    message: '', messageT: 0,
    shopIndex: 0, logScroll: 0,
    shadows: [], ripples: [], splashes: [], birds: [],
    stats: { casts: 0, bites: 0, escaped: 0, snapped: 0, bestKg: 0 },
    endShown: false,
  };
  for (let i = 0; i < 9; i++) state.shadows.push(spawnShadow(state, true));
  for (let i = 0; i < 5; i++) state.birds.push({ x: rng() * W, y: 50 + rng() * 110, v: 14 + rng() * 22, flap: rng() * 6 });
  return state;
}

export function spotOf(state) { return SPOTS[state.spotIndex]; }
export function dayT(state) { return clamp(1 - state.dayLeft / state.dayTotal, 0, 1); }
export function totalKg(state) { return state.catches.reduce((s, c) => s + c.kg, 0); }
export function totalValue(state) { return state.catches.reduce((s, c) => s + c.value, 0); }

export function say(state, text, seconds = 2.6) {
  state.message = text;
  state.messageT = seconds;
}

// Una sombra bajo el agua: especie según profundidad, nadando de un lado a otro.
export function spawnShadow(state, anywhere = false) {
  const depth = Math.floor(state.rng() * 3);
  const species = pickWeighted(state.rng, SPECIES.filter((s) => Math.abs(s.depth - depth) <= 1),
    (s) => s.rare / (1 + Math.abs(s.depth - depth) * 2));
  const dir = state.rng() < 0.5 ? -1 : 1;
  return {
    species, depth,
    x: anywhere ? 60 + state.rng() * (W - 120) : (dir > 0 ? -80 : W + 80),
    y: WATER_Y + 70 + depth * 120 + state.rng() * 60,
    dir, speed: 22 + state.rng() * 34, phase: state.rng() * 6.28,
    scale: 0.55 + state.rng() * 0.5,
  };
}

export function updateAmbient(state, dt) {
  state.time += dt;
  if (state.messageT > 0) state.messageT -= dt;
  for (const sh of state.shadows) {
    sh.x += sh.dir * sh.speed * dt;
    sh.phase += dt * 3;
    if (sh.x < -140 || sh.x > W + 140) Object.assign(sh, spawnShadow(state));
  }
  for (const b of state.birds) {
    b.x += b.v * dt; b.flap += dt * 7;
    if (b.x > W + 40) { b.x = -40; b.y = 40 + state.rng() * 120; }
  }
  state.ripples = state.ripples.filter((r) => (r.age += dt) < r.life);
  state.splashes = state.splashes.filter((p) => {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt;
    return p.age < p.life;
  });
}

export function addRipple(state, x, y, big = false) {
  state.ripples.push({ x, y, age: 0, life: big ? 1.6 : 1.1, big });
}
export function addSplash(state, x, y, n = 16, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (state.rng() - 0.5) * 1.5;
    const v = (90 + state.rng() * 190) * power;
    state.splashes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 0.45 + state.rng() * 0.4, r: 1.6 + state.rng() * 2.6 });
  }
}

// Qué pica aquí y ahora: zona, profundidad del lance, carnada y hora mandan.
export function rollSpecies(state, castDepth) {
  const bias = spotOf(state).depthBias;
  const t = dayT(state);
  const duskBonus = t > 0.8 ? 1.8 : 1; // al atardecer salen los grandes
  return pickWeighted(state.rng, SPECIES, (s) => {
    let w = s.rare;
    w /= 1 + Math.abs(s.depth - castDepth) * 2.4;
    w /= 1 + Math.abs(s.depth - bias) * 1.1;
    if (state.baitKind === 'camaron' && s.value >= 48) w *= 1.9;
    if (s.fight >= 1) w *= duskBonus;
    return w;
  });
}

export function rollKg(state, species) {
  const r = state.rng();
  const kg = species.minKg + (species.maxKg - species.minKg) * r * r; // los grandes cuestan
  return Math.round(kg * 100) / 100;
}
