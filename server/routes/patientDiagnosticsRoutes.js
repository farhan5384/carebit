
const express = require("express");
const router = express.Router();
const { getPatientTestBookings } = require("../controllers/patientDiagnosticsController");

router.get("/patients/:patient_id/bookings", getPatientTestBookings);

module.exports = router;
