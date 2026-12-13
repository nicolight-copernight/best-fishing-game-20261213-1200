// La Pesca del Ilopango — constantes del lago: especies, zonas y equipo.
// Todo el juego vive en un lienzo de 1280x800; el agua empieza en y=330.
export const W = 1280;
export const H = 800;
export const WATER_Y = 330;
export const DOCK_Y = 318;
export const DAY_SECONDS = 240; // un día de pesca: 4 minutos reales

// Especies del lago y los ríos de El Salvador. depth: 0 orilla, 1 media, 2 hondo.
// fight: fuerza al pelear; value: monedas por kilo; rare: peso en el sorteo.
export const SPECIES = [
  { id: 'pepesca',  name: 'Pepesca',        depth: 0, minKg: 0.05, maxKg: 0.25, fight: 0.25, value: 18,  rare: 30, body: '#c8d6c9', fin: '#7fae8b', stripe: '#5d8a6a', len: 46 },
  { id: 'mojarra',  name: 'Mojarra',        depth: 0, minKg: 0.2,  maxKg: 0.9,  fight: 0.45, value: 26,  rare: 28, body: '#9db8a4', fin: '#5f8a6d', stripe: '#476b52', len: 74 },
  { id: 'tilapia',  name: 'Tilapia',        depth: 1, minKg: 0.4,  maxKg: 1.6,  fight: 0.6,  value: 34,  rare: 22, body: '#8fa3b8', fin: '#5b7a99', stripe: '#42586e', len: 88 },
  { id: 'machaca',  name: 'Machaca',        depth: 1, minKg: 0.5,  maxKg: 2.2,  fight: 0.85, value: 48,  rare: 14, body: '#d8c98a', fin: '#b39a4e', stripe: '#8a7434', len: 96 },
  { id: 'guapote',  name: 'Guapote tigre',  depth: 1, minKg: 0.6,  maxKg: 2.8,  fight: 1.0,  value: 72,  rare: 10, body: '#c9a24d', fin: '#8a5a2b', stripe: '#5e3c17', len: 104 },
  { id: 'bagre',    name: 'Bagre',          depth: 2, minKg: 0.8,  maxKg: 4.5,  fight: 1.15, value: 58,  rare: 12, body: '#6e7f8c', fin: '#46545f', stripe: '#33404a', len: 118 },
  { id: 'diablo',   name: 'Pez diablo',     depth: 2, minKg: 0.3,  maxKg: 1.4,  fight: 0.9,  value: 95,  rare: 6,  body: '#4a4038', fin: '#2e2822', stripe: '#171310', len: 82 },
  { id: 'robalo',   name: 'Róbalo',         depth: 2, minKg: 1.5,  maxKg: 7.0,  fight: 1.5,  value: 130, rare: 5,  body: '#b9c9c4', fin: '#7d9991', stripe: '#33544c', len: 132 },
];

// Tres puestos de pesca sobre el muelle: cambian la profundidad y el botín.
export const SPOTS = [
  { id: 'juncos',  name: 'Los juncos',    x: 300, depthBias: 0, hint: 'Pepescas y mojarras entre la hierba' },
  { id: 'muelle',  name: 'Punta del muelle', x: 640, depthBias: 1, hint: 'Tilapias, machacas y guapotes' },
  { id: 'hondo',   name: 'El hondo',      x: 980, depthBias: 2, hint: 'Bagres, pez diablo y róbalos' },
];

// La tienda de doña Carmen: carnada y mejoras que se notan al lanzar y pelear.
export const SHOP = [
  { id: 'masa',    name: 'Masa de maíz',    price: 6,  kind: 'bait',  bait: 6,  desc: '+6 carnadas. La de siempre.' },
  { id: 'camaron', name: 'Camarón de río',  price: 18, kind: 'bait',  bait: 6,  desc: '+6 carnadas. Pican más rápido y mejor.' },
  { id: 'linea',   name: 'Sedal reforzado',  price: 45, kind: 'line',  desc: 'La tensión aguanta 40% más.' },
  { id: 'cana',    name: 'Caña de bambú fino', price: 70, kind: 'rod', desc: 'Lanzas más lejos y recoges más rápido.' },
  { id: 'cafe',    name: 'Café de altura',   price: 12, kind: 'coffee', desc: '+45 segundos de día. Como en casa.' },
];

// Fases del día: el cielo, el agua y qué peces se mueven.
export const PHASES = [
  { id: 'amanecer', name: 'Amanecer', until: 0.25, sky: ['#2e4a6b', '#e8a56b'], water: ['#2f6f7e', '#173f4d'], sun: 0.18 },
  { id: 'manana',   name: 'Mañana',   until: 0.55, sky: ['#7ec3e8', '#dff2f7'], water: ['#3d9db8', '#1d5f78'], sun: 0.55 },
  { id: 'tarde',    name: 'Tarde',    until: 0.82, sky: ['#6ba8d8', '#f7d9a0'], water: ['#35839e', '#1a5268'], sun: 0.85 },
  { id: 'atardecer',name: 'Atardecer',until: 1.01, sky: ['#3a3f6e', '#f28c5a'], water: ['#2c5f74', '#14303f'], sun: 0.97 },
];

export function phaseAt(dayT) {
  return PHASES.find((p) => dayT < p.until) || PHASES[PHASES.length - 1];
}
