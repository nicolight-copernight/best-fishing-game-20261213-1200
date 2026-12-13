// Escenas de captura (?shot=fight|cast|caught|shop): estados reales del juego,
// armados con las mismas piezas que usa una partida, para que la foto sea honesta.
import { SPECIES, WATER_Y } from './config.js';
import { MODE, say } from './world.js';

function basket(state) {
  const byId = Object.fromEntries(SPECIES.map((s) => [s.id, s]));
  state.catches = [
    { species: byId.pepesca, kg: 0.14, value: 3 },
    { species: byId.mojarra, kg: 0.62, value: 16 },
    { species: byId.machaca, kg: 0.88, value: 42 },
    { species: byId.tilapia, kg: 1.18, value: 40 },
    { species: byId.guapote, kg: 1.94, value: 140 },
  ];
  state.stats.bestKg = 1.94;
  state.coins = 86;
  state.bait = 9;
}

export function applyShot(state, shot) {
  if (!shot) return false;
  basket(state);
  if (shot === 'fight') {
    // Portada: róbalo enganchado al atardecer, tensión en verde, canasta contada.
    state.mode = MODE.FIGHT;
    state.dayLeft = state.dayTotal * 0.14;
    state.spotIndex = 2; state.fisherX = 980; state.facing = -1;
    const robalo = SPECIES.find((s) => s.id === 'robalo');
    state.hooked = { species: robalo, kg: 4.62, x: 430, y: WATER_Y + 74, stamina: 0.62, runT: 0.8, runDir: -1, phase: 2.1 };
    state.lineDist = 550; state.tension = 0.55;
    state.bobber = { x: 430, y: WATER_Y + 6, landed: true, sink: 10 };
    say(state, '¡Picó un róbalo! Recoge en verde, suelta cuando corra.', 99);
  } else if (shot === 'cast') {
    state.mode = MODE.WAIT;
    state.dayLeft = state.dayTotal * 0.72;
    state.spotIndex = 1; state.fisherX = 640; state.facing = 1;
    state.bobber = { x: 1085, y: WATER_Y + 6, landed: true, sink: 4 };
    state.biteTimer = 2.4;
    say(state, 'Cayó en aguas medias. A esperar el ¡!…', 99);
  } else if (shot === 'caught') {
    state.mode = MODE.CAUGHT;
    state.dayLeft = state.dayTotal * 0.45;
    state.spotIndex = 1; state.fisherX = 640; state.facing = 1;
    say(state, '', 0);
  } else if (shot === 'shop') {
    state.mode = MODE.SHOP;
    state.dayLeft = state.dayTotal * 0.3;
    state.shopIndex = 3;
    state.gear.line = true;
    say(state, '', 0);
  } else {
    return false;
  }
  return true;
}
