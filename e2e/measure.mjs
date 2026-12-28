/** Prints the figures compared in the change's results.md, for the export in APP_DIR. */
import { entryScripts } from '../scripts/entry-size.mjs';
import { APP_DIR, launch, open, serve } from './app.mjs';

const scripts = await entryScripts(APP_DIR);

const server = await serve();
const browser = await launch();

const home = await open(browser, server.origin);
await home.page.waitForTimeout(1500);
const requests = home.api.calls.map((c) => `${c.method} ${c.path}${c.query}`);
await home.close();

const merchants = ['Cafe Aroma', 'Supermercado Nacional', 'Uber', 'Netflix', 'Plaza Central', 'Farmacia Carol', 'Edesur', 'Palacio del Cine', 'Pizzeria Il Forno', 'Nomina'];
const activity = await open(browser, server.origin, { state: 'long', to: '/transactions', init: () => sessionStorage.setItem('mintly.session', JSON.stringify({ userId: 'owner', transactionFilters: { period: 'all' } })) });
const rows = () => activity.page.evaluate((names) => {
  let count = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) if (names.includes(walker.currentNode.data.trim())) count++;
  return count;
}, merchants);
const firstRows = await rows();
await activity.page.evaluate(() => { globalThis.__renders.components = 0; globalThis.__renders.commits = 0; });
const loaded = () => activity.api.calls.filter((c) => c.path === '/transactions' && new URLSearchParams(c.query).has('offset')).length * 50;
let mostRows = firstRows;
await activity.page.mouse.move(195, 500);
for (let i = 0; i < 300 && loaded() < 1000; i++) {
  await activity.page.mouse.wheel(0, 1500);
  await activity.page.waitForTimeout(60);
  if (i % 10 === 0) mostRows = Math.max(mostRows, await rows());
}
await activity.page.waitForTimeout(500);
const renders = await activity.page.evaluate(() => globalThis.__renders);

console.log(JSON.stringify({
  entryScripts: scripts.length, entryGzipBytes: scripts.reduce((total, script) => total + script.gzipBytes, 0),
  homeRequests: requests, activity: { firstRows, mostRows: Math.max(mostRows, await rows()), loaded: loaded(), componentsDrawn: renders.components, commits: renders.commits },
}, null, 2));
await activity.close();
await browser.close();
server.close();
process.exit(0);
