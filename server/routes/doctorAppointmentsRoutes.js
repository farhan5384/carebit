const express = require('express');
const router = express.Router();
const {getPendingAppointments}= require('../controllers/doctor/doctorAppointmentsController');

// ✅ Get all pending appointments for a doctor on a specific date
router.get('/:doctorId/pending', getPendingAppointments);

// (Optional for future) Approve or reject an appointment
// router.post('/:appointmentId/approve', doctorAppointmentsController.approveAppointment);
// router.post('/:appointmentId/reject', doctorAppointmentsController.rejectAppointment);

module.exports = router;
