import type { AppState } from './types';
import { totalSpent } from './insights';

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  unlocked: boolean;
  reward?: string;
}

export function buildAchievements(s: AppState): Achievement[] {
  const spent = totalSpent(s);
  const saved = (s.salary || 0) - spent;
  const rate = s.salary ? saved / s.salary : 0;
  const scanned = s.expenses.filter(e => e.source === 'scan').length;

  return [
    {
      id: 'first-scan',
      title: 'Primer escaneo',
      desc: 'Escanea tu primera boleta física',
      icon: '📸',
      unlocked: scanned >= 1,
      reward: '+50 pts',
    },
    {
      id: 'email-on',
      title: 'Conectado',
      desc: 'Vincula tu correo electrónico',
      icon: '📧',
      unlocked: s.emailConnected,
      reward: '+100 pts',
    },
    {
      id: 'budgeter',
      title: 'Planificador',
      desc: 'Define presupuestos con tu salario',
      icon: '🎯',
      unlocked: s.budgets.length > 0 && s.salary > 0,
      reward: '+100 pts',
    },
    {
      id: 'saver-20',
      title: 'Ahorrador 20%',
      desc: 'Ahorra al menos 20% de tu salario',
      icon: '🏆',
      unlocked: rate >= 0.2,
      reward: '+200 pts',
    },
    {
      id: 'tracker-10',
      title: 'Constante',
      desc: 'Registra 10 gastos',
      icon: '🔥',
      unlocked: s.expenses.length >= 10,
      reward: '+150 pts',
    },
    {
      id: 'goal-hit',
      title: 'Meta cumplida',
      desc: 'Alcanza tu meta de ahorro mensual',
      icon: '💎',
      unlocked: s.savingsGoal > 0 && saved >= s.savingsGoal,
      reward: '+300 pts',
    },
  ];
}

export const REWARDS_CATALOG = [
  { id: 'r1', title: '1 mes Premium gratis', cost: 500, icon: '⭐' },
  { id: 'r2', title: 'Cupón S/ 20 Rappi', cost: 800, icon: '🍔' },
  { id: 'r3', title: 'Asesoría financiera 1:1', cost: 1200, icon: '👤' },
  { id: 'r4', title: 'Cupón S/ 50 combustible', cost: 1500, icon: '⛽' },
];
