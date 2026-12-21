const express = require('express');
const router = express.Router();

const { getAllMedicines } = require('../controllers/getAllMedicinesController');
const { buyMedicine } = require('../controllers/buyMedicineController');  
router.get('/pharmacy', getAllMedicines);
// New route to handle purchase
router.post('/pharmacy/buy', buyMedicine);
module.exports = router;
