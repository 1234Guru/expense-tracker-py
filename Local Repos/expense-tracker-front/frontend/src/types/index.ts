export interface User {
  id: number;
  username: string;
  email: string;
  settings: UserSettings;
}

export interface UserSettings {
  language: string;
  default_currency: string;
}

export interface Category {
  id: number;
  user_id: number;
  name: string;
  type: 'expense' | 'income';
}

export interface Transaction {
  id: number;
  user_id: number;
  category_id: number | null;
  amount: number;
  currency: string;
  date: string;
  description: string | null;
  tags: string[];
  recurring_id?: number | null;
}

export interface Budget {
  id: number;
  user_id: number;
  category_id: number;
  amount: number;
  period: 'weekly' | 'monthly';
  spent?: number;
  remaining?: number;
}

export interface RecurringTransaction {
  id: number;
  user_id: number;
  category_id: number | null;
  amount: number;
  currency: string;
  description: string | null;
  start_date: string;
  frequency: 'weekly' | 'monthly' | 'yearly';
  is_active: boolean;
}

export interface ReportSummary {
  total_income: number;
  total_expense: number;
  net: number;
  by_category: Record<string, number>;
  transaction_count: number;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}
