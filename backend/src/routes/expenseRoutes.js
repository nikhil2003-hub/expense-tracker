/**
 * Expense Routes
 * Defines all API endpoints for expense management
 */
const express = require('express');
const {
  getAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getStats,
  getCategories
} = require('../controllers/expenseController');
const { catchAsync } = require('../middleware/errorHandler');

const router = express.Router();

// GET /api/expenses - Get all expenses with filtering and sorting
router.get('/', catchAsync(getAllExpenses));

// GET /api/expenses/stats - Get statistics
router.get('/stats', catchAsync(getStats));

// GET /api/expenses/categories - Get expenses grouped by category
router.get('/categories', catchAsync(getCategories));

// GET /api/expenses/:id - Get single expense
router.get('/:id', catchAsync(getExpenseById));

// POST /api/expenses - Create new expense
router.post('/', catchAsync(createExpense));

// PUT /api/expenses/:id - Update expense
router.put('/:id', catchAsync(updateExpense));

// DELETE /api/expenses/:id - Delete expense
router.delete('/:id', catchAsync(deleteExpense));

module.exports = router;