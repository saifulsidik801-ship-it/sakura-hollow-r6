import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../game', import.meta.url));
const SHOTS = ['title', 'play', 'flip', 'hunt'];
const PORT = 8765;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml',
};

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const filePath = join(ROOT, p);
    const data = await readFile(filePath);
    res.setHeader('Content-Type', MIME[extname(filePath)] || 'application/octet-stream');
    res.end(data);
  } catch (e) {
    res.statusCode = 404;
    res.end('not found');
  }
});

await new Promise((resolve) => server.listen(PORT, resolve));
console.log('serving on', PORT);

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });

for (const shot of SHOTS) {
  const page = await context.newPage();
  await page.goto(`http://localhost:${PORT}/index.html?shot=${shot}&seed=42`);
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
  await page.waitForTimeout(800);
  const out = `screenshots/${['1-title','2-play','3-flip','4-hunt'][SHOTS.indexOf(shot)]}.jpg`;
  // ensure dir
  const { mkdir } = await import('node:fs/promises');
  await mkdir('screenshots', { recursive: true });
  await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
  console.log('saved', out);
  await page.close();
}

await browser.close();
server.close();
console.log('done');
