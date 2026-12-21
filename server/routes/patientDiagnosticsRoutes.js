
const express = require("express");
const router = express.Router();
const { getPatientTestBookings } = require("../controllers/patientDiagnosticsController");

const authenticateToken = require("../controllers/authenticateToken");
router.get("/patients/:patient_id/bookings", authenticateToken, (req, res, next) => {
  if (String(req.user.patient_id) !== req.params.patient_id) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
}, getPatientTestBookings);

module.exports = router;
