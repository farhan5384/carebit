const express = require("express");
const authenticateToken = require("../controllers/authenticateToken");

const router = express.Router();

router.get("/dashboard/:patientId", authenticateToken, (req, res) => {
  // req.user theke patient_id access korte parben
  if (req.user.patient_id !== parseInt(req.params.patientId)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  // User authenticated and authorized, data return koro
  res.json({ message: "Dashboard data here" });
});
module.exports = router;
