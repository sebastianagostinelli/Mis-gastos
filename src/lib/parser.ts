import type { CategoryId } from './types';

const CATEGORY_KEYWORDS: Record<CategoryId, string[]> = {
  food: ['rappi', 'pedidosya', 'restaurant', 'kfc', 'bembos', 'mcdonald', 'starbucks', 'tambo', 'cafe', 'pizza', 'food', 'wong', 'metro', 'plaza vea', 'tottus', 'supermercado'],
  transport: ['uber', 'beat', 'cabify', 'didi', 'grifo', 'primax', 'repsol', 'petro', 'combustible', 'peaje', 'taxi'],
  services: ['claro', 'movistar', 'entel', 'bitel', 'netflix', 'spotify', 'disney', 'hbo', 'luz', 'agua', 'internet', 'recibo', 'sedapal', 'enel'],
  home: ['sodimac', 'promart', 'maestro', 'ace home', 'ikea', 'alquiler', 'renta'],
  health: ['inkafarma', 'mifarma', 'boticas', 'farmacia', 'clinica', 'hospital', 'essalud', 'sanna'],
  shopping: ['saga', 'falabella', 'ripley', 'oechsle', 'shopping', 'amazon', 'aliexpress', 'mercadolibre', 'zara', 'h&m'],
  entertainment: ['cineplanet', 'cinemark', 'uvk', 'steam', 'playstation', 'xbox', 'concierto', 'teatro'],
  savings: ['ahorro', 'deposito', 'plazo fijo'],
  other: [],
};

export function guessCategory(text: string): CategoryId {
  const t = text.toLowerCase();
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    if (words.some(w => t.includes(w))) return cat as CategoryId;
  }
  return 'other';
}

/** Extrae el monto más probable de un texto (OCR de boleta o cuerpo de email). */
export function extractAmount(text: string): number | null {
  const t = text.replace(/,/g, '');
  const candidates: number[] = [];

  // Patrones con etiqueta "total", "importe", "pagar"
  const labeled = /(?:total|importe|monto|pagar|amount|cobro)[^\d]{0,12}(?:s\/\.?|pen|\$|us\$)?\s*([0-9]+\.[0-9]{2})/gi;
  let m;
  while ((m = labeled.exec(t))) candidates.push(parseFloat(m[1]));

  if (candidates.length) return Math.max(...candidates);

  // Si no hay etiqueta, toma todos los montos con decimales y elige el mayor
  const any = /(?:s\/\.?|pen|\$|us\$)\s*([0-9]+\.[0-9]{2})/gi;
  while ((m = any.exec(t))) candidates.push(parseFloat(m[1]));
  if (candidates.length) return Math.max(...candidates);

  // Último recurso: cualquier número con 2 decimales
  const naked = /\b([0-9]{1,6}\.[0-9]{2})\b/g;
  while ((m = naked.exec(t))) candidates.push(parseFloat(m[1]));
  if (candidates.length) return Math.max(...candidates);

  return null;
}

const KNOWN_MERCHANTS = ['Rappi', 'Uber', 'Netflix', 'Spotify', 'Plaza Vea', 'Tottus', 'Wong', 'Metro', 'Inkafarma', 'Mifarma', 'Saga Falabella', 'Ripley', 'Cineplanet', 'Starbucks', 'KFC', 'Bembos', 'Tambo', 'Sodimac', 'Promart', 'Claro', 'Movistar', 'Entel', 'Primax', 'Repsol'];

export function extractMerchant(text: string): string {
  const t = text.toLowerCase();
  const found = KNOWN_MERCHANTS.find(m => t.includes(m.toLowerCase()));
  if (found) return found;
  // primera línea no vacía con letras
  const line = text.split('\n').map(l => l.trim()).find(l => /[a-zA-Z]{3,}/.test(l));
  return line ? line.slice(0, 28) : 'Comercio';
}
