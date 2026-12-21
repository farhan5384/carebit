const express = require('express');
const router = express.Router();
const { getUnpaidPharmacyItems } = require('../controllers/getUnpaidPharmacyItems'); // adjust path as needed
const { payBillItem } = require('../controllers/PayNowController'); 
const{payMultipleBillItems}=require('../controllers/payAllcontroller')
const { getPaidPharmacyItems } = require('../controllers/getPaidPharmacyItems');
const authenticateToken = require('../controllers/authenticateToken');
const authorizePatientAccess=require('../controllers/authorizedPatient')
const { requirePatient } = require('../controllers/requireRole');
const { getBillItems, ownsBillItems } = require('../controllers/billingController');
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
router.post('/pay-item', authenticateToken, requirePatient, ownsBillItems, payBillItem);
router.post('/pay-items', authenticateToken, requirePatient, ownsBillItems, payMultipleBillItems);
router.get('/items/:patientId', authenticateToken, authorizePatientAccess, getBillItems);

router.get('/paid-pharmacy/:patientId', authenticateToken,           // ✅ sets req.user
  authorizePatientAccess,  getPaidPharmacyItems);
module.exports = router;
