const express = require("express");
const router = express.Router();

const { adminLogin } = require("../controllers/adminLoginController");
const authenticateToken = require("../controllers/authenticateToken");
const authorizeAdmin = require("../controllers/authorizeAdmin");
const { getAdminById } = require("../controllers/getAdminDetails");
// 🔐 Admin login route
router.post("/login", adminLogin);

// ✅ যদি future-এ detail view লাগে:
router.get("/:id", authenticateToken, authorizeAdmin, getAdminById);
// router.get("/:id",getAdminById);

module.exports = router;
