import {
  Utensils, Car, Zap, ShoppingBag, HeartPulse,
  Clapperboard, Home, PiggyBank, Package,
} from 'lucide-react';
import type { CategoryId } from './types';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  color: string;
  soft: string;
  icon: typeof Utensils;
  bucket: 'needs' | 'wants' | 'savings';
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  food:          { id: 'food', label: 'Alimentación', color: '#e23b3b', soft: '#fdeaea', icon: Utensils, bucket: 'needs' },
  transport:     { id: 'transport', label: 'Transporte', color: '#2f7ee0', soft: '#e7f0fc', icon: Car, bucket: 'needs' },
  services:      { id: 'services', label: 'Servicios', color: '#16a34a', soft: '#e7f6ec', icon: Zap, bucket: 'needs' },
  home:          { id: 'home', label: 'Hogar', color: '#0d9488', soft: '#dcf5f1', icon: Home, bucket: 'needs' },
  health:        { id: 'health', label: 'Salud', color: '#9333ea', soft: '#f3e6fd', icon: HeartPulse, bucket: 'needs' },
  shopping:      { id: 'shopping', label: 'Compras', color: '#e6920a', soft: '#fdf2dc', icon: ShoppingBag, bucket: 'wants' },
  entertainment: { id: 'entertainment', label: 'Entretenimiento', color: '#db2777', soft: '#fce7f0', icon: Clapperboard, bucket: 'wants' },
  savings:       { id: 'savings', label: 'Ahorro', color: '#6c5ce7', soft: '#ede9ff', icon: PiggyBank, bucket: 'savings' },
  other:         { id: 'other', label: 'Otros', color: '#64748b', soft: '#eef1f5', icon: Package, bucket: 'wants' },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

const RATE_USD_PEN = 3.75;

/** Formatea un monto con el símbolo correcto según su moneda. */
export function fmt(n: number, currency: string = 'PEN'): string {
  const symbol = currency === 'USD' ? 'US$ ' : 'S/ ';
  return symbol + n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Convierte a soles para poder sumar gastos de distintas monedas. */
export function toPEN(n: number, currency: string = 'PEN'): number {
  return currency === 'USD' ? n * RATE_USD_PEN : n;
}
