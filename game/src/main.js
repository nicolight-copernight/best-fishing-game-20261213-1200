// La Pesca del Ilopango — bucle principal y controles (teclado y ratón).
// Mantener para cargar/recoger, soltar para lanzar; A/D camina e inclina la caña.
import { H, SPOTS, W } from './config.js';
import { clamp } from './random.js';
import { MODE, newGame, say, updateAmbient } from './world.js';
import { cancelCast, releaseCast, startCharge, tryHook, updateFishing } from './fishing.js';
import { buyItem, closeShop, openShop, sellAll } from './shop.js';
import { SHOP } from './config.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { initAudio, sfx, toggleMute, updateMusic } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) || 7;
let state = newGame(seed);
const isShot = applyShot(state, params.get('shot'));

const keys = new Set();
let pointerHeld = false;
let actionHeld = false; // espacio o clic sostenido

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function pressAction() {
  initAudio();
  if (actionHeld) return;
  actionHeld = true;
  switch (state.mode) {
    case MODE.TITLE: state.mode = MODE.AIM; say(state, 'Elige zona con 1/2/3 y mantén ESPACIO para cargar el lance.'); break;
    case MODE.AIM: startCharge(state); break;
    case MODE.WAIT: case MODE.BITE: tryHook(state); break;
    case MODE.CAUGHT: state.mode = MODE.AIM; break;
    case MODE.END: state = newGame(seed + Math.floor(Math.random() * 1000)); state.mode = MODE.AIM; break;
    default: break;
  }
}
function releaseAction() {
  if (!actionHeld) return;
  actionHeld = false;
  if (state.mode === MODE.CHARGE) releaseCast(state);
}

addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  initAudio();
  if (e.code === 'Space') pressAction();
  if (e.code === 'KeyM') say(state, toggleMute() ? 'Sonido apagado.' : 'Sonido encendido.', 1.4);
  if (e.code === 'KeyT') {
    if (state.mode === MODE.SHOP) closeShop(state);
    else if ([MODE.AIM, MODE.CAUGHT].includes(state.mode)) openShop(state);
  }
  if (e.code === 'Escape') {
    if (state.mode === MODE.SHOP) closeShop(state);
    else if ([MODE.WAIT, MODE.BITE, MODE.CHARGE].includes(state.mode)) { cancelCast(state); say(state, 'Recogiste el sedal.'); }
  }
  if (['Digit1', 'Digit2', 'Digit3'].includes(e.code) && state.mode === MODE.AIM) {
    state.spotIndex = Number(e.code.slice(-1)) - 1;
    say(state, `${SPOTS[state.spotIndex].name}: ${SPOTS[state.spotIndex].hint}`);
  }
  if (state.mode === MODE.SHOP) {
    const max = SHOP.length; // última fila: vender
    if (e.code === 'ArrowUp' || e.code === 'KeyW') state.shopIndex = (state.shopIndex + max) % (max + 1);
    if (e.code === 'ArrowDown' || e.code === 'KeyS') state.shopIndex = (state.shopIndex + 1) % (max + 1);
    if (e.code === 'Enter') {
      if (state.shopIndex === SHOP.length) sellAll(state);
      else buyItem(state, SHOP[state.shopIndex]);
    }
  }
  if (e.code === 'Enter' && state.mode === MODE.END) pressAction();
  if (e.code === 'Enter' && state.mode === MODE.TITLE) pressAction();
});
addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'Space') releaseAction();
});
canvas.addEventListener('pointerdown', (e) => { pointerHeld = true; pressAction(); });
addEventListener('pointerup', () => { pointerHeld = false; releaseAction(); });

function inputState() {
  const left = keys.has('KeyA') || keys.has('ArrowLeft');
  const right = keys.has('KeyD') || keys.has('ArrowRight');
  return {
    move: (right ? 1 : 0) - (left ? 1 : 0),
    lean: (right ? 1 : 0) - (left ? 1 : 0),
    reel: actionHeld,
  };
}

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  const input = inputState();
  if (!isShot) {
    updateAmbient(state, dt);
    if (state.mode === MODE.AIM && input.move !== 0) {
      state.fisherX = clamp(state.fisherX + input.move * 230 * dt, 120, W - 120);
      state.facing = input.move;
      state.walkPhase += dt * 11;
      // La zona sigue al pescador: el letrero más cercano manda en el botín.
      let best = 0, bestD = 1e9;
      SPOTS.forEach((s, i) => { const d = Math.abs(s.x - state.fisherX); if (d < bestD) { bestD = d; best = i; } });
      state.spotIndex = best;
    }
    if (state.mode === MODE.AIM) {
      // Apuntar con W/S o ↑/↓ cambia el ángulo del lance.
      if (keys.has('KeyW') || keys.has('ArrowUp')) state.aimAngle = clamp(state.aimAngle - dt * 0.9, -1.25, -0.45);
      if (keys.has('KeyS') || keys.has('ArrowDown')) state.aimAngle = clamp(state.aimAngle + dt * 0.9, -1.25, -0.45);
    }
    updateFishing(state, dt, input);
    if (![MODE.TITLE, MODE.END].includes(state.mode)) {
      state.dayLeft -= dt;
      if (state.dayLeft <= 0) {
        state.dayLeft = 0;
        state.mode = MODE.END;
        sfx.dayEnd();
      }
    }
    updateMusic(dt, ![MODE.TITLE, MODE.SHOP, MODE.END].includes(state.mode));
  } else {
    // En captura, el agua se mueve pero la escena queda como se armó.
    state.time += dt;
    updateAmbient(state, dt * 0.6);
  }
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
