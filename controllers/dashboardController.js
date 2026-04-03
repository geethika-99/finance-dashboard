const FinancialRecord = require("../models/FinancialRecord");
const { successResponse, errorResponse } = require("../utils/response");

/**
 * GET /api/dashboard/summary
 * All roles — total income, expenses, net balance
 */
const getSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) dateFilter.date.$gte = new Date(startDate);
      if (endDate) dateFilter.date.$lte = new Date(endDate);
    }

    const result = await FinancialRecord.aggregate([
      { $match: { deletedAt: null, ...dateFilter } },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    result.forEach((r) => {
      if (r._id === "income") {
        totalIncome = r.total;
        incomeCount = r.count;
      } else if (r._id === "expense") {
        totalExpenses = r.total;
        expenseCount = r.count;
      }
    });

    const netBalance = totalIncome - totalExpenses;

    return successResponse(res, 200, "Summary fetched.", {
      summary: {
        totalIncome: parseFloat(totalIncome.toFixed(2)),
        totalExpenses: parseFloat(totalExpenses.toFixed(2)),
        netBalance: parseFloat(netBalance.toFixed(2)),
        incomeCount,
        expenseCount,
        totalTransactions: incomeCount + expenseCount,
        savingsRate:
          totalIncome > 0
            ? parseFloat(((netBalance / totalIncome) * 100).toFixed(2))
            : 0,
      },
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * GET /api/dashboard/category-totals
 * Analyst, Admin — breakdown by category
 */
const getCategoryTotals = async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;

    const matchStage = { deletedAt: null };
    if (type) matchStage.type = type;
    if (startDate || endDate) {
      matchStage.date = {};
      if (startDate) matchStage.date.$gte = new Date(startDate);
      if (endDate) matchStage.date.$lte = new Date(endDate);
    }

    const result = await FinancialRecord.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { category: "$category", type: "$type" },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
          avgAmount: { $avg: "$amount" },
        },
      },
      {
        $group: {
          _id: "$_id.category",
          breakdown: {
            $push: {
              type: "$_id.type",
              total: { $round: ["$total", 2] },
              count: "$count",
              avgAmount: { $round: ["$avgAmount", 2] },
            },
          },
          categoryTotal: { $sum: "$total" },
        },
      },
      { $sort: { categoryTotal: -1 } },
      {
        $project: {
          _id: 0,
          category: "$_id",
          breakdown: 1,
          categoryTotal: { $round: ["$categoryTotal", 2] },
        },
      },
    ]);

    return successResponse(res, 200, "Category totals fetched.", {
      categoryTotals: result,
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * GET /api/dashboard/monthly-trends
 * Analyst, Admin — income vs expense per month
 */
const getMonthlyTrends = async (req, res) => {
  try {
    const { year } = req.query;
    const targetYear = parseInt(year) || new Date().getFullYear();

    const result = await FinancialRecord.aggregate([
      {
        $match: {
          deletedAt: null,
          date: {
            $gte: new Date(`${targetYear}-01-01`),
            $lte: new Date(`${targetYear}-12-31T23:59:59`),
          },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$date" },
            type: "$type",
          },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.month",
          data: {
            $push: {
              type: "$_id.type",
              total: { $round: ["$total", 2] },
              count: "$count",
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Format into a full 12-month array
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];

    const trends = monthNames.map((month, idx) => {
      const monthNum = idx + 1;
      const found = result.find((r) => r._id === monthNum);
      const income = found?.data.find((d) => d.type === "income");
      const expense = found?.data.find((d) => d.type === "expense");

      return {
        month,
        monthNumber: monthNum,
        income: income?.total || 0,
        incomeCount: income?.count || 0,
        expense: expense?.total || 0,
        expenseCount: expense?.count || 0,
        net: parseFloat(((income?.total || 0) - (expense?.total || 0)).toFixed(2)),
      };
    });

    const yearTotals = trends.reduce(
      (acc, m) => {
        acc.income += m.income;
        acc.expense += m.expense;
        return acc;
      },
      { income: 0, expense: 0 }
    );

    return successResponse(res, 200, "Monthly trends fetched.", {
      year: targetYear,
      yearTotals: {
        income: parseFloat(yearTotals.income.toFixed(2)),
        expense: parseFloat(yearTotals.expense.toFixed(2)),
        net: parseFloat((yearTotals.income - yearTotals.expense).toFixed(2)),
      },
      trends,
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * GET /api/dashboard/recent-transactions
 * All roles — last N transactions
 */
const getRecentTransactions = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);

    const records = await FinancialRecord.find()
      .sort({ date: -1 })
      .limit(limit)
      .populate("createdBy", "name email")
      .select("-__v -deletedAt -deletedBy");

    return successResponse(res, 200, "Recent transactions fetched.", {
      count: records.length,
      records,
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * GET /api/dashboard/top-categories
 * Analyst, Admin — top spending/earning categories
 */
const getTopCategories = async (req, res) => {
  try {
    const { type = "expense", limit: queryLimit = 5 } = req.query;
    const limit = Math.min(parseInt(queryLimit), 10);

    const result = await FinancialRecord.aggregate([
      { $match: { deletedAt: null, type } },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          category: "$_id",
          total: { $round: ["$total", 2] },
          count: 1,
        },
      },
    ]);

    return successResponse(res, 200, `Top ${type} categories fetched.`, {
      type,
      topCategories: result,
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

module.exports = {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getRecentTransactions,
  getTopCategories,
};
