// La tienda de doña Carmen y la bitácora del día: vender, comprar y contar.
import { SHOP } from './config.js';
import { MODE, say, totalKg, totalValue } from './world.js';
import { sfx } from './audio.js';

export function sellAll(state) {
  if (state.catches.length === 0) { say(state, 'Doña Carmen: «¿Y los pescados, pues?»'); sfx.denied(); return 0; }
  const gain = totalValue(state);
  state.coins += gain;
  state.sold = (state.sold || 0) + state.catches.length;
  state.catches = [];
  sfx.coin();
  say(state, `Vendidos. +${gain} monedas. «Buena pesca, cipote.»`);
  return gain;
}

export function buyItem(state, item) {
  if (item.kind === 'line' && state.gear.line) { say(state, 'Ya llevas el sedal reforzado.'); sfx.denied(); return false; }
  if (item.kind === 'rod' && state.gear.rod) { say(state, 'Ya llevas la caña de bambú fino.'); sfx.denied(); return false; }
  if (state.coins < item.price) { say(state, `Te faltan ${item.price - state.coins} monedas.`); sfx.denied(); return false; }
  state.coins -= item.price;
  if (item.kind === 'bait') { state.bait += item.bait; state.baitKind = item.id; }
  if (item.kind === 'line') state.gear.line = true;
  if (item.kind === 'rod') state.gear.rod = true;
  if (item.kind === 'coffee') { state.dayLeft += 45; state.dayTotal += 45; }
  sfx.buy();
  say(state, `Comprado: ${item.name}.`);
  return true;
}

export function shopRows(state) {
  return SHOP.map((item) => ({
    ...item,
    owned: (item.kind === 'line' && state.gear.line) || (item.kind === 'rod' && state.gear.rod),
    afford: state.coins >= item.price,
  }));
}

// Resumen del día para la bitácora y el cierre: qué valió la jornada.
export function daySummary(state) {
  const bySpecies = new Map();
  for (const c of state.catches) {
    const row = bySpecies.get(c.species.id) || { species: c.species, n: 0, kg: 0, value: 0 };
    row.n += 1; row.kg += c.kg; row.value += c.value;
    bySpecies.set(c.species.id, row);
  }
  return {
    count: state.catches.length + (state.sold || 0),
    inBasket: state.catches.length,
    kg: Math.round(totalKg(state) * 100) / 100,
    basketValue: totalValue(state),
    coins: state.coins,
    bestKg: state.stats.bestKg,
    rows: [...bySpecies.values()].sort((a, b) => b.value - a.value),
  };
}

export function openShop(state) {
  state.mode = MODE.SHOP;
  state.shopIndex = 0;
}
export function closeShop(state) {
  state.mode = MODE.AIM;
}
