/**
 * Budget controller
 * Manages monthly category limits and current-month spending.
 */
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');

const getBudgets = async (req, res, next) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const [budgets, spending] = await Promise.all([
      Budget.find().sort({ category: 1 }),
      Expense.aggregate([
        { $match: { date: { $gte: monthStart, $lt: nextMonthStart } } },
        { $group: { _id: '$category', spent: { $sum: '$amount' } } }
      ])
    ]);

    const spendingByCategory = new Map(
      spending.map(item => [item._id, item.spent])
    );

    res.json({
      success: true,
      data: budgets.map(budget => ({
        ...budget.toObject(),
        spentThisMonth: spendingByCategory.get(budget.category) || 0
      }))
    });
  } catch (error) {
    next(error);
  }
};

const saveBudget = async (req, res, next) => {
  const monthlyLimit = Number(req.body.monthlyLimit);
  if (!Number.isFinite(monthlyLimit) || monthlyLimit <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Monthly limit must be a valid positive number'
    });
  }

  try {
    const budget = await Budget.findOneAndUpdate(
      { category: req.params.category },
      { category: req.params.category, monthlyLimit },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.json({
      success: true,
      data: budget,
      message: 'Monthly budget saved successfully'
    });
  } catch (error) {
    next(error);
  }
};

const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({ category: req.params.category });
    if (!budget) {
      return res.status(404).json({
        success: false,
        error: 'Budget not found'
      });
    }

    res.json({
      success: true,
      message: 'Monthly budget removed successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBudgets, saveBudget, deleteBudget };
