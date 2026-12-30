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
  // `projection` can say what 12 months bring; without it the fake API invents something alike.
  // `charges`, `charged` and `evenIfPaid` are its interest of the month, calculated and projected.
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

const projected = (interest, fees, loanInterest, paid, owedAtEnd) => ({ interest, fees, loanInterest, paid, owedAtEnd });
const CLOSED = creditCard().status;

/** The three cards that the design of mywallet works out for 12 months. */
export const cardA = (over = {}) => creditCard({
  projection: { full: projected(0, 0, 0, 18420, 0), minimum: projected(6825.6, 0, 0, 18572.73, 6672.87), none: projected(10800, 0, 0, 0, 29220) },
  status: { balance: { total: 18420, interestAndFees: 420, principal: 18000 }, availableCredit: 31580 },
  ...over,
});
export const cardB = (over = {}) => creditCard({
  name: 'Visa Platinum', lastFour: '7310', color: '#1F2937', lateFee: { type: 'fixed', value: 500 },
  loans: [{ name: 'Fridge', amount: 12000, annualRate: 24, payments: 12, paymentsBilled: 3 }],
  projection: { full: projected(0, 0, 950.63, 35212.43, 0), minimum: projected(9203.03, 0, 950.63, 35426.61, 8988.85), none: projected(17599.54, 6000, 950.63, 0, 58811.97) },
  status: {
    expectedCharges: { interest: 900, lateFee: 500, overLimitFee: 0, loanInterest: 185.24, total: 1585.24 },
    loans: [{ paymentsBilled: 3, outstanding: 9262, nextInstalment: { principal: 949.48, interest: 185.24 } }],
  },
  ...over,
});
export const cardC = (over = {}) => creditCard({
  name: 'Mastercard Late', network: 'mastercard', lastFour: '5512', color: '#C2410C', statementDay: 28, paymentDueDay: 30,
  charges: [{ closingDate: '2026-12-28', interest: 500, fees: 0 }, { closingDate: '2027-01-28', interest: 500, fees: 0 }], evenIfPaid: 466.67,
  projection: { full: projected(466.67, 0, 0, 10466.67, 0), minimum: projected(3647.9, 0, 0, 9950.92, 3696.98), none: projected(6000, 0, 0, 0, 16000) },
  status: {
    statement: { ...CLOSED.statement, closingDate: '2026-11-28', dueDate: '2026-11-30', nextClosingDate: '2026-12-28', fullAmount: 10000, minimumPayment: 833.33, remaining: { total: 10000, interestAndFees: 0, principal: 10000 }, remainingMinimum: 833.33, isOverdue: true },
    balance: { total: 10000, interestAndFees: 0, principal: 10000 }, availableCredit: 40000,
    expectedCharges: { interest: 500, lateFee: 0, overLimitFee: 0, loanInterest: 0, total: 500 },
  },
  ...over,
});

