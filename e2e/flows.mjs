/**
 * Uses the exported app as a person would, and fails on the first thing in each
 * flow that is not as the specs of the app say.
 *
 *   ONLY         a part of a flow's name
 */
import assert from 'node:assert/strict';
import { launch, open, serve, settled } from './app.mjs';
import { cardA, cardB, cardC, creditCard, history, scenario, transaction } from './data.mjs';

const PAGES = 6;

const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const main = (page) => page.getByRole('main').last();
const sheet = (page) => page.getByRole('dialog').last();
const sees = (page, text) => page.getByText(text).filter({ visible: true }).first().waitFor();
const count = (page, text) => page.getByText(text).filter({ visible: true }).count();
const at = (page, path) => page.waitForURL((url) => url.pathname === path);
const tab = (page, name) => page.getByRole('link', { name, exact: true }).click();
/** The budget is one of the two tabs of Spending. */
const openBudget = async (page) => {
  await tab(page, 'Spending');
  await tab(page, 'Budget');
  await at(page, '/budget');
};
const calls = (api, method, path) => api.calls.filter((call) => call.method === method && call.path.startsWith(path));
const IDENTITY = /^\/(me|me\/wallets|tenants\/me)$/;
const dataCalls = (api) => api.calls.filter(({ path }) => !IDENTITY.test(path));

/** What waits until it is near the screen comes after the readings. */
const compare = (page) => page.getByText('You also paid').filter({ visible: true }).scrollIntoViewIfNeeded().then(() => page.mouse.move(195, 600)).then(() => page.mouse.wheel(0, 500));

/** The month that the specs work out: 65,239.75 without cards and 31,240.50 on them. */
function december() {
  const data = scenario('normal');
  const onCard = { creditCardId: data.cards[0].id, cardRole: 'purchase' };
  return {
    cards: data.cards,
    transactions: [
      transaction({ amount: -60000 }), transaction({ amount: -5239.75 }),
      transaction({ amount: -31000, ...onCard }), transaction({ amount: -240.5, ...onCard }),
      transaction({ amount: -15000, ...onCard, cardRole: 'payment', category: 'transfer' }),
    ],
  };
}

