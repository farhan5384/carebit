const express = require("express");
const { requirePatient } = require("../controllers/requireRole");
const { getMyAppointments, cancelMyAppointment } = require("../controllers/patientAppointmentController");
const router = express.Router();
const { bookAppointment } = require("../controllers/appointmentController");
const  authenticateToken  = require("../controllers/authenticateToken"); // ধরে নিচ্ছি JWT middleware আছে

router.post("/book", authenticateToken, requirePatient, (req, res, next) => {
  req.body.patient_id = req.user.patient_id;
  next();
}, bookAppointment);
router.get("/mine", authenticateToken, requirePatient, getMyAppointments);
router.put("/:id/cancel", authenticateToken, requirePatient, cancelMyAppointment);

module.exports = router;
