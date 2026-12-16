/**
 * ExpenseItem Component
 * Displays a single expense as a card with edit/delete actions
 */
import React from 'react';
import { format } from 'date-fns';
import { Edit, Trash2, CreditCard, Banknote, Landmark, Building2, ShoppingBag, HeartPulse, Zap, Utensils, Car, MoreHorizontal } from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants';

/**
 * Get category icon component
 * @param {string} category - Category name
 * @returns {React.ReactNode} Icon component
 */
const getCategoryIcon = (category) => {
  const icons = {
    Food: Utensils,
    Transport: Car,
    Housing: Building2,
    Entertainment: ShoppingBag,
    Utilities: Zap,
    Healthcare: HeartPulse,
    Shopping: ShoppingBag,
    Other: MoreHorizontal,
  };
  const Icon = icons[category] || MoreHorizontal;
  return <Icon className="w-5 h-5" />;
};

/**
 * Get payment method icon component
 * @param {string} method - Payment method name
 * @returns {React.ReactNode} Icon component
 */
const getPaymentMethodIcon = (method) => {
  const icons = {
    'Cash': Banknote,
    'Credit Card': CreditCard,
    'Debit Card': CreditCard,
    'Bank Transfer': Landmark,
    'Other': MoreHorizontal,
  };
  const Icon = icons[method] || MoreHorizontal;
  return <Icon className="w-4 h-4" />;
};

const ExpenseItem = ({ expense, onEdit, onDelete, isDeleting }) => {
  const categoryColor = CATEGORY_COLORS[expense.category] || CATEGORY_COLORS.Other;
  const formattedDate = expense.date ? format(new Date(expense.date), 'MMM d, yyyy') : 'Unknown date';
  const formattedAmount = expense.amount?.toFixed(2) || '0.00';

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow duration-200 group">
      <div className="flex items-start gap-4">
        {/* Category Icon */}
        <div
          className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${categoryColor}15` }}
        >
          <getCategoryIcon category={expense.category} className="w-6 h-6" style={{ color: categoryColor }} />
        </div>

        {/* Expense Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{expense.title}</h3>
              <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <getPaymentMethodIcon method={expense.paymentMethod} style={{ color: '#9ca3af' }} />
                  {expense.paymentMethod}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: categoryColor }} />
                  {expense.category}
                </span>
                {expense.recurring && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
                    Recurring
                  </span>
                )}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-bold text-lg text-gray-900">${formattedAmount}</p>
              <p className="text-xs text-gray-500">{formattedDate}</p>
            </div>
          </div>

          {/* Notes */}
          {expense.notes && (
            <p className="mt-3 text-sm text-gray-600 line-clamp-2">{expense.notes}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col items-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(expense)}
            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            aria-label="Edit expense"
            disabled={isDeleting}
          >
            <Edit className="w-5 h-5" />
          </button>
          <button
            onClick={() => onDelete(expense._id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            aria-label="Delete expense"
            disabled={isDeleting}
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpenseItem;