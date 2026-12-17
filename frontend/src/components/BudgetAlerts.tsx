import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Save, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../utils/constants';
import type { Category } from '../utils/constants';
import type { Budget } from '../types';

interface BudgetAlertsProps {
  budgets: Budget[];
  onSave: (category: Category, monthlyLimit: number) => Promise<void>;
  onDelete: (category: Category) => Promise<void>;
}

const BudgetAlerts = ({ budgets, onSave, onDelete }: BudgetAlertsProps) => {
  const [limits, setLimits] = useState<Partial<Record<Category, string>>>({});
  const [savingCategory, setSavingCategory] = useState<Category | null>(null);
  const budgetByCategory = useMemo(
    () => new Map(budgets.map(budget => [budget.category, budget])),
    [budgets]
  );

  useEffect(() => {
    setLimits(Object.fromEntries(
      budgets.map(budget => [budget.category, String(budget.monthlyLimit)])
    ));
  }, [budgets]);

  const handleSave = async (category: Category) => {
    setSavingCategory(category);
    try {
      await onSave(category, Number(limits[category]));
    } finally {
      setSavingCategory(null);
    }
  };

  const handleDelete = async (category: Category) => {
    setSavingCategory(category);
    try {
      await onDelete(category);
    } finally {
      setSavingCategory(null);
    }
  };

  const alerts = budgets.filter(budget => budget.spentThisMonth > budget.monthlyLimit);

  return (
    <section className="mt-6 bg-white rounded-2xl border border-gray-100 p-6" aria-labelledby="budget-alerts-title">
      <div className="mb-5">
        <h2 id="budget-alerts-title" className="text-lg font-semibold text-gray-900">Monthly category budgets</h2>
        <p className="mt-1 text-sm text-gray-500">Set a spending limit for each category. Alerts appear when this month’s spending exceeds it.</p>
      </div>

      {alerts.length > 0 && (
        <div className="mb-5 space-y-2" role="status" aria-live="polite">
          {alerts.map(budget => (
            <div key={budget.category} className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
              <p className="text-sm">
                <span className="font-semibold">{budget.category} is over budget.</span>{' '}
                Spent ${budget.spentThisMonth.toFixed(2)} of ${budget.monthlyLimit.toFixed(2)} this month.
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map(category => {
          const budget = budgetByCategory.get(category.value);
          const value = limits[category.value] || '';
          const isSaving = savingCategory === category.value;

          return (
            <div key={category.value} className="rounded-xl border border-gray-100 p-3">
              <label htmlFor={`budget-${category.value}`} className="mb-2 block text-sm font-medium text-gray-700">
                {category.label}
              </label>
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <span className="absolute left-3 top-2 text-sm text-gray-400">$</span>
                  <input
                    id={`budget-${category.value}`}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={value}
                    onChange={event => setLimits(current => ({ ...current, [category.value]: event.target.value }))}
                    placeholder="Monthly limit"
                    className="w-full rounded-lg border border-gray-200 py-2 pl-7 pr-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                    aria-label={`${category.label} monthly limit`}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleSave(category.value)}
                  disabled={isSaving || !Number.isFinite(Number(value)) || Number(value) <= 0}
                  className="rounded-lg bg-primary-600 px-3 text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={`Save ${category.label} budget`}
                  title="Save budget"
                >
                  <Save className="h-4 w-4" />
                </button>
                {budget && (
                  <button
                    type="button"
                    onClick={() => handleDelete(category.value)}
                    disabled={isSaving}
                    className="rounded-lg border border-gray-200 px-3 text-gray-500 transition-colors hover:bg-gray-50 disabled:opacity-50"
                    aria-label={`Remove ${category.label} budget`}
                    title="Remove budget"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              {budget && (
                <p className="mt-2 text-xs text-gray-500">
                  ${budget.spentThisMonth.toFixed(2)} spent this month
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default BudgetAlerts;
