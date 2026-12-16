/**
 * Expense Mongoose Model
 * Defines the schema for expense tracking with validation
 */
const mongoose = require('mongoose');

/**
 * Valid expense categories
 * @type {string[]}
 */
const VALID_CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Entertainment',
  'Utilities',
  'Healthcare',
  'Shopping',
  'Other'
];

/**
 * Valid payment methods
 * @type {string[]}
 */
const VALID_PAYMENT_METHODS = [
  'Cash',
  'Credit Card',
  'Debit Card',
  'Bank Transfer',
  'Other'
];

/**
 * Valid recurring frequencies
 * @type {string[]}
 */
const VALID_FREQUENCIES = [
  'Weekly',
  'Monthly',
  'Yearly'
];

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
      trim: true
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
      validate: {
        validator: function(v) {
          return v > 0 && Number.isFinite(v);
        },
        message: 'Amount must be a valid positive number'
      }
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: VALID_CATEGORIES,
        message: 'Category must be one of: {VALUE} is not valid'
      }
    },
    date: {
      type: Date,
      default: Date.now,
      validate: {
        validator: function(v) {
          return v instanceof Date && !isNaN(v.getTime());
        },
        message: 'Date must be a valid date'
      }
    },
    paymentMethod: {
      type: String,
      enum: {
        values: VALID_PAYMENT_METHODS,
        message: 'Payment method must be one of: {VALUE} is not valid'
      },
      default: 'Cash'
    },
    recurring: {
      type: Boolean,
      default: false
    },
    recurringFrequency: {
      type: String,
      enum: {
        values: VALID_FREQUENCIES,
        message: 'Recurring frequency must be one of: {VALUE} is not valid'
      },
      validate: {
        validator: function(v) {
          // Only validate if recurring is true
          if (this.recurring && !v) {
            return false;
          }
          return true;
        },
        message: 'Recurring frequency is required when recurring is enabled'
      }
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for query performance
expenseSchema.index({ date: -1 });
expenseSchema.index({ category: 1 });
expenseSchema.index({ recurring: 1 });

// Virtual for formatted amount
expenseSchema.virtual('formattedAmount').get(function() {
  return this.amount.toFixed(2);
});

// Static method to get valid categories
expenseSchema.statics.getCategories = function() {
  return VALID_CATEGORIES;
};

// Static method to get valid payment methods
expenseSchema.statics.getPaymentMethods = function() {
  return VALID_PAYMENT_METHODS;
};

// Static method to get valid frequencies
expenseSchema.statics.getFrequencies = function() {
  return VALID_FREQUENCIES;
};

/**
 * Expense Model
 * @type {mongoose.Model}
 */
const Expense = mongoose.model('Expense', expenseSchema);

module.exports = Expense;