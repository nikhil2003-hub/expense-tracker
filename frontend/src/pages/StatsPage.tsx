/**
 * StatsPage Component
 * Detailed analytics page with category breakdown table and charts
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, TrendingUp, Calendar, CreditCard, Loader2, AlertCircle, ChevronDown, ChevronUp, Download, Filter } from 'lucide-react';
import expenseService from '../services/expenseService';
import BudgetChart from '../components/BudgetChart';
import { CATEGORIES } from '../utils/constants';
import type { CategorySpending, ExpenseFilters, ExpenseStats } from '../types';
import { getErrorMessage } from '../types';

type CategorySortKey = 'rank' | 'total' | 'count' | 'percentage';
type CategorySortDirection = 'asc' | 'desc';

interface CategorySortConfig {
  key: CategorySortKey;
  direction: CategorySortDirection;
}

interface CategoryTableRow extends CategorySpending {
  percentage: number;
  rank: number;
}

const StatsPage = () => {
  // State
  const [stats, setStats] = useState<ExpenseStats | null>(null);
  const [categories, setCategories] = useState<CategorySpending[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ExpenseFilters>({
    category: '',
    paymentMethod: '',
    startDate: '',
    endDate: '',
  });
  const [sortConfig, setSortConfig] = useState<CategorySortConfig>({ key: 'total', direction: 'desc' });
  const [showFilters, setShowFilters] = useState(false);

  /**
   * Fetch statistics data
   */
  const fetchStats = useCallback(async (): Promise<void> => {
    try {
      setError(null);
      setIsLoading(true);
      const [statsData, categoriesData] = await Promise.all([
        expenseService.getStats(filters),
        expenseService.getCategories(filters),
      ]);
      setStats(statsData);
      setCategories(categoriesData);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to load statistics'));
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  // Load data on mount and filter change
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  /**
   * Handle filter changes
   */
  const handleFilterChange = (key: keyof ExpenseFilters, value: string): void => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
  };

  const clearFilters = () => {
    setFilters({ category: '', paymentMethod: '', startDate: '', endDate: '' });
  };

  /**
   * Handle table sorting
   */
  const handleSort = (key: CategorySortKey): void => {
    let direction: CategorySortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  /**
   * Clear error
   */
  const clearError = () => setError(null);

  const hasActiveFilters = Boolean(filters.category || filters.paymentMethod || filters.startDate || filters.endDate);
  const total = stats?.total || 0;

  // Sort category data
  const sortedCategories = useMemo(() => {
    if (categories.length === 0) return [];
    return [...categories].sort((a, b) => {
      const getValue = (category: CategorySpending): number => {
        if (sortConfig.key === 'rank') return categories.indexOf(category) + 1;
        if (sortConfig.key === 'percentage') {
          return total > 0 ? (category.total / total) * 100 : 0;
        }
        return category[sortConfig.key];
      };
      const aVal = getValue(a);
      const bVal = getValue(b);
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [categories, sortConfig, total]);

  // Format category data for table
  const tableData = useMemo<CategoryTableRow[]>(() => {
    return sortedCategories.map((cat, index) => ({
      ...cat,
      percentage: total > 0 ? (cat.total / total) * 100 : 0,
      rank: index + 1,
    }));
  }, [sortedCategories, total]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link to="/" className="flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Statistics</h1>
                <p className="text-xs text-gray-500">Detailed spending analytics</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  hasActiveFilters
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Filter className="w-4 h-4" />
                <span className="hidden sm:inline">Filters</span>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="ml-1 p-0.5 rounded hover:bg-primary-200 transition-colors"
                    aria-label="Clear all filters"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </button>
              <Link
                to="/"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="pb-4 border-b border-gray-100 animate-slide-down">
              <div className="py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="statFilterCategory" className="block text-xs font-medium text-gray-500 mb-1">Category</label>
                  <select
                    id="statFilterCategory"
                    value={filters.category}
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
                  <label htmlFor="statFilterPaymentMethod" className="block text-xs font-medium text-gray-500 mb-1">Payment Method</label>
                  <select
                    id="statFilterPaymentMethod"
                    value={filters.paymentMethod}
                    onChange={(e) => handleFilterChange('paymentMethod', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                  >
                    <option value="">All Methods</option>
                    <option value="Cash">Cash</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="statFilterStartDate" className="block text-xs font-medium text-gray-500 mb-1">Start Date</label>
                  <input
                    type="date"
                    id="statFilterStartDate"
                    value={filters.startDate}
                    onChange={(e) => handleFilterChange('startDate', e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                  />
                </div>

                <div>
                  <label htmlFor="statFilterEndDate" className="block text-xs font-medium text-gray-500 mb-1">End Date</label>
                  <input
                    type="date"
                    id="statFilterEndDate"
                    value={filters.endDate}
                    onChange={(e) => handleFilterChange('endDate', e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Error Toast */}
        {error && (
          <div className="mb-6 flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl animate-slide-in" role="alert">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700 flex-1">{error}</p>
            <button onClick={clearError} className="text-red-500 hover:text-red-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            <p className="mt-3 text-gray-500">Loading statistics...</p>
          </div>
        )}

        {!isLoading && !error && (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Total Spending</p>
                    <p className="text-2xl font-bold text-gray-900">${total.toFixed(2)}</p>
                  </div>
                  <div className="bg-primary-50 p-3 rounded-xl">
                    <CreditCard className="w-6 h-6 text-primary-500" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Total Entries</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.count || 0}</p>
                  </div>
                  <div className="bg-green-50 p-3 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-green-500" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Avg per Expense</p>
                    <p className="text-2xl font-bold text-gray-900">${stats?.averagePerExpense?.toFixed(2) || '0.00'}</p>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-xl">
                    <CreditCard className="w-6 h-6 text-purple-500" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Avg per Month</p>
                    <p className="text-2xl font-bold text-gray-900">${stats?.averagePerMonth?.toFixed(2) || '0.00'}</p>
                  </div>
                  <div className="bg-orange-50 p-3 rounded-xl">
                    <Calendar className="w-6 h-6 text-orange-500" />
                  </div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <BudgetChart
              monthlyData={stats?.monthlyTotals || []}
              categoryData={categories}
            />

            {/* Category Breakdown Table */}
            <div className="mt-6 bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Category Breakdown</h2>
                  <div className="flex items-center gap-2">
                    <Download className="w-5 h-5 text-gray-400" />
                    <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">Export CSV</button>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full" role="table">
                  <thead className="bg-gray-50">
                    <tr>
                      {[
                        { key: 'rank', label: '#', width: 'w-12' },
                        { key: 'category', label: 'Category', width: '' },
                        { key: 'total', label: 'Total', width: 'w-28' },
                        { key: 'count', label: 'Entries', width: 'w-24' },
                        { key: 'percentage', label: '% of Total', width: 'w-28' },
                      ].map(col => (
                        <th
                          key={col.key}
                          scope="col"
                          className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider ${col.width}`}
                          style={{ cursor: col.key !== 'category' ? 'pointer' : 'default' }}
                          onClick={() => {
                            if (col.key === 'rank' || col.key === 'total' || col.key === 'count' || col.key === 'percentage') {
                              handleSort(col.key);
                            }
                          }}
                        >
                          <div className="flex items-center gap-1">
                            <span>{col.label}</span>
                            {sortConfig.key === col.key && (
                              sortConfig.direction === 'asc'
                                ? <ChevronUp className="w-4 h-4 text-primary-600" />
                                : <ChevronDown className="w-4 h-4 text-primary-600" />
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tableData.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                          No category data available
                        </td>
                      </tr>
                    ) : (
                      tableData.map(cat => {
                        const categoryInfo = CATEGORIES.find(c => c.value === cat._id);
                        const color = categoryInfo?.color || '#6b7280';
                        return (
                          <tr key={cat._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3 text-sm text-gray-500">{cat.rank}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}15` }}>
                                  <div className="w-5 h-5 rounded-lg" style={{ backgroundColor: color }} />
                                </div>
                                <span className="font-medium text-gray-900">{cat._id}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm font-semibold text-gray-900">${cat.total.toFixed(2)}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">{cat.count}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden max-w-xs">
                                  <div
                                    className="h-full rounded-full transition-all duration-700"
                                    style={{
                                      width: `${Math.min(cat.percentage, 100)}%`,
                                      backgroundColor: color,
                                    }}
                                  />
                                </div>
                                <span className="text-sm font-medium text-gray-700 w-16 text-right">{cat.percentage.toFixed(1)}%</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-sm font-semibold text-gray-500"></th>
                      <th className="px-4 py-3 text-sm font-semibold text-gray-900">Total</th>
                      <th className="px-4 py-3 text-sm font-semibold text-gray-900">${total.toFixed(2)}</th>
                      <th className="px-4 py-3 text-sm font-semibold text-gray-900">{stats?.count || 0}</th>
                      <th className="px-4 py-3 text-sm font-semibold text-gray-900">100%</th>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Monthly Trends Table */}
            {stats?.monthlyTotals && stats.monthlyTotals.length > 0 && (
              <div className="mt-6 bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-lg font-semibold text-gray-900">Monthly Trends</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full" role="table">
                    <thead className="bg-gray-50">
                      <tr>
                        {['Month', 'Total Spending', 'Entries', 'Average per Entry'].map(header => (
                          <th key={header} scope="col" className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {stats.monthlyTotals.map((month) => (
                        <tr key={month.month} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{month.label}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-gray-900">${month.total.toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{month.count}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">${(month.total / month.count).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default StatsPage;