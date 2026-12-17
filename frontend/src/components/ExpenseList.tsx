/**
 * ExpenseList Component
 * Displays a filterable, sortable list of expenses
 */
import { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronUp, DollarSign, Filter, Loader2, X } from 'lucide-react';
import ExpenseItem from './ExpenseItem';
import { CATEGORIES, PAYMENT_METHODS, SORT_OPTIONS, SORT_ORDERS } from '../utils/constants';
import type { Expense, ExpenseFilters, ExpenseSortField, SortOrder } from '../types';

const EXPENSES_PER_PAGE = 10;

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  isLoading: boolean;
  filters: ExpenseFilters;
  onFiltersChange: (filters: ExpenseFilters) => void;
  sortBy: ExpenseSortField;
  sortOrder: SortOrder;
  onSortChange: (changes: Partial<{ sortBy: ExpenseSortField; sortOrder: SortOrder }>) => void;
}

const ExpenseList = ({
  expenses,
  onEdit,
  onDelete,
  isLoading,
  filters,
  onFiltersChange,
  sortBy,
  sortOrder,
  onSortChange,
}: ExpenseListProps) => {
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState(filters);
  const [page, setPage] = useState(1);

  // Apply filters and sorting
  const filteredAndSortedExpenses = useMemo(() => {
    let result = [...expenses];

    // Apply category filter
    if (localFilters.category) {
      result = result.filter(e => e.category === localFilters.category);
    }

    // Apply payment method filter
    if (localFilters.paymentMethod) {
      result = result.filter(e => e.paymentMethod === localFilters.paymentMethod);
    }

    // Apply date range filter
    const startDate = localFilters.startDate;
    if (startDate) {
      result = result.filter(e => new Date(e.date) >= new Date(startDate));
    }
    const endDate = localFilters.endDate;
    if (endDate) {
      result = result.filter(e => new Date(e.date) <= new Date(endDate));
    }

    // Apply sorting
    result.sort((a, b) => {
      const aVal = sortBy === 'date'
        ? new Date(a.date).getTime()
        : sortBy === 'amount'
          ? a.amount
          : a[sortBy].toLowerCase();
      const bVal = sortBy === 'date'
        ? new Date(b.date).getTime()
        : sortBy === 'amount'
          ? b.amount
          : b[sortBy].toLowerCase();

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [expenses, localFilters, sortBy, sortOrder]);

  const pageCount = Math.ceil(filteredAndSortedExpenses.length / EXPENSES_PER_PAGE);
  const currentPage = Math.min(page, Math.max(pageCount, 1));
  const pageExpenses = filteredAndSortedExpenses.slice(
    (currentPage - 1) * EXPENSES_PER_PAGE,
    currentPage * EXPENSES_PER_PAGE
  );
  const firstVisibleExpense = filteredAndSortedExpenses.length === 0
    ? 0
    : (currentPage - 1) * EXPENSES_PER_PAGE + 1;
  const lastVisibleExpense = Math.min(currentPage * EXPENSES_PER_PAGE, filteredAndSortedExpenses.length);

  useEffect(() => {
    setPage(currentPage);
  }, [currentPage]);

  const hasActiveFilters = localFilters.category || localFilters.paymentMethod || localFilters.startDate || localFilters.endDate;

  const handleFilterChange = (key: keyof ExpenseFilters, value: string) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    setPage(1);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const cleared: ExpenseFilters = { category: '', paymentMethod: '', startDate: '', endDate: '' };
    setLocalFilters(cleared);
    setPage(1);
    onFiltersChange(cleared);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <p className="mt-3 text-gray-500">Loading expenses...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Filter Bar */}
      <div className="p-4 border-b border-gray-100 bg-gray-50">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* Filter Toggle / Summary */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                hasActiveFilters
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>{hasActiveFilters ? 'Filters Active' : 'Filters'}</span>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="ml-1 p-0.5 rounded hover:bg-primary-200 transition-colors"
                  aria-label="Clear all filters"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </button>
          </div>

          {/* Sort Controls */}
          <div className="flex items-center gap-2">
            <label htmlFor="sortBy" className="text-sm text-gray-500 hidden sm:block">Sort by:</label>
            <select
              id="sortBy"
              value={sortBy}
              onChange={e => {
                const nextSortBy = SORT_OPTIONS.find(option => option.value === e.target.value)?.value;
                if (nextSortBy) {
                  setPage(1);
                  onSortChange({ sortBy: nextSortBy });
                }
              }}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <select
              value={sortOrder}
              onChange={e => {
                const nextSortOrder = SORT_ORDERS.find(option => option.value === e.target.value)?.value;
                if (nextSortOrder) {
                  setPage(1);
                  onSortChange({ sortOrder: nextSortOrder });
                }
              }}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
              aria-label="Sort order"
            >
              {SORT_ORDERS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === 'asc' ? <ChevronUp className="w-4 h-4 inline" /> : <ChevronDown className="w-4 h-4 inline" />}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="filterCategory" className="block text-xs font-medium text-gray-500 mb-1">Category</label>
              <select
                id="filterCategory"
                value={localFilters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filterPaymentMethod" className="block text-xs font-medium text-gray-500 mb-1">Payment Method</label>
              <select
                id="filterPaymentMethod"
                value={localFilters.paymentMethod}
                onChange={(e) => handleFilterChange('paymentMethod', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
              >
                <option value="">All Methods</option>
                {PAYMENT_METHODS.map(method => (
                  <option key={method.value} value={method.value}>{method.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filterStartDate" className="block text-xs font-medium text-gray-500 mb-1">Start Date</label>
              <input
                type="date"
                id="filterStartDate"
                value={localFilters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
              />
            </div>

            <div>
              <label htmlFor="filterEndDate" className="block text-xs font-medium text-gray-500 mb-1">End Date</label>
              <input
                type="date"
                id="filterEndDate"
                value={localFilters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Expense List */}
      <div className="divide-y divide-gray-100">
        {filteredAndSortedExpenses.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <DollarSign className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No expenses found</h3>
            <p className="text-gray-500">
              {hasActiveFilters
                ? 'Try adjusting your filters or'
                : 'Get started by adding your first expense'}
            </p>
          </div>
        ) : (
          pageExpenses.map(expense => (
            <ExpenseItem
              key={expense._id}
              expense={expense}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>

      {/* Results Count */}
      <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-500" aria-live="polite">
          Showing {firstVisibleExpense}–{lastVisibleExpense} of {filteredAndSortedExpenses.length} expenses
        </p>
        {pageCount > 1 && (
          <nav className="flex items-center justify-between gap-3" aria-label="Expense list pagination">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600" aria-current="page">
              Page {currentPage} of {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === pageCount}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};

export default ExpenseList;