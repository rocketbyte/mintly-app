/** Invented data for the fake API. The app's clock is moved to `NOW` as well. */

export const NOW = new Date('2026-12-27T15:00:00Z');
export const TIMEZONE = 'America/Santo_Domingo';
const OFFSET = '-04:00';

export const ids = (() => {
  let next = 1;
  return () => (next++).toString(16).padStart(24, '0');
})();

const MERCHANTS = [
  ['food', 'Cafe Aroma', 240], ['groceries', 'Supermercado Nacional', 3150.5], ['transport', 'Uber', 385],
  ['subscriptions', 'Netflix', 890], ['shopping', 'Plaza Central', 2400], ['health', 'Farmacia Carol', 760.25],
  ['bills', 'Edesur', 2850], ['entertainment', 'Palacio del Cine', 650], ['food', 'Pizzeria Il Forno', 1120],
];

export function transaction(over = {}) {
  const amount = over.amount ?? -240;
  return {
    id: ids(),
    userId: 'owner',
    transactionDate: `2026-12-27T09:15:00${OFFSET}`,
    merchant: 'Cafe Aroma',
    currency: 'DOP',
    category: 'food',
    source: 'email',
    note: undefined,
    isFixedExpense: false,
    isRecurrent: false,
    needsReview: false,
    createdAt: NOW.toISOString(),
    ...over,
    amount,
    isIncome: amount > 0,
  };
}

/** `count` purchases going back `perDay` a day from today, with a salary on the 1st and the 15th. */
export function history(count, perDay = 3, currency = 'DOP') {
  const rows = [];
  for (let i = 0; rows.length < count; i++) {
    const day = new Date(NOW.getTime() - i * 86_400_000).toISOString().slice(0, 10);
    for (let n = 0; n < perDay && rows.length < count; n++) {
      const [category, merchant, amount] = MERCHANTS[(i * perDay + n) % MERCHANTS.length];
      const hour = String(Math.min(10, 18 - n * 3)).padStart(2, '0');
      rows.push(
        transaction({
          transactionDate: new Date(`${day}T${hour}:30:00${OFFSET}`).toISOString(),
          merchant, category, currency,
          amount: -Math.round(amount * (1 + (i % 5) / 10) * 100) / 100,
          isFixedExpense: category === 'subscriptions' || category === 'bills',
        }),
      );
    }
    if (/-(01|15)$/.test(day) && rows.length < count) {
      rows.push(transaction({ transactionDate: `${day}T08:00:00${OFFSET}`, merchant: 'Nomina', category: 'income', amount: 45000, currency }));
    }
  }
  return rows;
}

export function creditCard(over = {}) {
  const { status = {}, ...card } = over;
  return {
    id: ids(), name: 'Visa Gold', network: 'visa', lastFour: '4821', issuer: 'Banco Popular', cardholderName: 'A. PEREZ',
    expiry: '2029-08', color: '#0B6E4F', creditLimit: 50000, annualInterestRate: 60, statementDay: 20, paymentDueDay: 12,
    minimumPaymentShare: 1 / 12, lateFee: null, overLimitFee: null, loans: [], balance: null,
    statement: { closingDate: '2026-12-20', principal: 18000, interestAndFees: 420, overduePrincipal: 0 },
    ...card,
    status: {
      statement: {
        closingDate: '2026-12-20', dueDate: '2027-01-12', nextClosingDate: '2027-01-20', isEstimated: false, overduePrincipal: 0,
        fullAmount: 18420, minimumPayment: 1920, paid: 0,
        remaining: { total: 18420, interestAndFees: 420, principal: 18000 }, remainingMinimum: 1920, isOverdue: false,
      },
      balance: { total: 25000, interestAndFees: 420, principal: 24580 },
      availableCredit: 25000,
      overLimit: { excess: 0, paymentToLimit: 0, daysOver: 0, feeToDate: 0 },
      expectedCharges: { interest: 900, lateFee: 0, overLimitFee: 0, loanInterest: 0, total: 900 },
      loans: [],
      ...status,
    },
  };
}

const analysis = {
  id: ids(), userId: 'owner', analysisDate: '2026-12-26', currency: 'DOP',
  inputs: { transactionCount: 3, totals: { income: 0, expenses: 3775.5, net: -3775.5 }, balance: 1200, budgetSnapshot: null },
  summary: 'A calm day: groceries were most of it.',
  fullSummary: 'You spent **RD$3,775.50** in three purchases. Groceries were most of it.',
  suggestions: [
    { id: 's1', title: 'Plan one shop a week', body: 'Two small shops cost more than one planned one.', urgency: 'info', category: 'groceries' },
    { id: 's2', title: 'Watch the taxi rides', body: 'Rides are up this week.', urgency: 'warn', category: 'transport' },
  ],
  modelMeta: { model: 'test', promptVersion: 1, tokensIn: 1, tokensOut: 1 }, status: 'ready', generatedAt: '2026-12-27T06:00:00Z',
};

const monthly = {
  id: ids(), userId: 'owner', year: 2026, month: 12, currency: 'DOP',
  inputs: { dailyCount: 26, totals: { income: 90000, expenses: 71000, net: 19000 }, balance: 19000, budgetSnapshot: null },
  note: 'December runs **a little above** November, mostly because of shopping. Bills are paid.',
  modelMeta: analysis.modelMeta, status: 'ready', generatedAt: '2026-12-27T06:00:00Z',
};

const alert = (kind, title, body, read = false, day = '2026-12-26') => ({
  id: ids(), userId: 'owner', kind, title, body, read, createdAt: `${day}T14:00:00Z`,
});

