import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { AppState, Expense, Budget, CategoryId } from './types';

const KEY = 'gastos-mvp-settings';

/** Ajustes personales (salario, presupuestos, puntos) viven en el dispositivo.
 *  Los gastos viven en la nube (Supabase) para sincronizar con el robot del correo. */
type Settings = Pick<AppState, 'salary' | 'budgets' | 'emailConnected' | 'emailAddress' | 'points' | 'savingsGoal'>;

const DEFAULT_SETTINGS: Settings = {
  salary: 4500,
  emailConnected: false,
  emailAddress: '',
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
};

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

const DEMO_EXPENSES: Omit<Expense, 'id'>[] = [
  { amount: 89.90, currency: 'PEN', merchant: 'Rappi', category: 'food', date: daysAgo(1), source: 'email' },
  { amount: 32.50, currency: 'PEN', merchant: 'Uber', category: 'transport', date: daysAgo(1), source: 'email' },
  { amount: 44.90, currency: 'PEN', merchant: 'Netflix', category: 'services', date: daysAgo(2), source: 'email' },
  { amount: 26.90, currency: 'PEN', merchant: 'Spotify', category: 'services', date: daysAgo(2), source: 'email' },
  { amount: 248.00, currency: 'PEN', merchant: 'Plaza Vea', category: 'food', date: daysAgo(3), source: 'scan' },
  { amount: 180.00, currency: 'PEN', merchant: 'Saga Falabella', category: 'shopping', date: daysAgo(4), source: 'email' },
  { amount: 120.00, currency: 'PEN', merchant: 'Inkafarma', category: 'health', date: daysAgo(6), source: 'email' },
  { amount: 320.00, currency: 'PEN', merchant: 'Sodimac', category: 'home', date: daysAgo(10), source: 'email' },
];

interface Store {
  state: AppState;
  session: Session | null;
  ready: boolean;
  addExpense: (e: Omit<Expense, 'id'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  setSalary: (n: number) => void;
  setBudgets: (b: Budget[]) => void;
  setBudget: (cat: CategoryId, limit: number) => void;
  setSavingsGoal: (n: number) => void;
  connectEmail: (addr: string) => void;
  addPoints: (n: number) => void;
  loadDemo: () => Promise<void>;
  signIn: (email: string, pass: string) => Promise<string | null>;
  signUp: (email: string, pass: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

function loadSettings(): Settings {
  const saved = localStorage.getItem(KEY);
  return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
}

interface DBExpense {
  id: string; amount: number; currency: string; merchant: string;
  category: string; email_date: string | null; created_at: string;
  source: string; description: string | null;
}

function fromDB(r: DBExpense): Expense {
  return {
    id: r.id,
    amount: Number(r.amount),
    currency: r.currency || 'PEN',
    merchant: r.merchant || 'Comercio',
    category: (r.category as CategoryId) || 'other',
    date: r.email_date || r.created_at,
    source: (r.source as Expense['source']) || 'manual',
    note: r.description || undefined,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(settings)); }, [settings]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const refresh = async () => {
    const { data } = await supabase
      .from('expenses').select('*')
      .order('email_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });
    if (data) setExpenses((data as DBExpense[]).map(fromDB));
  };

  useEffect(() => {
    if (session) refresh();
    else setExpenses([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  const state: AppState = { ...settings, expenses };

  const store: Store = {
    state, session, ready,
    addExpense: async (e) => {
      if (!session) return;
      const { data } = await supabase.from('expenses').insert({
        user_id: session.user.id,
        amount: e.amount, currency: e.currency, merchant: e.merchant,
        category: e.category, description: e.note ?? null,
        email_date: e.date, source: e.source,
      }).select().single();
      if (data) setExpenses(prev => [fromDB(data as DBExpense), ...prev]);
    },
    deleteExpense: async (id) => {
      setExpenses(prev => prev.filter(x => x.id !== id));
      await supabase.from('expenses').delete().eq('id', id);
    },
    refresh,
    setSalary: (n) => setSettings(s => ({ ...s, salary: n })),
    setBudgets: (b) => setSettings(s => ({ ...s, budgets: b })),
    setBudget: (cat, limit) => setSettings(s => ({ ...s, budgets: [...s.budgets.filter(b => b.category !== cat), { category: cat, limit }] })),
    setSavingsGoal: (n) => setSettings(s => ({ ...s, savingsGoal: n })),
    connectEmail: (addr) => setSettings(s => ({ ...s, emailConnected: true, emailAddress: addr })),
    addPoints: (n) => setSettings(s => ({ ...s, points: s.points + n })),
    loadDemo: async () => {
      if (!session) return;
      const rows = DEMO_EXPENSES.map(e => ({
        user_id: session.user.id, amount: e.amount, currency: e.currency,
        merchant: e.merchant, category: e.category, email_date: e.date, source: e.source,
      }));
      await supabase.from('expenses').insert(rows);
      await refresh();
    },
    signIn: async (email, pass) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
      return error ? error.message : null;
    },
    signUp: async (email, pass) => {
      const { error } = await supabase.auth.signUp({ email, password: pass });
      return error ? error.message : null;
    },
    signOut: async () => { await supabase.auth.signOut(); },
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore must be inside StoreProvider');
  return c;
}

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
