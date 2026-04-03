const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { errorResponse } = require("../utils/response");

/**
 * Protect routes - verify JWT token
 */
const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return errorResponse(res, 401, "Access denied. No token provided.");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("+role +status");
    if (!user) {
      return errorResponse(res, 401, "The user belonging to this token no longer exists.");
    }

    if (user.status === "inactive") {
      return errorResponse(res, 401, "Your account has been deactivated. Contact admin.");
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError") {
      return errorResponse(res, 401, "Invalid token. Please log in again.");
    }
    if (err.name === "TokenExpiredError") {
      return errorResponse(res, 401, "Token has expired. Please log in again.");
    }
    return errorResponse(res, 500, "Authentication error.");
  }
};

/**
 * Sign a JWT token
 */
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

module.exports = { protect, signToken };
