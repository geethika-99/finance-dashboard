const FinancialRecord = require("../models/FinancialRecord");
const { successResponse, errorResponse } = require("../utils/response");
const { paginate, paginationMeta } = require("../utils/pagination");
const { ROLES } = require("../config/constants");

/**
 * POST /api/records
 * Admin, Analyst — create a record
 */
const createRecord = async (req, res) => {
  try {
    const { amount, type, category, date, description } = req.body;

    const record = await FinancialRecord.create({
      amount,
      type,
      category,
      date: date || new Date(),
      description,
      createdBy: req.user._id,
    });

    await record.populate("createdBy", "name email role");

    return successResponse(res, 201, "Financial record created.", { record });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * GET /api/records
 * All roles — get records with filters, search, pagination
 * Viewer sees full data including description (read-only access)
 */
const getAllRecords = async (req, res) => {
  try {
    const { page, limit, skip } = paginate(req.query);
    const { type, category, startDate, endDate, search } = req.query;

    const filter = {};

    if (type) filter.type = type;
    if (category) filter.category = category;

    // Date range filter
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    // Search in description or category
    if (search) {
      filter.$or = [
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    const [records, total] = await Promise.all([
      FinancialRecord.find(filter)
        .populate("createdBy", "name email")
        .populate("updatedBy", "name email")
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .select("-__v"),
      FinancialRecord.countDocuments(filter),
    ]);

    return successResponse(
      res,
      200,
      "Records fetched successfully.",
      { records },
      paginationMeta(total, page, limit)
    );
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * GET /api/records/:id
 * All roles — get single record
 */
const getRecordById = async (req, res) => {
  try {
    const record = await FinancialRecord.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .select("-__v");

    if (!record) {
      return errorResponse(res, 404, "Record not found.");
    }

    return successResponse(res, 200, "Record fetched.", { record });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * PATCH /api/records/:id
 * Admin, Analyst — update a record
 */
const updateRecord = async (req, res) => {
  try {
    const { amount, type, category, date, description } = req.body;

    const record = await FinancialRecord.findByIdAndUpdate(
      req.params.id,
      {
        ...(amount !== undefined && { amount }),
        ...(type !== undefined && { type }),
        ...(category !== undefined && { category }),
        ...(date !== undefined && { date }),
        ...(description !== undefined && { description }),
        updatedBy: req.user._id,
      },
      { new: true, runValidators: true }
    )
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .select("-__v");

    if (!record) {
      return errorResponse(res, 404, "Record not found.");
    }

    return successResponse(res, 200, "Record updated successfully.", { record });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * DELETE /api/records/:id
 * Admin only — soft delete record
 */
const deleteRecord = async (req, res) => {
  try {
    const record = await FinancialRecord.findByIdAndUpdate(
      req.params.id,
      {
        deletedAt: new Date(),
        deletedBy: req.user._id,
      },
      { new: true }
    );

    if (!record) {
      return errorResponse(res, 404, "Record not found.");
    }

    return successResponse(res, 200, "Record deleted (soft) successfully.");
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

module.exports = {
  createRecord,
  getAllRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
};
