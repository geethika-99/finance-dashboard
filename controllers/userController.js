const User = require("../models/User");
const { successResponse, errorResponse } = require("../utils/response");
const { paginate, paginationMeta } = require("../utils/pagination");

/**
 * GET /api/users
 * Admin only — list all users with search + pagination
 */
const getAllUsers = async (req, res) => {
  try {
    const { page, limit, skip } = paginate(req.query);
    const { search, role, status } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).select("-__v").sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    return successResponse(res, 200, "Users fetched successfully.", { users }, paginationMeta(total, page, limit));
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * GET /api/users/:id
 * Admin only — get single user
 */
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-__v");
    if (!user) {
      return errorResponse(res, 404, "User not found.");
    }
    return successResponse(res, 200, "User fetched.", { user });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * PATCH /api/users/:id
 * Admin only — update role/status/name
 */
const updateUser = async (req, res) => {
  try {
    const { name, role, status } = req.body;

    // Prevent admin from deactivating themselves
    if (req.params.id === req.user._id.toString() && status === "inactive") {
      return errorResponse(res, 400, "You cannot deactivate your own account.");
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, role, status },
      { new: true, runValidators: true }
    ).select("-__v");

    if (!user) {
      return errorResponse(res, 404, "User not found.");
    }

    return successResponse(res, 200, "User updated successfully.", { user });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * DELETE /api/users/:id
 * Admin only — soft delete user
 */
const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return errorResponse(res, 400, "You cannot delete your own account.");
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { deletedAt: new Date(), status: "inactive" },
      { new: true }
    );

    if (!user) {
      return errorResponse(res, 404, "User not found.");
    }

    return successResponse(res, 200, "User deleted (soft) successfully.");
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
