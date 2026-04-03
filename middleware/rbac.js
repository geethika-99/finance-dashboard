const { ROLES } = require("../config/constants");
const { errorResponse } = require("../utils/response");

/**
 * Authorize specific roles
 * Usage: authorize(ROLES.ADMIN, ROLES.ANALYST)
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 401, "Authentication required.");
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        403,
        `Access denied. Required role(s): ${roles.join(", ")}. Your role: ${req.user.role}`
      );
    }

    next();
  };
};

/**
 * Convenience: Admin only
 */
const adminOnly = authorize(ROLES.ADMIN);

/**
 * Convenience: Admin + Analyst
 */
const analystAndAbove = authorize(ROLES.ADMIN, ROLES.ANALYST);

/**
 * Convenience: All authenticated roles (Admin + Analyst + Viewer)
 */
const allRoles = authorize(ROLES.ADMIN, ROLES.ANALYST, ROLES.VIEWER);

/**
 * Prevent Viewer from mutating data (create/update/delete)
 * Analyst and Admin can mutate
 */
const canMutate = authorize(ROLES.ADMIN, ROLES.ANALYST);

/**
 * Only Admin can delete
 */
const canDelete = authorize(ROLES.ADMIN);

module.exports = {
  authorize,
  adminOnly,
  analystAndAbove,
  allRoles,
  canMutate,
  canDelete,
};
