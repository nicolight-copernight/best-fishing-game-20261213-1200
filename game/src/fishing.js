// La pesca en sí: cargar el lance, esperar la picada, clavar y pelear.
// La pelea se lee: el pez corre, la tensión sube; recoger a destiempo rompe el sedal.
import { DOCK_Y, WATER_Y, W } from './config.js';
import { clamp } from './random.js';
import { MODE, addRipple, addSplash, rollKg, rollSpecies, say, spotOf } from './world.js';
import { sfx } from './audio.js';

export function rodTip(state) {
  const bend = state.mode === MODE.FIGHT ? clamp(state.tension, 0, 1.2) * 26 : state.power * 14;
  return { x: state.fisherX + state.facing * (58 - bend * 0.4), y: DOCK_Y - 118 + bend };
}

export function startCharge(state) {
  if (state.bait <= 0) { say(state, 'Sin carnada. Pasa por la tienda de doña Carmen (T).'); sfx.denied(); return; }
  state.mode = MODE.CHARGE;
  state.power = 0; state.powerDir = 1;
}

export function releaseCast(state) {
  const tip = rodTip(state);
  const reach = (state.gear.rod ? 1.22 : 1) * (240 + state.power * 430);
  const angle = state.aimAngle; // radianes, negativo hacia arriba
  const speed = reach * 1.55;
  state.bobber = {
    x: tip.x, y: tip.y,
    vx: Math.cos(angle) * speed * state.facing,
    vy: Math.sin(angle) * speed,
    landed: false, sink: 0,
  };
  state.bait -= 1;
  state.stats.casts += 1;
  state.mode = MODE.FLY;
  sfx.cast();
}

function castDepthOf(state) {
  // Lejos del muelle = más hondo; la zona elegida también empuja.
  const dist = Math.abs(state.bobber.x - state.fisherX);
  const byDist = dist > 430 ? 2 : dist > 240 ? 1 : 0;
  return clamp(Math.round((byDist + spotOf(state).depthBias) / 2 + (dist > 520 ? 0.5 : 0)), 0, 2);
}

function scheduleBite(state) {
  const base = state.baitKind === 'camaron' ? 2.2 : 3.6;
  state.biteTimer = base + state.rng() * 5.5;
  state.nibbles = 0;
}

export function tryHook(state) {
  if (state.mode === MODE.BITE) {
    const depth = castDepthOf(state);
    const species = rollSpecies(state, depth);
    const kg = rollKg(state, species);
    state.hooked = {
      species, kg,
      x: state.bobber.x, y: WATER_Y + 46 + depth * 90,
      stamina: 0.55 + species.fight * 0.55 + kg * 0.08,
      runT: 0, runDir: state.bobber.x > state.fisherX ? 1 : -1, phase: 0,
    };
    state.lineDist = Math.abs(state.bobber.x - state.fisherX);
    state.tension = 0.35;
    state.mode = MODE.FIGHT;
    state.stats.bites += 1;
    addSplash(state, state.bobber.x, WATER_Y + 4, 22, 1.1);
    sfx.hook(); sfx.splash(true);
    say(state, `¡Picó! Algo tira… ${species.fight >= 1 ? 'y tira fuerte.' : ''}`, 2);
  } else if (state.mode === MODE.WAIT) {
    say(state, 'Todavía no… espera el ¡! sobre el flotador.', 1.6);
    sfx.plip();
  }
}

function landFish(state) {
  const { species, kg } = state.hooked;
  const value = Math.max(2, Math.round(kg * species.value));
  state.catches.push({ species, kg, value });
  state.stats.bestKg = Math.max(state.stats.bestKg, kg);
  state.mode = MODE.CAUGHT;
  state.caughtAt = state.time;
  addSplash(state, state.fisherX + state.facing * 70, WATER_Y + 2, 30, 1.3);
  sfx.catchFish();
}

function loseFish(state, why) {
  if (why === 'snap') { state.stats.snapped += 1; sfx.snap(); say(state, '¡Se rompió el sedal! Recoge solo cuando el pez afloje.'); }
  else { state.stats.escaped += 1; sfx.escape(); say(state, 'Se soltó… La próxima, clava justo en el ¡!'); }
  state.hooked = null; state.bobber = null; state.tension = 0;
  state.mode = MODE.AIM;
}

