/**
 * Opens the exported web app in a browser with a fake API and a fake signed-in
 * session. Nothing here is part of the app, and nothing leaves this machine:
 * any address without a stand-in is refused.
 *
 *   APP_DIR      the export to open; `yarn e2e:build` makes one in `dist-e2e`
 *   BROWSER_WS   a running Playwright browser; without it, the installed Chrome opens
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createFakeApi } from './fake-api.mjs';
import { NOW, scenario } from './data.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
export const APP_DIR = path.resolve(process.env.APP_DIR ?? path.join(ROOT, 'dist-e2e'));
const API_HOST = 'api.example.test';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.ttf': 'font/ttf' };

const isFile = (file) => stat(file).then((s) => s.isFile(), () => false);

/** Serves the export the way firebase.json tells the hosting to. */
export async function serve(dir = APP_DIR) {
  const { hosting } = JSON.parse(await readFile(path.join(ROOT, 'firebase.json'), 'utf8'));
  const matches = (source, address) => source === '**' || path.matchesGlob(address.slice(1), source.replace(/^\//, ''));
  const applies = (rule, address) => (rule.regex ? new RegExp(rule.regex).test(address) : matches(rule.source, address));
  const server = createServer(async (request, response) => {
    const address = decodeURIComponent(new URL(request.url, 'http://app').pathname);
    const candidates = [address, `${address}.html`, `${address}/index.html`, ...hosting.rewrites.filter((r) => matches(r.source, address)).map((r) => r.destination)];
    for (const candidate of candidates) {
      const file = path.join(dir, candidate);
      if (!file.startsWith(dir) || !(await isFile(file))) continue;
      const headers = {};
      for (const rule of hosting.headers) if (applies(rule, address)) for (const { key, value } of rule.headers) headers[key] = value;
      response.writeHead(200, { ...headers, 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
      return response.end(await readFile(file));
    }
    response.writeHead(404).end();
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { origin: `http://localhost:${server.address().port}`, close: () => server.close() };
}

/** Addresses refused on purpose, and what react-native-web always says about animations of the libraries. */
const IGNORED = /Failed to load resource|net::ERR|`useNativeDriver` is not supported/;

export async function launch() {
  const { chromium } = await import(process.env.BUILDER_PLAYWRIGHT ?? 'playwright-core');
  const address = process.env.BROWSER_WS ?? process.env.BUILDER_BROWSER;
  return address ? chromium.connect(address) : chromium.launch({ channel: 'chrome' });
}

const encoded = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

function session(uid) {
  const now = Math.floor(NOW.getTime() / 1000);
  const token = `${encoded({ alg: 'none' })}.${encoded({ sub: uid, user_id: uid, email: `${uid}@example.test`, iat: now, exp: now + 3600 })}.x`;
  const user = {
    uid, email: `${uid}@example.test`, emailVerified: true, isAnonymous: false, providerData: [],
    stsTokenManager: { refreshToken: 'fake', accessToken: token, expirationTime: NOW.getTime() + 3_600_000 },
    createdAt: '1', lastLoginAt: '1', apiKey: 'fake-api-key', appName: '[DEFAULT]',
  };
  return { token, user };
}

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };

/**
 * `state` names a scenario of data.mjs; `patch` changes its data. `signedIn: false`
 * starts at the sign-in page.
 */
export async function open(browser, origin, { state = 'normal', patch = {}, width = 390, height = 844, to = '/', signedIn = true, language, theme, uid = 'owner', init, ...context } = {}) {
  const data = { ...scenario(state), ...patch, ...(language && { language }), ...(theme && { theme }) };
  const api = createFakeApi(data);
  const view = await browser.newContext({ viewport: { width, height }, locale: data.language === 'es' ? 'es-DO' : 'en-US', timezoneId: 'Asia/Tokyo', reducedMotion: 'reduce', ...context });
  const problems = [];
  const { user } = session(uid);

  // Runs again on every page load, so what the app itself removes must stay removed.
  await view.addInitScript(({ now, user, member, language, theme }) => {
    const shift = now - Date.now();
    const RealDate = Date;
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [RealDate.now() + shift])); }
      static now() { return RealDate.now() + shift; }
    };
    // Rows and components drawn, read from React itself; works in a released build.
    const seen = (globalThis.__renders = { components: 0, commits: 0 });
    const walk = (fiber) => {
      for (let f = fiber; f; f = f.sibling) {
        if ((f.tag === 0 || f.tag === 11 || f.tag === 14 || f.tag === 15) && f.flags & 1) seen.components++;
        if (f.child && f.child !== f.alternate?.child) walk(f.child);
      }
    };
    globalThis.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      supportsFiber: true, renderers: new Map(), inject: () => 1, checkDCE() {}, onCommitFiberUnmount() {},
      onCommitFiberRoot(_id, root) { seen.commits++; walk(root.current.child); },
    };
    if (location.protocol !== 'http:' || localStorage.getItem('e2e.seeded')) return;
    localStorage.setItem('e2e.seeded', '1');
    localStorage.setItem('mintly.language', language);
    localStorage.setItem('mintly.theme', theme);
    if (user) localStorage.setItem('firebase:authUser:fake-api-key:[DEFAULT]', JSON.stringify(user));
    if (member) localStorage.setItem('mintly.activeWalletId', 'w2');
  }, { now: NOW.getTime(), user: signedIn ? user : null, member: data.role === 'member', language: data.language, theme: data.theme });
  if (init) await view.addInitScript(init);

  await view.route((url) => url.origin !== origin, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (data.offline) return route.abort('internetdisconnected');
    const json = (body, status = 200, type = 'application/json') => route.fulfill({ status, headers: CORS, contentType: type, body: typeof body === 'string' ? body : JSON.stringify(body) });
    if (url.hostname === 'identitytoolkit.googleapis.com') {
      if (url.pathname.includes('lookup')) {
        if (data.authDelay) await new Promise((resolve) => setTimeout(resolve, data.authDelay));
        const { sub } = JSON.parse(Buffer.from(JSON.parse(request.postData()).idToken.split('.')[1], 'base64url'));
        return json({ users: [{ localId: sub, email: `${sub}@example.test`, emailVerified: true, createdAt: '1', lastLoginAt: '1', providerUserInfo: [] }] });
      }
      const who = JSON.parse(request.postData()).email?.split('@')[0] ?? uid;
      if (JSON.parse(request.postData()).password === 'wrong') return json({ error: { code: 400, message: 'INVALID_LOGIN_CREDENTIALS' } }, 400);
      return json({ localId: who, email: `${who}@example.test`, idToken: session(who).token, refreshToken: 'fake', expiresIn: '3600', registered: true });
    }
    if (url.hostname === 'securetoken.googleapis.com') { const { token } = session(uid); return json({ id_token: token, access_token: token, refresh_token: 'fake', expires_in: '3600', user_id: uid }); }
    if (url.hostname !== API_HOST) return route.abort();
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    const reply = api.handle(request.method(), url, request.postData() ? JSON.parse(request.postData()) : undefined, request.headers());
    const isIdentity = /\/api\/(me|me\/wallets|tenants\/me)$/.test(url.pathname);
    if (data.delay && !isIdentity) await new Promise((resolve) => setTimeout(resolve, data.delay));
    if (reply.status === 204) return route.fulfill({ status: 204, headers: CORS }).catch(() => {});
    return json(reply.body, reply.status, reply.type).catch(() => {});
  });

  const page = await view.newPage();
  page.setDefaultTimeout(10_000);
  page.setDefaultNavigationTimeout(40_000);
  page.on('pageerror', (error) => problems.push(String(error)));
  page.on('console', (message) => { if (!IGNORED.test(message.text())) problems.push(`${message.type()}: ${message.text().slice(0, 300)}`); });
  await page.goto(origin + to);
  if (!data.authDelay) await settled(page);
  return { page, api, data, problems, close: () => view.close() };
}

/** Waits until the launch screen is gone and nothing in view is a placeholder any more. */
export async function settled(page, quiet = 350) {
  await page.waitForFunction(() => document.querySelector('main, [role="main"]') && !document.querySelector('[data-testid="launch"]'), undefined, { timeout: 15_000 });
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {});
  await page
    .waitForFunction(() => ![...document.querySelectorAll('[role="status"][aria-busy="true"]')].some((el) => {
      const { top, bottom, width } = el.getBoundingClientRect();
      return width > 0 && bottom > 0 && top < innerHeight;
    }), undefined, { timeout: 6000 })
    .catch(() => {});
  await page.waitForTimeout(quiet);
}
