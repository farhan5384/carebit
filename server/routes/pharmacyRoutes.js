const express = require('express');
const router = express.Router();

const { getAllMedicines } = require('../controllers/getAllMedicinesController');
const { buyMedicine } = require('../controllers/buyMedicineController');  
const authenticateToken = require('../controllers/authenticateToken');
const { requirePatient } = require('../controllers/requireRole');
router.get('/pharmacy', getAllMedicines);
// New route to handle purchase
router.post('/pharmacy/buy', authenticateToken, requirePatient, (req, res, next) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ message: 'Quantity must be a whole number above 0' });
  }
  req.body.quantity = quantity;
  req.body.patientId = req.user.patient_id;
  next();
}, buyMedicine);
module.exports = router;
