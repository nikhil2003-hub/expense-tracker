import type { Category, PaymentMethod, RecurringFrequency } from './utils/constants';

export interface Expense {
  _id: string;
  title: string;
  amount: number;
  category: Category;
  date: string;
  paymentMethod: PaymentMethod;
  recurring: boolean;
  recurringFrequency?: RecurringFrequency;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExpenseInput {
  title: string;
  amount: number;
  category: Category;
  date: string;
  paymentMethod: PaymentMethod;
  recurring: boolean;
  recurringFrequency?: RecurringFrequency;
  notes: string;
}

export interface ExpenseFilters {
  category?: Category | '';
  paymentMethod?: PaymentMethod | '';
  startDate?: string;
  endDate?: string;
}

export interface CategorySpending {
  _id: Category;
  total: number;
  count: number;
  percentage?: number;
}

export interface MonthlyTotal {
  month: string;
  label: string;
  total: number;
  count: number;
}

export interface ExpenseStats {
  total: number;
  count: number;
  averagePerExpense: number;
  averagePerMonth: number;
  categoryTotals: CategorySpending[];
  monthlyTotals: MonthlyTotal[];
}

export interface Budget {
  category: Category;
  monthlyLimit: number;
  spentThisMonth: number;
}

export type ExpenseSortField = 'date' | 'amount' | 'title' | 'category';
export type SortOrder = 'asc' | 'desc';

export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (
    typeof error === 'object'
    && error !== null
    && 'message' in error
    && typeof error.message === 'string'
  ) {
    return error.message;
  }
  return fallback;
};
