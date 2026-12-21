const express = require('express');
const router = express.Router();
const { getDepartmentsWithDoctorCount } = require('../controllers/ModifiedDeptController');

router.get('/Apdepartments', getDepartmentsWithDoctorCount);

module.exports = router;
