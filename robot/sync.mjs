import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import { createClient } from '@supabase/supabase-js';
import { extractAmount, extractMerchant, guessCategory, detectCurrency, looksLikeExpense } from './parser.mjs';

const {
  GMAIL_USER,
  GMAIL_APP_PASSWORD,
  APP_EMAIL,
  APP_PASSWORD,
  SUPABASE_URL = 'https://gwphocfwpahkkqpzcrip.supabase.co',
  SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd3cGhvY2Z3cGFoa2txcHpjcmlwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2MDE1OTksImV4cCI6MjA5ODE3NzU5OX0.fizGwowDeBNYwbsu7v4g4qY2E3ypyAu2V6LqNQwa2oU',
  LOOKBACK_DAYS = '3',
} = process.env;

function fail(msg) { console.error('❌ ' + msg); process.exit(1); }

if (!GMAIL_USER || !GMAIL_APP_PASSWORD) fail('Faltan GMAIL_USER / GMAIL_APP_PASSWORD');
if (!APP_EMAIL || !APP_PASSWORD) fail('Faltan APP_EMAIL / APP_PASSWORD');

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function main() {
  // 1) Iniciar sesión en la app (como el usuario) para guardar gastos bajo su cuenta
  const { data: auth, error: authErr } = await supabase.auth.signInWithPassword({
    email: APP_EMAIL, password: APP_PASSWORD,
  });
  if (authErr) fail('No se pudo iniciar sesión en la app: ' + authErr.message);
  const userId = auth.user.id;
  console.log('✓ Sesión iniciada en la app:', APP_EMAIL);

  // 2) Traer los IDs de correos ya guardados (para no duplicar)
  const { data: existing } = await supabase
    .from('expenses').select('email_uid').eq('source', 'email').not('email_uid', 'is', null);
  const seen = new Set((existing || []).map((r) => r.email_uid));

  // 3) Conectar al Gmail por IMAP
  const client = new ImapFlow({
    host: 'imap.gmail.com', port: 993, secure: true,
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
    logger: false,
  });
  await client.connect();
  console.log('✓ Conectado a Gmail por IMAP');

  const since = new Date();
  since.setDate(since.getDate() - parseInt(LOOKBACK_DAYS, 10));

  const toInsert = [];
  const lock = await client.getMailboxLock('INBOX');
  try {
    const uids = await client.search({ since });
    console.log(`Correos a revisar (últimos ${LOOKBACK_DAYS} días): ${uids.length}`);

    for await (const msg of client.fetch(uids, { source: true, envelope: true })) {
      const parsed = await simpleParser(msg.source);
      const subject = parsed.subject || '';
      const fromName = parsed.from?.value?.[0]?.name || parsed.from?.text || '';
      const fromAddr = parsed.from?.text || '';
      const body = (parsed.text || parsed.html || '').toString();
      const messageId = parsed.messageId || `uid-${msg.uid}`;

      if (seen.has(messageId)) continue;
      if (!looksLikeExpense(subject, fromAddr, body)) continue;

      const haystack = `${subject}\n${body}`;
      const amount = extractAmount(haystack);
      if (!amount || amount <= 0 || amount > 100000) continue;

      toInsert.push({
        user_id: userId,
        amount,
        currency: detectCurrency(haystack),
        merchant: extractMerchant(haystack, fromName),
        category: guessCategory(haystack),
        description: subject.slice(0, 120),
        email_subject: subject.slice(0, 200),
        email_date: (parsed.date || new Date()).toISOString(),
        email_uid: messageId,
        source: 'email',
      });
      seen.add(messageId);
    }
  } finally {
    lock.release();
    await client.logout();
  }

  // 4) Guardar los gastos nuevos
  if (toInsert.length === 0) {
    console.log('✓ No hay gastos nuevos.');
    return;
  }
  const { error: insErr } = await supabase.from('expenses').insert(toInsert);
  if (insErr) fail('No se pudieron guardar los gastos: ' + insErr.message);
  console.log(`✅ ${toInsert.length} gastos nuevos guardados:`);
  for (const e of toInsert) console.log(`   · ${e.merchant} — ${e.currency} ${e.amount} (${e.category})`);
}

main().catch((e) => fail(e.message || String(e)));
