const express = require("express");
const router = express.Router();
const { doctorLogin } = require("../controllers/doctorLoginController");
const{getDoctorById}=require("../controllers/getDoctorDetails")

const authenticateToken = require("../controllers/authenticateToken"); // adjust path if needed
const authorizeDoctor = require("../controllers/authorizedDoctor"); // adjust path if needed
// POST /api/doctors/login
router.post("/login", doctorLogin);
router.get("/:id", authenticateToken, authorizeDoctor, getDoctorById);
module.exports = router;
