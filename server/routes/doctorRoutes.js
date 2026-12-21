const express = require('express');
const router = express.Router();

const { getDoctorById, getDoctors,getDoctorSchedule} = require('../controllers/getDoctorDetails');
const authenticateToken=require('../controllers/authenticateToken')
// Add this route
router.get('/doctors',getDoctors);
router.get('/doctor/:id', getDoctorById);
router.get('/doctor/:id/schedule',getDoctorSchedule);

module.exports = router;
