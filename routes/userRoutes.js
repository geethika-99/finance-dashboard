const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

const { protect } = require("../middleware/auth");
const { adminOnly } = require("../middleware/rbac");
const {
  updateUserValidator,
  mongoIdValidator,
} = require("../middleware/validators");

// All user routes require authentication + Admin role
router.use(protect, adminOnly);

// GET  /api/users         — list all users (search + pagination)
// POST not needed here — registration handles user creation
router.get("/", getAllUsers);

// GET    /api/users/:id   — get single user
// PATCH  /api/users/:id   — update role/status/name
// DELETE /api/users/:id   — soft delete user
router
  .route("/:id")
  .get(mongoIdValidator("id"), getUserById)
  .patch(mongoIdValidator("id"), updateUserValidator, updateUser)
  .delete(mongoIdValidator("id"), deleteUser);

module.exports = router;
