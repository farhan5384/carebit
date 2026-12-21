const express = require("express");
const router = express.Router();
const { bookAppointment } = require("../controllers/appointmentController");
const  authenticateToken  = require("../controllers/authenticateToken"); // ধরে নিচ্ছি JWT middleware আছে

router.post("/book", authenticateToken, bookAppointment);

module.exports = router;
