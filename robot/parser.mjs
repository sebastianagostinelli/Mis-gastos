// Detección de gastos por reglas (sin IA). Espejo de src/lib/parser.ts.

const CATEGORY_KEYWORDS = {
  food: ['rappi', 'pedidosya', 'restaurant', 'kfc', 'bembos', 'mcdonald', 'starbucks', 'tambo', 'cafe', 'pizza', 'wong', 'metro ', 'plaza vea', 'tottus', 'supermercado', 'bodega'],
  transport: ['uber', 'beat', 'cabify', 'didi', 'grifo', 'primax', 'repsol', 'petro', 'combustible', 'peaje', 'taxi'],
  services: ['claro', 'movistar', 'entel', 'bitel', 'netflix', 'spotify', 'disney', 'hbo', 'luz', 'agua', 'internet', 'recibo', 'sedapal', 'enel', 'sunass'],
  home: ['sodimac', 'promart', 'maestro', 'ace home', 'ikea', 'alquiler', 'renta'],
  health: ['inkafarma', 'mifarma', 'boticas', 'farmacia', 'clinica', 'hospital', 'essalud', 'sanna'],
  shopping: ['saga', 'falabella', 'ripley', 'oechsle', 'amazon', 'aliexpress', 'mercadolibre', 'zara', 'h&m', 'shein'],
  entertainment: ['cineplanet', 'cinemark', 'uvk', 'steam', 'playstation', 'xbox', 'concierto', 'teatro'],
  other: [],
};

export function guessCategory(text) {
  const t = text.toLowerCase();
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    if (words.some((w) => t.includes(w))) return cat;
  }
  return 'other';
}

export function detectCurrency(text) {
  const t = text.toLowerCase();
  if (/us\$|usd|d[oó]lares|\bd[oó]lar\b/.test(t)) return 'USD';
  return 'PEN';
}

export function extractAmount(text) {
  const t = text.replace(/,/g, '');
  const candidates = [];
  let m;

  const labeled = /(?:total|importe|monto|pagar|amount|cobro|consumo|compra|cargo|pago)[^\d]{0,15}(?:s\/\.?|pen|\$|us\$)?\s*([0-9]+\.[0-9]{2})/gi;
  while ((m = labeled.exec(t))) candidates.push(parseFloat(m[1]));
  if (candidates.length) return Math.max(...candidates);

  const withSymbol = /(?:s\/\.?|pen|us\$|\$)\s*([0-9]+\.[0-9]{2})/gi;
  while ((m = withSymbol.exec(t))) candidates.push(parseFloat(m[1]));
  if (candidates.length) return Math.max(...candidates);

  return null;
}

const KNOWN_MERCHANTS = ['Rappi', 'Uber', 'Netflix', 'Spotify', 'Plaza Vea', 'Tottus', 'Wong', 'Metro', 'Inkafarma', 'Mifarma', 'Saga Falabella', 'Ripley', 'Cineplanet', 'Starbucks', 'KFC', 'Bembos', 'Tambo', 'Sodimac', 'Promart', 'Claro', 'Movistar', 'Entel', 'Primax', 'Repsol', 'Amazon', 'Mercado Libre'];

export function extractMerchant(text, fromName) {
  const t = text.toLowerCase();
  const found = KNOWN_MERCHANTS.find((mch) => t.includes(mch.toLowerCase()));
  if (found) return found;
  // "en COMERCIO" típico de notificaciones bancarias
  const enMatch = text.match(/\ben\s+([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑ0-9 .&'-]{2,30})/);
  if (enMatch) return enMatch[1].trim().slice(0, 28);
  if (fromName) return fromName.slice(0, 28);
  return 'Comercio';
}

// Solo procesamos correos que parezcan de una compra/cobro real.
const TRIGGER_KEYWORDS = [
  'consumo', 'compra', 'cargo', 'pago', 'comprobante', 'boleta', 'recibo',
  'factura', 'operación', 'operacion', 'constancia', 'transacción', 'transaccion',
  'tu pedido', 'order', 'cobro', 'suscripción', 'suscripcion', 'payment', 'receipt',
];

export function looksLikeExpense(subject, from, text) {
  const hay = `${subject} ${from} ${text}`.toLowerCase();
  return TRIGGER_KEYWORDS.some((k) => hay.includes(k));
}
