/**
 * Application Constants
 * Centralized configuration for categories, payment methods, and other static data
 */

/**
 * Expense categories with associated colors for charts
 * @type {Array<{value: string, label: string, color: string}>}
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
];

/**
 * Payment method options
 * @type {Array<{value: string, label: string}>}
 */
export const PAYMENT_METHODS = [
  { value: 'Cash', label: 'Cash' },
  { value: 'Credit Card', label: 'Credit Card' },
  { value: 'Debit Card', label: 'Debit Card' },
  { value: 'Bank Transfer', label: 'Bank Transfer' },
  { value: 'Other', label: 'Other' },
];

/**
 * Recurring frequency options
 * @type {Array<{value: string, label: string}>}
 */
export const RECURRING_FREQUENCIES = [
  { value: 'Weekly', label: 'Weekly' },
  { value: 'Monthly', label: 'Monthly' },
  { value: 'Yearly', label: 'Yearly' },
];

/**
 * Sort options for expense list
 * @type {Array<{value: string, label: string}>}
 */
export const SORT_OPTIONS = [
  { value: 'date', label: 'Date' },
  { value: 'amount', label: 'Amount' },
  { value: 'title', label: 'Title' },
  { value: 'category', label: 'Category' },
];

/**
 * Sort order options
 * @type {Array<{value: string, label: string}>}
 */
export const SORT_ORDERS = [
  { value: 'desc', label: 'Descending' },
  { value: 'asc', label: 'Ascending' },
];

/**
 * Category color map for quick lookup
 * @type {Object<string, string>}
 */
export const CATEGORY_COLORS = CATEGORIES.reduce((acc, cat) => {
  acc[cat.value] = cat.color;
  return acc;
}, {});

/**
 * Date format patterns
 * @type {Object<string, string>}
 */
export const DATE_FORMATS = {
  DISPLAY: 'MMM d, yyyy',
  INPUT: 'yyyy-MM-dd',
  MONTH_YEAR: 'MMM yyyy',
  FULL: 'PPPP',
};

/**
 * Currency configuration
 * @type {Object<string, string>}
 */
export const CURRENCY = {
  CODE: 'USD',
  LOCALE: 'en-US',
  MIN_AMOUNT: 0.01,
};

/**
 * Validation limits
 * @type {Object<string, number>}
 */
export const VALIDATION_LIMITS = {
  TITLE_MAX_LENGTH: 100,
  NOTES_MAX_LENGTH: 500,
  AMOUNT_MIN: 0.01,
};

/**
 * Chart configuration defaults
 * @type {Object}
 */
export const CHART_DEFAULTS = {
  RESPONSIVE: true,
  MAINTAIN_ASPECT_RATIO: false,
  ANIMATION_DURATION: 750,
  FONT_FAMILY: "'Inter', sans-serif",
};

/**
 * API endpoints
 * @type {Object<string, string>}
 */
export const API_ENDPOINTS = {
  EXPENSES: '/expenses',
  STATS: '/expenses/stats',
  CATEGORIES: '/expenses/categories',
  HEALTH: '/health',
};