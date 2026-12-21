const express = require("express");
const router = express.Router();

const { approveAppointment } = require("../controllers/doctor/afterApprove");

router.post("/approve", approveAppointment);

module.exports = router;