/** The five cards that the design of mywallet works out for a month. */
export function monthCards() {
  const statement = (over) => ({ ...CLOSED.statement, ...over, remaining: { total: over.total ?? 0, interestAndFees: 0, principal: over.total ?? 0 } });
  const open = { closingDate: '2026-11-30', nextClosingDate: '2026-12-31', minimumPayment: 0, remainingMinimum: 0 };
  const owes = (total) => ({ balance: { total, interestAndFees: 0, principal: total }, availableCredit: 50000 - total });
  return [
    creditCard({ color: '#2B4C9B', charged: 420, status: owes(21420) }),
    creditCard({
      name: 'Mastercard Blue', network: 'mastercard', lastFour: '0077', issuer: 'BHD', color: '#C2410C', statementDay: 31, paymentDueDay: 30,
      charges: [{ closingDate: '2026-12-31', interest: 200, fees: 0 }, { closingDate: '2027-01-31', interest: 500, fees: 0 }],
      status: { ...owes(10000), statement: statement({ ...open, dueDate: '2026-12-30', fullAmount: 4000, total: 4000, remainingMinimum: 334 }) },
    }),
    creditCard({
      name: 'Qik', lastFour: '3391', issuer: 'Qik', color: '#6D3FC0', statementDay: 31, paymentDueDay: 20, charges: [{ closingDate: '2027-01-31', interest: 250, fees: 0 }],
      status: { ...owes(5000), statement: statement({ ...open, dueDate: '2026-12-20', fullAmount: 8000, paid: 8000 }) },
    }),
    cardB({ charged: 420, color: '#1F2937' }),
    creditCard({
      name: 'Visa Late', lastFour: '6640', color: '#B91C1C', statementDay: 31, paymentDueDay: 20, charged: 200, charges: [{ closingDate: '2027-01-31', interest: 500, fees: 0 }],
      status: { ...owes(10000), statement: statement({ ...open, dueDate: '2026-12-20', fullAmount: 4000, total: 4000, remainingMinimum: 334, isOverdue: true }) },
    }),
  ];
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
      creditCard({ name: 'Mastercard Blue', network: 'mastercard', lastFour: '0077', color: '#F4E9C8', issuer: 'BHD', creditLimit: 30000, statementDay: 31, paymentDueDay: 30, charges: [{ closingDate: '2026-12-31', interest: 155, fees: 0 }, { closingDate: '2027-01-31', interest: 50, fees: 0 }], status: { balance: { total: 4100, interestAndFees: 0, principal: 4100 }, availableCredit: 25900, statement: { closingDate: '2026-11-30', dueDate: '2026-12-30', nextClosingDate: '2026-12-31', isEstimated: false, overduePrincipal: 0, fullAmount: 3100, minimumPayment: 300, paid: 0, remaining: { total: 3100, interestAndFees: 0, principal: 3100 }, remainingMinimum: 300, isOverdue: false } } }),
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
    // Interest charged by month. A month that is not here is one before the cards were added.
    interest: { '2026-12': 420, '2026-11': 380 }, partialInterest: ['2026-11'], projected: true, bankCharges: 0,
    agentKeys: [
      { id: ids(), name: 'Claude Code', lastFour: 'k3Qx', createdAt: '2026-12-01T14:00:00Z', lastUsedAt: '2026-12-27T13:00:00Z', expiresAt: '2027-03-01T14:00:00Z' },
      { id: ids(), name: 'My laptop', lastFour: '9fAb', createdAt: '2026-11-12T14:00:00Z', lastUsedAt: null, expiresAt: '2027-02-10T14:00:00Z' },
    ],
    insights: true, upcoming: null, forecast: null, delay: 0, fail: [], chat: 'answer', insightsPatch: {},
  };
  base.transactions[1].needsReview = true;
  for (const tx of base.transactions) if (tx === base.transactions[2] || tx.category === 'shopping') Object.assign(tx, { creditCardId: base.cards[0].id, cardRole: 'purchase' });
  base.transactions.push(
    transaction({ transactionDate: `2026-12-12T10:00:00${OFFSET}`, merchant: 'Pago a Visa Gold', category: 'transfer', amount: -15000, creditCardId: base.cards[0].id, cardRole: 'payment' }),
    transaction({ transactionDate: `2026-11-28T10:00:00${OFFSET}`, merchant: 'Gimnasio', category: 'health', amount: -2850, isFixedExpense: true }),
  );
  if (state === 'empty') {
    return { ...base, transactions: [], cards: [], alerts: [], analysis: null, monthly: null, gmail: null, senders: [], agentKeys: [], members: base.members.slice(0, 1), budget: null };
  }
  if (state === 'loading') return { ...base, delay: 60_000 };
  if (state === 'error') return { ...base, fail: [/^\/(insights|transactions|credit-cards|budgets|alerts|analyses|gmail|senders|agent-keys|tenants\/me\/members|chat)/] };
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
      agentKeys: [{ ...base.agentKeys[0], name: 'The assistant of the computer that is shared at home and at work' }],
      members: [...base.members, { id: 'm3', email: 'a-very-long-email-address-for-a-member@subdomain.example.test', role: 'member' }],
    };
  }
  if (state === 'noCards') return { ...base, transactions: base.transactions.filter((tx) => !tx.cardRole), cards: [] };
  if (state === 'oneCard') return { ...base, cards: [cardA()] };
  if (state === 'cards') return { ...base, cards: [cardA(), cardB(), cardC()] };
  if (state === 'overdue') return { ...base, cards: [cardC()] };
  if (state === 'fiveCards') return { ...base, cards: monthCards(), interest: { ...base.interest, '2026-12': 1040 } };
  if (state === 'over') {
    return { ...base, budget: { limit: 25000, categories: { food: 25000 } }, transactions: [transaction({ amount: -26000 }), transaction({ amount: 2000, category: 'income', merchant: 'Pago' })], cards: [] };
  }
  if (state === 'member') return { ...base, role: 'member', budgetHidden: true };
  if (state === 'otherCurrency') return { ...base, currency: 'USD', transactions: [...history(30), transaction({ currency: 'USD', amount: -12.5, merchant: 'Spotify' })] };
  if (state === 'long') return { ...base, transactions: history(1000) };
  return base;
}
