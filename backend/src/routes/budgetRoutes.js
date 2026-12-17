/**
 * Routes for monthly category budgets.
 */
const express = require('express');
const { getBudgets, saveBudget, deleteBudget } = require('../controllers/budgetController');
const { catchAsync } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/', catchAsync(getBudgets));
router.put('/:category', catchAsync(saveBudget));
router.delete('/:category', catchAsync(deleteBudget));

module.exports = router;
