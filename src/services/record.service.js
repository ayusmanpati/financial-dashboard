import mongoose from "mongoose";
import { RecordTypesEnum } from "../constants/app.constants.js";
import { Record } from "../models/record.model.js";
import { ApiError } from "../utils/api-error.js";
import { parsePagination } from "../utils/query.js";

const buildRecordMatch = (query, includeDeleted = false) => {
  const match = {};

  if (!includeDeleted) {
    match.isDeleted = false;
  }

  if (query.type) {
    match.type = query.type;
  }

  if (query.category) {
    match.category = query.category;
  }

  if (query.startDate || query.endDate) {
    match.date = {};
    if (query.startDate) {
      match.date.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      match.date.$lte = new Date(query.endDate);
    }
  }

  if (query.search) {
    match.$text = { $search: query.search };
  }

  return match;
};

const createRecord = async (payload, userId) => {
  return Record.create({
    ...payload,
    createdBy: userId,
  });
};

const getRecords = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const includeDeleted = query.includeDeleted === "true";
  const match = buildRecordMatch(query, includeDeleted);
  const hasTextSearch = Boolean(query.search);

  const findQuery = hasTextSearch
    ? Record.find(match, { score: { $meta: "textScore" } })
    : Record.find(match);

  const sortedQuery = hasTextSearch
    ? findQuery.sort({ score: { $meta: "textScore" }, date: -1, createdAt: -1 })
    : findQuery.sort({ date: -1, createdAt: -1 });

  const [records, total] = await Promise.all([
    sortedQuery
      .populate("createdBy", "name email role")
      .skip(skip)
      .limit(limit),
    Record.countDocuments(match),
  ]);

  return {
    records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getRecordById = async (recordId) => {
  if (!mongoose.Types.ObjectId.isValid(recordId)) {
    throw new ApiError(404, "Record not found.");
  }

  const record = await Record.findOne({
    _id: recordId,
    isDeleted: false,
  }).populate("createdBy", "name email role");

  if (!record) {
    throw new ApiError(404, "Record not found.");
  }

  return record;
};

const updateRecord = async (recordId, payload) => {
  const record = await Record.findOneAndUpdate(
    { _id: recordId, isDeleted: false },
    payload,
    { new: true, runValidators: true },
  ).populate("createdBy", "name email role");

  if (!record) {
    throw new ApiError(404, "Record not found.");
  }

  return record;
};

const deleteRecord = async (recordId) => {
  const record = await Record.findOneAndUpdate(
    { _id: recordId, isDeleted: false },
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
    { new: true },
  );

  if (!record) {
    throw new ApiError(404, "Record not found.");
  }

  return record;
};

const getDashboardSummary = async (query) => {
  const match = buildRecordMatch(query, false);

  const [
    totals,
    categories,
    recent,
    monthlyTrends,
    weeklyTrends,
    topIncomeRecord,
    topExpenseRecord,
  ] = await Promise.all([
    Record.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalIncome: {
            $sum: {
              $cond: [{ $eq: ["$type", RecordTypesEnum.INCOME] }, "$amount", 0],
            },
          },
          totalExpenses: {
            $sum: {
              $cond: [
                { $eq: ["$type", RecordTypesEnum.EXPENSE] },
                "$amount",
                0,
              ],
            },
          },
          totalRecords: { $sum: 1 },
          incomeCount: {
            $sum: {
              $cond: [{ $eq: ["$type", RecordTypesEnum.INCOME] }, 1, 0],
            },
          },
          expenseCount: {
            $sum: {
              $cond: [{ $eq: ["$type", RecordTypesEnum.EXPENSE] }, 1, 0],
            },
          },
          averageRecordAmount: { $avg: "$amount" },
        },
      },
    ]),
    Record.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            category: "$category",
            type: "$type",
          },
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
          averageAmount: { $avg: "$amount" },
        },
      },
      {
        $project: {
          _id: 0,
          category: "$_id.category",
          type: "$_id.type",
          totalAmount: 1,
          count: 1,
          averageAmount: { $round: ["$averageAmount", 2] },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]),
    Record.find(match)
      .sort({ date: -1, createdAt: -1 })
      .limit(5)
      .populate("createdBy", "name email role"),
    Record.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
            type: "$type",
          },
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          type: "$_id.type",
          totalAmount: 1,
          count: 1,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ]),
    Record.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            week: { $isoWeek: "$date" },
            type: "$type",
          },
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          week: "$_id.week",
          type: "$_id.type",
          totalAmount: 1,
          count: 1,
        },
      },
      { $sort: { year: 1, week: 1 } },
    ]),
    Record.findOne({ ...match, type: RecordTypesEnum.INCOME })
      .sort({ amount: -1 })
      .populate("createdBy", "name email role"),
    Record.findOne({ ...match, type: RecordTypesEnum.EXPENSE })
      .sort({ amount: -1 })
      .populate("createdBy", "name email role"),
  ]);

  const summary = totals[0] || {
    totalIncome: 0,
    totalExpenses: 0,
    totalRecords: 0,
    incomeCount: 0,
    expenseCount: 0,
    averageRecordAmount: 0,
  };

  const topCategories = categories.slice(0, 5);

  return {
    totalIncome: summary.totalIncome,
    totalExpenses: summary.totalExpenses,
    netBalance: summary.totalIncome - summary.totalExpenses,
    totalRecords: summary.totalRecords,
    incomeCount: summary.incomeCount,
    expenseCount: summary.expenseCount,
    averageRecordAmount: Number(summary.averageRecordAmount || 0),
    topIncomeRecord,
    topExpenseRecord,
    topCategories,
    categories,
    recent,
    monthlyTrends,
    weeklyTrends,
    trends: {
      monthly: monthlyTrends,
      weekly: weeklyTrends,
    },
  };
};

export {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
  getDashboardSummary,
};
