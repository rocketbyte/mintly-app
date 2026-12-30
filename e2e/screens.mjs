/**
 * Draws every screen at each width, theme, language and state of the design, saves
 * the pictures and fails on what a picture cannot show by itself: something cut or
 * wider than the screen, an amount broken over two lines, small text, small touch areas, links that ignore the
 * keyboard, errors and broken rules of accessibility.
 *
 *   PICTURES     where the pictures go; none are saved without it
 *   WIDTHS       other widths than those of phones, such as `1024,1280`
 *   ONLY         a part of a name, such as `cards` or `error.dark`
 */
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { launch, open, serve, settled } from './app.mjs';
import { scenario } from './data.mjs';

const WIDTHS = (process.env.WIDTHS ?? '320,360,390,430').split(',').map(Number);
const STATES = ['normal', 'empty', 'loading', 'error', 'extreme', 'over', 'member', 'otherCurrency', 'noCards', 'cards', 'overdue', 'fiveCards'];
/** Without the states that only differ in the cards. */
const EVERYWHERE = STATES.slice(0, -4);
/** Languages and themes are combined for these; the other states are drawn once. */
const COMBINED = ['normal', 'empty', 'loading', 'error', 'extreme'];
const PAGES = 8;

const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const openCard = (data) => `/cards/${data.cards[0]?.id ?? 'none'}`;
const press = (name, role = 'button') => (page) => page.getByRole(role, { name, exact: true }).first().click();
/** The first slider moves, or a first budget is started, so that what was changed is on the screen. */
async function changeBudget(page) {
  const slider = page.getByRole('slider').first();
  if (!(await slider.count())) return press(/^(Set a budget|Definir un presupuesto)$/)(page);
  await slider.focus();
  await page.keyboard.press('ArrowLeft');
}
const editCard = press(/^(Edit card|Editar tarjeta)$/);
async function createKey(page) {
  await press(/^(Create key|Crear clave)$/)(page);
  await page.getByRole('dialog').getByRole('textbox').fill('Claude Code');
  await page.getByRole('dialog').getByRole('button', { name: /^(Create key|Crear clave)$/ }).click();
}
const SCREENS = {
  home: { to: () => '/' },
  activity: { to: () => '/transactions' },
  filters: { to: () => '/transactions', act: press(/^(All filters|Todos los filtros)$/), states: ['normal', 'error', 'extreme', 'otherCurrency'] },
  period: { to: () => '/transactions', act: press(/^(Period|Período): /), states: ['normal'] },
  category: { to: () => '/transactions', act: press(/^(Category|Categoría)$/), states: ['normal', 'loading', 'error', 'extreme'] },
  type: { to: () => '/transactions', act: press(/^(Type|Tipo)$/), states: ['normal'] },
  paidWith: { to: () => '/transactions', act: press(/^(Paid with|Pagado con)$/), states: ['normal', 'empty', 'extreme'] },
  amount: { to: () => '/transactions', act: async (page) => { await press(/^(All filters|Todos los filtros)$/)(page); await press(/^(Amount|Monto)/)(page); }, states: ['normal'] },
  addWhat: { to: () => '/transactions', act: press(/^(Add|Añadir)$/), states: ['normal', 'empty'] },
  expense: { to: () => '/', act: async (page) => { await press(/^(Add|Añadir)$/)(page); await press(/^(Expense|Gasto)/)(page); }, states: ['normal', 'extreme'] },
  paid: { to: () => '/cards', act: press(/^(I paid it|Ya la pagué)$/), states: ['normal', 'extreme'] },
  transaction: { to: () => '/transactions', act: (page) => page.getByRole('button', { name: /RD\$/ }).first().click(), states: ['normal', 'extreme'] },
  plan: { to: () => '/budget' },
  budget: { to: () => '/budget', act: changeBudget, states: ['normal', 'empty', 'extreme'] },
  menu: { to: () => '/', act: press(/^(Menu|Menú)/), states: ['normal', 'member'] },
  assistant: { to: () => '/chat' },
  cards: { to: () => '/cards', states: [...EVERYWHERE, 'overdue', 'fiveCards'] },
  card: { to: openCard, states: [...EVERYWHERE, 'overdue'] },
  cardForm: { to: openCard, act: editCard, states: ['normal', 'extreme'] },
  color: { to: openCard, act: async (page) => { await editCard(page); await press(/^(Change color|Cambiar color)$/)(page); }, states: ['normal'] },
  removeCard: { to: openCard, act: press(/^(Delete card|Eliminar tarjeta)$/), states: ['normal', 'extreme'] },
  month: { to: () => '/analysis', states: [...EVERYWHERE, 'noCards', 'cards'] },
  interest: { to: () => '/analysis', act: press(/^(With interest|Con intereses)$/, 'radio'), states: ['normal', 'extreme', 'member', 'cards', 'overdue', 'fiveCards'] },
  unknown: { to: () => '/analysis', act: async (page) => { await press(/^(With interest|Con intereses)$/, 'radio')(page); await press(/^[Oo]ct/, 'radio')(page); }, states: ['normal'] },
  report: { to: (data) => `/analysis/${data.analysis?.id ?? 'none'}` },
  alerts: { to: () => '/alerts' },
  settings: { to: () => '/settings' },
  agents: { to: () => '/settings/agents', states: ['normal', 'empty', 'loading', 'error', 'extreme'] },
  newKey: { to: () => '/settings/agents', act: createKey, states: ['normal'] },
  onboarding: { to: () => '/onboarding', states: ['normal', 'empty'] },
  signin: { to: () => '/', signedIn: false, states: ['normal'] },
  missing: { to: () => '/nothing-here', states: ['normal'] },
};

