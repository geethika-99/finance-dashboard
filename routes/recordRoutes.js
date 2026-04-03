const express = require("express");
const router = express.Router();

const {
  createRecord,
  getAllRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} = require("../controllers/recordController");

const { protect } = require("../middleware/auth");
const { allRoles, canMutate, canDelete } = require("../middleware/rbac");
const {
  createRecordValidator,
  updateRecordValidator,
  recordQueryValidator,
  mongoIdValidator,
} = require("../middleware/validators");

// All record routes require authentication
router.use(protect);

/**
 * GET  /api/records  — All roles (Viewer, Analyst, Admin) can read
 * POST /api/records  — Only Analyst + Admin can create
 */
router
  .route("/")
  .get(allRoles, recordQueryValidator, getAllRecords)
  .post(canMutate, createRecordValidator, createRecord);

/**
 * GET    /api/records/:id  — All roles can read
 * PATCH  /api/records/:id  — Only Analyst + Admin can update
 * DELETE /api/records/:id  — Only Admin can delete
 */
router
  .route("/:id")
  .get(allRoles, mongoIdValidator("id"), getRecordById)
  .patch(canMutate, mongoIdValidator("id"), updateRecordValidator, updateRecord)
  .delete(canDelete, mongoIdValidator("id"), deleteRecord);

module.exports = router;
