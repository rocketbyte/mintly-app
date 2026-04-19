// Supabase Edge Function: categorize-transaction
// Receives an email body, uses Claude to extract and categorize the transaction,
// then inserts it into pending_transactions for user review.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type' } });
  }

  try {
    const { emailBody, userId } = await req.json();
    if (!emailBody || !userId) {
      return new Response(JSON.stringify({ error: 'Missing emailBody or userId' }), { status: 400 });
    }

    // Call Claude to extract transaction details
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 256,
        messages: [{
          role: 'user',
          content: `Extract bank transaction details from this email. Return JSON only with these fields:
{"merchant":"string","amount":number,"category":"food|groceries|transport|services|home|health|entertainment|shopping|income|other","confidence":0.0-1.0,"is_transaction":boolean}

If this is not a bank/payment notification, return {"is_transaction":false}.

Email:
${emailBody.slice(0, 2000)}`,
        }],
      }),
    });

    const data = await response.json();
    const text = data.content?.[0]?.text ?? '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');

    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.is_transaction) {
      return new Response(JSON.stringify({ skipped: true }), { status: 200 });
    }

    // Insert into pending_transactions
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { error } = await supabase.from('pending_transactions').insert({
      user_id: userId,
      merchant: parsed.merchant,
      amount: parsed.amount,
      category: parsed.category,
      confidence: parsed.confidence,
      source: 'email',
      snippet: emailBody.slice(0, 200),
      raw_email: emailBody.slice(0, 5000),
    });

    if (error) throw error;

    return new Response(JSON.stringify({ success: true, merchant: parsed.merchant }), { status: 200 });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
