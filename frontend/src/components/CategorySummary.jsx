/**
 * CategorySummary Component
 * Displays progress bars for each category showing spending breakdown
 */
import React, { useMemo } from 'react';
import { CATEGORIES } from '../utils/constants';

const CategorySummary = ({ data, total }) => {
  const categoryData = useMemo(() => {
    if (!data || data.length === 0 || !total) {
      return CATEGORIES.map(cat => ({
        ...cat,
        total: 0,
        count: 0,
        percentage: 0,
      }));
    }

    return CATEGORIES.map(cat => {
      const found = data.find(d => d._id === cat.value);
      return {
        ...cat,
        total: found?.total || 0,
        count: found?.count || 0,
        percentage: total > 0 ? ((found?.total || 0) / total) * 100 : 0,
      };
    });
  }, [data, total]);

  // Sort by total spending (highest first)
  const sortedCategories = [...categoryData].sort((a, b) => b.total - a.total);

  // Only show categories with spending > 0, or all if total is 0
  const displayCategories = total > 0
    ? sortedCategories.filter(cat => cat.total > 0)
    : sortedCategories;

  if (total === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Category Breakdown</h3>
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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
        {displayCategories.map((cat, index) => (
          <div key={cat.value} className="group">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${cat.color}15` }}
                >
                  <div className="w-5 h-5 rounded-lg" style={{ backgroundColor: cat.color }} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{cat.label}</p>
                  <p className="text-xs text-gray-500">{cat.count} expense{cat.count !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">${cat.total.toFixed(2)}</p>
                <p className="text-xs text-gray-500">{cat.percentage.toFixed(1)}%</p>
              </div>
            </div>
            {/* Progress Bar */}
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${Math.min(cat.percentage, 100)}%`,
                  backgroundColor: cat.color,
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
            {sortedCategories.filter(cat => cat.total === 0).map(cat => (
              <div key={cat.value} className="flex items-center justify-between text-gray-400">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-50">
                    <div className="w-5 h-5 rounded-lg" style={{ backgroundColor: cat.color, opacity: 0.3 }} />
                  </div>
                  <span className="text-sm">{cat.label}</span>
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