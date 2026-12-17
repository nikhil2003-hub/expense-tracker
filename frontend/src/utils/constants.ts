/**
 * Application constants
 */

export const CATEGORIES = [
  { value: 'Food', label: 'Food', color: '#ef4444' },
  { value: 'Transport', label: 'Transport', color: '#f97316' },
  { value: 'Housing', label: 'Housing', color: '#eab308' },
  { value: 'Entertainment', label: 'Entertainment', color: '#22c55e' },
  { value: 'Utilities', label: 'Utilities', color: '#06b6d4' },
  { value: 'Healthcare', label: 'Healthcare', color: '#3b82f6' },
  { value: 'Shopping', label: 'Shopping', color: '#8b5cf6' },
  { value: 'Other', label: 'Other', color: '#6b7280' },
] as const;

export type Category = (typeof CATEGORIES)[number]['value'];

export const PAYMENT_METHODS = [
  { value: 'Cash', label: 'Cash' },
  { value: 'Credit Card', label: 'Credit Card' },
  { value: 'Debit Card', label: 'Debit Card' },
  { value: 'Bank Transfer', label: 'Bank Transfer' },
  { value: 'Other', label: 'Other' },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]['value'];

export const RECURRING_FREQUENCIES = [
  { value: 'Weekly', label: 'Weekly' },
  { value: 'Monthly', label: 'Monthly' },
  { value: 'Yearly', label: 'Yearly' },
] as const;

export type RecurringFrequency = (typeof RECURRING_FREQUENCIES)[number]['value'];

export const SORT_OPTIONS = [
  { value: 'date', label: 'Date' },
  { value: 'amount', label: 'Amount' },
  { value: 'title', label: 'Title' },
  { value: 'category', label: 'Category' },
] as const;

export const SORT_ORDERS = [
  { value: 'desc', label: 'Descending' },
  { value: 'asc', label: 'Ascending' },
] as const;

export const CATEGORY_COLORS: Partial<Record<Category, string>> = Object.fromEntries(
  CATEGORIES.map(category => [category.value, category.color])
);

export const DATE_FORMATS = {
  DISPLAY: 'MMM d, yyyy',
  INPUT: 'yyyy-MM-dd',
  MONTH_YEAR: 'MMM yyyy',
  FULL: 'PPPP',
} as const;

export const CURRENCY = {
  CODE: 'USD',
  LOCALE: 'en-US',
  MIN_AMOUNT: 0.01,
} as const;

export const VALIDATION_LIMITS = {
  TITLE_MAX_LENGTH: 100,
  NOTES_MAX_LENGTH: 500,
  AMOUNT_MIN: 0.01,
} as const;

export const CHART_DEFAULTS = {
  RESPONSIVE: true,
  MAINTAIN_ASPECT_RATIO: false,
  ANIMATION_DURATION: 750,
  FONT_FAMILY: "'Inter', sans-serif",
} as const;

export const API_ENDPOINTS = {
  EXPENSES: '/expenses',
  STATS: '/expenses/stats',
  CATEGORIES: '/expenses/categories',
  HEALTH: '/health',
} as const;
