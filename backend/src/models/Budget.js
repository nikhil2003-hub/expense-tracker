/**
 * Monthly category budget model
 */
const mongoose = require('mongoose');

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

const budgetSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: VALID_CATEGORIES,
        message: 'Category must be one of: {VALUE} is not valid'
      },
      unique: true
    },
    monthlyLimit: {
      type: Number,
      required: [true, 'Monthly limit is required'],
      min: [0.01, 'Monthly limit must be greater than 0'],
      validate: {
        validator: value => Number.isFinite(value) && value > 0,
        message: 'Monthly limit must be a valid positive number'
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Budget', budgetSchema);
