import fs from 'node:fs';
import path from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
fs.mkdirSync(outputDir, { recursive: true });

const gameSrc = path.resolve('game');
const shotsSrc = path.resolve('screenshots');

if (fs.existsSync(gameSrc)) {
  fs.cpSync(gameSrc, path.join(outputDir, 'game'), { recursive: true });
}
if (fs.existsSync(shotsSrc)) {
  fs.cpSync(shotsSrc, path.join(outputDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

fs.writeFileSync(path.join(outputDir, 'dossier.json'), dossier);
console.log('wrote', path.join(outputDir, 'dossier.json'), dossier.length, 'bytes');
