const express = require("express");
const router = express.Router();

const {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getRecentTransactions,
  getTopCategories,
} = require("../controllers/dashboardController");

const { protect } = require("../middleware/auth");
const { allRoles, analystAndAbove } = require("../middleware/rbac");

// All dashboard routes require authentication
router.use(protect);

/**
 * GET /api/dashboard/summary
 * All roles — total income, expenses, net balance
 */
router.get("/summary", allRoles, getSummary);

/**
 * GET /api/dashboard/recent-transactions
 * All roles — latest N transactions
 */
router.get("/recent-transactions", allRoles, getRecentTransactions);

/**
 * GET /api/dashboard/category-totals
 * Analyst + Admin — detailed category breakdown
 */
router.get("/category-totals", analystAndAbove, getCategoryTotals);

/**
 * GET /api/dashboard/monthly-trends
 * Analyst + Admin — monthly income vs expense
 */
router.get("/monthly-trends", analystAndAbove, getMonthlyTrends);

/**
 * GET /api/dashboard/top-categories
 * Analyst + Admin — top spending/earning categories
 */
router.get("/top-categories", analystAndAbove, getTopCategories);

module.exports = router;
