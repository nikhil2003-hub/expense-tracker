import { useMemo } from 'react';
import { CATEGORIES } from '../utils/constants';
import type { CategorySpending } from '../types';

interface CategorySummaryProps {
  data: CategorySpending[];
  total: number;
}

const CategorySummary = ({ data, total }: CategorySummaryProps) => {
  const categoryData = useMemo(() => {
    if (data.length === 0 || !total) {
      return CATEGORIES.map(category => ({
        ...category,
        total: 0,
        count: 0,
        percentage: 0,
      }));
    }

    return CATEGORIES.map(category => {
      const found = data.find(item => item._id === category.value);
      return {
        ...category,
        total: found?.total || 0,
        count: found?.count || 0,
        percentage: total > 0 ? ((found?.total || 0) / total) * 100 : 0,
      };
    });
  }, [data, total]);

  const sortedCategories = [...categoryData].sort((a, b) => b.total - a.total);
  const displayCategories = total > 0
    ? sortedCategories.filter(category => category.total > 0)
    : sortedCategories;

  if (total === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Category Breakdown</h3>
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0119 7v12a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-gray-500">No spending data yet</p>
          <p className="text-sm text-gray-400 mt-1">Add expenses to see category breakdown</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Category Breakdown</h3>
        <span className="text-sm text-gray-500">${total.toFixed(2)} total</span>
      </div>

      <div className="space-y-4">
        {displayCategories.map(category => (
          <div key={category.value} className="group">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${category.color}15` }}
                >
                  <div className="w-5 h-5 rounded-lg" style={{ backgroundColor: category.color }} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{category.label}</p>
                  <p className="text-xs text-gray-500">{category.count} expense{category.count !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">${category.total.toFixed(2)}</p>
                <p className="text-xs text-gray-500">{category.percentage.toFixed(1)}%</p>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${Math.min(category.percentage, 100)}%`,
                  backgroundColor: category.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {displayCategories.length < CATEGORIES.length && (
        <details className="mt-4 group">
          <summary className="flex items-center justify-between cursor-pointer text-sm text-gray-500 hover:text-gray-700">
            <span>Show all categories ({CATEGORIES.length - displayCategories.length} with $0)</span>
            <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="mt-3 space-y-3 border-t border-gray-100 pt-3">
            {sortedCategories.filter(category => category.total === 0).map(category => (
              <div key={category.value} className="flex items-center justify-between text-gray-400">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-50">
                    <div className="w-5 h-5 rounded-lg" style={{ backgroundColor: category.color, opacity: 0.3 }} />
                  </div>
                  <span className="text-sm">{category.label}</span>
                </div>
                <span className="text-sm">$0.00</span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
};

export default CategorySummary;
