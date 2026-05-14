import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { getDashboardSummary } from "../services/record.service.js";

const getSummary = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.query);

  return res
    .status(200)
    .json(
      new ApiResponse(200, summary, "Dashboard summary fetched successfully."),
    );
});

const getCategories = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.query);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        categories: summary.categories,
        topCategories: summary.topCategories,
      },
      "Category analytics fetched successfully.",
    ),
  );
});

const getTrends = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.query);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        monthlyTrends: summary.monthlyTrends,
        weeklyTrends: summary.weeklyTrends,
        trends: summary.trends,
      },
      "Trends fetched successfully.",
    ),
  );
});

const getRecent = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.query);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        recent: summary.recent,
        topIncomeRecord: summary.topIncomeRecord,
        topExpenseRecord: summary.topExpenseRecord,
      },
      "Recent records fetched successfully.",
    ),
  );
});

const getInsights = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.query);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalRecords: summary.totalRecords,
        incomeCount: summary.incomeCount,
        expenseCount: summary.expenseCount,
        averageRecordAmount: summary.averageRecordAmount,
        topIncomeRecord: summary.topIncomeRecord,
        topExpenseRecord: summary.topExpenseRecord,
        topCategories: summary.topCategories,
      },
      "Dashboard insights fetched successfully.",
    ),
  );
});

export { getSummary, getCategories, getTrends, getRecent, getInsights };