const BUDGET = { limit: 120000, categories: { food: 18000, groceries: 30000, transport: 9000, shopping: 20000, subscriptions: 5000, bills: 12000 } };

export function scenario(state = 'normal') {
  const base = {
    language: 'en', theme: 'light', role: 'owner', currency: 'DOP', timezone: TIMEZONE, timezoneIsDefault: false,
    budget: BUDGET, budgetHidden: false, transactions: history(240), cards: [
      creditCard({ status: { loans: [{ paymentsBilled: 3, outstanding: 9000, nextInstalment: { principal: 1000, interest: 45 } }] }, loans: [{ name: 'Laptop', amount: 12000, annualRate: 18, payments: 12, paymentsBilled: 3 }] }),
      creditCard({ name: 'Mastercard Blue', network: 'mastercard', lastFour: '0077', color: '#F4E9C8', issuer: 'BHD', creditLimit: 30000, status: { balance: { total: 4100, interestAndFees: 0, principal: 4100 }, availableCredit: 25900, statement: { closingDate: '2026-12-05', dueDate: '2026-12-30', nextClosingDate: '2027-01-05', isEstimated: false, overduePrincipal: 0, fullAmount: 3100, minimumPayment: 300, paid: 0, remaining: { total: 3100, interestAndFees: 0, principal: 3100 }, remainingMinimum: 300, isOverdue: false } } }),
    ],
    alerts: [
      alert('over', 'Food & Dining is over its limit', 'You spent RD$19,200 of RD$18,000 this month.'),
      alert('large', 'Large purchase', 'Plaza Central, RD$2,400.', false, '2026-12-24'),
      alert('tip', 'A tip', 'Paying the full statement avoids interest.', false, '2026-12-20'),
      alert('low', 'Low balance', 'Little is left this month.', true, '2026-12-11'),
    ],
    analysis, monthly,
    gmail: { userId: 'owner', email: 'bank-mail@example.test', isActive: true, workflowId: 'w', workflowStatus: 'running', lastSyncAt: '2026-12-27T14:00:00Z', totalEmailsSynced: 214, errorCount: 0 },
    senders: [{ id: ids(), value: 'alerts@bank.example', kind: 'address', source: 'backfill', createdAt: NOW.toISOString() }],
    members: [{ id: 'owner', email: 'owner@example.test', displayName: 'Test Owner', role: 'owner' }, { id: 'm2', email: 'member@example.test', role: 'member', joinedAt: '2026-10-01T00:00:00Z' }],
    insights: true, upcoming: null, forecast: null, delay: 0, fail: [], chat: 'answer', insightsPatch: {},
  };
  base.transactions[1].needsReview = true;
  base.transactions[2].creditCardId = base.cards[0].id;
  base.transactions[2].cardRole = 'purchase';
  if (state === 'empty') {
    return { ...base, transactions: [], cards: [], alerts: [], analysis: null, monthly: null, gmail: null, senders: [], members: base.members.slice(0, 1), budget: null };
  }
  if (state === 'loading') return { ...base, delay: 60_000 };
  if (state === 'error') return { ...base, fail: [/^\/(insights|transactions|credit-cards|budgets|alerts|analyses|gmail|senders|tenants\/me\/members|chat)/] };
  if (state === 'extreme') {
    const long = 'Comercializadora Internacional de Alimentos y Bebidas del Caribe';
    const huge = 1234567890.12;
    const transactions = history(60).map((tx, i) => ({ ...tx, amount: Math.sign(tx.amount) * (huge + i), ...(i % 2 && { merchant: long }), note: 'A note that is long enough to need two lines on a small phone screen' }));
    transactions[1].needsReview = true;
    transactions.push(transaction({ amount: -999999999.99, currency: 'USD', merchant: long, transactionDate: '2026-12-20T12:00:00Z' }));
    return {
      ...base, transactions,
      budget: { limit: 9999999999.99, categories: { food: huge, groceries: huge } },
      cards: [creditCard({ name: 'Tarjeta de Credito Internacional Platinum Rewards', cardholderName: 'MARIA FERNANDA DE LOS SANTOS RODRIGUEZ', creditLimit: 2000000000, color: '#FFFFFF', status: {
        balance: { total: huge, interestAndFees: 100, principal: huge - 100 }, availableCredit: 765432109.88,
        statement: { closingDate: '2026-11-20', dueDate: '2026-12-12', nextClosingDate: '2027-01-20', isEstimated: true, overduePrincipal: 0, fullAmount: huge, minimumPayment: 102880657.51, paid: 0, remaining: { total: huge, interestAndFees: 100, principal: huge - 100 }, remainingMinimum: 102880657.51, isOverdue: true },
        expectedCharges: { interest: 61728394.5, lateFee: 1500, overLimitFee: 0, loanInterest: 0, total: 61729894.5 },
      } })],
      alerts: Array.from({ length: 120 }, (_, i) => alert('over', `${long} ${i}`, `RD$1,234,567,890.12 of RD$1,000,000,000.00. ${long}.`)),
      members: [...base.members, { id: 'm3', email: 'a-very-long-email-address-for-a-member@subdomain.example.test', role: 'member' }],
    };
  }
  if (state === 'over') {
    return { ...base, budget: { limit: 25000, categories: { food: 25000 } }, transactions: [transaction({ amount: -26000 }), transaction({ amount: 2000, category: 'income', merchant: 'Pago' })], cards: [] };
  }
  if (state === 'member') return { ...base, role: 'member', budgetHidden: true };
  if (state === 'otherCurrency') return { ...base, currency: 'USD', transactions: [...history(30), transaction({ currency: 'USD', amount: -12.5, merchant: 'Spotify' })] };
  if (state === 'long') return { ...base, transactions: history(1000) };
  return base;
}
