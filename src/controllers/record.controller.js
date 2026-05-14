import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import {
  createRecord,
  deleteRecord,
  getRecordById,
  getRecords,
  updateRecord,
} from "../services/record.service.js";

const createFinancialRecord = asyncHandler(async (req, res) => {
  const record = await createRecord(req.body, req.user._id);
  return res
    .status(201)
    .json(new ApiResponse(201, { record }, "Record created successfully."));
});

const listFinancialRecords = asyncHandler(async (req, res) => {
  const result = await getRecords(req.query);
  return res
    .status(200)
    .json(new ApiResponse(200, result, "Records fetched successfully."));
});

const getFinancialRecord = asyncHandler(async (req, res) => {
  const record = await getRecordById(req.params.id);
  return res
    .status(200)
    .json(new ApiResponse(200, { record }, "Record fetched successfully."));
});

const editFinancialRecord = asyncHandler(async (req, res) => {
  const record = await updateRecord(req.params.id, req.body);
  return res
    .status(200)
    .json(new ApiResponse(200, { record }, "Record updated successfully."));
});

const removeFinancialRecord = asyncHandler(async (req, res) => {
  await deleteRecord(req.params.id);
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Record deleted successfully."));
});

export {
  createFinancialRecord,
  listFinancialRecords,
  getFinancialRecord,
  editFinancialRecord,
  removeFinancialRecord,
};
