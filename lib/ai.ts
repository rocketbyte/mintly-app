import { CategoryKey } from '@/constants/categories';

interface ParsedExpense {
  amount: number;
  merchant: string;
  category: CategoryKey;
}

/**
 * Lightweight, on-device parser for "log my expense"-style chat input
 * (e.g. "Log $18 Uber home"). Used to attach a receipt card to the
 * assistant bubble and auto-create the matching transaction. All AI
 * calls happen on the backend — never embed an LLM API key in the app.
 */
export function parseExpenseFromText(text: string): ParsedExpense | null {
  const amountMatch = text.match(/\$?\s*(\d+(?:\.\d{1,2})?)/);
  if (!amountMatch) return null;

  const amount = -parseFloat(amountMatch[1]);
  const atMatch = text.match(/at ([A-Z][\w' &]+)/) ?? text.match(/([A-Z][\w' &]+)(?:\s|$)/);
  const merchant = atMatch ? atMatch[1].trim() : 'Custom merchant';

  let category: CategoryKey = 'food';
  const lc = text.toLowerCase();
  if (/coffee|latte|espresso|lunch|dinner|breakfast|restaurant|bar/.test(lc)) category = 'food';
  else if (/groceries|whole foods|trader|market/.test(lc)) category = 'groceries';
  else if (/lyft|uber|subway|mta|transit|bike|gas/.test(lc)) category = 'transport';
  else if (/doctor|pharmacy|gym|equinox|medical|hospital/.test(lc)) category = 'health';
  else if (/netflix|spotify|subscription|membership/.test(lc)) category = 'subscriptions';
  else if (/movie|ticket|concert/.test(lc)) category = 'entertainment';
  else if (/amazon|store|shop|mall/.test(lc)) category = 'shopping';
  else if (/flight|hotel|airbnb|airline|trip/.test(lc)) category = 'travel';
  else if (/bill|electric|water|phone|internet|utility/.test(lc)) category = 'bills';
  else if (/rent|landlord|mortgage/.test(lc)) category = 'housing';

  return { amount, merchant, category };
}
