import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', 'game');
const OUTDIR = path.resolve(__dirname, '..', 'screenshots');
const PORT = 8765;

const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
};

const server = http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(ROOT, urlPath);
  if (!filePath.startsWith(ROOT)) { res.statusCode = 403; res.end(); return; }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.statusCode = 404; res.end('not found'); return; }
    const ext = path.extname(filePath).slice(1).toLowerCase();
    res.setHeader('Content-Type', TYPES[ext] || 'application/octet-stream');
    res.end(data);
  });
});

await new Promise((resolve) => server.listen(PORT, resolve));
console.log('server listening on', PORT);

fs.mkdirSync(OUTDIR, { recursive: true });

const { chromium } = await import('/home/hatch/workspace/bcg-tools/node_modules/playwright-core');

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
});

const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });

const shots = ['title', 'play', 'flip', 'hunt'];
for (let i = 0; i < shots.length; i++) {
  const name = shots[i];
  const page = await context.newPage();
  await page.goto(`http://localhost:${PORT}/?shot=${name}&seed=42`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
  await page.waitForTimeout(600);
  const outPath = path.join(OUTDIR, `${i + 1}-${name}.jpg`);
  await page.screenshot({ path: outPath, type: 'jpeg', quality: 80 });
  const stat = fs.statSync(outPath);
  console.log(outPath, stat.size, 'bytes');
  await page.close();
}

await browser.close();
server.close();
console.log('done');
