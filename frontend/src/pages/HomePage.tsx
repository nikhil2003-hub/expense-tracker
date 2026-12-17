/**
 * HomePage Component
 * Main dashboard with stats cards, charts, category summary, and expense list
 */
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, TrendingUp, Calendar, CreditCard, AlertCircle } from 'lucide-react';
import expenseService from '../services/expenseService';
import BudgetChart from '../components/BudgetChart';
import CategorySummary from '../components/CategorySummary';
import ExpenseList from '../components/ExpenseList';
import ExpenseForm from '../components/ExpenseForm';
import BudgetAlerts from '../components/BudgetAlerts';
import budgetService from '../services/budgetService';
import type { Category } from '../utils/constants';
import type {
  Budget,
  Expense,
  ExpenseFilters,
  ExpenseInput,
  ExpenseSortField,
  ExpenseStats,
  SortOrder,
  CategorySpending,
} from '../types';
import { getErrorMessage } from '../types';

const HomePage = () => {
  // State
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [stats, setStats] = useState<ExpenseStats | null>(null);
  const [categories, setCategories] = useState<CategorySpending[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [filters, setFilters] = useState<ExpenseFilters>({
    category: '',
    paymentMethod: '',
    startDate: '',
    endDate: '',
  });
  const [sortBy, setSortBy] = useState<ExpenseSortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  /**
   * Fetch all data
   */
  const fetchData = useCallback(async (): Promise<void> => {
    try {
      setError(null);
      const [expensesData, statsData, categoriesData, budgetsData] = await Promise.all([
        expenseService.getAll(filters),
        expenseService.getStats(filters),
        expenseService.getCategories(filters),
        budgetService.getAll(),
      ]);
      setExpenses(expensesData);
      setStats(statsData);
      setCategories(categoriesData);
      setBudgets(budgetsData);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to load data'));
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  // Initial load and refetch when filters change
  useEffect(() => {
    setIsLoading(true);
    fetchData();
  }, [fetchData]);

  /**
   * Handle form submission (create or update)
   */
  const handleSubmit = async (expenseData: ExpenseInput): Promise<void> => {
    setIsSubmitting(true);
    try {
      if (editingExpense) {
        await expenseService.update(editingExpense._id, expenseData);
      } else {
        await expenseService.create(expenseData);
      }
      setFormOpen(false);
      setEditingExpense(null);
      fetchData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to save expense'));
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle edit expense
   */
  const handleEdit = (expense: Expense): void => {
    setEditingExpense(expense);
    setFormOpen(true);
  };

  /**
   * Handle delete expense
   */
  const handleDelete = async (id: string): Promise<void> => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    try {
      await expenseService.delete(id);
      fetchData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete expense'));
    }
  };

  const handleBudgetSave = async (category: Category, monthlyLimit: number): Promise<void> => {
    try {
      await budgetService.save(category, monthlyLimit);
      await fetchData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to save monthly budget'));
    }
  };

  const handleBudgetDelete = async (category: Category): Promise<void> => {
    try {
      await budgetService.remove(category);
      await fetchData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to remove monthly budget'));
    }
  };

  /**
   * Handle filter changes
   */
  const handleFiltersChange = (newFilters: ExpenseFilters): void => {
    setFilters(newFilters);
  };

  /**
   * Handle sort changes
   */
  const handleSortChange = (changes: Partial<{ sortBy: ExpenseSortField; sortOrder: SortOrder }>): void => {
    const { sortBy: newSortBy, sortOrder: newSortOrder } = changes;
    if (newSortBy !== undefined) setSortBy(newSortBy);
    if (newSortOrder !== undefined) setSortOrder(newSortOrder);
  };

  /**
   * Clear error
   */
  const clearError = () => setError(null);

  // Stats cards data
  const statCards = [
    {
      title: 'Total Spending',
      value: stats ? `$${stats.total.toFixed(2)}` : '$0.00',
      icon: CreditCard,
      color: 'bg-primary-500',
      bgColor: 'bg-primary-50',
    },
    {
      title: 'This Month',
      value: stats && stats.monthlyTotals.length > 0
        ? `$${stats.monthlyTotals[stats.monthlyTotals.length - 1].total.toFixed(2)}`
        : '$0.00',
      icon: Calendar,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Total Entries',
      value: stats ? stats.count.toString() : '0',
      icon: TrendingUp,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Avg per Expense',
      value: stats ? `$${stats.averagePerExpense.toFixed(2)}` : '$0.00',
      icon: CreditCard,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Expense Tracker</h1>
                <p className="text-xs text-gray-500">Track your spending, visualize your habits</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/stats"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors hidden sm:block"
              >
                View Statistics
              </Link>
              <button
                onClick={() => setFormOpen(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Expense</span>
              </button>
            </div>
          </div>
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

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-xl`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <BudgetChart
          monthlyData={stats?.monthlyTotals || []}
          categoryData={categories}
        />

        <BudgetAlerts
          budgets={budgets}
          onSave={handleBudgetSave}
          onDelete={handleBudgetDelete}
        />

        {/* Category Summary + Expense List */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Category Summary Sidebar */}
          <div className="lg:col-span-1">
            <CategorySummary data={categories} total={stats?.total || 0} />
          </div>

          {/* Expense List */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Recent Expenses</h2>
              <button
                onClick={() => setFormOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
            <ExpenseList
              expenses={expenses}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isLoading={isLoading}
              filters={filters}
              onFiltersChange={handleFiltersChange}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleSortChange}
            />
          </div>
        </div>
      </main>

      {/* Add/Edit Expense Modal */}
      <ExpenseForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleSubmit}
        initialData={editingExpense}
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default HomePage;