export function updateFishing(state, dt, input) {
  const b = state.bobber;
  switch (state.mode) {
    case MODE.CHARGE: {
      state.power += state.powerDir * dt * 1.15;
      if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
      if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
      break;
    }
    case MODE.FLY: {
      b.vy += 780 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y >= WATER_Y + 6 && b.vy > 0) {
        b.y = WATER_Y + 6; b.landed = true;
        b.x = clamp(b.x, 40, W - 40);
        addRipple(state, b.x, WATER_Y + 8, true);
        addSplash(state, b.x, WATER_Y + 4, 14, 0.8);
        sfx.splash();
        scheduleBite(state);
        state.mode = MODE.WAIT;
        const d = ['orilla', 'aguas medias', 'el hondo'][castDepthOf(state)];
        say(state, `Cayó en ${d}. A esperar…`, 1.8);
      }
      break;
    }
    case MODE.WAIT: {
      b.sink = Math.sin(state.time * 2.2) * 2.5;
      state.biteTimer -= dt;
      // Toquecitos de aviso antes de la picada buena.
      if (state.biteTimer < 1.6 && state.nibbles === 0) { state.nibbles = 1; addRipple(state, b.x, WATER_Y + 8); sfx.plip(); }
      if (state.biteTimer < 0.7 && state.nibbles === 1) { state.nibbles = 2; b.sink = 7; addRipple(state, b.x, WATER_Y + 8); sfx.plip(); }
      if (state.biteTimer <= 0) {
        state.mode = MODE.BITE;
        state.biteWindow = state.baitKind === 'camaron' ? 0.95 : 0.8;
        b.sink = 13;
        addRipple(state, b.x, WATER_Y + 8, true);
        sfx.bite();
      }
      break;
    }
    case MODE.BITE: {
      state.biteWindow -= dt;
      b.sink = 13 + Math.sin(state.time * 26) * 3;
      if (state.biteWindow <= 0) {
        say(state, 'Se llevó la carnada…');
        state.bobber = null;
        state.mode = MODE.AIM;
        sfx.escape();
      }
      break;
    }
    case MODE.FIGHT: {
      const h = state.hooked;
      h.phase += dt * (4 + h.species.fight * 3);
      h.runT -= dt;
      if (h.runT <= 0) {
        // El pez decide: correr lejos, venir hacia ti o quedarse forcejeando.
        const roll = state.rng();
        h.runDir = roll < 0.52 ? Math.sign(h.x - state.fisherX) || 1 : roll < 0.78 ? -Math.sign(h.x - state.fisherX) : 0;
        h.runT = 0.7 + state.rng() * 1.1;
      }
      const strength = h.species.fight * (0.55 + h.stamina * 0.6);
      const reeling = input.reel;
      // Distancia: el pez se aleja al correr; el carrete lo acerca si no hay exceso de tensión.
      let dDist = h.runDir * (46 + strength * 62) * dt;
      if (reeling) dDist -= (state.gear.rod ? 118 : 96) * dt;
      state.lineDist = clamp(state.lineDist + dDist, 26, 760);
      h.x = state.fisherX + Math.sign(h.x - state.fisherX || state.facing) * state.lineDist;
      h.x = clamp(h.x, 30, W - 30);
      h.y += ((WATER_Y + 40 + Math.sin(h.phase * 0.7) * 26) - h.y) * dt * 2;
      // Tensión: sube si recoges contra la corrida; baja si sueltas o el pez viene.
      const limit = state.gear.line ? 1.4 : 1.0;
      let dTen = 0;
      if (reeling && h.runDir !== 0 && Math.sign(h.x - state.fisherX) === h.runDir) dTen += strength * 0.85;
      else if (reeling) dTen += strength * 0.22;
      else dTen -= 0.55;
      if (h.runDir === 0) dTen -= 0.18;
      // Inclinar la caña hacia el pez (A/D) alivia un poco.
      if (input.lean === Math.sign(h.x - state.fisherX)) dTen -= 0.22;
      state.tension = clamp(state.tension + dTen * dt, 0, limit + 0.25);
      // Cansancio: pelear contra tensión sana lo agota; sin tensión se recupera.
      if (state.tension > 0.32) h.stamina -= dt * (0.05 + state.tension * 0.075);
      else h.stamina = clamp(h.stamina + dt * 0.02, 0, 1.6);
      if (reeling && Math.random() < dt * 14) sfx.reel();
      if (state.time % 0.4 < dt) addRipple(state, h.x, WATER_Y + 6);
      if (state.tension >= limit) { loseFish(state, 'snap'); break; }
      if (state.lineDist >= 755) { loseFish(state, 'escape'); break; }
      if (state.lineDist <= 30 || h.stamina <= 0) {
        if (h.stamina <= 0) state.lineDist = Math.max(26, state.lineDist - 260 * dt * 4);
        if (state.lineDist <= 34) landFish(state);
      }
      break;
    }
    default: break;
  }
}

export function cancelCast(state) {
  state.bobber = null; state.hooked = null; state.tension = 0; state.power = 0;
  state.mode = MODE.AIM;
}
