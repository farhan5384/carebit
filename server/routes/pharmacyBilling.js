const express = require('express');
const router = express.Router();
const { getUnpaidPharmacyItems } = require('../controllers/getUnpaidPharmacyItems'); // adjust path as needed
const { payBillItem } = require('../controllers/PayNowController'); 
const{payMultipleBillItems}=require('../controllers/payAllcontroller')
const { getPaidPharmacyItems } = require('../controllers/getPaidPharmacyItems');
const authenticateToken = require('../controllers/authenticateToken');
const authorizePatientAccess=require('../controllers/authorizedPatient')
// GET unpaid pharmacy items for a specific patient
// router.get('/unpaid-pharmacy/:patientId', getUnpaidPharmacyItems);
router.get(
  "/unpaid-pharmacy/:patientId",
  authenticateToken,           // ✅ sets req.user
  authorizePatientAccess,      // ✅ uses req.user + params
  getUnpaidPharmacyItems       // 💡 your actual logic
);

// router.post('/pay-item', payBillItem); // 👈 Add Pay Now route
// router.post('/pay-items', payMultipleBillItems);
router.post('/pay-item', authenticateToken, payBillItem);
router.post('/pay-items', authenticateToken, payMultipleBillItems);

router.get('/paid-pharmacy/:patientId', authenticateToken,           // ✅ sets req.user
  authorizePatientAccess,  getPaidPharmacyItems);
module.exports = router;
