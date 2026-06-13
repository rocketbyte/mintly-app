/**
 * English message catalog — the source of truth for every user-facing string.
 * `es.ts` mirrors this shape exactly. Keys are accessed with dot paths via the
 * `t()` helper (e.g. `t('plan.signOut')`). Interpolation uses `{{name}}`.
 *
 * When adding a string: add it here first, then translate it in `es.ts`. The
 * `Messages` type is derived from this object so a missing Spanish key is a
 * compile error.
 */
export const en = {
  common: {
    back: 'Back',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    done: 'Done',
    retry: 'Retry',
    loading: 'Loading…',
    refreshing: 'Refreshing…',
    pullToRefresh: 'Pull to refresh',
    today: 'Today',
    yesterday: 'Yesterday',
    gotIt: 'Got it',
    spent: 'spent',
    left: 'left',
    perDay: '/day',
    of: 'of',
    tx: 'tx',
  },
  nav: {
    home: 'Home',
    activity: 'Activity',
    mintly: 'Mintly',
    alerts: 'Alerts',
    plan: 'Plan',
    overview: 'Overview',
    logOut: 'Log out',
    dashboard: 'Dashboard',
    transactions: 'Transactions',
    chatWithMintly: 'Chat with Mintly',
    lightMode: 'Light mode',
    darkMode: 'Dark mode',
    signOut: 'Sign out',
  },
  topBar: {
    brand: 'Mintly',
    viewAlerts: 'View alerts',
  },
  dashboard: {
    overview: 'OVERVIEW',
    addExpense: 'Add expense',
    balance: 'Balance',
    income: 'Income',
    expenses: 'Expenses',
    dailyAvg: 'Daily avg',
    fixed: 'Fixed',
    daysLeft: '{{count}}d left',
    dailySpend: 'Daily spend',
    days30: '30 days',
    monthlyNote: 'MONTHLY NOTE',
    askMintly: 'Ask Mintly',
    categories: 'Categories',
    noteLoading: 'Loading your monthly note…',
    noteEmpty: 'Your monthly note will appear once this month has some activity.',
    noteFailed: "This month's note didn't generate{{reason}}. It'll retry overnight.",
    noteError: "Couldn't load your monthly note. {{error}}",
    openAccountMenu: 'Open account menu',
    spentThisPeriod: 'SPENT THIS PERIOD',
    projected: 'PROJECTED',
    dailyAvgShort: 'DAILY AVG',
    monthlyNoteMintly: 'MINTLY · MONTHLY NOTE',
    regenMonthlyNote: 'Regenerate monthly note',
    noteStillGenerating: 'Still generating — check back shortly.',
    noteNoPermission: 'You don’t have permission to generate the monthly note.',
    noteCouldNotGenerate: 'Could not generate the monthly note.',
    spentCaps: 'SPENT',
    noSpending: 'No spending in this period.',
    suggestions: 'SUGGESTIONS',
    regenDailyInsight: 'Regenerate daily insight',
    loadingInsight: 'Loading insight…',
    todaysInsight: "Today's insight",
    firstInsight: 'Your first daily insight will appear after 4 AM.',
    analysisDidntComplete: "Today's analysis didn't complete",
    checkBackLater: 'Please check back later.',
    couldntLoadInsight: "Couldn't load insight",
    insightStillGenerating: 'Still generating — check back shortly.',
    insightNoPermission: 'You don’t have permission to generate insights.',
    couldNotGenerateReport: 'Could not generate the report.',
    recent: 'Recent',
    seeAll: 'See all',
    whatIs: 'What is {{label}}?',
    usedUpDiscretionary: "You've used up this month's discretionary budget — anything more dips into your fixed bills or savings.",
    safeToSpendLead: 'Safe to spend: ',
    safeToSpendRest: ' for the rest of the month.{{reserve}}',
    safeToSpendReserve: ' ({{amount}} is held back for fixed bills still due.)',
    paidAllFixed: "You've paid all your fixed bills for this month.",
    stillDueLead: 'Still due: ',
    stillDueRest: ' in fixed bills left to pay this month.',
  },
  plan: {
    title: 'Plan',
    carriedOver: 'Carried over from last month. Any change saves it for {{month}}.',
    saveError: 'Couldn’t save your last change. Adjust a value to try again.',
    totalBudget: 'TOTAL BUDGET',
    perDayHint: '~${{amount}}/day',
    spentSummary: '{{spent}} spent · {{remaining}} left',
    spentOnly: '{{spent}} spent',
    lockBudget: 'Lock budget',
    unlockBudget: 'Unlock budget',
    totalHelp: 'This is the maximum for every category below. It repeats each month until you change it.',
    memberReadOnly: 'You are viewing this wallet as a member — values are read-only.',
    categoryLimits: 'MONTHLY CATEGORY LIMITS',
    allocHint: '{{allocated}} of {{total}} · {{unallocated}} left',
    setTotalFirst: 'Set a total budget above to allocate category limits.',
    noCategoryBudgets: 'This wallet has no category budgets set.',
    alerts: 'ALERTS',
    alertOverBudget: 'Over-budget category alerts',
    alertOverBudgetSub: 'Notify when any category exceeds its limit',
    alertLargeTx: 'Large transaction alert',
    alertLargeTxSub: 'Notify for charges above $150',
    alertLowBalance: 'Low balance warning',
    alertLowBalanceSub: 'Alert when budget is 90% consumed',
    alertWeekly: 'AI weekly summary',
    alertWeeklySub: 'Weekly spending digest from Mintly',
    account: 'ACCOUNT',
    signedInAs: 'SIGNED IN AS',
    signOut: 'Sign out',
    signOutConfirm: 'Sign out of MyWallet?',
    language: 'LANGUAGE',
    languageHelp: 'Choose the language MyWallet uses. Saved to your account and applied on every device.',
  },
  auth: {
    openWallet: 'Open your wallet.',
    welcomeBack: 'Welcome back.',
    signUpSub: 'Create an account in seconds. Your receipts stay private until you approve them.',
    signInSub: 'Sign in with a passkey or your identity provider. No passwords — ever.',
    name: 'NAME',
    namePlaceholder: 'Your name',
    email: 'EMAIL',
    emailPlaceholder: 'you@example.com',
    password: 'PASSWORD',
    passwordSignupPlaceholder: 'At least 6 characters',
    passwordSigninPlaceholder: 'Your password',
    creatingAccount: 'Creating account…',
    signingIn: 'Signing in…',
    createAccount: 'Create account',
    signIn: 'Sign in',
    or: 'or',
    continueWithApple: 'Continue with Apple',
    continueWithGoogle: 'Continue with Google',
    continueWithMicrosoft: 'Continue with Microsoft',
    sso: 'SSO (SAML · Okta · Workspace)',
    comingSoon: 'Coming soon',
    comingSoonMsg: 'Sign in with {{provider}} is not yet enabled.',
    alreadyHaveAccount: 'Already have an account? ',
    newToMintly: 'New to Mintly? ',
    byContinuing: "By continuing you agree to Mintly's ",
    terms: 'Terms',
    and: 'and',
    privacy: 'Privacy',
    signInToMintly: 'Sign in to Mintly',
    webSub: 'Use a passkey, an identity provider, or your company SSO.',
    orContinueWith: 'or continue with',
    enterpriseSso: 'Enterprise SSO (SAML · Okta · Workspace)',
    dontHaveAccount: "Don't have an account? ",
    createOne: 'Create one',
    privacyPolicy: 'Privacy Policy',
  },
  chat: {
    subtitle: 'Your money agent · Advisor',
    listening: 'Listening…',
    inputPlaceholder: 'Ask Mintly or log an expense…',
    suggestion1: 'How did I do this week?',
    suggestion2: 'Log $24 dinner at Rubirosa',
    suggestion3: 'Cancel Netflix from next month',
    micDemo: 'Log $18 Uber home',
  },
  transactions: {
    activity: 'ACTIVITY',
    title: 'Transactions',
    searchPlaceholder: 'Search merchants, notes…',
    noneMatch: 'No transactions match this filter.',
    deleteTitle: 'Delete transaction',
    deleteMessage: 'Remove "{{merchant}}"? This can\'t be undone.',
    couldNotAddTitle: 'Could not add transaction',
    couldNotAddMessage: "We couldn't save that transaction. Please try again.",
    optionsFor: 'Options for {{merchant}}',
    addTransaction: 'Add transaction',
  },
  alerts: {
    inbox: 'INBOX',
    title: 'Alerts',
    insightsAndAlerts: 'INSIGHTS & ALERTS',
    allClear: 'All clear!',
  },
  analysis: {
    back: '‹ Back',
    insight: 'Insight',
    regenReport: 'Regenerate report',
    stillGenerating: 'Still generating — it’ll appear here shortly.',
    noPermission: 'You don’t have permission to regenerate this report.',
    couldNotRegen: 'Could not regenerate. Please try again.',
    notFound: 'Not found',
    notFoundBody: "This insight doesn't exist or isn't available to your account.",
    couldNotLoad: "Couldn't load",
    failedToLoad: 'Failed to load analysis',
    didNotComplete: 'Analysis did not complete',
    yesterdaysAnalysis: "Yesterday's analysis",
    summary: 'Summary',
    inputs: 'Inputs',
    transactions: 'Transactions',
    income: 'Income',
    expenses: 'Expenses',
    net: 'Net',
    balance: 'Balance',
    budget: 'Budget',
    spent: 'Spent',
    used: 'Used',
    daysLeft: 'Days left in period',
    suggestions: 'Suggestions',
    urgent: 'URGENT',
    warning: 'WARNING',
    info: 'INFO',
  },
  menu: {
    signedIn: 'SIGNED IN',
    signedInFallback: 'Signed in',
    budgetSettings: 'Budget & Settings',
  },
  gmail: {
    link: 'Link {{email}}',
    body: 'Watch your inbox for bank emails and turn them into transactions automatically.',
    tryAgain: 'Try again',
    connect: 'Connect Gmail',
  },
  wallet: {
    myWallet: 'My Wallet',
    ownersWallet: "{{owner}}'s Wallet",
    sharedWallet: 'Shared Wallet',
    switchWallet: 'Switch wallet',
    sharedBy: 'Shared by {{owner}}',
    owner: 'Owner',
    member: 'Member',
    viewingReadOnly: "Viewing {{name}} · Read-only access",
  },
  filters: {
    allTime: 'All time',
    last7days: 'Last 7 days',
    last30days: 'Last 30 days',
    thisMonth: 'This month',
    category: 'Category',
    dateRange: 'Date range',
    allCategories: 'All categories',
    filterBy: 'Filter by {{label}}',
    clearCategory: 'Clear category filter',
  },
  members: {
    title: 'MEMBERS & SHARING',
    help: 'Members see your wallet exactly as you do, but cannot change anything.',
    invitePlaceholder: 'family@example.com',
    memberEmail: 'Member email',
    inviteMember: 'Invite member',
    invite: 'Invite',
    enterValidEmail: 'Enter a valid email address.',
    canNowView: '{{name}} can now view your wallet.',
    noAccount: 'No account with that email — ask them to sign up first, then invite again.',
    couldNotAdd: 'Could not add the member. Try again.',
    owner: 'Owner',
    member: 'Member',
    removeMember: 'Remove {{email}}',
    removeTitle: 'Remove {{name}}?',
    removeDetail: 'They will lose access to your wallet. Their own data is not affected.',
    remove: 'Remove',
    showBudget: 'Show budget values to members',
    showBudgetSub: 'Off: members still see balances, amounts, and progress bars — just not the budget numbers.',
  },
  addTx: {
    chooseCategory: 'Choose category',
    newTransaction: 'New transaction',
    expense: 'Expense',
    income: 'Income',
    merchantPlaceholder: 'Merchant (e.g. Corner Store)',
    notePlaceholder: 'Note (optional)',
  },
  txActions: {
    changeCategory: 'Change category',
    editComment: 'Edit comment',
    addComment: 'Add comment',
    convertAmount: 'Convert amount',
    markAsExpense: 'Mark as expense',
    markAsIncome: 'Mark as income',
    markFixed: 'Mark as fixed expense',
    unmarkFixed: 'Unmark fixed expense',
    markRecurrent: 'Mark as recurrent',
    unmarkRecurrent: 'Unmark recurrent',
    delete: 'Delete',
    commentPlaceholder: 'Add a comment for this transaction…',
    saveComment: 'Save comment',
    current: 'CURRENT',
    multiply: '× Multiply',
    divide: '÷ Divide',
    ratePlaceholder: 'Conversion rate (e.g. 58.5)',
    result: 'RESULT',
    convert: 'Convert',
  },
  recentTx: {
    title: 'Recent transactions',
    seeAll: 'See all →',
  },
  biometric: {
    authenticating: 'Authenticating…',
    lookAtDevice: 'Look at your device to continue.',
    signedIn: 'Signed in',
  },
  onboarding: {
    skip: 'Skip',
    step1Title: 'Meet Mintly',
    step1Sub: 'Your AI-powered expense tracker that reads your inbox and categorizes every charge automatically.',
    step2Title: 'Connect your email',
    step2Sub: 'Mintly securely scans bank emails and SMS alerts to capture transactions as they happen.',
    connectGmail: 'Connect Gmail',
    connectSms: 'Connect SMS',
    step3Title: 'Chat to log expenses',
    step3Sub: 'Just say "Log $12 lunch at Chipotle" and Mintly handles the rest — by text or voice.',
    step4Title: 'Set your budget',
    step4Sub: 'Define monthly limits per category and get smart alerts before you overspend.',
    getStarted: 'Get started →',
    continue: 'Continue →',
  },
  statExplain: {
    dailyAvgTitle: 'Daily average',
    dailyAvgBody:
      'Your average variable (discretionary) spending per day so far this month. ' +
      'It deliberately leaves out fixed costs, so it reflects your true day-to-day ' +
      'burn rate — the spending you actually control.\n\n' +
      'Formula:\n' +
      'Daily average = variable spending so far ÷ days elapsed\n\n' +
      'The colour is a quick health check on your pace: green means you’re on ' +
      'track to finish the month within your variable budget, amber means you’re ' +
      'running slightly ahead (within ~15%), and red means that at this rate ' +
      'you’ll overshoot. If it turns amber or red, easing off now — while there ' +
      'are still days left — is far easier than catching up at month end.',
    projectedTitle: 'Projected spend',
    projectedBody:
      'What you’re on track to spend by the end of the month if your current pace ' +
      'continues — your projected discretionary spending plus your committed ' +
      'fixed costs. Think of it as an early-warning estimate of where you’ll land.\n\n' +
      'Formula:\n' +
      'Projected = (daily average × days in the month) + fixed expenses\n\n' +
      'Compare it against your budget or your expected income. If the projection ' +
      'is higher than what you can comfortably afford, that’s your signal to slow ' +
      'discretionary spending before the month gets away from you.',
    fixedTitle: 'Fixed expenses',
    fixedBody:
      'The total of your recurring fixed costs — rent, subscriptions, memberships, ' +
      'loan payments and the like — that you’ve marked as fixed. It’s drawn from ' +
      'the transactions tagged as fixed across the previous and current month, ' +
      'counting each recurring charge once so a monthly bill is never ' +
      'double-counted.\n\n' +
      'These are your committed, non-negotiable outflows: the money that’s already ' +
      'spoken for each month before any discretionary spending. Keeping fixed ' +
      'costs low relative to your income is one of the strongest levers for ' +
      'financial flexibility — the smaller this number, the more room you have to ' +
      'save or absorb a surprise.',
  },
  txExplain: {
    recurrentTitle: 'Recurring transaction',
    recurrentBody:
      "We'll automatically re-create this transaction every month on the same day, " +
      "so you don't have to add it again. If that day doesn't exist in a shorter " +
      'month — for example the 31st when the next month only has 28 days — it’s ' +
      'created on that month’s last day instead. The new copy stays marked as ' +
      'recurring, so it keeps repeating. Unmark it any time to stop.',
    fixedExpenseTitle: 'Fixed expense',
    fixedExpenseBody:
      'This tags the transaction as a fixed, recurring cost — like rent or a ' +
      'subscription. Your other expenses with the same name, amount, and category ' +
      'from the last few months are grouped with it, and the total shows up as ' +
      '“Fixed” on your dashboard, so you can see how much of your money is ' +
      'committed each month. It only labels and groups — it doesn’t create future ' +
      'transactions.',
    transactionTypeTitle: 'Income or expense',
    transactionTypeBody:
      'This sets whether the transaction is money coming in (income) or going out ' +
      '(an expense). It updates your balance and the income and expense totals ' +
      'everywhere in the app.',
    convertTitle: 'Convert amount',
    convertBody:
      'This recalculates the amount using a rate you enter — handy for converting ' +
      'between currencies. It changes only the number; whether it’s income or an ' +
      'expense stays the same.',
    categoryTitle: 'Category',
    categoryBody:
      'Categories group your spending for budgets and the dashboard breakdown. ' +
      'Moving this transaction to another category shifts its amount into that ' +
      'category’s totals.',
  },
  categories: {
    food: 'Food & Dining',
    groceries: 'Groceries',
    transport: 'Transport',
    travel: 'Travel',
    shopping: 'Shopping',
    bills: 'Bills & Utilities',
    housing: 'Housing & Rent',
    health: 'Health',
    entertainment: 'Entertainment',
    subscriptions: 'Subscriptions',
    education: 'Education',
    personal: 'Personal',
    income: 'Income',
    transfer: 'Transfer',
    other: 'Other',
  },
  months: {
    jan: 'January',
    feb: 'February',
    mar: 'March',
    apr: 'April',
    may: 'May',
    jun: 'June',
    jul: 'July',
    aug: 'August',
    sep: 'September',
    oct: 'October',
    nov: 'November',
    dec: 'December',
  },
};

/** Shape every other catalog (es.ts) must match exactly. */
export type Messages = typeof en;
