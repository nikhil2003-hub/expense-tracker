/**
 * ExpenseList Component
 * Displays a filterable, sortable list of expenses
 */
import React, { useState, useMemo } from 'react';
import { Filter, ChevronDown, ChevronUp, X, Calendar, Tag, DollarSign, ArrowUpDown, Loader2 } from 'lucide-react';
import ExpenseItem from './ExpenseItem';
import { CATEGORIES, PAYMENT_METHODS, SORT_OPTIONS, SORT_ORDERS } from '../utils/constants';

const ExpenseList = ({ expenses, onEdit, onDelete, isLoading, filters, onFiltersChange, sortBy, sortOrder, onSortChange }) => {
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState(filters);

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
    if (localFilters.startDate) {
      result = result.filter(e => new Date(e.date) >= new Date(localFilters.startDate));
    }
    if (localFilters.endDate) {
      result = result.filter(e => new Date(e.date) <= new Date(localFilters.endDate));
    }

    // Apply sorting
    result.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];

      if (sortBy === 'date') {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      } else if (sortBy === 'amount') {
        aVal = parseFloat(aVal);
        bVal = parseFloat(bVal);
      } else if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [expenses, localFilters, sortBy, sortOrder]);

  const hasActiveFilters = localFilters.category || localFilters.paymentMethod || localFilters.startDate || localFilters.endDate;

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const cleared = { category: '', paymentMethod: '', startDate: '', endDate: '' };
    setLocalFilters(cleared);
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
              onChange={(e) => onSortChange({ sortBy: e.target.value })}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <select
              value={sortOrder}
              onChange={(e) => onSortChange({ sortOrder: e.target.value })}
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
          filteredAndSortedExpenses.map(expense => (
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
      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
        <p className="text-sm text-gray-500">
          Showing {filteredAndSortedExpenses.length} of {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
};

export default ExpenseList;