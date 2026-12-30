import { NOW, ids, transaction } from './data.mjs';

/** A small in-memory stand-in for mywallet: the same addresses and shapes, invented data. */

const round = (n) => Math.round(n * 100) / 100;
const sum = (rows, pick) => round(rows.reduce((total, row) => total + pick(row), 0));
const spent = (rows) => sum(rows.filter((t) => t.amount < 0 && t.cardRole !== 'payment'), (t) => -t.amount);
const earned = (rows) => sum(rows.filter((t) => t.amount > 0 && t.cardRole !== 'payment'), (t) => t.amount);
const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export function createFakeApi(data) {
  const calls = [];
  const today = dayOf(NOW.toISOString());
  const monthStart = `${today.slice(0, 7)}-01`;

  function dayOf(instant) {
    return new Date(instant).toLocaleDateString('en-CA', { timeZone: data.timezone });
  }
  const inRange = (from, to) => data.transactions.filter((t) => (!from || dayOf(t.transactionDate) >= from) && (!to || dayOf(t.transactionDate) <= to));
  const own = (rows) => rows.filter((t) => t.currency === data.currency);

  function totals(rows) {
    const by = Map.groupBy(rows, (t) => t.currency);
    return [...by].map(([currency, list]) => ({ currency, income: earned(list), expenses: spent(list), net: round(earned(list) - spent(list)), count: list.length })).sort((a, b) => b.count - a.count);
  }

  function byCategory(rows) {
    const by = Map.groupBy(rows.filter((t) => t.amount < 0 && t.cardRole !== 'payment'), (t) => t.category);
    return [...by].map(([category, list]) => ({ category, spent: spent(list) })).sort((a, b) => b.spent - a.spent);
  }

  function budget() {
    if (!data.budget) return null;
    const rows = own(inRange(monthStart, today));
    const total = data.budget.limit;
    const totalSpent = spent(rows);
    const income = earned(rows);
    const hidden = data.budgetHidden;
    const progress = (value, limit) => (limit ? Math.min(100, Math.round((value / limit) * 100)) : 0);
    const used = byCategory(rows);
    const keys = new Set([...Object.keys(data.budget.categories), ...used.map((c) => c.category)]);
    return {
      id: 'b1', userId: 'owner', year: 2026, month: 12, periodStart: '2026-12-01T04:00:00Z', periodEnd: '2027-01-01T03:59:59Z', isCarriedForward: false,
      totalBudget: hidden ? null : total, limitAmount: hidden ? null : total, totalSpent, cardCosts: 0,
      balance: hidden ? null : round(Math.max(income, total) - totalSpent), balanceBasis: hidden ? null : income > total ? 'income' : 'budget', locked: !!data.budget.locked,
      categories: [...keys].map((category) => {
        const value = used.find((c) => c.category === category)?.spent ?? 0;
        const limit = data.budget.categories[category] ?? 0;
        return { category, budget: hidden ? null : limit, spent: value, transactionCount: 1, ...(hidden && { progressPercent: progress(value, limit) }) };
      }),
      ...(hidden && { budgetHidden: true, progressPercent: progress(totalSpent, total) }),
    };
  }

  function insights(query) {
    const startDate = query.get('startDate') ?? monthStart;
    const endDate = query.get('endDate') ?? today;
    const all = inRange(startDate, endDate);
    const rows = own(all);
    const days = Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86_400_000) + 1;
    const isCurrentMonth = startDate === monthStart && endDate.slice(0, 7) === today.slice(0, 7);
    const previousStart = startDate.endsWith('-01') ? `${addDays(startDate, -1).slice(0, 7)}-01` : addDays(startDate, -days);
    const before = own(inRange(previousStart, addDays(previousStart, days - 1)));
    const expenses = spent(rows);
    const income = earned(rows);
    const change = (now, then) => (then > 0 ? Math.round(((now - then) / then) * 100) : null);
    const previous = byCategory(before);
    const b = isCurrentMonth ? budget() : null;
    const left = b?.balance == null ? null : Math.max(0, b.balance);
    const merchants = [...Map.groupBy(rows.filter((t) => t.amount < 0), (t) => t.merchant)].map(([merchant, list]) => ({ merchant, spent: spent(list), count: list.length }));
    const fixed = spent(rows.filter((t) => t.isFixedExpense));
    const cardTotals = data.cards.map((c) => c.status);
    return {
      period: { startDate, endDate, timezone: data.timezone, isCurrentMonth },
      currency: data.currency,
      cashFlow: { income, expenses, net: round(income - expenses), savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : null, fixed, variable: round(expenses - fixed), count: rows.length },
      otherCurrencies: totals(all).filter((t) => t.currency !== data.currency).map(({ net, ...t }) => t),
      comparison: { startDate: previousStart, endDate: addDays(previousStart, days - 1), income: earned(before), expenses: spent(before), expensesChangePct: change(expenses, spent(before)) },
      categories: byCategory(rows).map(({ category, spent: value }, i) => {
        const then = previous.find((c) => c.category === category)?.spent ?? 0;
        return { category, spent: value, sharePct: Math.round((value / expenses) * 100), previous: then, changePct: change(value, then), isUnusual: i === 0 && rows.length > 50 };
      }),
      topMerchants: merchants.sort((x, y) => y.spent - x.spent).slice(0, 5),
      daily: Array.from({ length: days }, (_, i) => addDays(startDate, i)).map((date) => {
        const list = rows.filter((t) => dayOf(t.transactionDate) === date);
        return { date, income: earned(list), expenses: spent(list) };
      }),
      budget: b && { total: b.totalBudget, spent: b.totalSpent, percentUsed: b.totalBudget ? round((b.totalSpent / b.totalBudget) * 100) : null, balance: b.balance, balanceBasis: b.balanceBasis, ...(b.budgetHidden && { budgetHidden: true }) },
      forecast: data.forecast ?? (b?.totalBudget ? { projectedExpenses: round(expenses * 1.12), safeToSpendPerDay: round(left / 5), reservedForFixed: 0, daysLeft: 5, status: left ? 'under' : 'over' } : null),
      recurring: { monthlyTotal: rows.length ? 3740 : 0, items: rows.length ? [{ merchant: 'Edesur', amount: 2850, nextExpectedDate: '2027-01-05' }, { merchant: 'Netflix', amount: 890, nextExpectedDate: '2027-01-08' }] : [] },
      upcoming: data.upcoming ?? [
        ...data.cards.map((c) => ({ kind: 'card', label: c.name, amount: c.status.statement.remaining.total, dueDate: c.status.statement.dueDate, cardId: c.id })),
        ...(rows.length > 20 ? [{ kind: 'fixed', label: 'Edesur', amount: 2850, dueDate: '2027-01-05', cardId: null }] : []),
      ].sort((x, y) => x.dueDate.localeCompare(y.dueDate)),
      cards: data.cards.length ? {
        owed: sum(cardTotals, (s) => s.balance.total), limit: sum(data.cards, (c) => c.creditLimit),
        usePct: Math.round((sum(cardTotals, (s) => s.balance.total) / sum(data.cards, (c) => c.creditLimit)) * 100),
        dueThisMonth: sum(cardTotals, (s) => s.statement.remaining.total), monthCosts: 420,
      } : { owed: 0, limit: 0, usePct: null, dueThisMonth: 0, monthCosts: 0 },
      recent: sorted(all, '-date').slice(0, 4),
      unreadAlerts: data.alerts.filter((a) => !a.read).length,
      needsReview: data.transactions.filter((t) => t.needsReview).length,
      ...data.insightsPatch,
    };
  }

  const monthOf = (t) => dayOf(t.transactionDate).slice(0, 7);
  const monthsBack = (month, n) => { const [y, m] = month.split('-').map(Number); return new Date(Date.UTC(y, m - 1 - n, 1)).toISOString().slice(0, 7); };
  const isExpense = (t) => t.amount < 0 && t.cardRole !== 'payment';
  const isOnCard = (t) => t.cardRole === 'purchase';

  function monthlyExpenses(month) {
    const inMonth = (which) => data.transactions.filter((t) => monthOf(t) === which);
    const all = inMonth(month);
    const rows = own(all);
    const parts = (which) => {
      const list = own(inMonth(which));
      return { month: which, withoutCards: spent(list.filter((t) => !isOnCard(t))), onCards: spent(list.filter(isOnCard)), charged: data.cards.length ? (data.interest[which] ?? null) : 0 };
    };
    const isCurrentMonth = month === today.slice(0, 7);
    const { withoutCards, onCards, charged } = parts(month);
    const projected = isCurrentMonth ? projectedInterest() : null;
    const ifUnpaid = sum((projected?.cards ?? []).flatMap((c) => c.charges).filter((c) => c.closingDate.startsWith(month)), (c) => c.interest + c.fees);
    // Of each card that says it; without any, all of it is of the first.
    const known = isCurrentMonth ? data.cards.filter((c) => c.charged) : [];
    const chargedItems = known.length ? known.map((c) => [c, c.charged]) : charged ? [[data.cards[0], charged]] : [];
    const fixed = (which) => [...Map.groupBy(own(inMonth(which)).filter((t) => isExpense(t) && t.isFixedExpense), (t) => t.merchant)]
      .map(([merchant, list]) => ({ merchant, category: list[0].category, amount: spent(list), day: Number(dayOf(list[0].transactionDate).slice(8)), isPosted: true }));
    const posted = fixed(month);
    const toCome = isCurrentMonth ? fixed(monthsBack(month, 1)).filter((t) => !posted.some((p) => p.merchant === t.merchant)).map((t) => ({ ...t, isPosted: false })) : [];
    const count = (test) => rows.filter((t) => isExpense(t) && test(t)).length;
    const payments = rows.filter((t) => t.cardRole === 'payment');
    const expenses = round(withoutCards + onCards);
    return {
      month, currency: data.currency, timezone: data.timezone, isCurrentMonth, expenses,
      withoutCards: { total: withoutCards, count: count((t) => !isOnCard(t)) },
      onCards: { total: onCards, count: count(isOnCard), bankCharges: data.bankCharges },
      cardInterest: {
        charged, ifUnpaid, isPartial: data.cards.length > 0 && data.partialInterest.includes(month),
        items: [
          ...chargedItems.map(([card, amount]) => ({ cardId: card.id, name: card.name, kind: 'charged', amount, closingDate: `${month}-${String(card.statementDay).padStart(2, '0')}`, dueDate: null })),
          ...(projected?.cards ?? []).flatMap((card) => card.charges.filter((c) => c.closingDate.startsWith(month))
            .map((c) => ({ cardId: card.cardId, name: card.name, kind: 'ifUnpaid', amount: round(c.interest + c.fees), closingDate: c.closingDate, dueDate: card.toPayNow.dueDate }))),
        ],
        // A server from before it says nothing of it.
        ...(data.projected && { projected }),
      },
      withInterest: round(expenses + (charged ?? 0) + ifUnpaid),
      cardPayments: { total: sum(payments, (t) => Math.abs(t.amount)), count: payments.length },
      everyMonth: { total: sum([...posted, ...toCome], (t) => t.amount), posted: sum(posted, (t) => t.amount), toCome: sum(toCome, (t) => t.amount), items: [...toCome, ...posted] },
      trend: [5, 4, 3, 2, 1, 0].map((n) => parts(monthsBack(month, n))),
      otherCurrencies: totals(all).filter((t) => t.currency !== data.currency).map(({ net, ...t }) => t),
    };
  }

  /** What the design of mywallet calls projected. A card can say its own `charges`; otherwise its next statement has one. */
  function projectedInterest() {
    const month = today.slice(0, 7);
    const cards = data.cards.map((card) => {
      const { statement, balance, expectedCharges } = card.status;
      const isClosed = statement.closingDate.startsWith(month);
      const charges = (card.charges ?? [{ closingDate: statement.nextClosingDate, interest: expectedCharges.interest, fees: expectedCharges.lateFee + expectedCharges.overLimitFee }]).filter((c) => c.interest + c.fees > 0);
      return {
        cardId: card.id, name: card.name, balance: balance.total,
        unbilled: round(Math.max(0, balance.total - statement.remaining.total - card.status.loans.reduce((total, loan) => total + loan.outstanding, 0))),
        toPayNow: { amount: statement.remaining.total, dueDate: statement.dueDate, isOverdue: statement.isOverdue },
        bill: isClosed ? { closingDate: statement.closingDate, dueDate: statement.dueDate, isClosed } : { closingDate: statement.nextClosingDate, dueDate: `2027-01-${String(card.paymentDueDay).padStart(2, '0')}`, isClosed },
        charges, loanInterest: expectedCharges.loanInterest, total: sum(charges, (c) => c.interest + c.fees), evenIfPaid: card.evenIfPaid ?? 0,
      };
    }).filter((card) => card.total > 0);
    const all = cards.flatMap((card) => card.charges);
    return { asOf: today, total: sum(cards, (c) => c.total), interest: sum(all, (c) => c.interest), fees: sum(all, (c) => c.fees), evenIfPaid: sum(cards, (c) => c.evenIfPaid), cards };
  }

  /** The ends are those of the card; the months between them only have to look alike. */
  function projection() {
    const of = ({ id, name, status, loans, projection }) => {
      const { statement, balance, expectedCharges } = status;
      const start = Math.max(0, balance.total);
      const loanInterest = loans.length ? 950.63 : 0;
      const yearly = expectedCharges.interest * 12;
      const ends = projection ?? {
        full: { interest: 0, fees: 0, loanInterest, paid: start, owedAtEnd: 0 },
        minimum: { interest: round(yearly * 0.63), fees: 0, loanInterest, paid: round(start * 0.64 + yearly * 0.63), owedAtEnd: round(start * 0.36) },
        none: { interest: round(yearly), fees: expectedCharges.lateFee * 12, loanInterest, paid: 0, owedAtEnd: round(start + yearly + expectedCharges.lateFee * 12) },
      };
      const months = ({ owedAtEnd, interest, fees, paid, loanInterest: loan }) => Array.from({ length: 12 }, (_, i) => {
        const part = (i + 1) / 12;
        const owed = owedAtEnd === 0 ? 0 : owedAtEnd < start ? start * (owedAtEnd / start) ** part : start + (owedAtEnd - start) * part;
        const share = (total) => round(total / 12);
        return { closingDate: `${monthsBack(statement.nextClosingDate.slice(0, 7), -i)}-${statement.nextClosingDate.slice(8) > '28' ? '28' : statement.nextClosingDate.slice(8)}`, interest: share(interest), fees: share(fees), loanInterest: share(loan), paid: share(paid), owed: round(owed) };
      });
      const way = (end) => ({ ...end, byMonth: months(end) });
      return { cardId: id, name, statement: { remaining: statement.remaining.total, minimum: statement.remainingMinimum, dueDate: statement.dueDate, isOverdue: statement.isOverdue }, full: way(ends.full), minimum: way(ends.minimum), none: way(ends.none) };
    };
    const cards = data.cards.filter((c) => c.status.balance.total > 0 || c.loans.length).map(of);
    const total = (way) => Object.fromEntries(['interest', 'fees', 'loanInterest', 'paid', 'owedAtEnd'].map((key) => [key, sum(cards, (c) => c[way][key])]));
    return { asOf: today, currency: data.currency, months: 12, cards, total: { full: total('full'), minimum: total('minimum'), none: total('none') } };
  }

  function sorted(rows, sort) {
    const by = sort.endsWith('amount') ? (t) => Math.abs(t.amount) : (t) => Date.parse(t.transactionDate);
    return [...rows].sort((a, b) => (sort.startsWith('-') ? by(b) - by(a) : by(a) - by(b)));
  }

  function list(query) {
    const text = query.get('search')?.toLowerCase();
    const categories = query.getAll('category').flatMap((c) => c.split(','));
    const flag = (name, value) => !query.has(name) || String(!!value) === query.get(name);
    const type = query.get('type');
    const paidWith = query.get('paidWith');
    const rows = inRange(query.get('startDate'), query.get('endDate')).filter((t) => {
      const kind = t.cardRole === 'payment' ? 'card_payment' : t.amount > 0 ? 'income' : 'expense';
      const size = Math.abs(t.amount);
      return (!type || type === kind) && (!paidWith || (t.cardRole !== 'payment' && isOnCard(t) === (paidWith === 'card'))) && (!categories.length || categories.includes(t.category)) &&
        (!text || `${t.merchant} ${t.note ?? ''}`.toLowerCase().includes(text)) &&
        (!query.has('minAmount') || size >= Number(query.get('minAmount'))) && (!query.has('maxAmount') || size <= Number(query.get('maxAmount'))) &&
        (!query.has('creditCardId') || t.creditCardId === query.get('creditCardId')) && (!query.has('currency') || t.currency === query.get('currency')) &&
        flag('needsReview', t.needsReview) && flag('isFixedExpense', t.isFixedExpense) && flag('isRecurrent', t.isRecurrent);
    });
    const limit = Math.min(200, Number(query.get('limit') ?? 50));
    const offset = Number(query.get('offset') ?? 0);
    return {
      transactions: sorted(rows, query.get('sort') ?? '-date').slice(offset, offset + limit),
      totals: totals(rows),
      pagination: { total: rows.length, limit, offset, hasMore: offset + limit < rows.length },
    };
  }

  const problem = (status, error, message, extra = {}) => ({ status, body: { ...extra, error, message, requestId: 'test' } });
  const me = () => ({ id: 'owner', email: 'owner@example.test', displayName: 'Test Owner', emailVerified: true, provider: 'password', identities: [], createdAt: '2026-01-01T00:00:00Z', role: 'admin', language: data.language, theme: data.theme, alertPreferences: { overBudget: true, largeTransaction: true, lowBalance: true, weeklySummary: true, ...data.alertPreferences } });
  const tenant = () => ({ id: 'w1', type: 'individual', primaryUserId: 'owner', name: 'Home', currency: data.currency, timezone: data.timezone, timezoneIsDefault: data.timezoneIsDefault, budgetLimit: null, notificationsEnabled: true, emailSyncEnabled: true, showBudgetToMembers: !data.budgetHidden, members: [] });

  function applied(tx, body) {
    const { transactionType, ...patch } = body;
    const next = { ...tx, needsReview: false, ...patch };
    const type = transactionType ?? (tx.amount > 0 ? 'credit' : 'debit');
    next.amount = (type === 'credit' ? 1 : -1) * Math.abs(patch.amount ?? tx.amount);
    next.isIncome = next.amount > 0;
    if (/^\d{4}-\d\d-\d\d$/.test(next.transactionDate)) next.transactionDate = `${next.transactionDate}T04:00:00.000Z`;
    if (patch.creditCardId === null) { delete next.creditCardId; delete next.cardRole; }
    return next;
  }

  function answer(method, path, query, body) {
    const route = `${method} ${path}`;
    const [, resource, id, action] = path.split('/');
    if (data.fail.some((pattern) => pattern.test(path))) return problem(500, 'InternalServerError', 'Something went wrong on our side. Try again.');
    if (data.role === 'member' && method !== 'GET' && resource !== 'me' && resource !== 'agent-keys') return problem(403, 'READ_ONLY_MEMBER', 'You can only view this wallet.');

    if (route === 'GET /me') return { status: 200, body: { user: me() } };
    if (route === 'PATCH /me') { Object.assign(data, body.language && { language: body.language }, body.theme && { theme: body.theme }); data.alertPreferences = { ...data.alertPreferences, ...body.alertPreferences }; return { status: 200, body: { user: me() } }; }
    if (route === 'GET /me/wallets') return { status: 200, body: { wallets: [{ id: 'w1', name: 'Home', role: 'owner', budgetHidden: false }, ...(data.role === 'member' ? [{ id: 'w2', name: 'Shared', ownerName: 'Another Person', role: 'member', budgetHidden: data.budgetHidden }] : [])] } };
    if (route === 'GET /tenants/me') return { status: 200, body: { tenant: tenant() } };
    if (route === 'PATCH /tenants/me') { Object.assign(data, body); if (body.timezone) data.timezoneIsDefault = false; return { status: 200, body: { tenant: tenant() } }; }
    if (path === '/tenants/me/members' && method === 'GET') return { status: 200, body: { members: data.members } };
    if (path === '/tenants/me/members' && method === 'POST') {
      if (!body.email.startsWith('member')) return problem(404, 'NotFound', 'No account uses that email.');
      const member = { id: ids(), email: body.email, role: 'member' }; data.members.push(member); return { status: 201, body: { member } };
    }
    if (path.startsWith('/tenants/me/members/')) { data.members = data.members.filter((m) => m.id !== path.split('/')[4]); return { status: 200, body: { status: 'removed' } }; }

    if (route === 'GET /insights/summary') return data.insights ? { status: 200, body: insights(query) } : problem(404, 'NotFound', 'Route not found');

    if (route === 'GET /insights/monthly-expenses') {
      const month = query.get('month') ?? today.slice(0, 7);
      return /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && month <= today.slice(0, 7) ? { status: 200, body: monthlyExpenses(month) } : problem(400, 'ValidationError', 'month: must be a month until now');
    }

    if (resource === 'transactions') {
      const rows = own(inRange(query.get('startDate') ?? monthStart, query.get('endDate') ?? today));
      if (route === 'GET /transactions') return { status: 200, body: list(query) };
      if (id === 'categories') return { status: 200, body: { categories: [] } };
      if (id === 'balance') return { status: 200, body: { currency: data.currency, otherCurrencies: [], credits: earned(rows), debits: spent(rows), balance: round(earned(rows) - spent(rows)), count: rows.length, byCategory: byCategory(rows), variableExpenses: spent(rows.filter((t) => !t.isFixedExpense)) } };
      if (id === 'fixed-expenses') return { status: 200, body: { total: 3740 } };
      if (id === 'spending-pace') return { status: 200, body: { dailyAverage: round(spent(rows.filter((t) => !t.isFixedExpense)) / 27), expectedDailyAverage: 1500, projectedExpenses: round(spent(rows) * 1.12), variableBudget: 45000, variancePct: -10, safeToSpendRemaining: 9000, safeToSpendPerDay: 1800, reservedForFixed: 0, status: 'under', daysElapsed: 27, daysInMonth: 31 } };
      if (method === 'POST') {
        if (Math.abs(body.amount) > 1e10) return problem(400, 'ValidationError', 'amount: must be at most 10000000000', { details: [{ field: 'amount', message: 'must be at most 10000000000' }] });
        const tx = applied(transaction({ currency: data.currency }), body); data.transactions.push(tx); return { status: 201, body: { transaction: tx } };
      }
      const at = data.transactions.findIndex((t) => t.id === id);
      if (at < 0) return problem(404, 'NotFound', 'Transaction not found');
      if (method === 'GET') return { status: 200, body: { transaction: data.transactions[at] } };
      if (method === 'DELETE') { data.transactions.splice(at, 1); return { status: 200, body: { message: 'Transaction deleted' } }; }
      data.transactions[at] = applied(data.transactions[at], body); return { status: 200, body: { transaction: data.transactions[at] } };
    }

    if (resource === 'budgets') {
      if (method !== 'GET') data.budget = { limit: body.limitAmount ?? data.budget?.limit ?? 0, locked: body.locked ?? data.budget?.locked, categories: body.categories ? Object.fromEntries(body.categories.map((c) => [c.category, c.budget])) : data.budget?.categories ?? {} };
      return { status: 200, body: { budget: budget() } };
    }

    if (resource === 'credit-cards') {
      if (method === 'GET' && !id) return { status: 200, body: { creditCards: data.cards.map(({ projection, charges, charged, evenIfPaid, ...card }) => card) } };
      if (method === 'GET' && id === 'projection') return { status: 200, body: projection() };
      const card = data.cards.find((c) => c.id === id);
      if (method === 'POST') { const created = { ...structuredClone(data.cards[0] ?? {}), ...body, id: ids() }; data.cards.push(created); return { status: 201, body: { creditCard: created } }; }
      if (!card) return problem(404, 'NotFound', 'Credit card not found');
      if (action === 'payment-preview') {
        const amount = Number(query.get('amount'));
        const { statement, balance } = card.status;
        return { status: 200, body: { preview: { amount, toInterestAndFees: Math.min(amount, balance.interestAndFees), toPrincipal: round(Math.max(0, amount - balance.interestAndFees)), excess: round(Math.max(0, amount - balance.total)), remainingStatement: round(Math.max(0, statement.remaining.total - amount)), remainingBalance: round(balance.total - amount), coversMinimum: amount >= statement.remainingMinimum, expectedCharges: amount >= statement.remaining.total ? { interest: 0, lateFee: 0, overLimitFee: 0, loanInterest: 0, total: 0 } : card.status.expectedCharges } } };
      }
      if (method === 'DELETE') { data.cards = data.cards.filter((c) => c !== card); return { status: 200, body: { message: 'deleted' } }; }
      if (method === 'PATCH') Object.assign(card, body);
      return { status: 200, body: { creditCard: card } };
    }

    if (resource === 'alerts') {
      if (method === 'GET') return { status: 200, body: { alerts: data.alerts } };
      const found = data.alerts.find((a) => a.id === id);
      if (!found) return problem(404, 'NotFound', 'Alert not found');
      found.read = true; return { status: 200, body: { alert: found } };
    }

    if (resource === 'analyses') {
      if (path === '/analyses/latest') return data.analysis ? { status: 200, body: { analysis: data.analysis } } : { status: 204 };
      if (path.startsWith('/analyses/monthly')) return data.monthly ? { status: 200, body: { analysis: data.monthly } } : { status: 204 };
      if (method === 'POST') return { status: 202, body: { workflowId: 'w', runId: 'r' } };
      if (!id) return { status: 200, body: { analyses: data.analysis ? [data.analysis] : [], pagination: { total: data.analysis ? 1 : 0, limit: 30, offset: 0 } } };
      return data.analysis?.id === id ? { status: 200, body: { analysis: data.analysis } } : problem(404, 'NotFound', 'Analysis not found');
    }

    if (path === '/gmail/status/me') return { status: 200, body: data.gmail ? { linked: true, ...data.gmail } : { linked: false } };
    if (path === '/gmail/unlink/me') { data.gmail = { ...data.gmail, isActive: false }; return { status: 200, body: { status: 'ok', message: '' } }; }
    if (path === '/auth/connect') return { status: 200, body: { authUrl: 'https://accounts.example.test/consent', provider: 'gmail', email: body.email } };
    if (resource === 'senders') {
      if (method === 'GET') return { status: 200, body: { senders: data.senders } };
      if (method === 'DELETE') { data.senders = data.senders.filter((s) => s.id !== id); return { status: 200, body: { message: '' } }; }
      const sender = { id: ids(), value: body.value, kind: 'address', source: 'manual', createdAt: NOW.toISOString() }; data.senders.push(sender); return { status: 201, body: { sender } };
    }

    if (resource === 'agent-keys' && data.agentKeys) {
      if (method === 'GET') return { status: 200, body: { agentKeys: data.agentKeys } };
      if (method === 'DELETE') {
        if (!data.agentKeys.some((k) => k.id === id)) return problem(404, 'NotFound', 'Key not found');
        data.agentKeys = data.agentKeys.filter((k) => k.id !== id); return { status: 200, body: { status: 'removed' } };
      }
      const key = `blt_${'invented'.repeat(5)}wxyz`;
      const agentKey = { id: ids(), name: body.name, lastFour: key.slice(-4), createdAt: NOW.toISOString(), lastUsedAt: null, expiresAt: new Date(NOW.getTime() + body.expiresInDays * 86_400_000).toISOString() };
      data.agentKeys.push(agentKey); return { status: 201, body: { agentKey, key } };
    }

    if (route === 'POST /chat') {
      if (data.chat === 'limit') return problem(429, 'AI_DAILY_LIMIT', "You reached today's limit of the assistant.", { resetsAt: '2026-12-28T04:00:00Z' });
      const events = {
        answer: [{ type: 'delta', text: 'You spent **RD$12,400.00** on groceries this month.' }, { type: 'done', reason: 'stop' }],
        proposal: [
          { type: 'proposal', transaction: { transactionDate: '2026-12-27', transactionType: 'debit', merchant: 'Uber', amount: 350, category: 'transport', currency: data.currency, source: 'chat' } },
          { type: 'delta', text: 'I prepared the transaction. Review it and confirm to save it.' }, { type: 'done', reason: 'stop' },
        ],
        broken: [{ type: 'delta', text: 'You spent RD$12,400.00 on' }],
        failed: [{ type: 'delta', text: 'Half an answer.' }, { type: 'error', error: 'ChatError', message: 'The assistant is not available right now.' }],
      }[data.chat];
      return { status: 200, type: 'text/event-stream', body: events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join('') };
    }
    return problem(404, 'NotFound', `No fake for ${route}`);
  }

  return {
    data, calls,
    handle(method, url, body, headers) {
      const path = url.pathname.replace(/^(\/api)+/, '');
      const reply = answer(method, path, url.searchParams, body);
      calls.push({ method, path, query: url.search, body, wallet: headers['x-wallet-id'], status: reply.status });
      return reply;
    },
  };
}
