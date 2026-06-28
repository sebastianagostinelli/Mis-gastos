export type CategoryId =
  | 'food' | 'transport' | 'services' | 'shopping' | 'health'
  | 'entertainment' | 'home' | 'savings' | 'other';

export type ExpenseSource = 'email' | 'scan' | 'manual';

export interface Expense {
  id: string;
  amount: number;
  currency: string;
  merchant: string;
  category: CategoryId;
  date: string;        // ISO
  source: ExpenseSource;
  note?: string;
}

export interface Budget {
  category: CategoryId;
  limit: number;
}

export interface AppState {
  salary: number;
  expenses: Expense[];
  budgets: Budget[];
  emailConnected: boolean;
  emailAddress: string;
  points: number;
  savingsGoal: number;
}
