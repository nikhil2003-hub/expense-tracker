/**
 * Expense Controller
 * Handles all expense-related CRUD operations and statistics
 */
const Expense = require('../models/Expense');

/**
 * Build filter query from request parameters
 * @param {Object} query - Request query parameters
 * @returns {Object} MongoDB filter object
 */
const buildFilterQuery = (query) => {
  const filter = {};

  if (query.category) {
    filter.category = query.category;
  }

  if (query.paymentMethod) {
    filter.paymentMethod = query.paymentMethod;
  }

  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) {
      filter.date.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      filter.date.$lte = new Date(query.endDate);
    }
  }

  return filter;
};

/**
 * Build sort options from request parameters
 * @param {Object} query - Request query parameters
 * @returns {Object} MongoDB sort object
 */
const buildSortOptions = (query) => {
  const sortBy = query.sortBy || 'date';
  const order = query.order === 'asc' ? 1 : -1;

  const validSortFields = ['date', 'amount', 'title', 'category'];
  const field = validSortFields.includes(sortBy) ? sortBy : 'date';

  return { [field]: order };
};

/**
 * GET /api/expenses
 * Get all expenses with optional filtering and sorting
 */
const getAllExpenses = async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query);
    const sort = buildSortOptions(req.query);

    const expenses = await Expense.find(filter).sort(sort);

    res.json({
      success: true,
      data: expenses,
      count: expenses.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/expenses/:id
 * Get a single expense by ID
 */
const getExpenseById = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        error: 'Expense not found'
      });
    }

    res.json({
      success: true,
      data: expense
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid expense ID format'
      });
    }
    next(error);
  }
};

/**
 * POST /api/expenses
 * Create a new expense
 */
const createExpense = async (req, res, next) => {
  try {
    const expense = new Expense(req.body);
    await expense.save();

    res.status(201).json({
      success: true,
      data: expense,
      message: 'Expense created successfully'
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        error: messages.join(', ')
      });
    }
    next(error);
  }
};

/**
 * PUT /api/expenses/:id
 * Update an existing expense
 */
const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        error: 'Expense not found'
      });
    }

    res.json({
      success: true,
      data: expense,
      message: 'Expense updated successfully'
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        error: messages.join(', ')
      });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid expense ID format'
      });
    }
    next(error);
  }
};

/**
 * DELETE /api/expenses/:id
 * Delete an expense
 */
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        error: 'Expense not found'
      });
    }

    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid expense ID format'
      });
    }
    next(error);
  }
};

/**
 * GET /api/expenses/stats
 * Get expense statistics (total, category totals, monthly totals)
 */
const getStats = async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query);

    // Total spending
    const totalResult = await Expense.aggregate([
      { $match: filter },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);
    const total = totalResult[0]?.total || 0;
    const count = totalResult[0]?.count || 0;

    // Category breakdown
    const categoryTotals = await Expense.aggregate([
      { $match: filter },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);

    // Monthly trends (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyFilter = { ...filter, date: { $gte: twelveMonthsAgo } };

    const monthlyTotals = await Expense.aggregate([
      { $match: monthlyFilter },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format monthly data for charts
    const monthlyData = monthlyTotals.map(item => ({
      month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
      label: new Date(item._id.year, item._id.month - 1).toLocaleString('default', { month: 'short', year: 'numeric' }),
      total: item.total,
      count: item.count
    }));

    // Calculate averages
    const averagePerExpense = count > 0 ? total / count : 0;
    const averagePerMonth = monthlyData.length > 0
      ? monthlyData.reduce((sum, m) => sum + m.total, 0) / monthlyData.length
      : 0;

    res.json({
      success: true,
      data: {
        total,
        count,
        averagePerExpense: Number(averagePerExpense.toFixed(2)),
        averagePerMonth: Number(averagePerMonth.toFixed(2)),
        categoryTotals,
        monthlyTotals: monthlyData
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/expenses/categories
 * Get expenses grouped by category
 */
const getCategories = async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query);

    const categories = await Expense.aggregate([
      { $match: filter },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);

    // Add percentage to each category
    const total = categories.reduce((sum, cat) => sum + cat.total, 0);
    const categoriesWithPercentage = categories.map(cat => ({
      ...cat,
      percentage: total > 0 ? Number(((cat.total / total) * 100).toFixed(1)) : 0
    }));

    res.json({
      success: true,
      data: categoriesWithPercentage
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getStats,
  getCategories
};