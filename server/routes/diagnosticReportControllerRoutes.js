const express = require("express");
const router = express.Router();
const reportController = require("../controllers/diagnosticReportController");
const authenticateToken = require('../controllers/authenticateToken');

// 1. Get all test types (department-wise)
router.get("/test-types", authenticateToken, async (req, res, next) => {
  try {
    console.log("req.user:", req.user);
    if (req.user?.role !== "SUPERADMIN" && !req.user?.permissions?.includes("LAB_TECHNICIAN")) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    await reportController.getAllTestTypes(req, res, next);
  } catch (error) {
    next(error);
  }
});

// 2. Get pending reports for specific test type
router.get("/pending/:testId", authenticateToken, async (req, res, next) => {
  try {

    // 🔍 Check the decoded user from JWT
    console.log("Logged-in Admin:", req.user);

    // 🔍 Check the testId coming from URL param
    console.log("Requested testId:", req.params.testId);
    
    if (req.user?.role !== "SUPERADMIN" && !req.user?.permissions?.includes("LAB_TECHNICIAN")) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }
    await reportController.getPendingReportsByTest(req, res, next);
  } catch (error) {
    next(error);
  }
});

// 3. Submit report
router.post("/submit/:bookingId", authenticateToken, async (req, res, next) => {
  try {
    if (req.user?.role !== "SUPERADMIN" && !req.user?.permissions?.includes("LAB_TECHNICIAN")) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }
    await reportController.submitTestReport(req, res, next);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
