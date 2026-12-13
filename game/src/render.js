// Todo lo que se ve: el lago de Ilopango al amanecer, el muelle, el pescador,
// los peces con su especie y color, y los paneles de bitácora y tienda.
import { DOCK_Y, H, SPOTS, W, WATER_Y, phaseAt } from './config.js';
import { clamp, lerp } from './random.js';
import { MODE, dayT, spotOf, totalValue } from './world.js';
import { rodTip } from './fishing.js';
import { daySummary, shopRows } from './shop.js';
import { isMuted } from './audio.js';

const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(16,34,40,${alpha})`;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, s, x, y, size, color = '#fff7e8', align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(10,25,30,0.55)';
  ctx.fillText(s, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function drawSky(ctx, state) {
  const phase = phaseAt(dayT(state));
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, phase.sky[0]); g.addColorStop(1, phase.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y);
  // Sol que cruza el cielo según la hora.
  const sunX = lerp(150, W - 150, phase.sun);
  const sunY = 235 - Math.sin(phase.sun * Math.PI) * 150;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255,226,160,0.95)');
  glow.addColorStop(0.25, 'rgba(255,190,110,0.55)');
  glow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, 6.29); ctx.fill();
  // Nubes lentas.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + state.time * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 52 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [12, -12, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, 6.29); ctx.fill();
    }
  }
  // Pájaros.
  ctx.strokeStyle = 'rgba(30,45,55,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const b of state.birds) {
    const f = Math.sin(b.flap) * 6;
    ctx.beginPath();
    ctx.moveTo(b.x - 11, b.y + f); ctx.quadraticCurveTo(b.x - 4, b.y - 4, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 4, b.y - 4, b.x + 11, b.y + f);
    ctx.stroke();
  }
  // Cerros de la caldera y el volcán al fondo.
  ctx.fillStyle = 'rgba(52,86,84,0.75)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.lineTo(0, 238); ctx.quadraticCurveTo(190, 150, 380, 226);
  ctx.quadraticCurveTo(520, 120, 660, 214);
  ctx.quadraticCurveTo(830, 96, 1010, 208);
  ctx.quadraticCurveTo(1160, 160, W, 232);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(38,66,66,0.9)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y); ctx.lineTo(0, 286);
  ctx.quadraticCurveTo(260, 214, 520, 278);
  ctx.quadraticCurveTo(820, 206, W, 284);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
}

function drawWater(ctx, state) {
  const phase = phaseAt(dayT(state));
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, phase.water[0]); g.addColorStop(1, phase.water[1]);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // Brillo del sol sobre el agua.
  const sunX = lerp(150, W - 150, phase.sun);
  ctx.fillStyle = 'rgba(255,220,150,0.13)';
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 12 + i * 17;
    const wob = Math.sin(state.time * 1.7 + i * 2.63) * (16 + i * 2.4);
    const w = 18 + ((i * 37) % 46) + Math.sin(state.time * 3 + i * 1.3) * 8;
    ctx.fillRect(sunX - w / 2 + wob, y, w, 3);
  }
  // Olas suaves.
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    ctx.beginPath();
    const y = WATER_Y + 34 + row * 52;
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.018 + state.time * 1.4 + row * 1.7) * 3.4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Juncos a la izquierda y rocas a la derecha marcan las zonas.
  drawReeds(ctx, state, 36, 7);
  drawReeds(ctx, state, 150, 5);
  ctx.fillStyle = '#5c665f';
  for (const [x, y, r] of [[1120, 356, 44], [1186, 368, 34], [1064, 372, 26]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.52, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#75827a';
    ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.22, r * 0.55, r * 0.26, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#5c665f';
  }
  // Ondas y salpicaduras.
  for (const r of state.ripples) {
    const t = r.age / r.life;
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - t)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 8 + t * (r.big ? 74 : 42), 3 + t * (r.big ? 18 : 11), 0, 0, 6.29);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(235,250,255,0.9)';
  for (const p of state.splashes) {
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
  }
}

function drawReeds(ctx, state, baseX, n) {
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = baseX + i * 17;
    const sway = Math.sin(state.time * 1.3 + i * 1.4) * 6;
    const hgt = 96 + (i % 3) * 26;
    ctx.strokeStyle = i % 2 ? '#3f7a4a' : '#356b40';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 26);
    ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y - hgt * 0.55, x + sway, WATER_Y - hgt);
    ctx.stroke();
    ctx.fillStyle = '#7a5a34';
    ctx.beginPath(); ctx.ellipse(x + sway, WATER_Y - hgt - 8, 5, 15, sway * 0.02, 0, 6.29); ctx.fill();
  }
}

// Un pez con su especie: cuerpo, franjas, aleta y ojo. dir=1 mira a la derecha.
export function drawFish(ctx, species, x, y, scale, dir, phase, alpha = 1, hooked = false) {
  const len = species.len * scale;
  const hgt = len * 0.36;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  const wag = Math.sin(phase) * (hooked ? 0.34 : 0.16);
  // Cola.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -hgt * 0.62 + wag * len * 0.22);
  ctx.lineTo(-len * 0.60, wag * len * 0.1);
  ctx.lineTo(-len * 0.68, hgt * 0.62 + wag * len * 0.22);
  ctx.closePath(); ctx.fill();
  // Cuerpo.
  const g = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  g.addColorStop(0, species.body); g.addColorStop(1, species.fin);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.34, -hgt * 0.30);
  ctx.quadraticCurveTo(len * 0.52, 0, len * 0.34, hgt * 0.30);
  ctx.quadraticCurveTo(-len * 0.1, hgt * 0.62, -len * 0.46, 0);
  ctx.fill();
  // Franjas.
  ctx.fillStyle = species.stripe;
  ctx.globalAlpha = alpha * 0.55;
  for (let i = 0; i < 3; i++) {
    const fx = -len * 0.18 + i * len * 0.2;
    ctx.beginPath();
    ctx.ellipse(fx, 0, len * 0.045, hgt * 0.42, 0.25, 0, 6.29);
    ctx.fill();
  }
  ctx.globalAlpha = alpha;
  // Aleta dorsal y pectoral.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.08, -hgt * 0.95, len * 0.24, -hgt * 0.34);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(len * 0.08, hgt * 0.18, len * 0.13, hgt * 0.16, 0.7 + wag, 0, 6.29);
  ctx.fill();
  // Ojo y boca.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.12, Math.max(3, len * 0.045), 0, 6.29); ctx.fill();
  ctx.fillStyle = '#16222a';
  ctx.beginPath(); ctx.arc(len * 0.375, -hgt * 0.12, Math.max(1.8, len * 0.026), 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(20,35,40,0.7)'; ctx.lineWidth = Math.max(1.6, len * 0.016);
  ctx.beginPath(); ctx.arc(len * 0.47, hgt * 0.08, len * 0.05, 0.4, 2.4); ctx.stroke();
  // Bigotes del bagre.
  if (species.id === 'bagre') {
    ctx.strokeStyle = species.stripe; ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, hgt * 0.1);
      ctx.quadraticCurveTo(len * 0.62, hgt * 0.1 + s * hgt * 0.3, len * 0.7, hgt * 0.05 + s * hgt * 0.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawShadows(ctx, state) {
  for (const sh of state.shadows) {
    drawFish(ctx, sh.species, sh.x, sh.y + Math.sin(sh.phase * 0.6) * 6, sh.scale, sh.dir, sh.phase, 0.34);
  }
}

function drawDockAndFisher(ctx, state) {
  // Muelle de madera.
  ctx.fillStyle = '#6e4f30';
  ctx.fillRect(70, DOCK_Y, W - 140, 16);
  ctx.fillStyle = '#86643e';
  for (let x = 70; x < W - 70; x += 54) ctx.fillRect(x, DOCK_Y, 48, 7);
  ctx.fillStyle = '#543c24';
  for (const x of [120, 420, 720, 1020, 1160]) ctx.fillRect(x, DOCK_Y + 12, 16, 96);
  // Letreros de zona.
  for (const [i, spot] of SPOTS.entries()) {
    const active = i === state.spotIndex;
    ctx.fillStyle = active ? '#ffd696' : 'rgba(240,230,210,0.75)';
    rr(ctx, spot.x - 74, DOCK_Y + 22, 148, 30, 8); ctx.fill();
    text(ctx, spot.name, spot.x, DOCK_Y + 37, 16, '#3c2c16', 'center');
  }
  // Canasta con la pesca.
  const bx = state.fisherX - state.facing * 64;
  ctx.fillStyle = '#a87c46';
  ctx.beginPath();
  ctx.moveTo(bx - 26, DOCK_Y); ctx.lineTo(bx + 26, DOCK_Y);
  ctx.lineTo(bx + 19, DOCK_Y - 30); ctx.lineTo(bx - 19, DOCK_Y - 30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d5a2e'; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(bx + i * 10, DOCK_Y - 30); ctx.lineTo(bx + i * 8, DOCK_Y); ctx.stroke();
  }
  if (state.catches.length > 0) {
    const last = state.catches[state.catches.length - 1];
    drawFish(ctx, last.species, bx, DOCK_Y - 34, 0.42, 1, state.time * 6, 1);
  }
  text(ctx, `${state.catches.length}`, bx, DOCK_Y - 58, 20, '#ffd696', 'center');

  // El pescador: sombrero, camisa, caña que se dobla con la tensión.
  const fx = state.fisherX, fy = DOCK_Y;
  const f = state.facing;
  const bob = Math.sin(state.walkPhase) * 2;
  ctx.strokeStyle = '#33414d'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx, fy - 52 + bob); ctx.lineTo(fx - 13, fy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx, fy - 52 + bob); ctx.lineTo(fx + 15, fy); ctx.stroke();
  ctx.fillStyle = '#2e7d6b';
  rr(ctx, fx - 17, fy - 104 + bob, 34, 56, 10); ctx.fill();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(fx + f * 3, fy - 120 + bob, 15, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(fx + f * 3, fy - 130 + bob, 27, 7, 0, 0, 6.29); ctx.fill();
  rr(ctx, fx - 13 + f * 3, fy - 146 + bob, 26, 17, 6); ctx.fill();
  const tip = rodTip(state);
  const handX = fx + f * 24, handY = fy - 86 + bob;
  ctx.strokeStyle = '#e8b48c'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(fx + f * 8, fy - 96 + bob); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.strokeStyle = state.gear.rod ? '#b0894f' : '#7a5a34';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(handX - f * 16, handY + 12);
  ctx.quadraticCurveTo(handX + f * 34, handY - 52, tip.x, tip.y);
  ctx.stroke();
  // Carrete.
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath(); ctx.arc(handX + f * 6, handY + 4, 8, 0, 6.29); ctx.fill();
  return tip;
}

function drawLine(ctx, state, tip) {
  const b = state.bobber;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.8;
  if (state.mode === MODE.FIGHT && state.hooked) {
    const h = state.hooked;
    const sag = clamp(60 - state.tension * 55, 4, 60);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + h.x) / 2, Math.min(tip.y, h.y) + sag, h.x + Math.sign(state.fisherX - h.x) * h.species.len * 0.42, h.y - 4);
    ctx.stroke();
    drawFish(ctx, h.species, h.x, h.y, 0.95, Math.sign(state.fisherX - h.x) || 1, h.phase, 0.92, true);
    return;
  }
  if (!b) return;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) + 26, b.x, b.y);
  ctx.stroke();
  // Flotador rojo y blanco.
  const by = b.y + (b.sink || 0);
  ctx.fillStyle = '#e8e3d8';
  ctx.beginPath(); ctx.arc(b.x, by, 8, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#d63c32';
  ctx.beginPath(); ctx.arc(b.x, by, 8, Math.PI, 6.29); ctx.fill();
  ctx.strokeStyle = '#8a2a24'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(b.x, by - 8); ctx.lineTo(b.x, by - 17); ctx.stroke();
  if (state.mode === MODE.BITE) {
    const pop = 1 + Math.sin(state.time * 18) * 0.16;
    ctx.save(); ctx.translate(b.x, by - 52); ctx.scale(pop, pop);
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '!', 0, 1, 36, '#7a4d00', 'center');
    ctx.restore();
  }
}

function drawHud(ctx, state) {
  panel(ctx, 18, 16, 430, 86);
  const phase = phaseAt(dayT(state));
  const mins = Math.max(0, Math.floor(state.dayLeft / 60));
  const secs = Math.max(0, Math.floor(state.dayLeft % 60));
  text(ctx, `🎣 ${state.catches.length} pescados · ${totalValue(state)} en canasta`, 38, 42, 24);
  text(ctx, `🪙 ${state.coins}   🪱 ${state.bait} (${state.baitKind === 'camaron' ? 'camarón' : 'masa'})   ${phase.name} ${mins}:${String(secs).padStart(2, '0')}`, 38, 76, 20, '#ffe2ae');
  // Barra del día.
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  rr(ctx, 832, 24, 430, 20, 10); ctx.fill();
  const grad = ctx.createLinearGradient(832, 0, 1262, 0);
  grad.addColorStop(0, '#ffb35c'); grad.addColorStop(0.55, '#ffe29a'); grad.addColorStop(1, '#f28c5a');
  ctx.fillStyle = grad;
  rr(ctx, 832, 24, 430 * clamp(1 - dayT(state), 0, 1), 20, 10); ctx.fill();
  text(ctx, isMuted() ? 'M sonido: no' : 'M sonido: sí', 1262, 64, 17, '#ffe2ae', 'right');
  if (state.messageT > 0 && state.message && state.mode !== MODE.FIGHT) {
    ctx.font = `bold 23px ${FONT}`;
    const w = ctx.measureText(state.message).width + 44;
    panel(ctx, W / 2 - w / 2, 112, w, 46, 0.82);
    text(ctx, state.message, W / 2, 136, 23, '#fff3d6', 'center');
  }
  // Ayuda según el momento.
  const help = {
    [MODE.AIM]: 'A/D o ←/→ caminar · 1/2/3 zona · mantén ESPACIO o clic para cargar el lance · T tienda',
    [MODE.CHARGE]: 'Suelta para lanzar… ¡la zona verde es el punto dulce!',
    [MODE.WAIT]: 'Espera el ¡! … y clava con ESPACIO o clic',
    [MODE.BITE]: '¡AHORA! ESPACIO o clic para clavar',
    [MODE.FIGHT]: 'Mantén ESPACIO/clic para recoger · suelta cuando corra · A/D inclina la caña',
    [MODE.CAUGHT]: 'ESPACIO o clic para seguir pescando · T tienda y bitácora',
  }[state.mode];
  if (help) {
    panel(ctx, W / 2 - 430, H - 56, 860, 42, 0.72);
    text(ctx, help, W / 2, H - 35, 19, '#eaf6f2', 'center', 'normal');
  }
  if (state.mode === MODE.CHARGE) {
    const x = W / 2 - 210, y = H - 128;
    panel(ctx, x - 16, y - 34, 452, 62);
    text(ctx, 'Fuerza del lance', W / 2, y - 16, 17, '#ffe2ae', 'center');
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    rr(ctx, x, y, 420, 20, 10); ctx.fill();
    ctx.fillStyle = '#57c785';
    rr(ctx, x + 420 * 0.62, y, 420 * 0.2, 20, 6); ctx.fill();
    ctx.fillStyle = state.power > 0.9 ? '#e4572e' : '#ffd23c';
    rr(ctx, x, y, 420 * state.power, 20, 10); ctx.fill();
  }
  if (state.mode === MODE.FIGHT && state.hooked) {
    const limit = state.gear.line ? 1.4 : 1.0;
    const t = clamp(state.tension / limit, 0, 1.15);
    const x = W / 2 - 240, y = 168;
    panel(ctx, x - 16, y - 36, 512, 86);
    text(ctx, `Tensión del sedal — ${state.hooked.species.name} ${state.hooked.kg.toFixed(2)} kg`, W / 2, y - 18, 19, '#ffe2ae', 'center');
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    rr(ctx, x, y, 480, 22, 11); ctx.fill();
    ctx.fillStyle = '#57c785'; rr(ctx, x + 480 * 0.3, y, 480 * 0.42, 22, 6); ctx.fill();
    ctx.fillStyle = t > 0.85 ? '#e4572e' : t > 0.65 ? '#ffb35c' : '#ffd23c';
    rr(ctx, x, y, 480 * clamp(t, 0, 1), 22, 11); ctx.fill();
    text(ctx, t > 0.85 ? '¡SUELTA, SE ROMPE!' : state.hooked.stamina < 0.25 ? 'Ya se cansa… recoge' : 'Recoge en verde, suelta en rojo', W / 2, y + 38, 17, t > 0.85 ? '#ff9d7a' : '#eaf6f2', 'center');
  }
}

function drawTitle(ctx, state) {
  panel(ctx, W / 2 - 430, 118, 860, 430, 0.9);
  text(ctx, '🎣 La Pesca del Ilopango', W / 2, 182, 54, '#ffd696', 'center');
  text(ctx, 'Un día en el muelle del lago: mojarras entre los juncos,', W / 2, 238, 24, '#fff7e8', 'center', 'normal');
  text(ctx, 'guapotes en la punta y róbalos en el hondo al atardecer.', W / 2, 272, 24, '#fff7e8', 'center', 'normal');
  const lines = [
    'Mantén ESPACIO o clic para cargar y suelta para lanzar.',
    'Cuando salga el ¡! sobre el flotador, clava al instante.',
    'Pelea leyendo la tensión: recoge en verde, suelta si corre.',
    'Vende la pesca a doña Carmen y mejora tu equipo (T).',
    'Meta del día: llenar la canasta antes de que caiga el sol.',
  ];
  lines.forEach((s, i) => text(ctx, s, W / 2, 322 + i * 36, 21, '#eaf6f2', 'center', 'normal'));
  const pulse = 1 + Math.sin(state.time * 4) * 0.04;
  ctx.save(); ctx.translate(W / 2, 512); ctx.scale(pulse, pulse);
  text(ctx, '▶ ESPACIO o clic para empezar a pescar', 0, 0, 27, '#ffd23c', 'center');
  ctx.restore();
}

function drawCaught(ctx, state) {
  const c = state.catches[state.catches.length - 1];
  if (!c) return;
  panel(ctx, W / 2 - 330, 150, 660, 330, 0.93);
  text(ctx, '¡Pescado!', W / 2, 196, 40, '#ffd696', 'center');
  drawFish(ctx, c.species, W / 2, 292, 1.55, 1, state.time * 5, 1, true);
  text(ctx, `${c.species.name} · ${c.kg.toFixed(2)} kg · vale ${c.value} 🪙`, W / 2, 378, 30, '#fff7e8', 'center');
  text(ctx, `En la canasta: ${state.catches.length} pescados (${totalValue(state)} monedas)`, W / 2, 420, 21, '#ffe2ae', 'center', 'normal');
  text(ctx, 'ESPACIO seguir · T tienda y bitácora', W / 2, 452, 19, '#bfe3d8', 'center', 'normal');
}

function drawShop(ctx, state) {
  panel(ctx, 90, 92, 1100, 616, 0.94);
  text(ctx, '🏪 Tienda de doña Carmen — y la bitácora del día', W / 2, 138, 34, '#ffd696', 'center');
  text(ctx, `🪙 ${state.coins} monedas · 🪱 ${state.bait} carnadas · canasta: ${state.catches.length} pescados (${totalValue(state)} 🪙)`, W / 2, 178, 22, '#ffe2ae', 'center');
  const rows = shopRows(state);
  rows.forEach((item, i) => {
    const y = 228 + i * 62;
    const sel = i === state.shopIndex;
    if (sel) { ctx.fillStyle = 'rgba(255,214,150,0.18)'; rr(ctx, 140, y - 27, 620, 54, 12); ctx.fill(); }
    text(ctx, `${sel ? '▶' : ' '} ${item.name}`, 162, y, 24, item.owned ? '#9fc7b2' : '#fff7e8');
    text(ctx, item.owned ? 'ya lo llevas' : `${item.price} 🪙`, 736, y, 22, item.afford || item.owned ? '#ffd23c' : '#ff9d7a', 'right');
    text(ctx, item.desc, 186, y + 24, 16, '#cfe8de', 'left', 'normal');
  });
  const sellY = 228 + rows.length * 62;
  const selSell = state.shopIndex === rows.length;
  if (selSell) { ctx.fillStyle = 'rgba(255,214,150,0.18)'; rr(ctx, 140, sellY - 27, 620, 54, 12); ctx.fill(); }
  text(ctx, `${selSell ? '▶' : ' '} Vender toda la canasta`, 162, sellY, 24, '#fff7e8');
  text(ctx, `+${totalValue(state)} 🪙`, 736, sellY, 22, '#ffd23c', 'right');
  // Bitácora a la derecha.
  const sum = daySummary(state);
  ctx.strokeStyle = 'rgba(255,214,150,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(800, 210); ctx.lineTo(800, 640); ctx.stroke();
  text(ctx, '📒 Bitácora de hoy', 990, 228, 25, '#ffd696', 'center');
  if (sum.rows.length === 0) {
    text(ctx, 'Todavía nada…', 990, 286, 20, '#cfe8de', 'center', 'normal');
    text(ctx, 'el lago espera.', 990, 316, 20, '#cfe8de', 'center', 'normal');
  } else {
    sum.rows.slice(0, 7).forEach((row, i) => {
      const y = 272 + i * 44;
      drawFish(ctx, row.species, 852, y, 0.34, 1, state.time * 3 + i, 1);
      text(ctx, `${row.species.name} ×${row.n}`, 896, y - 8, 19, '#fff7e8');
      text(ctx, `${row.kg.toFixed(2)} kg · ${row.value} 🪙`, 896, y + 14, 16, '#ffe2ae', 'left', 'normal');
    });
  }
  text(ctx, `Total del día: ${sum.count} pescados · mejor ${sum.bestKg.toFixed(2)} kg`, 990, 606, 18, '#ffe2ae', 'center');
  text(ctx, '↑/↓ elegir · ENTER comprar/vender · T o ESC volver al muelle', W / 2, 676, 19, '#bfe3d8', 'center', 'normal');
}

function drawEnd(ctx, state) {
  const sum = daySummary(state);
  panel(ctx, W / 2 - 420, 110, 840, 520, 0.94);
  text(ctx, '🌅 Se acabó el día en el Ilopango', W / 2, 172, 40, '#ffd696', 'center');
  text(ctx, `Pescados del día: ${sum.count}   ·   En canasta: ${sum.inBasket} (${sum.kg.toFixed(2)} kg, ${sum.basketValue} 🪙)`, W / 2, 232, 24, '#fff7e8', 'center');
  text(ctx, `Monedas: ${sum.coins} 🪙   ·   El más grande: ${sum.bestKg.toFixed(2)} kg   ·   Valor total: ${sum.coins + sum.basketValue} 🪙`, W / 2, 272, 24, '#ffe2ae', 'center');
  if (sum.rows.length) {
    sum.rows.slice(0, 6).forEach((row, i) => {
      const y = 330 + i * 46;
      drawFish(ctx, row.species, W / 2 - 250, y, 0.4, 1, state.time * 3 + i, 1);
      text(ctx, `${row.species.name} ×${row.n} — ${row.kg.toFixed(2)} kg — ${row.value} 🪙`, W / 2 - 190, y, 22, '#fff7e8');
    });
  } else {
    text(ctx, 'Hoy el lago ganó. Mañana, con café y paciencia.', W / 2, 360, 24, '#cfe8de', 'center', 'normal');
  }
  const verdict = sum.coins + sum.basketValue >= 220 ? '¡Jornada de campeón del muelle!'
    : sum.coins + sum.basketValue >= 120 ? 'Buena pesca, de las que se cuentan en la tienda.'
    : sum.count > 0 ? 'Algo se llevó a la mesa. Eso ya es ganar.'
    : 'Ni una pepesca… pero el atardecer valió el viaje.';
  text(ctx, verdict, W / 2, 636, 25, '#ffd23c', 'center');
  text(ctx, 'ENTER o clic: otro día de pesca', W / 2, 678, 20, '#bfe3d8', 'center', 'normal');
}

export function render(ctx, state) {
  drawSky(ctx, state);
  drawWater(ctx, state);
  drawShadows(ctx, state);
  const tip = drawDockAndFisher(ctx, state);
  drawLine(ctx, state, tip);
  // Nombre e indicación de la zona activa.
  if (state.mode === MODE.AIM) {
    text(ctx, `${spotOf(state).name}: ${spotOf(state).hint}`, W / 2, 84, 20, 'rgba(255,247,232,0.92)', 'center', 'normal');
  }
  drawHud(ctx, state);
  if (state.mode === MODE.TITLE) drawTitle(ctx, state);
  if (state.mode === MODE.CAUGHT) drawCaught(ctx, state);
  if (state.mode === MODE.SHOP) drawShop(ctx, state);
  if (state.mode === MODE.END) drawEnd(ctx, state);
}
