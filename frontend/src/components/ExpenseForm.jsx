/**
 * ExpenseForm Component
 * Modal form for creating and editing expenses with validation
 */
import React, { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { CATEGORIES, PAYMENT_METHODS, RECURRING_FREQUENCIES, VALIDATION_LIMITS } from '../utils/constants';

const ExpenseForm = ({ isOpen, onClose, onSubmit, initialData, isLoading }) => {
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash',
    recurring: false,
    recurringFrequency: 'Monthly',
    notes: '',
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Reset form when modal opens/closes or initialData changes
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          title: initialData.title || '',
          amount: initialData.amount?.toString() || '',
          category: initialData.category || 'Food',
          date: initialData.date ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          paymentMethod: initialData.paymentMethod || 'Cash',
          recurring: initialData.recurring || false,
          recurringFrequency: initialData.recurringFrequency || 'Monthly',
          notes: initialData.notes || '',
        });
      } else {
        setFormData({
          title: '',
          amount: '',
          category: 'Food',
          date: new Date().toISOString().split('T')[0],
          paymentMethod: 'Cash',
          recurring: false,
          recurringFrequency: 'Monthly',
          notes: '',
        });
      }
      setErrors({});
      setTouched({});
    }
  }, [isOpen, initialData]);

  /**
   * Validate a single field
   * @param {string} name - Field name
   * @param {string} value - Field value
   * @returns {string|null} Error message or null if valid
   */
  const validateField = (name, value) => {
    switch (name) {
      case 'title':
        if (!value.trim()) return 'Title is required';
        if (value.length > VALIDATION_LIMITS.TITLE_MAX_LENGTH) return `Title must be ${VALIDATION_LIMITS.TITLE_MAX_LENGTH} characters or less`;
        return null;
      case 'amount':
        const numValue = parseFloat(value);
        if (!value) return 'Amount is required';
        if (isNaN(numValue) || numValue < VALIDATION_LIMITS.AMOUNT_MIN) return `Amount must be at least ${VALIDATION_LIMITS.AMOUNT_MIN}`;
        return null;
      case 'category':
        if (!value) return 'Category is required';
        return null;
      case 'date':
        if (!value) return 'Date is required';
        const selectedDate = new Date(value);
        if (isNaN(selectedDate.getTime())) return 'Invalid date';
        return null;
      case 'notes':
        if (value.length > VALIDATION_LIMITS.NOTES_MAX_LENGTH) return `Notes must be ${VALIDATION_LIMITS.NOTES_MAX_LENGTH} characters or less`;
        return null;
      case 'recurringFrequency':
        if (formData.recurring && !value) return 'Frequency is required for recurring expenses';
        return null;
      default:
        return null;
    }
  };

  /**
   * Handle input change
   * @param {Event} e - Change event
   */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;

    setFormData(prev => ({ ...prev, [name]: newValue }));

    // Validate on change if field has been touched
    if (touched[name]) {
      const error = validateField(name, newValue);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  /**
   * Handle field blur (mark as touched and validate)
   * @param {Event} e - Blur event
   */
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  /**
   * Validate all fields
   * @returns {boolean} True if all fields are valid
   */
  const validateAll = () => {
    const newErrors = {};
    let isValid = true;

    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched(Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {}));
    return isValid;
  };

  /**
   * Handle form submission
   * @param {Event} e - Submit event
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateAll()) {
      const submitData = {
        ...formData,
        amount: parseFloat(formData.amount),
        recurring: formData.recurring,
      };
      // Remove recurringFrequency if not recurring
      if (!submitData.recurring) {
        delete submitData.recurringFrequency;
      }
      onSubmit(submitData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl transform transition-all">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 id="modal-title" className="text-xl font-semibold text-gray-900">
              {initialData ? 'Edit Expense' : 'Add Expense'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={VALIDATION_LIMITS.TITLE_MAX_LENGTH}
                placeholder="e.g., Grocery shopping"
                className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                  errors.title && touched.title
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500'
                    : 'border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500'
                }`}
                disabled={isLoading}
                aria-invalid={errors.title && touched.title ? 'true' : 'false'}
                aria-describedby={errors.title && touched.title ? 'title-error' : undefined}
              />
              {errors.title && touched.title && (
                <p id="title-error" className="mt-1 text-sm text-red-600" role="alert">{errors.title}</p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                Amount <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  step="0.01"
                  min={VALIDATION_LIMITS.AMOUNT_MIN}
                  placeholder="0.00"
                  className={`w-full pl-7 pr-4 py-2.5 rounded-lg border transition-colors ${
                    errors.amount && touched.amount
                      ? 'border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500'
                      : 'border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500'
                  }`}
                  disabled={isLoading}
                  aria-invalid={errors.amount && touched.amount ? 'true' : 'false'}
                  aria-describedby={errors.amount && touched.amount ? 'amount-error' : undefined}
                />
              </div>
              {errors.amount && touched.amount && (
                <p id="amount-error" className="mt-1 text-sm text-red-600" role="alert">{errors.amount}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full px-4 py-2.5 rounded-lg border transition-colors appearance-none bg-white ${
                  errors.category && touched.category
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500'
                    : 'border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500'
                }`}
                disabled={isLoading}
                aria-invalid={errors.category && touched.category ? 'true' : 'false'}
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
              {errors.category && touched.category && (
                <p className="mt-1 text-sm text-red-600" role="alert">{errors.category}</p>
              )}
            </div>

            {/* Date */}
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                onBlur={handleBlur}
                max={new Date().toISOString().split('T')[0]}
                className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                  errors.date && touched.date
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500'
                    : 'border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500'
                }`}
                disabled={isLoading}
                aria-invalid={errors.date && touched.date ? 'true' : 'false'}
              />
              {errors.date && touched.date && (
                <p className="mt-1 text-sm text-red-600" role="alert">{errors.date}</p>
              )}
            </div>

            {/* Payment Method */}
            <div>
              <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 mb-1">
                Payment Method
              </label>
              <select
                id="paymentMethod"
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border transition-colors appearance-none bg-white ${
                  'border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500'
                }`}
                disabled={isLoading}
              >
                {PAYMENT_METHODS.map(method => (
                  <option key={method.value} value={method.value}>{method.label}</option>
                ))}
              </select>
            </div>

            {/* Recurring Toggle */}
            <div className="flex items-center justify-between">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="recurring"
                  checked={formData.recurring}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-2 focus:ring-primary-200"
                  disabled={isLoading}
                />
                <span className="ml-2 text-sm font-medium text-gray-700">Recurring Expense</span>
              </label>
            </div>

            {/* Recurring Frequency (conditional) */}
            {formData.recurring && (
              <div>
                <label htmlFor="recurringFrequency" className="block text-sm font-medium text-gray-700 mb-1">
                  Frequency <span className="text-red-500">*</span>
                </label>
                <select
                  id="recurringFrequency"
                  name="recurringFrequency"
                  value={formData.recurringFrequency}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors appearance-none bg-white ${
                    errors.recurringFrequency && touched.recurringFrequency
                      ? 'border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500'
                      : 'border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500'
                  }`}
                  disabled={isLoading}
                  aria-invalid={errors.recurringFrequency && touched.recurringFrequency ? 'true' : 'false'}
                >
                  {RECURRING_FREQUENCIES.map(freq => (
                    <option key={freq.value} value={freq.value}>{freq.label}</option>
                  ))}
                </select>
                {errors.recurringFrequency && touched.recurringFrequency && (
                  <p className="mt-1 text-sm text-red-600" role="alert">{errors.recurringFrequency}</p>
                )}
              </div>
            )}

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={VALIDATION_LIMITS.NOTES_MAX_LENGTH}
                rows={3}
                placeholder="Optional notes..."
                className={`w-full px-4 py-2.5 rounded-lg border transition-colors resize-none ${
                  errors.notes && touched.notes
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500'
                    : 'border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500'
                }`}
                disabled={isLoading}
              />
              {errors.notes && touched.notes && (
                <p className="mt-1 text-sm text-red-600" role="alert">{errors.notes}</p>
              )}
              <p className="mt-1 text-xs text-gray-500 text-right">
                {formData.notes.length}/{VALIDATION_LIMITS.NOTES_MAX_LENGTH}
              </p>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <Save className="w-4 h-4" />
                {initialData ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ExpenseForm;