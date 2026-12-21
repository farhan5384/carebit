const express = require('express');
const router = express.Router();

const { patientRegister } = require('../controllers/patientRegistrationController');
const {patientLogin} = require('../controllers/patientLoginController');
const { getPatientDetails } = require('../controllers/getPatientDetailsControllers');
const authenticateToken = require('../controllers/authenticateToken');

router.post('/patients/register', patientRegister);
router.post('/patients/login', patientLogin);
// router.get('/patients/:id', getPatientDetails);
router.get('/patients/:id', authenticateToken, (req, res, next) => {
  if (req.user.patient_id !== parseInt(req.params.id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  // ✅ Patient is authenticated and accessing own data
  next(); // Proceed to controller
}, getPatientDetails);


module.exports = router;
