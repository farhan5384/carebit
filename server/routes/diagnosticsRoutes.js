const express = require("express");
const router = express.Router();
const { getAllDiagnosticTests } = require("../controllers/diagnosticsController");
const { bookDiagnosticTest } = require("../controllers/bookingDiagnosticController");

const authenticateToken = require("../controllers/authenticateToken");
router.get("/all", getAllDiagnosticTests);
router.post("/book", authenticateToken, (req, res, next) => {
  if (!req.user || !req.user.patient_id) {
    return res.status(401).json({ message: "Unauthorized: Patient only" });
  }
  req.body.patient_id = req.user.patient_id;
  next();
}, bookDiagnosticTest);


module.exports = router;
