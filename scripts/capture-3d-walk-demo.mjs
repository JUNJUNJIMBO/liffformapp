/**
 * Headless capture of Home 3D walk for demo media.
 * Run while `npx expo start --web --port 8081` is up.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const OUT =
  process.env.DEMO_OUT ||
  '/cursor/stores/bc-0f8dc4a5-96c6-48b2-894d-608abdbf07b1/media/character-3d-walk';
const URL = process.env.APP_URL || 'http://localhost:8081/';

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'],
});

const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  recordVideo: { dir: OUT, size: { width: 390, height: 844 } },
});

const page = await context.newPage();
page.setDefaultTimeout(120_000);

const consoleErrors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(String(err)));

console.log('goto', URL);
await page.goto(URL, { waitUntil: 'domcontentloaded' });

// Wait for either onboarding or home chrome.
for (let i = 0; i < 60; i++) {
  const ready = await page.evaluate(() => {
    const body = document.body?.innerText || '';
    return (
      body.includes('Mii-ne') ||
      body.includes('Home') ||
      body.includes('Next') ||
      body.includes('はじめる') ||
      body.includes('続ける') ||
      body.includes('Good morning') ||
      body.includes('Good afternoon') ||
      body.includes('Good evening')
    );
  });
  if (ready) break;
  await page.waitForTimeout(1000);
}

// Tap through onboarding if present (up to 6 times).
for (let i = 0; i < 6; i++) {
  const clicked = await page.evaluate(() => {
    const candidates = Array.from(document.querySelectorAll('button, [role="button"], a'));
    const hit = candidates.find((el) => {
      const t = (el.textContent || '').trim();
      return /Next|Skip|Start|はじめる|つぎへ|次へ|続ける|OK|完了|Get started/i.test(t);
    });
    if (hit) {
      hit.click();
      return hit.textContent?.trim() || 'clicked';
    }
    return null;
  });
  if (!clicked) break;
  console.log('onboarding tap:', clicked);
  await page.waitForTimeout(700);
}

await page.waitForTimeout(2500);

// Prefer Home tab if visible.
await page.evaluate(() => {
  const tabs = Array.from(document.querySelectorAll('button, [role="button"], a'));
  const home = tabs.find((el) => /^Home$/i.test((el.textContent || '').trim()));
  home?.click();
});
await page.waitForTimeout(2000);

const shot1 = path.join(OUT, '01_home_3d_character.png');
await page.screenshot({ path: shot1, fullPage: false });
console.log('wrote', shot1);

// Wait so walk cycle is visible in video.
await page.waitForTimeout(8000);

const shot2 = path.join(OUT, '02_home_3d_walk_later.png');
await page.screenshot({ path: shot2, fullPage: false });
console.log('wrote', shot2);

const canvasInfo = await page.evaluate(() => {
  const canvases = Array.from(document.querySelectorAll('canvas'));
  return {
    canvasCount: canvases.length,
    sizes: canvases.map((c) => ({ w: c.width, h: c.height })),
    testIds: Array.from(document.querySelectorAll('[data-testid]')).map((el) =>
      el.getAttribute('data-testid'),
    ),
  };
});
console.log('canvasInfo', JSON.stringify(canvasInfo));
console.log('consoleErrors', consoleErrors.slice(0, 20));

await context.close();
await browser.close();

// Playwright names video randomly; rename newest webm.
const videos = fs
  .readdirSync(OUT)
  .filter((f) => f.endsWith('.webm'))
  .map((f) => ({ f, m: fs.statSync(path.join(OUT, f)).mtimeMs }))
  .sort((a, b) => b.m - a.m);
if (videos[0]) {
  const from = path.join(OUT, videos[0].f);
  const to = path.join(OUT, 'home_3d_walk_demo.webm');
  fs.renameSync(from, to);
  console.log('wrote', to);
}

fs.writeFileSync(
  path.join(OUT, 'capture-log.json'),
  JSON.stringify({ canvasInfo, consoleErrors: consoleErrors.slice(0, 40) }, null, 2),
);
console.log('done');
