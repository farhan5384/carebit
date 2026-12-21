const express = require('express');
const router = express.Router();
const {getPendingAppointments}= require('../controllers/doctor/doctorAppointmentsController');

// ✅ Get all pending appointments for a doctor on a specific date
const authenticateToken = require('../controllers/authenticateToken');
router.get('/:doctorId/pending', authenticateToken, (req, res, next) => {
  if (String(req.user.doctor_id) !== req.params.doctorId) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
}, getPendingAppointments);

// (Optional for future) Approve or reject an appointment
// router.post('/:appointmentId/approve', doctorAppointmentsController.approveAppointment);
// router.post('/:appointmentId/reject', doctorAppointmentsController.rejectAppointment);

module.exports = router;
