// La Pesca del Ilopango — programa de entrega (Node 22, solo librería estándar).
// Copia game/ y screenshots/ a /output y escribe dossier.json con buildDossier
// de vendor/makefun-game.ts. Sin red ni dependencias; dos corridas, mismos bytes.
// Fuera del evaluador: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Topes del evaluador: 4 capturas de 256 KiB, dossier de texto de 160 KiB.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json escrito (${dossier.length} bytes): La Pesca del Ilopango lista para el juez.`);
} catch (err) {
  console.error(`main.ts: no se escribió dossier.json: ${err.message}`);
  process.exitCode = 1;
}
