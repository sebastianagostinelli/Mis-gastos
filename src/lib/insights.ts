import type { AppState, CategoryId } from './types';
import { CATEGORIES, fmt, toPEN } from './categories';

export interface Insight {
  id: string;
  tone: 'good' | 'warn' | 'tip';
  title: string;
  body: string;
}

function monthExpenses(s: AppState) {
  const now = new Date();
  return s.expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
}

export function spentByCategory(s: AppState): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of monthExpenses(s)) out[e.category] = (out[e.category] || 0) + toPEN(e.amount, e.currency);
  return out;
}

export function totalSpent(s: AppState): number {
  return monthExpenses(s).reduce((a, e) => a + toPEN(e.amount, e.currency), 0);
}

/** Genera sugerencias inteligentes basadas en patrones de gasto. */
export function buildInsights(s: AppState): Insight[] {
  const out: Insight[] = [];
  const byCat = spentByCategory(s);
  const spent = totalSpent(s);
  const income = s.salary || 0;

  // 1. Presupuestos excedidos
  for (const b of s.budgets) {
    const used = byCat[b.category] || 0;
    if (b.limit > 0 && used > b.limit) {
      const over = used - b.limit;
      out.push({
        id: 'over-' + b.category,
        tone: 'warn',
        title: `Te pasaste en ${CATEGORIES[b.category].label}`,
        body: `Gastaste ${fmt(over)} más de tu presupuesto. Intenta frenar aquí el resto del mes.`,
      });
    }
  }

  // 2. Categoría dominante
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  if (top && spent > 0) {
    const pct = Math.round((top[1] / spent) * 100);
    if (pct >= 35) {
      out.push({
        id: 'top-cat',
        tone: 'tip',
        title: `${CATEGORIES[top[0] as CategoryId].label} se lleva el ${pct}% de tu gasto`,
        body: `Es tu categoría más fuerte este mes. Revisar 1 o 2 compras aquí puede liberar bastante dinero.`,
      });
    }
  }

  // 3. Tasa de ahorro
  if (income > 0) {
    const saved = income - spent;
    const rate = Math.round((saved / income) * 100);
    if (rate >= 20) {
      out.push({
        id: 'save-good',
        tone: 'good',
        title: `¡Vas ahorrando ${rate}% de tu salario!`,
        body: `Llevas ${fmt(saved)} sin gastar. Si lo mantienes, en un año serían ${fmt(saved * 12)}.`,
      });
    } else if (rate < 10) {
      out.push({
        id: 'save-low',
        tone: 'warn',
        title: 'Tu ahorro va bajo este mes',
        body: `Solo te queda ${fmt(Math.max(saved, 0))}. La meta saludable es ahorrar al menos 20% del salario.`,
      });
    }
  }

  // 4. Suscripciones (servicios recurrentes)
  const subs = s.expenses.filter(e =>
    ['netflix', 'spotify', 'disney', 'hbo'].some(k => e.merchant.toLowerCase().includes(k))
  );
  if (subs.length >= 2) {
    const sum = subs.reduce((a, e) => a + e.amount, 0);
    out.push({
      id: 'subs',
      tone: 'tip',
      title: `Tienes ${subs.length} suscripciones activas`,
      body: `Suman ${fmt(sum)} al mes (${fmt(sum * 12)} al año). ¿Usas todas? Cancelar una es ahorro instantáneo.`,
    });
  }

  // 5. Consejo siempre útil si hay poco
  if (out.length === 0) {
    out.push({
      id: 'start',
      tone: 'tip',
      title: 'Conecta tu correo o escanea una boleta',
      body: 'Mientras más gastos registres, mejores serán tus recomendaciones personalizadas.',
    });
  }

  return out;
}
