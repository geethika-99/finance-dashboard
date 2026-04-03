const User = require("../models/User");
const { signToken } = require("../middleware/auth");
const { successResponse, errorResponse } = require("../utils/response");

/**
 * POST /api/auth/register
 * Public
 */
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 400, "Email is already registered.");
    }

    const user = await User.create({ name, email, password, role });
    const token = signToken(user._id);

    return successResponse(res, 201, "Registration successful.", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * POST /api/auth/login
 * Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return errorResponse(res, 401, "Invalid email or password.");
    }

    if (user.status === "inactive") {
      return errorResponse(res, 401, "Your account is deactivated. Contact an admin.");
    }

    const token = signToken(user._id);

    return successResponse(res, 200, "Login successful.", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

/**
 * GET /api/auth/me
 * Private
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    return successResponse(res, 200, "Profile fetched.", { user });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

module.exports = { register, login, getMe };
