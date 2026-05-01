import { CategoryKey } from '../constants/categories';

const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? '';

interface ParsedExpense {
  amount: number;
  merchant: string;
  category: CategoryKey;
}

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
  else if (/netflix|spotify|movie|ticket|concert/.test(lc)) category = 'entertainment';
  else if (/amazon|store|shop|mall/.test(lc)) category = 'shopping';
  else if (/bill|electric|water|phone|internet|subscription/.test(lc)) category = 'services';
  else if (/rent|landlord|mortgage/.test(lc)) category = 'home';

  return { amount, merchant, category };
}

export async function chatWithAI(
  messages: { role: 'user' | 'assistant'; content: string }[],
  userProfile?: { name?: string; monthlyBudget?: number; spent?: number }
): Promise<string> {
  const systemPrompt = `You are Mintly, a professional AI financial advisor integrated into an expense tracking app.
${userProfile ? `The user's name is ${userProfile.name ?? 'there'}, their monthly budget is $${userProfile.monthlyBudget ?? 3800}, and they've spent $${userProfile.spent ?? 0} so far.` : ''}

Your role:
- Help users track and understand their expenses
- Provide actionable financial insights and tips
- Parse expense mentions and confirm logging them
- Answer questions about spending patterns

When a user mentions an expense (e.g., "Log $18 Uber"), respond with confirmation and a brief financial note.
When asked about spending, give specific data-driven answers.
Keep responses concise (2-3 sentences max). Be professional but friendly.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 256,
        system: systemPrompt,
        messages,
      }),
    });

    if (!response.ok) throw new Error('API error');
    const data = await response.json();
    return data.content[0]?.text ?? 'I couldn\'t process that. Please try again.';
  } catch {
    return 'Unable to reach AI. Please check your connection.';
  }
}

export async function categorizeTxFromEmail(emailBody: string): Promise<{
  merchant: string;
  amount: number;
  category: CategoryKey;
  confidence: number;
} | null> {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 128,
        messages: [{
          role: 'user',
          content: `Extract transaction details from this email. Return JSON only: {"merchant":"...","amount":0.00,"category":"food|groceries|transport|services|home|health|entertainment|shopping|income|other","confidence":0.0}\n\n${emailBody}`,
        }],
      }),
    });

    const data = await response.json();
    const text = data.content[0]?.text ?? '';
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}