const FLOWS = {
  'home: the figures need one request, the blocks in view one each, and returning none': async (start) => {
    const { page, api } = await start({ patch: { fail: [/^\/(gmail|credit-cards|analyses|transactions\/spending-pace)/] } });
    await sees(page, 'RD$133,085.09');
    await sees(page, 'To pay soon');
    api.data.fail = [];
    await page.reload();
    await settled(page);
    api.calls.length = 0;
    await page.reload();
    await settled(page);
    await page.waitForTimeout(1500);
    const first = dataCalls(api).map(({ method, path }) => `${method} ${path}`);
    assert.ok(first.length <= 5 && new Set(first).size === first.length, first.join(', '));
    await tab(page, 'Activity');
    await sees(page, /transactions · /);
    await settled(page);
    const before = api.calls.length;
    await tab(page, 'Home');
    await page.waitForTimeout(1000);
    assert.equal(api.calls.length, before);
  },

  'home: over budget says by how much and that nothing is left': async (start) => {
    const { page } = await start({ state: 'over' });
    await sees(page, 'RD$26,000.00');
    await sees(page, 'of RD$25,000 budget');
    await sees(page, 'RD$1,000 over budget');
    await sees(page, 'There is nothing left to spend this month');
    assert.equal(await page.getByRole('progressbar').first().getAttribute('aria-valuenow'), '100');
  },

  'home: without income, what was spent is said once': async (start) => {
    const { page, data } = await start({ patch: { budget: null, cards: [], transactions: [transaction({ amount: -700 }), transaction({ amount: -1300.5 })] } });
    for (const [limit, left] of [[null, 0], [9000, 1], [1500, 0]]) {
      data.budget = limit && { limit, categories: {} };
      await page.reload();
      await settled(page);
      await sees(page, limit ? `of RD$${limit.toLocaleString('en')} budget` : 'Spent this month');
      assert.equal(await count(page, /2,000\.50/), 1);
      assert.equal(await count(page, 'RD$7,000'), left);
    }
  },

  'home: no estimate is called too early': async (start) => {
    const { page } = await start({ patch: { forecast: { projectedExpenses: null, safeToSpendPerDay: 1200, reservedForFixed: 0, daysLeft: 30, status: 'under' } } });
    await button(page, /^By month end/).click();
    await sees(sheet(page), 'Too early');
    await sees(sheet(page), /a few more days of this month are needed/);
  },

  'home: the owner can make the currency they use the main one': async (start) => {
    const { page, api } = await start({ state: 'otherCurrency' });
    await sees(page, 'Most of your transactions are in DOP');
    await button(page, 'Use DOP').click();
    await sheet(page).getByRole('button').last().click();
    await page.waitForTimeout(800);
    assert.deepEqual(calls(api, 'PATCH', '/tenants/me')[0].body, { currency: 'DOP' });
    assert.equal(await count(page, 'Most of your transactions are in DOP'), 0);
  },

  'home: a new month is not a new wallet': async (start) => {
    const { page } = await start({ patch: { transactions: [transaction({ transactionDate: '2026-11-20T12:00:00Z' })] } });
    await sees(page, 'Spent this month');
    await sees(page, 'of RD$120,000 budget');
    assert.equal(await count(page, 'Your wallet is ready'), 0);
  },

  'home: a new user is shown what to do, not zeros': async (start) => {
    const { page, api } = await start({ state: 'empty' });
    await sees(page, 'Your wallet is ready');
    assert.equal(await count(page, /RD\$0/), 0);
    assert.ok(dataCalls(api).length <= 3);
  },

  'home: a card payment that is overdue says so': async (start) => {
    const card = creditCard();
    card.status.statement = { ...card.status.statement, dueDate: '2026-11-28', isOverdue: true };
    const { page } = await start({ patch: { cards: [card] } });
    await sees(page, 'Late since Nov 28');
    assert.equal(await count(page, 'Visa Gold'), 1);
  },

  'overdue: an earlier payment is never dated with the next due date': async (start) => {
    const { statement } = creditCard().status;
    const cards = [
      creditCard({ status: { statement: { ...statement, overduePrincipal: 1500, isOverdue: true } } }),
      creditCard({ name: 'On time', status: { statement: { ...statement, dueDate: '2026-12-30' } } }),
    ];
    const { page } = await start({ patch: { cards } });
    await page.getByText('Late', { exact: true }).waitFor();
    assert.equal(await count(page, /^Late since/), 0);
    await page.goto(`${page.origin}/cards`);
    await settled(page);
    assert.equal(await count(page, /^Overdue since/), 0);
    await sees(page, 'You have RD$36,840.00 to pay on your cards. In all you owe RD$50,000.00.');
    assert.equal(await count(page, 'A payment is overdue'), 1);
  },

  'email: only a link that broke is called broken': async (start) => {
    const { page, data } = await start({ patch: { gmail: null } });
    const isCalledBroken = async () => (await count(page, 'Your email stopped syncing')) + (await count(page, /can no longer read your bank emails/)) > 0;
    await sees(page, 'To pay soon');
    assert.equal(await isCalledBroken(), false);
    await page.goto(`${page.origin}/settings`);
    const openEmail = () => button(page, /^Linked email/).click();
    await openEmail();
    await sees(page, 'Connect Gmail');
    assert.equal(await isCalledBroken(), false);

    data.gmail = scenario('normal').gmail;
    await page.reload();
    await openEmail();
    await button(page, 'Unlink this email').click();
    await button(page.getByRole('dialog', { name: /^Unlink this email/ }), 'Unlink this email').click();
    await sees(page, 'Connect Gmail');
    assert.equal(await isCalledBroken(), false);

    data.gmail = { ...data.gmail, lastError: 'The last sync failed' };
    await page.reload();
    await sees(page, 'Stopped syncing');
    await openEmail();
    await sees(page, /can no longer read your bank emails/);
    await page.goto(page.origin);
    await settled(page);
    await sees(page, 'Your email stopped syncing');
  },

  'home: when the account does not load, it can be tried again': async (start) => {
    const { page, data } = await start({ patch: { fail: [/^\/me$/] } });
    await sees(page, 'Your account could not be opened');
    data.fail = [];
    await button(page, 'Try again').click();
    await sees(page, 'To pay soon');
  },

  'home: an older server without the summary still shows the figures': async (start) => {
    const { page } = await start({ patch: { insights: false } });
    await sees(page, 'RD$13,085 over budget');
    await sees(page, 'RD$90,000');
  },

  'every page: refresh keeps it, and Back leads to its parent': async (start) => {
    const { page, data } = await start();
    const parents = [
      ['/settings', '/'],
      ['/alerts', '/'],
      [`/cards/${data.cards[0].id}`, '/cards'],
      [`/analysis/${data.analysis.id}`, '/analysis'],
    ];
    for (const [path, parent] of parents) {
      // A new address in the bar: there is no page of the app to go back to.
      await page.goto('about:blank');
      await page.goto(page.origin + path);
      await settled(page);
      await page.reload();
      await settled(page);
      assert.equal(new URL(page.url()).pathname, path);
      await button(page, 'Back').last().click();
      await at(page, parent);
      await settled(page);
    }
    for (const path of ['/transactions', '/cards', '/budget', '/analysis', '/chat', '/onboarding']) {
      await page.goto(page.origin + path);
      await page.reload();
      await settled(page);
      assert.equal(new URL(page.url()).pathname, path);
    }
  },

  'history: Back closes only the sheet, and sections do not pile up': async (start) => {
    const { page } = await start({ to: '/transactions' });
    await button(page, 'All filters').click();
    await sheet(page).waitFor();
    await page.goBack();
    await sheet(page).waitFor({ state: 'hidden' });
    assert.equal(new URL(page.url()).pathname, '/transactions');
    await sees(page, 'This month');

    const length = () => page.evaluate(() => history.length);
    const before = await length();
    for (const name of ['Spending', 'Budget', 'Month', 'Assistant', 'Home', 'Cards', 'Activity', 'Spending']) {
      await tab(page, name);
      await page.waitForTimeout(150);
    }
    assert.ok((await length()) <= before, `${await length()} entries after ${before}`);
  },

  'history: Back closes the edit form that replaced the detail, and nothing else': async (start) => {
    const { page } = await start({ to: '/transactions' });
    const isSheetEntry = () => page.evaluate(() => history.state?.isSheet === true);
    const before = await page.evaluate(() => history.length);
    for (const leave of [() => page.goBack(), () => button(sheet(page), 'Close').click()]) {
      await main(page).getByRole('button', { name: /^Cafe Aroma/ }).first().click();
      await button(sheet(page), 'Edit').click();
      await sheet(page).getByLabel('Merchant or description').fill('Cafe Nuevo');
      assert.equal(await isSheetEntry(), true);
      await leave();
      await sees(sheet(page), 'Your changes are not saved. Discard them?');
      await button(sheet(page), 'Keep editing').click();
      await page.getByRole('dialog', { name: /not saved/ }).waitFor({ state: 'hidden' });
      assert.equal(await sheet(page).getByLabel('Merchant or description').inputValue(), 'Cafe Nuevo');
      await leave();
      await button(sheet(page), 'Discard').click();
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await page.waitForTimeout(300);
      assert.equal(new URL(page.url()).pathname, '/transactions');
      assert.equal(await isSheetEntry(), false);
    }
    // The form, and the question over it.
    assert.equal(await page.evaluate(() => history.length), before + 2);
    await sees(page, 'Cafe Aroma');
  },

  'address: an unknown one says so and leads home': async (start) => {
    const { page } = await start({ to: '/nothing-here' });
    await sees(page, 'There is nothing here');
    await button(page, 'Go home').click();
    await at(page, '/');
    await sees(page, 'To pay soon');
  },

  'address: old card links still open the card': async (start) => {
    const data = scenario('normal');
    const { page } = await start({ patch: data, to: `/cards?card=${data.cards[1].id}` });
    await at(page, `/cards/${data.cards[1].id}`);
    await sees(page, 'Mastercard Blue · 0077');
  },

  'filters: the four keep their place and say their choice, and another is removed by itself': async (start) => {
    const { page, api } = await start({ to: '/transactions' });
    const query = () => new URLSearchParams(calls(api, 'GET', '/transactions').filter((call) => !/limit=1(&|$)/.test(call.query)).at(-1).query);
    await button(page, 'Period: This month').click();
    await sheet(page).getByRole('radio', { name: 'Last month' }).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await button(page, 'Category').click();
    for (const name of [/^Shopping/, /^Bills/]) await sheet(page).getByRole('checkbox', { name }).click();
    await button(sheet(page), /^Show \d+ transactions$/).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await button(page, 'Type').click();
    await sheet(page).getByRole('radio', { name: 'Expenses' }).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await button(page, 'All filters').click();
    await button(sheet(page), /^Amount/).click();
    await sheet(page).getByLabel('Minimum amount').fill('1,000');
    await button(sheet(page), /^Show/).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await page.waitForTimeout(500);
    const bar = () => page.getByRole('button', { name: /^(Period|Category|Type|Paid with|Remove filter)/ }).evaluateAll((all) => all.map((el) => el.textContent));
    assert.deepEqual(await bar(), ['Last month', '2 categories', 'Expenses', 'Paid with', 'From RD$1,000']);
    assert.deepEqual([query().get('startDate'), query().get('endDate'), query().get('type'), query().get('minAmount')], ['2026-11-01', '2026-11-30', 'expense', '1000']);
    assert.equal(query().getAll('category').flatMap((value) => value.split(',')).length, 2);
    // The choice outlives a refresh.
    await page.reload();
    await settled(page);
    await button(page, 'Remove filter: From RD$1,000').click();
    await page.waitForTimeout(500);
    assert.deepEqual(await bar(), ['Last month', '2 categories', 'Expenses', 'Paid with']);
    assert.equal(query().get('minAmount'), null);
    await button(page, 'Clear').click();
    await page.waitForTimeout(500);
    assert.deepEqual(await bar(), ['This month', 'Category', 'Type', 'Paid with']);
    assert.equal(await button(page, 'Clear').count(), 0);
  },

  'filters: closing without confirming changes nothing': async (start) => {
    const { page, api } = await start({ to: '/transactions' });
    await button(page, 'Category').click();
    await sheet(page).getByRole('checkbox', { name: /^Food/ }).click();
    await button(sheet(page), 'Close').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await button(page, 'Category').waitFor();
    assert.ok(calls(api, 'GET', '/transactions').every(({ query }) => !/category/.test(query) || /limit=1(&|$)/.test(query)));
    await button(page, 'Category').click();
    assert.equal(await sheet(page).getByRole('checkbox', { checked: true }).count(), 0);
  },

  'filters: the button says the count of this choice, never of an earlier one, and works without it': async (start) => {
    const { page, data } = await start({ to: '/transactions' });
    const isCount = (url) => url.pathname.endsWith('/transactions') && url.searchParams.get('limit') === '1';
    const waiting = [];
    await page.route(isCount, (route) => (waiting.length === 0 ? waiting.push(() => route.fallback()) : route.fallback()));
    const inMonth = (keys) => data.transactions.filter((tx) => tx.transactionDate >= '2026-12-01T04' && keys.includes(tx.category)).length;
    await button(page, 'Category').click();
    // The first count, for no category, never came: the button works all the same.
    await sheet(page).getByRole('checkbox', { name: /^Food/ }).waitFor();
    await button(sheet(page), 'Show transactions').waitFor();
    await sheet(page).getByRole('checkbox', { name: /^Food/ }).click();
    await sheet(page).getByRole('checkbox', { name: /^Groceries/ }).click();
    const said = `Show ${inMonth(['food', 'groceries'])} transactions`;
    await button(sheet(page), said).waitFor();
    waiting[0]();
    await page.waitForTimeout(500);
    await button(sheet(page), said).waitFor();
    await page.unroute(isCount);
    await page.route(isCount, () => {});
    await sheet(page).getByRole('checkbox', { name: /^Groceries/ }).click();
    await button(sheet(page), 'Show transactions').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await button(page, /^Category: Food/).waitFor();
  },

  'filters: every filter is a row of one list, with a way back to it': async (start) => {
    const { page } = await start({ to: '/transactions' });
    await button(page, 'All filters').click();
    await button(sheet(page), /^Period.*This month/).click();
    await button(sheet(page), 'Back to all filters').click();
    await button(sheet(page), /^Type/).click();
    await sheet(page).getByRole('radio', { name: 'Income' }).click();
    await button(sheet(page), /^Type.*Income/).waitFor();
    await button(sheet(page), /^Order.*Newest/).click();
    await sheet(page).getByRole('radio', { name: 'Largest' }).click();
    await button(sheet(page), /^Show \d+ transaction/).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await sees(page, /^\d+ transactions? · RD\$[\d,.]+ came in$/);
    await button(page, 'Order: Largest').waitFor();
  },

  'filters: dates wait for the button, and wrong ones cannot be confirmed': async (start) => {
    const { page } = await start({ to: '/transactions' });
    await button(page, 'Period: This month').click();
    await sheet(page).getByRole('radio', { name: 'Choose dates' }).click();
    await sheet(page).getByText('From', { exact: true }).waitFor();
    await button(sheet(page), 'Close').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await button(page, 'Period: This month').waitFor();
  },

  'filters: on desktop they are menus that Escape closes, and the focus returns': async (start) => {
    const { page } = await start({ to: '/transactions', width: 1280, height: 900 });
    for (const name of ['Period: This month', 'Category', 'All filters', 'Order: Newest']) {
      const opener = button(page, name);
      await opener.focus();
      await page.keyboard.press('Enter');
      await sheet(page).waitFor();
      await page.waitForTimeout(400);
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await page.waitForTimeout(300);
      assert.ok(await opener.evaluate((el) => el === document.activeElement), `${name} has the focus again`);
    }
  },

  'table: the headings change the order and say so, and a row opens its detail': async (start) => {
    const { page } = await start({ to: '/transactions', width: 1280, height: 900 });
    const heading = (name) => page.getByRole('columnheader', { name });
    assert.deepEqual(await page.getByRole('columnheader').allInnerTexts(), ['Name', 'Category', 'Paid with', 'Date', 'Amount']);
    assert.equal(await heading('Date').getAttribute('aria-sort'), 'descending');
    await button(heading('Amount'), 'Amount').click();
    await page.waitForTimeout(600);
    assert.equal(await heading('Amount').getAttribute('aria-sort'), 'descending');
    assert.equal(await heading('Date').getAttribute('aria-sort'), 'none');
    await button(heading('Amount'), 'Amount').click();
    await page.waitForTimeout(600);
    assert.equal(await heading('Amount').getAttribute('aria-sort'), 'ascending');
    await page.getByRole('row').nth(1).getByRole('cell').nth(3).click();
    await button(sheet(page), 'Edit').waitFor();
  },

  'filters: no match offers to clear them': async (start) => {
    const { page } = await start({ to: '/transactions' });
    await page.getByLabel('Search merchants or notes').fill('zzz');
    await sees(page, 'No transaction matches');
    await button(page, 'Clear the filters').click();
    await sees(page, 'Cafe Aroma');
  },

  'search: waits for a pause and asks once': async (start) => {
    const { page, api } = await start({ to: '/transactions' });
    const before = calls(api, 'GET', '/transactions').length;
    await page.getByLabel('Search merchants or notes').pressSequentially('uber', { delay: 60 });
    await page.waitForTimeout(800);
    assert.deepEqual(calls(api, 'GET', '/transactions').slice(before).map(({ query }) => new URLSearchParams(query).get('search')), ['uber']);
    assert.equal(await count(page, 'Cafe Aroma'), 0);
  },

  'totals: describe everything that matches, not what has loaded': async (start) => {
    const { page } = await start({ patch: { transactions: history(120, 5) }, to: '/transactions' });
    await sees(page, /^120 transactions · /);
  },

  'list: the Add button leaves the last row free': async (start) => {
    const { page } = await start({ patch: { transactions: history(30) }, to: '/transactions' });
    await page.mouse.move(195, 600);
    for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 2500); await page.waitForTimeout(120); }
    const last = await main(page).getByRole('button', { name: /RD\$/ }).last().boundingBox();
    const add = await button(page, 'Add').last().boundingBox();
    assert.ok(last.y + last.height <= add.y, `${last.y + last.height} is under ${add.y}`);
  },

  'list: few rows in the page, and one change does not redraw the others': async (start) => {
    const { page, api } = await start({
      state: 'long',
      to: '/transactions',
      init: () => sessionStorage.setItem('mintly.session', JSON.stringify({ userId: 'owner', transactionFilters: { period: 'all' } })),
    });
    await page.mouse.move(195, 600);
    for (let i = 0; i < 200 && calls(api, 'GET', '/transactions').length < 20; i++) {
      await page.mouse.wheel(0, 2500);
      await page.waitForTimeout(80);
    }
    await page.waitForTimeout(600);
    const rows = await main(page).getByRole('button', { name: /RD\$/ }).count();
    assert.ok(calls(api, 'GET', '/transactions').length >= 20, 'all 1,000 are loaded');
    assert.ok(rows > 0 && rows < 60, `${rows} rows`);

    await main(page).getByRole('button', { name: /RD\$/ }).nth(3).click();
    const mark = sheet(page).getByRole('switch', { name: 'Recurring' });
    await mark.waitFor();
    await page.evaluate(() => (globalThis.__renders.components = 0));
    await mark.click();
    await page.waitForTimeout(2500);
    const drawn = await page.evaluate(() => globalThis.__renders.components);
    assert.ok(drawn < 1000, `${drawn} components drawn again`);
  },

  'add: a refusal stays beside its field with everything typed; then one is saved': async (start) => {
    const { page, api } = await start();
    await button(page, 'Add').click();
    await button(sheet(page), /^Expense/).click();
    await sheet(page).getByText('New expense').waitFor();
    const form = sheet(page);
    await button(form, 'Save').click();
    await sees(form, 'Enter an amount greater than 0.');
    assert.equal(calls(api, 'POST', '/transactions').length, 0);
    await form.getByLabel('Amount').fill('99999999999');
    await form.getByLabel('Merchant or description').fill('Colmado Rosa');
    await form.getByRole('radio', { name: 'Food & Dining' }).click();
    await button(form, 'Yesterday').click();
    await button(form, 'Save').click();
    await sees(form, /must be at most 10000000000/);
    assert.equal(await form.getByLabel('Merchant or description').inputValue(), 'Colmado Rosa');
    await form.getByLabel('Amount').fill('1,250.50');
    await button(form, 'Save').dblclick();
    await form.waitFor({ state: 'hidden' });
    const [, saved, ...more] = calls(api, 'POST', '/transactions');
    assert.equal(more.length, 0);
    assert.deepEqual(
      [saved.body.amount, saved.body.currency, saved.body.transactionDate, saved.body.category, saved.body.transactionType],
      [1250.5, 'DOP', '2026-12-26', 'food', 'debit'],
    );
    await tab(page, 'Activity');
    await sees(page, 'Colmado Rosa');
  },

  'edit: a rate with many decimals converts exactly': async (start) => {
    const { page, api } = await start({ to: '/transactions' });
    await main(page).getByRole('button', { name: /^Cafe Aroma/ }).first().click();
    await button(sheet(page), 'Edit').click();
    await button(sheet(page), 'Convert amount').click();
    await sheet(page).getByLabel('Exchange rate').fill('0.0171');
    await button(sheet(page), 'Convert').click();
    await button(sheet(page), 'Save').click();
    await page.waitForTimeout(500);
    assert.deepEqual(calls(api, 'PATCH', '/transactions')[0].body, { amount: 4.1 });
  },

  'edit and delete: change one thing, then remove it': async (start) => {
    const { page, api } = await start({ to: '/transactions' });
    await main(page).getByRole('button', { name: /^Cafe Aroma/ }).first().click();
    await button(sheet(page), 'Edit').click();
    await sheet(page).getByLabel('Merchant or description').fill('Cafe Nuevo');
    await button(sheet(page), 'Save').click();
    await sees(page, 'Cafe Nuevo');
    assert.deepEqual(calls(api, 'PATCH', '/transactions')[0].body, { merchant: 'Cafe Nuevo' });
    if (await page.getByRole('dialog').count()) await button(sheet(page), 'Close').click();
    await main(page).getByRole('button', { name: /^Cafe Nuevo/ }).first().click();
    await button(sheet(page), 'Delete').click();
    await sees(sheet(page), 'Delete "Cafe Nuevo"? This cannot be undone.');
    await button(sheet(page), 'Delete').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await page.waitForTimeout(400);
    assert.equal(await count(page, 'Cafe Nuevo'), 0);
    assert.equal(calls(api, 'DELETE', '/transactions').length, 1);
  },

  'review: confirming takes the mark away and changes nothing else': async (start) => {
    const { page, api, data } = await start({ to: '/transactions' });
    const doubtful = data.transactions.find((tx) => tx.needsReview);
    const { needsReview, ...before } = doubtful;
    await button(page, 'Review').click();
    await main(page).getByRole('button', { name: /^Supermercado.*Needs review/ }).first().click();
    await button(sheet(page), 'Confirm').click();
    await page.waitForTimeout(500);
    assert.deepEqual(calls(api, 'PATCH', '/transactions').map(({ body }) => body), [{ needsReview: false }]);
    const { needsReview: after, ...rest } = data.transactions.find((tx) => tx.id === doubtful.id);
    assert.deepEqual([after, rest], [false, before]);
    assert.equal(needsReview, true);
  },

  'plan: changes that are not saved stay, and one save sends them all': async (start) => {
    const { page, api, data } = await start({ to: '/budget' });
    await button(page, /^Budget for the month/).click();
    await page.getByLabel('Budget for the month').fill('130,000');
    await button(page, /^Limit for Food/).click();
    await page.getByRole('textbox', { name: 'Limit for Food & Dining' }).fill('14,250.50');
    await sees(page, 'RD$39,749.50 left to share out');
    assert.equal(calls(api, 'POST', '/budgets').length + calls(api, 'PUT', '/budgets').length + calls(api, 'PATCH', '/budgets').length, 0);
    data.fail = [/^\/budgets/];
    await button(page, 'Save').click();
    await sees(page, 'The changes were not saved. They are still here.');
    await sees(page, 'RD$14,250.50');
    data.fail = [];
    await button(page, 'Try again').click();
    await button(page, 'Undo').waitFor({ state: 'hidden' });
    assert.deepEqual([data.budget.limit, data.budget.categories.food, data.budget.categories.groceries], [130000, 14250.5, 30000]);
  },

  'plan: a first budget stays on the screen once it is saved': async (start) => {
    const { page, data } = await start({ to: '/budget', patch: { budget: null } });
    await button(page, 'Set a budget').click();
    await page.getByLabel('Budget for the month').fill('50000');
    // A page that loses its limits for a moment also loses its place.
    await page.evaluate(() => {
      globalThis.__wasGone = false;
      const look = () => { globalThis.__wasGone ||= !document.body.textContent.includes('Limits by category'); };
      new MutationObserver(look).observe(document.body, { childList: true, subtree: true });
    });
    await button(page, 'Save').click();
    await button(page, 'Undo').waitFor({ state: 'hidden' });
    await button(page, 'Budget for the month: RD$50,000.00').waitFor();
    assert.equal(await page.getByRole('textbox', { name: 'Budget for the month' }).count(), 0);
    assert.equal(await page.evaluate(() => globalThis.__wasGone), false);
    assert.equal(data.budget.limit, 50000);
  },

  'plan: a slider ends at what is free, and answers to keys, mouse and finger': async (start) => {
    const { page } = await start({ to: '/budget', hasTouch: true, patch: { budget: { limit: 120000, categories: { food: 18000, groceries: 50000, bills: 32000 } } } });
    const food = page.getByRole('slider', { name: 'Limit for Food & Dining' });
    await food.focus();
    await page.keyboard.press('End');
    assert.equal(await food.getAttribute('aria-valuetext'), 'RD$38,000.00');
    await sees(page, 'Nothing left to share out');
    await page.keyboard.press('Home');
    assert.equal(await food.getAttribute('aria-valuenow'), '0');
    await page.keyboard.press('ArrowRight');
    assert.equal(await food.getAttribute('aria-valuenow'), '500');

    await food.scrollIntoViewIfNeeded();
    const box = await food.boundingBox();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + 14, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, y, { steps: 5 });
    await page.mouse.up();
    assert.ok(Math.abs(Number(await food.getAttribute('aria-valuenow')) - 19000) <= 1000);
    await page.touchscreen.tap(box.x + box.width - 3, y);
    await page.waitForTimeout(200);
    assert.equal(await food.getAttribute('aria-valuenow'), '38000');
    await button(page, 'Undo').click();
    assert.equal(await food.getAttribute('aria-valuenow'), '18000');
  },

  'plan: a budget lower than its limits is said, not saved': async (start) => {
    const { page, api } = await start({ to: '/budget', patch: { budget: { limit: 120000, categories: { food: 18000, groceries: 50000, bills: 32000 } } } });
    await button(page, /^Budget for the month/).click();
    await page.getByLabel('Budget for the month').fill('80,000');
    await sees(page, 'The limits pass the budget by RD$20,000.00');
    assert.ok(await button(page, 'Save').isDisabled());
    assert.deepEqual(api.calls.filter(({ method, path }) => method !== 'GET' && path.startsWith('/budgets')), []);
  },

  'plan: leaving with changes asks first': async (start) => {
    const { page, data } = await start({ to: '/budget' });
    const change = async () => {
      await page.getByRole('slider', { name: 'Limit for Transport' }).focus();
      await page.keyboard.press('Home');
      await button(page, 'Undo').waitFor();
    };
    await change();
    await tab(page, 'Activity');
    await sees(sheet(page), 'Save your changes to the budget?');
    await button(sheet(page), 'Discard changes').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await page.waitForTimeout(300);
    assert.equal(new URL(page.url()).pathname, '/transactions');
    assert.equal(data.budget.categories.transport, 9000);
    await openBudget(page);
    await sees(page, 'RD$9,000.00');
    await change();
    await tab(page, 'Home');
    await button(sheet(page), 'Save').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await page.waitForTimeout(300);
    assert.equal(new URL(page.url()).pathname, '/');
    assert.ok(!data.budget.categories.transport);
  },

  'plan: the browser’s Back asks too, and keeps the changes until it is answered': async (start) => {
    const { page, data } = await start({ to: '/settings', width: 1280, height: 900 });
    const food = page.getByRole('slider', { name: 'Limit for Food & Dining' }).filter({ visible: true });
    const leave = async () => {
      await openBudget(page);
      await food.focus();
      await page.keyboard.press('Home');
      await button(page, 'Undo').waitFor();
      await page.goBack();
      await at(page, '/settings');
      await sees(sheet(page), 'Save your changes to the budget?');
    };
    const isAnswered = async () => {
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await page.waitForTimeout(300);
      assert.equal(new URL(page.url()).pathname, '/settings');
    };
    await leave();
    await button(sheet(page), 'Close').click();
    await isAnswered();
    await openBudget(page);
    await button(page, 'Undo').waitFor();
    assert.equal(await food.getAttribute('aria-valuenow'), '0');
    await page.goBack();
    await button(sheet(page), 'Discard changes').click();
    await isAnswered();
    await openBudget(page);
    assert.equal(await food.getAttribute('aria-valuenow'), '18000');
    assert.equal(await button(page, 'Undo').count(), 0);
    await page.goBack();
    await at(page, '/settings');

    await leave();
    data.fail = [/^\/budgets/];
    await button(sheet(page), 'Save').click();
    await sees(sheet(page), 'The changes were not saved. They are still here.');
    data.fail = [];
    await button(sheet(page), 'Try again').click();
    await isAnswered();
    assert.ok(!data.budget.categories.food);
  },

  'plan: on a phone, Back after a visit to Settings asks, and what is not an amount can be put right': async (start) => {
    const { page } = await start();
    await button(page, /^Menu/).click();
    await sheet(page).getByRole('link', { name: 'Settings' }).click();
    await at(page, '/settings');
    await settled(page);
    await button(page, 'Back').click();
    await at(page, '/');
    await openBudget(page);
    await button(page, /^Limit for Food/).click();
    await page.getByRole('textbox', { name: 'Limit for Food & Dining' }).fill('12,x');
    await button(page, 'Undo').waitFor();
    await page.goBack();
    await sees(sheet(page), 'Save your changes to the budget?');
    await button(sheet(page), 'Back to the budget').click();
    await at(page, '/budget');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await page.getByRole('textbox', { name: 'Limit for Food & Dining' }).filter({ visible: true }).fill('12,000');
    await sees(page, 'RD$32,000.00 left to share out');
  },

  'plan: signing out anywhere says that the changes go with it': async (start) => {
    const { page, api } = await start({ to: '/budget' });
    await page.getByRole('slider', { name: 'Limit for Transport' }).focus();
    await page.keyboard.press('Home');
    await button(page, 'Undo').waitFor();
    await tab(page, 'Home');
    await button(sheet(page), 'Close').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await button(page, /^Menu/).click();
    await button(sheet(page), 'Sign out').click();
    const text = 'Your changes to the budget are not saved. Discard them?';
    await sees(sheet(page), text);
    await button(sheet(page), 'Cancel').click();
    await page.getByRole('dialog', { name: text }).waitFor({ state: 'hidden' });
    await sheet(page).getByRole('link', { name: 'Settings' }).click();
    await at(page, '/settings');
    await settled(page);
    await button(page, 'Sign out').click();
    await sees(sheet(page), text);
    await button(sheet(page), 'Discard changes').click();
    await page.getByLabel('Email').waitFor();
    assert.deepEqual(api.calls.filter(({ method, path }) => method !== 'GET' && path.startsWith('/budgets')), []);
    await page.waitForTimeout(400);
    assert.equal(await page.getByRole('dialog').count(), 0);
  },

  'plan: a locked budget says so and does not move': async (start) => {
    const { page } = await start({ to: '/budget', patch: { budget: { limit: 120000, locked: true, categories: { food: 18000 } } } });
    const food = page.getByRole('slider', { name: 'Limit for Food & Dining' });
    await food.scrollIntoViewIfNeeded();
    await food.click({ position: { x: 200, y: 20 }, force: true });
    assert.equal(await food.getAttribute('aria-valuenow'), '18000');
    await sees(page, 'The budget is locked. Unlock it to change it or its limits.');
    assert.equal(await button(page, 'Undo').count(), 0);
  },

  'spending: the tabs are one place, and leaving the budget with changes asks': async (start) => {
    const { page } = await start({ to: '/budget' });
    assert.equal(await page.getByRole('link', { name: 'Spending', exact: true }).getAttribute('aria-current'), 'true');
    await page.getByRole('slider', { name: 'Limit for Transport' }).focus();
    await page.keyboard.press('Home');
    await button(page, 'Undo').waitFor();
    await tab(page, 'Month');
    await sees(sheet(page), 'Save your changes to the budget?');
    await button(sheet(page), 'Discard changes').click();
    await at(page, '/analysis');
  },

  'spending: where the plan is now is said once, and only to who had one': async (start) => {
    const text = 'Your plan is now here, in Budget.';
    const { page } = await start();
    await tab(page, 'Spending');
    await sees(page, text);
    await tab(page, 'Home');
    await tab(page, 'Spending');
    await settled(page);
    assert.equal(await count(page, text), 0);
    await page.reload();
    await settled(page);
    assert.equal(await count(page, text), 0);

    const fresh = await start({ patch: { budget: null } });
    await tab(fresh.page, 'Spending');
    await settled(fresh.page);
    assert.equal(await count(fresh.page, text), 0);
  },

  'readings: each one opens its transactions with the same total': async (start) => {
    const { page, api } = await start({ patch: december(), to: '/analysis' });
    await sees(page, 'All expenses in December');
    await sees(page, 'RD$96,480.25');
    await sees(page, 'The same total as on Home');
    await sees(page, 'You also paid RD$15,000.00 to your cards. It is not added: those purchases already count.');
    const back = async () => {
      await tab(page, 'Spending');
      await at(page, '/analysis');
      await settled(page);
    };
    const opens = async (row, total, choice) => {
      await button(main(page), row).click();
      await at(page, '/transactions');
      await sees(page, `${total} spent`);
      await button(page, `Paid with: ${choice}`).waitFor();
      await back();
    };
    await opens(/^Without cards.*RD\$65,239\.75/s, 'RD$65,239.75', 'Without cards');
    await opens(/^On cards.*RD\$31,240\.50/s, 'RD$31,240.50', 'Any card');
    await page.getByRole('radio', { name: 'Without cards', exact: true }).click();
    await sees(page, 'Without cards in December');
    await opens(/^2 expenses.*68% of all/s, 'RD$65,239.75', 'Without cards');
    await sees(page, 'Without cards in December');

    await page.getByRole('radio', { name: 'With interest' }).click();
    await sees(page, 'RD$97,055.25');
    await sees(page, 'Includes RD$155.00 estimated, if you don’t pay');
    await sees(page, 'RD$420.00');
    await sees(page, 'RD$1,105.00');
    await main(page).getByRole('link', { name: /Mastercard Blue/ }).click();
    await at(page, `/cards/${api.data.cards[1].id}`);
  },

  'months: choosing one names it, keeps the period, and opens its dates': async (start) => {
    const { page, api } = await start({ to: '/analysis' });
    const october = page.getByRole('radio', { name: /^Oct .*Interest not known$/ });
    await october.focus();
    await page.keyboard.press('Space');
    await sees(page, 'All expenses in October');
    await sees(page, 'Every month · October');
    assert.equal(await count(page, 'The same total as on Home'), 0);
    assert.equal(await october.getAttribute('aria-checked'), 'true');
    assert.equal(await page.getByRole('radio', { name: /^(Jul|Aug|Sep|Oct|Nov|Dec) / }).count(), 6);
    await button(page, 'December 2026').waitFor();
    await page.getByRole('radio', { name: 'With interest' }).click();
    await sees(page, 'Not known');
    await sees(page, 'The card was added later');
    assert.equal(await main(page).getByText('RD$0.00').count(), 0);
    const row = button(main(page), /^Without cards/);
    const [amount] = (await row.innerText()).match(/RD\$[\d,.]+/);
    await row.click();
    await at(page, '/transactions');
    await sees(page, `${amount} spent`);
    const query = new URLSearchParams(calls(api, 'GET', '/transactions').at(-1).query);
    assert.deepEqual([query.get('startDate'), query.get('endDate'), query.get('paidWith'), query.get('type')], ['2026-10-01', '2026-10-31', 'other', 'expense']);
    await tab(page, 'Spending');
    await sees(page, 'With card interest in October');
    await button(page, 'December 2026').click();
    await sheet(page).getByRole('button', { name: /^Last month/ }).click();
    await sees(page, 'With card interest in November');
    await sees(page, /Without the cards added later/);
  },

  'months: other periods show the month of their last day': async (start) => {
    const { page } = await start({ to: '/analysis' });
    await button(page, 'December 2026').click();
    await sheet(page).getByRole('button', { name: /^Last 90 days/ }).click();
    await sees(page, 'All expenses in December');
    await sees(page, 'Every month · December');
    assert.equal(await count(page, 'The same total as on Home'), 0);
  },

  'every month: what is still to come goes last': async (start) => {
    const { page } = await start({ to: '/analysis' });
    await sees(page, /paid · RD\$2,850 still to come/);
    await sees(page, 'Usually on the 28th');
    const text = await main(page).innerText();
    assert.ok(text.lastIndexOf('Paid Dec') < text.indexOf('Usually on the 28th'));
  },

  'readings: without cards there is only the total, and an offer to the owner': async (start) => {
    const { page } = await start({ state: 'noCards', to: '/analysis' });
    await sees(page, 'All expenses in December');
    assert.equal(await page.getByRole('radio', { name: 'With interest' }).count(), 0);
    assert.equal(await count(page, 'If you don’t pay'), 0);
    await button(page, 'Add a card to follow its interest').click();
    await sheet(page).getByLabel('Card name').waitFor();

    const member = await start({ state: 'member', patch: { cards: [] }, to: '/analysis' });
    await sees(member.page, 'All expenses in December');
    assert.equal(await count(member.page, 'Add a card to follow its interest'), 0);
  },

  'spending: a block that fails is tried again by itself': async (start) => {
    const { page, data } = await start({ to: '/analysis', patch: { fail: [/^\/credit-cards\/projection/] } });
    await sees(page, 'All expenses in December');
    await page.getByRole('radio', { name: 'With interest' }).click();
    await compare(page);
    await sees(page, 'The comparison could not be loaded');
    data.fail = [];
    await button(page, 'Try again').click();
    await page.getByRole('table', { name: 'What each way of paying adds and leaves' }).waitFor();
  },

  'unpaid: one card, several, overdue, a loan, and nothing owed': async (start) => {
    const rows = (page) => page.getByRole('table').getByRole('row').allInnerTexts().then((all) => all.slice(1).map((text) => text.split(/\s*\n\s*/).filter(Boolean).slice(-2)));
    const interest = (page) => page.getByRole('radio', { name: 'With interest' }).click();
    const one = await start({ state: 'oneCard', to: '/analysis' });
    await interest(one.page);
    await compare(one.page);
    await sees(one.page, 'If you don’t pay Visa Gold');
    await sees(one.page, 'You owe RD$18,420.00 on this statement. Paying it all by Jan 12, 2027 adds no interest.');
    assert.deepEqual(await rows(one.page), [['RD$0', 'RD$0'], ['RD$6,826', 'RD$6,673'], ['RD$10,800', 'RD$29,220']]);

    const { page } = await start({ patch: { cards: [cardA(), cardB(), cardC()] }, to: '/analysis' });
    await interest(page);
    await compare(page);
    await page.getByRole('table').waitFor();
    assert.deepEqual((await rows(page))[2], ['RD$40,400', 'RD$104,032']);
    await button(page, 'Visa Platinum').click();
    assert.deepEqual((await rows(page))[2], ['RD$23,600', 'RD$58,812']);
    await sees(page, 'The loan keeps its own interest: RD$950.63.');
    await button(page, 'Mastercard Late').click();
    await sees(page, 'You owe RD$10,000.00 on this statement. Pay today to stop adding interest.');
    await sees(page, 'Pay all today');
    await button(page, 'How this is estimated').click();
    await sees(sheet(page), /There are no new purchases/);

    const paid = creditCard({ status: { balance: { total: 0, interestAndFees: 0, principal: 0 } } });
    const none = await start({ patch: { cards: [paid] }, to: '/analysis' });
    await interest(none.page);
    await settled(none.page);
    assert.equal(await count(none.page, 'Estimate without new purchases'), 0);
  },

  'unpaid: Compare goes to it on the page of the card': async (start) => {
    const { page } = await start({ to: '/cards' });
    await button(page, 'Compare payments').first().click();
    const heading = page.getByRole('heading', { name: /^If you don’t pay/ });
    await heading.waitFor();
    await settled(page);
    const { y } = await heading.boundingBox();
    assert.ok(y > 0 && y < 300, `it is at ${y}`);
    await sees(page, /^Your next statement adds RD\$/);
  },

  'filters: Paid with offers without cards and any card, and one card replaces them': async (start) => {
    const { page, api } = await start({ patch: december(), to: '/transactions' });
    const query = () => new URLSearchParams(calls(api, 'GET', '/transactions').at(-1).query);
    const choose = async (name) => {
      await button(page, /^Paid with/).click();
      await sheet(page).getByRole('radio', { name }).click();
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await page.waitForTimeout(400);
    };
    await choose('Without cards');
    await button(page, 'Paid with: Without cards').waitFor();
    await sees(page, /RD\$65,239\.75 spent/);
    await page.reload();
    await settled(page);
    await button(page, 'Paid with: Without cards').waitFor();
    await choose('Any card');
    await sees(page, /RD\$31,240\.50 spent/);
    await choose(/^Visa Gold/);
    assert.deepEqual([query().get('paidWith'), query().get('creditCardId')], [null, api.data.cards[0].id]);
    await choose('Anything');
    assert.deepEqual([query().get('paidWith'), query().get('creditCardId')], [null, null]);
  },

  'add: what cannot be used is not offered': async (start) => {
    const choices = async ({ page }) => {
      await button(page, 'Add').click();
      await button(sheet(page), /^Credit card/).waitFor();
      await settled(page);
      return (await sheet(page).getByRole('button').allInnerTexts()).map((text) => text.split('\n')[0]).filter(Boolean);
    };
    assert.deepEqual(await choices(await start()), ['Expense', 'Income', 'Card payment', 'Credit card']);
    assert.deepEqual(await choices(await start({ patch: { cards: [], budget: null } })), ['Expense', 'Income', 'Credit card', 'Budget']);
  },

  'add: a card payment asks which card and is saved as one': async (start) => {
    const { page, api } = await start();
    await button(page, 'Add').click();
    await button(sheet(page), /^Card payment/).click();
    await button(sheet(page), /^Visa Gold/).click();
    await sees(sheet(page), 'Payment to Visa Gold');
    await button(sheet(page), /^I paid RD\$18,420.00 today/).click();
    await sees(sheet(page), 'Payment of RD$18,420.00 recorded.');
    assert.equal(calls(api, 'POST', '/transactions')[0].body.cardRole, 'payment');
  },

  'menu: every other page is two taps away, and Back returns to Home': async (start) => {
    const { page } = await start();
    for (const [name, path] of [['Alerts, 3 unread', '/alerts'], ['Settings', '/settings']]) {
      await button(page, /^Menu/).click();
      await sheet(page).getByRole('link', { name }).click();
      await at(page, path);
      await settled(page);
      assert.equal(await page.getByRole('dialog').filter({ visible: true }).count(), 0);
      await page.goBack();
      await at(page, '/');
      await page.waitForTimeout(400);
      assert.equal(await page.getByRole('dialog').filter({ visible: true }).count(), 0);
    }
  },

  'dashboard: last month has no allowance, no estimate and no payments to come': async (start) => {
    const { page } = await start();
    await button(page, /^December 2026/).click();
    await sheet(page).getByRole('button', { name: /^Last month/ }).click();
    await settled(page);
    await page.getByRole('heading', { name: 'Spent', exact: true }).waitFor();
    for (const text of ['To pay soon', 'By month end', 'Daily average', /a day for the/]) assert.equal(await count(page, text), 0, String(text));
    await button(main(page), 'Spending').click();
    await at(page, '/analysis');
    await button(page, 'November 2026').waitFor();
  },

  'dashboard: a chosen category stands in the middle and opens its transactions': async (start) => {
    const { page } = await start();
    const groceries = button(page, /^Groceries \d+%/);
    await groceries.click();
    assert.equal(await groceries.getAttribute('aria-pressed'), 'true');
    await sees(page, 'RD$34,025');
    await button(page, 'See transactions').click();
    await at(page, '/transactions');
    await sees(page, /RD\$34,025.40 spent/);
  },

  'dashboard: the urgent suggestion comes first and says so; one that fails can be tried again': async (start) => {
    const analysis = structuredClone(scenario('normal').analysis);
    analysis.suggestions.push({ id: 's3', title: 'Pay the card today', body: 'It is due.', urgency: 'urgent', category: null });
    const { page, data } = await start({ patch: { analysis, fail: [/^\/analyses\/latest/] } });
    const place = page.getByText('Suggestions', { exact: true });
    await page.mouse.move(195, 500);
    for (let i = 0; i < 12 && !(await place.count()); i++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(150); }
    await button(page, 'Try again').waitFor();
    await sees(page, 'To pay soon');
    data.fail = [];
    await button(page, 'Try again').click();
    await sees(page, 'Pay the card today');
    const text = await main(page).innerText();
    assert.ok(text.indexOf('Pay the card today') < text.indexOf('Watch the taxi rides') && /Urgent/.test(text));
  },

  'dashboard: a question about the note waits in the conversation': async (start) => {
    const { page, api } = await start({ to: '/chat' });
    await page.getByLabel('Your message').fill('Groceries?');
    await button(page, 'Send').click();
    await sees(page, /on groceries this month/);
    await tab(page, 'Home');
    await page.mouse.move(195, 500);
    const ask = button(page, 'Ask about this');
    for (let i = 0; i < 12 && !(await ask.count()); i++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(150); }
    await ask.click();
    await at(page, '/chat');
    await sees(page, /on groceries this month/);
    assert.match(await page.getByLabel('Your message').inputValue(), /note for December 2026/);
    assert.equal(calls(api, 'POST', '/chat').length, 1);
  },

  'analysis: a category opens its transactions with the same total': async (start) => {
    const { page } = await start({ to: '/analysis' });
    await button(page, 'December 2026').click();
    await sheet(page).getByRole('button', { name: /^Last month/ }).click();
    const row = main(page).getByRole('button', { name: /^Groceries/ }).last();
    await page.waitForTimeout(600);
    const [amount] = (await row.innerText()).match(/RD\$[\d,.]+/);
    await row.click();
    await at(page, '/transactions');
    await settled(page);
    await sees(page, 'Last month');
    assert.ok((await main(page).innerText()).includes(amount), amount);
  },

  'analysis: when the page fails, Go home works': async (start) => {
    const { page } = await start({ to: '/analysis', patch: { insightsPatch: { topMerchants: null } } });
    await sees(page, 'This page stopped working');
    page.isBroken = true;
    await button(page, 'Try again').waitFor();
    await button(page, 'Go home').click();
    await at(page, '/');
    await sees(page, 'To pay soon');
  },

  'cards: a payment is recorded and is not an expense': async (start) => {
    const data = scenario('normal');
    const { page, api } = await start({ patch: data, to: `/cards/${data.cards[0].id}` });
    await page.getByRole('radio', { name: /^Minimum/ }).click();
    await sees(page, /lowers your debt/);
    await button(page, 'I paid RD$1,920.00 today').dblclick();
    await sees(page, 'Payment of RD$1,920.00 recorded.');
    const saved = calls(api, 'POST', '/transactions');
    assert.equal(saved.length, 1);
    assert.deepEqual([saved[0].body.cardRole, saved[0].body.transactionType, saved[0].body.amount], ['payment', 'debit', 1920]);
    await sees(page, /does not count as an expense/);
  },

  'cards: overdue comes first, and money in favour is not a debt': async (start) => {
    const status = creditCard().status;
    const overdue = creditCard({ name: 'Late', status: { statement: { ...status.statement, dueDate: '2026-12-12', isOverdue: true } } });
    const inFavour = creditCard({ name: 'Ahead', status: { balance: { total: -500, interestAndFees: 0, principal: -500 }, availableCredit: 50500, statement: { ...status.statement, remaining: { total: 0, interestAndFees: 0, principal: 0 }, remainingMinimum: 0 } } });
    const { page } = await start({ patch: { cards: [inFavour, overdue] }, to: `/cards/${overdue.id}` });
    const text = await main(page).innerText();
    assert.ok(text.indexOf('This payment is overdue') < text.indexOf('To pay') && text.includes('Pay at least RD$1,920.00'), text.slice(0, 200));
    await page.goto(`${page.origin}/cards/${inFavour.id}`);
    await settled(page);
    await sees(page, 'Credit in your favor');
    assert.ok(!(await main(page).innerText()).includes('−RD$500'));
  },

  'assistant: a question with a number creates nothing': async (start) => {
    const { page, api } = await start({ to: '/chat' });
    await page.getByLabel('Your message').fill('How much did I spend in the last 30 days?');
    await button(page, 'Send').click();
    await sees(page, /on groceries this month/);
    assert.equal(calls(api, 'POST', '/transactions').length, 0);
    assert.equal(await button(page, 'Save').count(), 0);
  },

  'assistant: saving a proposal twice creates one': async (start) => {
    const { page, api } = await start({ to: '/chat', patch: { chat: 'proposal' } });
    await page.getByLabel('Your message').fill('Uber 350');
    await page.keyboard.press('Enter');
    await button(page, 'Save').dblclick();
    await sees(page, 'Saved');
    assert.equal(calls(api, 'POST', '/transactions').length, 1);
  },

  'assistant: half an answer stays, marked, and can be asked again': async (start) => {
    const { page, api, data } = await start({ to: '/chat', patch: { chat: 'broken' } });
    await page.getByLabel('Your message').fill('Groceries?');
    await button(page, 'Send').click();
    await sees(page, /You spent RD\$12,400.00 on/);
    await sees(page, 'This answer is incomplete');
    data.chat = 'answer';
    await button(page, 'Try again').click();
    await sees(page, /on groceries this month/);
    assert.deepEqual(calls(api, 'POST', '/chat').map(({ body }) => body.message), ['Groceries?', 'Groceries?']);
    assert.equal(await count(page, 'Groceries?'), 1);
  },

  'assistant: the daily limit says when it ends': async (start) => {
    const { page } = await start({ to: '/chat', patch: { chat: 'limit' } });
    await page.getByLabel('Your message').fill('Hello');
    await button(page, 'Send').click();
    await sees(page, 'You reached today’s limit');
    await sees(page, /You can ask again (today|on).* at /);
  },

  'member: looks at everything and changes nothing': async (start) => {
    const { page, api } = await start({ state: 'member' });
    await sees(page, /Read-only access/);
    assert.equal(await button(page, 'Add').count(), 0);
    await tab(page, 'Assistant');
    await sees(page, 'Only for the owner');
    await openBudget(page);
    await sees(page, 'The owner keeps the amount private.');
    await sees(page, /% used/);
    assert.equal(await page.getByRole('slider').count(), 0);
    assert.equal(await button(page, /^(Budget|Limit) for/).count(), 0);
    assert.deepEqual(api.calls.filter(({ method, path }) => method !== 'GET' && !path.startsWith('/me')).map(({ path }) => path), []);
  },

  'alerts: the bell counts them, and all can be marked': async (start) => {
    const { page, api } = await start();
    await button(page, 'Alerts, 3 unread').click();
    await at(page, '/alerts');
    await button(page, 'Mark all as read').click();
    await button(page, 'Mark all as read').waitFor({ state: 'hidden' });
    await page.waitForTimeout(400);
    assert.equal(calls(api, 'PATCH', '/alerts').length, 3);
    await button(page, 'Back').last().click();
    await button(page, 'Alerts').waitFor();
  },

  'sign-out: nothing of the first person stays for the second': async (start) => {
    const { page, data } = await start({ to: '/chat' });
    await page.getByLabel('Your message').fill('A private question');
    await button(page, 'Send').click();
    await sees(page, /on groceries this month/);
    await tab(page, 'Activity');
    await settled(page);
    await page.goto(`${page.origin}/settings`);
    await settled(page);
    await button(page, 'Sign out').click();
    await button(sheet(page), 'Sign out').click();
    await sees(page, 'Welcome back');
    const left = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
    assert.ok(!/private|owner|Cafe|firebase:authUser/.test(left), left);

    Object.assign(data, { transactions: [transaction({ merchant: 'Second person' })], cards: [], delay: 1500 });
    await page.getByLabel('Email').fill('second@example.test');
    await page.getByLabel('Password').fill('password');
    await button(page, 'Sign in').click();
    for (let i = 0; i < 15; i++) {
      assert.ok(!/Cafe Aroma|private question|133,085/.test(await page.evaluate(() => document.body.innerText)), 'the first person’s data was shown');
      await page.waitForTimeout(100);
    }
    await sees(page, 'Second person');
  },

  'sign-in: a slow network waits and says so': async (start) => {
    const { page } = await start({ to: '/budget', patch: { authDelay: 7000 } });
    await sees(page, /Your connection is slow/);
    await sees(page, 'Limits by category');
    assert.equal(new URL(page.url()).pathname, '/budget');
  },

  'sign-in: without a network nobody is signed out, and Try again opens the app': async (start) => {
    const visitor = await start({ signedIn: false, patch: { offline: true } });
    await visitor.page.getByText('Welcome back').waitFor({ timeout: 5000 });

    const { page, data } = await start({ to: '/budget', patch: { offline: true } });
    await button(page, 'Try again').waitFor();
    assert.equal(await count(page, 'Welcome back'), 0);
    data.offline = false;
    await button(page, 'Try again').click();
    await sees(page, 'Limits by category');
    assert.equal(new URL(page.url()).pathname, '/budget');
  },

  'sign-in: a wrong password is explained, and the page asked for opens after': async (start) => {
    const { page } = await start({ to: '/settings', signedIn: false });
    await page.getByLabel('Email').fill('owner@example.test');
    await page.getByLabel('Password').fill('wrong');
    await button(page, 'Sign in').click();
    await sees(page, 'The email or the password is not right.');
    await page.getByLabel('Password').fill('right-password');
    await button(page, 'Sign in').click();
    await at(page, '/settings');
  },

  'keyboard: a sheet keeps the focus and gives it back': async (start) => {
    const { page } = await start({ to: '/transactions' });
    const opener = button(page, 'All filters');
    await opener.focus();
    await page.keyboard.press('Enter');
    await sheet(page).waitFor();
    await page.waitForTimeout(400);
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      if (i % 6 === 0) assert.ok(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('[role="dialog"], [aria-modal="true"]')), `focus left after ${i + 1} tabs`);
    }
    await page.keyboard.press('Escape');
    await sheet(page).waitFor({ state: 'hidden' });
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'All filters');
  },

  'keyboard: Enter on the bottom bar changes section, without piling up history': async (start) => {
    const { page } = await start();
    const before = await page.evaluate(() => history.length);
    for (const [name, path] of [['Spending', '/analysis'], ['Activity', '/transactions'], ['Cards', '/cards'], ['Assistant', '/chat'], ['Home', '/']]) {
      const link = page.getByRole('link', { name, exact: true });
      await link.focus();
      await page.keyboard.press('Enter');
      await at(page, path);
      await settled(page);
      assert.equal(await link.getAttribute('aria-current'), 'page');
      assert.ok(await link.evaluate((el) => el === document.activeElement), `${name} keeps the focus`);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      assert.equal(new URL(page.url()).pathname, path);
    }
    assert.equal(await page.evaluate(() => history.length), before);
  },

  'keyboard: Space checks a choice': async (start) => {
    const { page, data } = await start({ to: '/transactions' });
    await button(page, 'Category').click();
    const food = sheet(page).getByRole('checkbox', { name: /^Food/ });
    await food.focus();
    await page.keyboard.press('Space');
    assert.equal(await food.getAttribute('aria-checked'), 'true');

    await page.goto(`${page.origin}/cards/${data.cards[0].id}`);
    const minimum = page.getByRole('radio', { name: /^Minimum/ });
    await minimum.focus();
    await page.keyboard.press('Space');
    assert.equal(await minimum.getAttribute('aria-checked'), 'true');
  },

  'text at 200%: nothing is cut or wider than the screen': async (start) => {
    const { page, data } = await start({ init: () => document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = '200%'; }) });
    for (const path of ['/', '/transactions', '/budget', '/chat', '/cards', `/cards/${data.cards[0].id}`, '/analysis', '/alerts', '/settings']) {
      await page.goto(page.origin + path);
      await settled(page);
      const wide = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const scrolls = (el) => { for (let e = el.parentElement; e; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1) return true; return false; };
        return [...document.querySelectorAll('main *, [role="main"] *')]
          .filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > width + 1 && el.getBoundingClientRect().width > 0 && !scrolls(el))
          .map((el) => el.textContent.slice(0, 40)).slice(0, 3);
      });
      assert.deepEqual(wide, [], path);
    }
  },

  'content policy: no page asks for anything it forbids': async (start) => {
    const { page, data } = await start({
      init: () => document.addEventListener('securitypolicyviolation', (event) => {
        const seen = JSON.parse(sessionStorage.getItem('violations') ?? '[]');
        sessionStorage.setItem('violations', JSON.stringify([...seen, `${location.pathname}: ${event.violatedDirective} ${event.blockedURI}`]));
      }),
    });
    for (const path of ['/', '/transactions', '/budget', '/chat', '/cards', `/cards/${data.cards[0].id}`, '/analysis', `/analysis/${data.analysis.id}`, '/alerts', '/settings', '/settings/agents', '/onboarding', '/nothing']) {
      const response = await page.goto(page.origin + path);
      const headers = response.headers();
      assert.ok(headers['content-security-policy-report-only'] && headers['strict-transport-security'] && headers['x-content-type-options'] && headers['referrer-policy'], path);
      await settled(page);
    }
    assert.deepEqual(await page.evaluate(() => JSON.parse(sessionStorage.getItem('violations') ?? '[]')), []);
  },

  'loading: the page keeps its shape, and nothing moves when the figures arrive': async (start) => {
    const watch = () => {
      globalThis.__moved = [];
      // The launch screen covers what is under it.
      globalThis.__uncovered = Infinity;
      const look = (now) => {
        if (document.querySelector('main, [role="main"]') && !document.querySelector('[data-testid="launch"]')) globalThis.__uncovered = now;
        else requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
      new PerformanceObserver((list) => {
        for (const { value, startTime, sources } of list.getEntries()) globalThis.__moved.push({ value, startTime, what: sources.map(({ node }) => (node?.innerText ?? node?.parentElement?.innerText ?? '').slice(0, 60)) });
      }).observe({ type: 'layout-shift', buffered: true });
    };
    const shown = { '/': 'December 2026', '/transactions': 'This month', '/analysis': 'December 2026', '/budget': 'Budget', '/cards': 'Cards' };
    const card = creditCard();
    const jumps = [];
    for (const [to, title] of Object.entries({ ...shown, [`/cards/${card.id}`]: 'Card' })) await Promise.all([390, 1280].map(async (width) => {
      const { page } = await start({ to: '/nothing', width, init: watch, patch: { delay: 900, cards: [card] } });
      await page.goto(page.origin + to, { waitUntil: 'commit' });
      await sees(page, title);
      await page.getByRole('status', { name: 'Loading' }).first().waitFor();
      await settled(page, 1200);
      await page.waitForFunction(() => ![...document.querySelectorAll('[role="status"][aria-busy="true"]')].some((el) => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().top < innerHeight));
      const moved = await page.evaluate(() => globalThis.__moved.filter(({ startTime }) => startTime > globalThis.__uncovered));
      const total = moved.reduce((sum, { value }) => sum + value, 0);
      if (total > 0.1) jumps.push(`${to} at ${width} moved ${total.toFixed(3)}: ${JSON.stringify(moved.filter(({ value }) => value > 0.02))}`);
    }));
    assert.deepEqual(jumps, []);
  },

  'loading: a quick answer shows no placeholder, and a very long wait says so': async (start) => {
    const watch = () => {
      const seen = (globalThis.__waits = []);
      let since = null;
      let isSeen = false;
      const look = (now) => {
        const all = [...document.querySelectorAll('[role="status"][aria-busy="true"] > div')].filter((el) => {
          const { top, bottom, width } = el.getBoundingClientRect();
          return width > 0 && bottom > 0 && top < innerHeight;
        });
        if (all.length === 0) since = null;
        else since ??= now;
        const isNow = all.some((el) => getComputedStyle(el).opacity !== '0');
        // How long the place was empty before its placeholder was seen.
        if (isNow && !isSeen) seen.push(now - since);
        isSeen = isNow;
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    };
    const { page, data } = await start({ init: watch });
    await page.waitForTimeout(1500);
    data.delay = 500;
    for (const name of ['Spending', 'Activity']) {
      await page.evaluate(() => { globalThis.__waits.length = 0; });
      await tab(page, name);
      await settled(page);
      const waits = await page.evaluate(() => globalThis.__waits);
      assert.ok(waits.length > 0 && waits[0] >= 150, `${name} showed a placeholder after ${waits} ms`);
    }
    data.delay = 30_000;
    await page.goto(`${page.origin}/cards`);
    await page.waitForTimeout(9000);
    assert.equal(await count(page, 'This is taking longer than usual…'), 0);
    await sees(page, 'This is taking longer than usual…');
  },

  'loading: the figures of before stay dimmed until those of another month arrive': async (start) => {
    const { page, data } = await start({ to: '/analysis' });
    data.delay = 4000;
    await page.getByRole('radio', { name: /^Nov / }).press('Space');
    await page.waitForFunction(() => [...document.querySelectorAll('[aria-busy="true"]')].some((el) =>
      el.innerText.includes('RD$133,085.09') && Number(getComputedStyle(el).opacity) < 1 && el.querySelector('[role="status"]')?.textContent === 'Loading…'));
    await sees(page, 'All expenses in November');
    await main(page).locator('[aria-busy="true"]').filter({ hasText: 'RD$133,085.09' }).waitFor({ state: 'detached' });
  },

  'places: two quick taps open the second, and none is left halfway': async (start) => {
    const { page } = await start({ reducedMotion: 'no-preference' });
    for (const [first, second, path] of [['Spending', 'Cards', '/cards'], ['Activity', 'Home', '/'], ['Cards', 'Assistant', '/chat'], ['Home', 'Activity', '/transactions']]) {
      await tab(page, first);
      await page.waitForTimeout(60);
      await tab(page, second);
      await at(page, path);
      await page.waitForTimeout(900);
      const at390 = await page.getByRole('main').filter({ visible: true }).evaluateAll((all) =>
        all.map((el) => {
          let opacity = 1;
          for (let up = el; up; up = up.parentElement) opacity *= Number(getComputedStyle(up).opacity);
          return [Math.round(el.getBoundingClientRect().left), opacity, el.getBoundingClientRect().width];
        }));
      assert.deepEqual(at390, [[0, 1, 390]], `${first}, ${second}`);
    }
  },

  'places: one already visited shows its content at once, and Home asks for nothing of the others': async (start) => {
    const { page, api, data } = await start();
    await page.waitForTimeout(2500);
    // The list of cards is on Home itself: what is to be paid soon.
    const others = dataCalls(api).filter(({ path, query }) => /monthly-expenses|projection|analyses\/(?!latest)|agent-keys/.test(path) || (path === '/transactions' && /limit=50/.test(query)));
    assert.deepEqual(others.map(({ path }) => path), []);
    await tab(page, 'Cards');
    await sees(page, 'Visa Gold');
    await tab(page, 'Home');
    data.delay = 3000;
    await tab(page, 'Cards');
    await page.waitForTimeout(150);
    assert.ok(await main(page).getByRole('link', { name: /Visa Gold/ }).or(main(page).getByRole('button', { name: /Visa Gold/ })).count());
    assert.equal(await main(page).getByRole('status', { name: 'Loading' }).count(), 0);
  },

  'panel: on a computer the detail opens at the side, and Escape gives back the list and the focus': async (start) => {
    const { page } = await start({ to: '/transactions', width: 1280, height: 800 });
    const row = main(page).getByRole('button', { name: /^Uber/ }).nth(1);
    await row.scrollIntoViewIfNeeded();
    const before = await row.boundingBox();
    await row.focus();
    await page.keyboard.press('Enter');
    await button(sheet(page), 'Edit').waitFor();
    await page.waitForTimeout(300);
    const panel = await button(sheet(page), 'Close').boundingBox();
    assert.ok(panel.x > 1280 - 440, `it is at ${panel.x}`);
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.deepEqual(await row.boundingBox(), before);
    assert.ok(await row.evaluate((el) => el === document.activeElement));
  },

  'interest: what is certain and what can be avoided are apart, card by card': async (start) => {
    const { page } = await start({ state: 'fiveCards', to: '/analysis' });
    await page.getByRole('radio', { name: 'With interest', exact: true }).click();
    await settled(page);
    const text = (await main(page).innerText()).replace(/\n+/g, ' | ');
    for (const part of ['Calculated | RD$1,040.00 | Already certain in December', 'Projected | RD$3,750.00 | If you don’t pay what you spent', 'Mastercard Blue', 'RD$10,000.00', 'is not added to December']) assert.ok(text.includes(part), `${part} is not in ${text.slice(0, 900)}`);
    assert.equal(await main(page).getByRole('img', { name: 'Projected' }).count() > 2, true);

    await page.getByRole('radio', { name: /^Nov / }).press('Space');
    await sees(page, 'With card interest in November');
    await settled(page);
    assert.equal(await count(page, 'Projected'), 0);
    await sees(page, 'Calculated');
  },

  'interest: three cards with other days add up apart, and the next month is not in this one': async (start) => {
    const charge = (closingDate, interest) => [{ closingDate, interest, fees: 0 }];
    const cards = [
      creditCard({ name: 'One', charged: 420, charges: charge('2027-01-20', 900) }),
      creditCard({ name: 'Two', charges: [...charge('2026-12-31', 200), ...charge('2027-01-31', 500)] }),
      creditCard({ name: 'Three', charges: charge('2027-01-31', 250) }),
    ];
    const { page } = await start({ to: '/analysis', patch: { cards } });
    await page.getByRole('radio', { name: 'With interest', exact: true }).click();
    await sees(page, 'RD$420.00');
    await sees(page, 'RD$1,850.00');
    // 133,085.09, with the 420 of December and the 200 of December 31.
    await sees(page, 'RD$133,705.09');
    await sees(page, 'If you pay everything on time, these RD$1,850.00 are not charged.');
    await sees(page, /What is charged in January 2027 is not added to December/);
  },

  'interest: a server that does not say it yet is not an error': async (start) => {
    const { page, data } = await start({ to: '/analysis', patch: { projected: false } });
    await page.getByRole('radio', { name: 'With interest', exact: true }).click();
    await sees(page, 'Calculated');
    await sees(page, 'RD$420.00');
    const isClean = async () => assert.equal((await count(page, 'Projected')) + (await count(page, /no longer exists|could not be/)), 0);
    await isClean();
    for (const path of ['/cards', `/cards/${data.cards[0].id}`]) {
      await page.goto(page.origin + path);
      await settled(page);
      await sees(page, 'Calculated');
      await isClean();
    }
    // One from before the monthly expenses too.
    data.monthlyExpenses = false;
    for (const path of ['/analysis', '/cards', `/cards/${data.cards[0].id}`]) {
      await page.goto(page.origin + path);
      await settled(page);
      await isClean();
    }
  },

  'interest: a card says what it charges, when, and what paying today no longer avoids': async (start) => {
    const { page, data } = await start({ patch: { cards: [creditCard({ charged: 420 }), cardC()] } });
    await page.goto(`${page.origin}/cards/${data.cards[0].id}`);
    await sees(page, 'RD$420.00');
    await sees(page, 'RD$900.00');
    await sees(page, 'Charged Jan 20, if not paid by Jan 12');
    await page.goto(`${page.origin}/cards/${data.cards[1].id}`);
    await sees(page, 'This payment is overdue');
    await sees(page, 'Was due Nov 30');
    await sees(page, /RD\$466\.67 of it is charged even if you pay today/);
  },

  'agents: a key is shown once, stays nowhere, and can be removed': async (start) => {
    const { page, data, api } = await start({ to: '/settings', patch: { agentKeys: [] }, permissions: ['clipboard-read', 'clipboard-write'] });
    await main(page).getByRole('link', { name: /^Access for agents/ }).click();
    await at(page, '/settings/agents');
    await sees(page, 'No agent can read this wallet yet.');
    await button(page, 'Create key').click();
    await sees(sheet(page), /It cannot change anything/);
    await button(sheet(page), 'Create key').click();
    await sees(sheet(page), 'Give the key a name.');
    await sheet(page).getByLabel('Name', { exact: true }).fill('Claude Code');
    await button(sheet(page), 'Create key').click();
    await sees(sheet(page), /^Copy it now/);
    assert.deepEqual(calls(api, 'POST', '/agent-keys').map(({ body }) => body), [{ name: 'Claude Code', expiresInDays: 90 }]);
    await button(sheet(page), 'Copy Key').click();
    await sees(sheet(page), 'Copied');
    const key = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(key.endsWith(data.agentKeys[0].lastFour) && key.length > 8, key);
    await sees(sheet(page), new RegExp(`^claude mcp add .*${key}`));
    await button(sheet(page), 'Done').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await sees(page, new RegExp(`${data.agentKeys[0].lastFour} · Not used yet`));
    const isGone = async () => {
      const left = await page.evaluate(async () => {
        const kept = await Promise.all((await indexedDB.databases()).map(({ name }) => new Promise((resolve) => {
          const opening = indexedDB.open(name);
          opening.onsuccess = () => {
            const names = [...opening.result.objectStoreNames];
            if (names.length === 0) return resolve([]);
            const all = names.map((store) => new Promise((done) => { const read = opening.result.transaction(store).objectStore(store).getAll(); read.onsuccess = () => done(read.result); }));
            Promise.all(all).then(resolve);
          };
        })));
        return JSON.stringify([{ ...localStorage }, { ...sessionStorage }, kept, history.state, location.href, document.body.innerHTML]);
      });
      assert.ok(!left.includes(key), 'the key is still there');
    };
    await isGone();
    await button(page, 'Remove Claude Code').click();
    await button(sheet(page), 'Remove').click();
    await sees(page, 'The agent with the key Claude Code can no longer read this wallet.');
    await sees(page, 'No agent can read this wallet yet.');
    await page.reload();
    await settled(page);
    await isGone();
  },

  'agents: a server without them has no such section': async (start) => {
    const { page } = await start({ to: '/settings', patch: { agentKeys: null } });
    assert.equal(await count(page, /AI agents|Access for agents|no longer exists/), 0);
    await page.goto(`${page.origin}/settings/agents`);
    await sees(page, 'Not available yet');
    assert.equal(await count(page, /no longer exists/), 0);
  },

  'card color: made with the keyboard, saved, and one from before is kept': async (start) => {
    const card = creditCard({ color: '#1F2937' });
    const { page, api, data } = await start({ patch: { cards: [card] } });
    await page.goto(`${page.origin}/cards/${card.id}`);
    await settled(page);
    await button(page, 'Edit card').click();
    const choose = button(sheet(page), 'Change color');
    await choose.focus();
    await page.keyboard.press('Enter');
    const hue = page.getByRole('slider', { name: 'Hue' });
    await hue.focus();
    const before = await hue.getAttribute('aria-valuetext');
    await page.keyboard.press('ArrowRight');
    assert.notEqual(await hue.getAttribute('aria-valuetext'), before);
    const code = sheet(page).getByRole('textbox');
    await code.fill('#zz');
    await code.blur();
    await sees(sheet(page), /^Enter a code such as/);
    await code.fill('#fa3');
    await code.blur();
    await page.getByRole('slider', { name: 'Tone' }).press('Home');
    await code.fill('#8a5cf6');
    await button(sheet(page), 'Use this color').click();
    await page.getByRole('slider', { name: 'Hue' }).waitFor({ state: 'hidden' });
    await button(sheet(page), 'Save').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.equal(data.cards[0].color, '#8A5CF6');

    // Another change leaves the color of a card as it was.
    data.cards[0].color = '#0B6E4F';
    await page.reload();
    await settled(page);
    await button(page, 'Edit card').click();
    await sheet(page).getByLabel('Card name').fill('New name');
    await button(sheet(page), 'Save').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.equal(data.cards[0].color, '#0B6E4F');
    assert.equal(calls(api, 'PATCH', '/credit-cards').length + calls(api, 'PUT', '/credit-cards').length, 2);
  },

  'card form: closing it with changes asks first': async (start) => {
    const { page, api } = await start({ to: '/cards' });
    await button(page, 'Add').last().click();
    await sheet(page).getByRole('button', { name: /^Credit card/ }).click();
    await sheet(page).getByLabel('Card name').fill('Mine');
    await page.keyboard.press('Escape');
    await sees(sheet(page), 'Your changes are not saved. Discard them?');
    await button(sheet(page), 'Keep editing').click();
    await page.getByRole('dialog', { name: /not saved/ }).waitFor({ state: 'hidden' });
    assert.equal(await sheet(page).getByLabel('Card name').inputValue(), 'Mine');
    await button(sheet(page), 'Close').click();
    await button(sheet(page), 'Discard').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.deepEqual(api.calls.filter(({ method }) => method !== 'GET'), []);
  },

  'name: every page says Billete, also in Spanish': async (start) => {
    const { page } = await start({ language: 'es', to: '/transactions' });
    assert.equal(await page.title(), 'Actividad · Billete');
    await page.goto(`${page.origin}/settings/agents`);
    await settled(page);
    assert.ok((await page.title()).endsWith(' · Billete'), await page.title());
    assert.equal(await page.getByText(/mintly|kualtico/i).count(), 0);
  },
};

const server = await serve();
const browser = await launch();
const names = Object.keys(FLOWS).filter((name) => name.includes(process.env.ONLY ?? ''));
const total = names.length;
const failed = [];

async function run(name) {
  let view;
  try {
    await FLOWS[name](async (options) => {
      view = await open(browser, server.origin, options);
      return Object.assign(view, { page: Object.assign(view.page, { origin: server.origin }) });
    });
    if (!view.page.isBroken) assert.deepEqual(view.problems, [], 'nothing in the console');
  } catch (error) {
    failed.push(name);
    console.log(`✖ ${name}\n    ${String(error.message).split('\n').slice(0, 14).join('\n    ')}`);
  } finally {
    await view?.close();
  }
}

await Promise.all(
  Array.from({ length: PAGES }, async () => {
    for (let name = names.shift(); name; name = names.shift()) await run(name);
  }),
);
console.log(`${total - failed.length} of ${total} flows work`);
await browser.close();
server.close();
process.exit(failed.length > 0 ? 1 : 0);
