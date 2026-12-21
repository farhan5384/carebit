const express = require('express');
const router = express.Router();
const { getAllDepartments } = require('../controllers/departmentController');
const { getDepartmentDetailsById } = require('../controllers/getDepartmentDetailsById');

router.get('/', (req, res, next) => {
  console.log("📍 Route hit: /api/departments");
  next();
}, getAllDepartments);
router.get('/:id', getDepartmentDetailsById);

module.exports = router;
