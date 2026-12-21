const express = require("express");
const router = express.Router();

const { approveAppointment } = require("../controllers/doctor/afterApprove");

const authenticateToken = require("../controllers/authenticateToken");
const { requireDoctor } = require("../controllers/requireRole");
const { withDb } = require("../utils/db");

// A doctor may only approve their own appointment requests.
const ownsAppointment = async (req, res, next) => {
  let allowed = false;
  await withDb(async (_req, _res, con) => {
    const found = await con.execute(
      `SELECT 1 FROM appointment WHERE appointment_id = :id AND doctor_id = :doctorId`,
      { id: Number(req.body.appointment_id), doctorId: req.user.doctor_id }
    );
    if (found.rows.length === 0) return res.status(403).json({ message: "Not your appointment" });
    allowed = true;
  })(req, res);
  if (allowed) next();
};

router.post("/approve", authenticateToken, requireDoctor, ownsAppointment, approveAppointment);

module.exports = router;