/** Runs in the page: what is cut, too wide, too small to read or to touch, or ignores the keyboard. */
function inspect() {
  const found = [];
  const width = document.documentElement.clientWidth;
  const name = (el) => `${el.getAttribute('role') ?? el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}"`;
  const scrollsSideways = (el) => {
    for (let e = el.parentElement; e; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1 && e.clientHeight < 80) return true;
    return false;
  };
  const isShown = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !el.closest('[aria-hidden="true"]');
  // An open sheet covers the page behind it.
  const root = [...document.querySelectorAll('[role="dialog"], [aria-modal="true"]')].at(-1) ?? document.body;
  if (document.documentElement.scrollWidth > width) found.push(`page is ${document.documentElement.scrollWidth} wide`);
  for (const el of root.querySelectorAll('*')) {
    const style = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    if (box.width === 0 || box.height === 0 || !isShown(el)) continue;
    const hasText = [...el.childNodes].some((node) => node.nodeType === 3 && node.data.trim());
    if (hasText) {
      for (const node of el.childNodes) {
        if (node.nodeType !== 3) continue;
        for (const { 0: amount, index } of node.data.matchAll(/[^\s\d]*\d[\d.,]*\d/g)) {
          const range = document.createRange();
          range.setStart(node, index);
          range.setEnd(node, index + amount.length);
          if (new Set([...range.getClientRects()].map((line) => Math.round(line.top))).size > 1) found.push(`amount on two lines: ${name(el)}`);
        }
      }
      if (parseFloat(style.fontSize) < 12) found.push(`text of ${style.fontSize}: ${name(el)}`);
      if ((box.right > width + 1 || box.left < -1) && !scrollsSideways(el)) found.push(`outside the screen: ${name(el)}`);
      if (style.overflow === 'hidden' && !el.closest('[role="img"]') && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2)) found.push(`cut: ${name(el)}`);
    }
    if (el.matches('[role="link"]:not([href])')) found.push(`link without an address, which ignores Enter: ${name(el)}`);
    if (el.matches('button, a[href], [role="button"], [role="radio"], [role="switch"], [role="link"], input:not([type="checkbox"])') && !el.closest('label')) {
      if ((box.width < 43.5 || box.height < 43.5) && !el.matches('input')) found.push(`touch area ${Math.round(box.width)}x${Math.round(box.height)}: ${name(el)}`);
    }
  }
  return [...new Set(found)];
}

const server = await serve();
const browser = await launch();
const pictures = process.env.PICTURES;
if (pictures) await mkdir(pictures, { recursive: true });

const jobs = [];
for (const state of STATES) {
  for (const [language, theme] of COMBINED.includes(state) ? [['en', 'light'], ['es', 'dark'], ['en', 'dark'], ['es', 'light']] : [['es', 'light']]) {
    for (const [screen, { states = EVERYWHERE, ...how }] of Object.entries(SCREENS)) {
      const label = `${screen}.${state}.${theme}.${language}`;
      if (states.includes(state) && label.includes(process.env.ONLY ?? '')) jobs.push({ label, state, language, theme, ...how });
    }
  }
}

const problems = new Map();
const report = (problem, where) => problems.set(problem, [...(problems.get(problem) ?? []), where]);

async function draw({ label, state, language, theme, to, act, signedIn }) {
  // One set of data, because each has its own ids.
  const data = scenario(state);
  const view = await open(browser, server.origin, { patch: data, language, theme, signedIn, to: to(data), width: WIDTHS[0] });
  try {
    if (act) {
      await act(view.page);
      await settled(view.page, 400);
    }
    for (const width of WIDTHS) {
      await view.page.setViewportSize({ width, height: 844 });
      await view.page.waitForTimeout(120);
      for (const problem of await view.page.evaluate(inspect)) report(problem, `${label}.${width}`);
      if (pictures && [320, 390, 768, 1280].includes(width)) await view.page.screenshot({ path: `${pictures}/${label}.${width}.png` });
    }
    await view.page.evaluate(axe);
    const { violations } = await view.page.evaluate(() => globalThis.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }));
    for (const { id, impact, nodes } of violations) {
      if (impact === 'serious' || impact === 'critical') report(`accessibility ${id} (${impact}): ${nodes[0].html.slice(0, 160)} ${nodes[0].failureSummary?.split('\n')[1]?.trim() ?? ''}`, label);
    }
    for (const problem of view.problems) report(problem.slice(0, 260), label);
  } finally {
    await view.close();
  }
}

const count = jobs.length;
await Promise.all(
  Array.from({ length: PAGES }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await draw(job).catch((error) => report(`could not be drawn: ${String(error).split('\n')[0]}`, job.label));
  }),
);

for (const [problem, where] of problems) console.log(`${problem}\n    ${where.length} times: ${where.slice(0, 4).join(', ')}`);
console.log(`${count} views at ${WIDTHS.length} widths, ${problems.size} kinds of problem`);
await browser.close();
server.close();
process.exit(problems.size > 0 ? 1 : 0);
