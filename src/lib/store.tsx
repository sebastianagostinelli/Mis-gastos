import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AppState, Expense, Budget, CategoryId } from './types';

const KEY = 'gastos-mvp-state';

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

const DEMO: AppState = {
  salary: 4500,
  emailConnected: true,
  emailAddress: 'sagostinelli@gmail.com',
  points: 350,
  savingsGoal: 900,
  budgets: [
    { category: 'food', limit: 800 },
    { category: 'transport', limit: 400 },
    { category: 'services', limit: 350 },
    { category: 'shopping', limit: 500 },
    { category: 'entertainment', limit: 250 },
    { category: 'home', limit: 600 },
  ],
  expenses: [
    { id: '1', amount: 89.90, currency: 'PEN', merchant: 'Rappi', category: 'food', date: daysAgo(1), source: 'email' },
    { id: '2', amount: 32.50, currency: 'PEN', merchant: 'Uber', category: 'transport', date: daysAgo(1), source: 'email' },
    { id: '3', amount: 44.90, currency: 'PEN', merchant: 'Netflix', category: 'services', date: daysAgo(2), source: 'email' },
    { id: '4', amount: 26.90, currency: 'PEN', merchant: 'Spotify', category: 'services', date: daysAgo(2), source: 'email' },
    { id: '5', amount: 248.00, currency: 'PEN', merchant: 'Plaza Vea', category: 'food', date: daysAgo(3), source: 'scan' },
    { id: '6', amount: 180.00, currency: 'PEN', merchant: 'Saga Falabella', category: 'shopping', date: daysAgo(4), source: 'email' },
    { id: '7', amount: 55.00, currency: 'PEN', merchant: 'Primax', category: 'transport', date: daysAgo(5), source: 'scan' },
    { id: '8', amount: 120.00, currency: 'PEN', merchant: 'Inkafarma', category: 'health', date: daysAgo(6), source: 'email' },
    { id: '9', amount: 38.00, currency: 'PEN', merchant: 'Cineplanet', category: 'entertainment', date: daysAgo(7), source: 'email' },
    { id: '10', amount: 65.50, currency: 'PEN', merchant: 'KFC', category: 'food', date: daysAgo(8), source: 'scan' },
    { id: '11', amount: 320.00, currency: 'PEN', merchant: 'Sodimac', category: 'home', date: daysAgo(10), source: 'email' },
    { id: '12', amount: 79.90, currency: 'PEN', merchant: 'Claro', category: 'services', date: daysAgo(12), source: 'email' },
  ],
};

const EMPTY: AppState = {
  salary: 0, expenses: [], budgets: [], emailConnected: false,
  emailAddress: '', points: 0, savingsGoal: 0,
};

interface Store {
  state: AppState;
  addExpense: (e: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  setSalary: (n: number) => void;
  setBudgets: (b: Budget[]) => void;
  setBudget: (cat: CategoryId, limit: number) => void;
  setSavingsGoal: (n: number) => void;
  connectEmail: (addr: string) => void;
  addPoints: (n: number) => void;
  loadDemo: () => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : DEMO;
  });

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);

  const store: Store = {
    state,
    addExpense: (e) => setState(s => ({ ...s, expenses: [{ ...e, id: crypto.randomUUID() }, ...s.expenses] })),
    deleteExpense: (id) => setState(s => ({ ...s, expenses: s.expenses.filter(x => x.id !== id) })),
    setSalary: (n) => setState(s => ({ ...s, salary: n })),
    setBudgets: (b) => setState(s => ({ ...s, budgets: b })),
    setBudget: (cat, limit) => setState(s => {
      const others = s.budgets.filter(b => b.category !== cat);
      return { ...s, budgets: [...others, { category: cat, limit }] };
    }),
    setSavingsGoal: (n) => setState(s => ({ ...s, savingsGoal: n })),
    connectEmail: (addr) => setState(s => ({ ...s, emailConnected: true, emailAddress: addr })),
    addPoints: (n) => setState(s => ({ ...s, points: s.points + n })),
    loadDemo: () => setState(DEMO),
    reset: () => setState(EMPTY),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore must be inside StoreProvider');
  return c;
}

/** Regla 50/30/20: necesidades / gustos / ahorro. */
export function suggestBudgets(salary: number): Budget[] {
  const needs = salary * 0.5;
  const wants = salary * 0.3;
  return [
    { category: 'food', limit: Math.round(needs * 0.40) },
    { category: 'transport', limit: Math.round(needs * 0.20) },
    { category: 'services', limit: Math.round(needs * 0.20) },
    { category: 'home', limit: Math.round(needs * 0.20) },
    { category: 'shopping', limit: Math.round(wants * 0.5) },
    { category: 'entertainment', limit: Math.round(wants * 0.5) },
  ];
}
