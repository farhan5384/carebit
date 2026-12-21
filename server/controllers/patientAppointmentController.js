const { withDb, lowerKeys, OBJ } = require("../utils/db");

const getMyAppointments = withDb(async (req, res, con) => {
  const result = await con.execute(
    `SELECT a.appointment_id, TO_CHAR(a.appointment_date, 'YYYY-MM-DD') AS appointment_date,
            a.status, a.serial_number, TO_CHAR(a.expected_time, 'HH24:MI') AS expected_time,
            a.problem_description, d.name AS doctor_name, d.specialization, dp.location,
            CASE WHEN TRUNC(a.appointment_date) >= TRUNC(SYSDATE)
                  AND a.status IN ('PENDING', 'APPROVED') THEN 1 ELSE 0 END AS is_upcoming
     FROM appointment a
     JOIN doctor d ON d.doctor_id = a.doctor_id
     LEFT JOIN department dp ON dp.dept_id = d.dept_id
     WHERE a.patient_id = :patientId
     ORDER BY a.appointment_date DESC, a.appointment_id DESC`,
    { patientId: req.user.patient_id },
    OBJ
  );
  res.json({ success: true, data: result.rows.map(lowerKeys) });
});

// Only requests the doctor has not approved yet can be cancelled, so no bill is left behind.
const cancelMyAppointment = withDb(async (req, res, con) => {
  const result = await con.execute(
    `UPDATE appointment SET status = 'CANCELLED_BY_PATIENT'
     WHERE appointment_id = :id AND patient_id = :patientId AND status = 'PENDING'`,
    { id: Number(req.params.id), patientId: req.user.patient_id },
    { autoCommit: true }
  );
  if (!result.rowsAffected) {
    return res.status(400).json({ success: false, message: "Only pending appointments can be cancelled" });
  }
  res.json({ success: true });
});

module.exports = { getMyAppointments, cancelMyAppointment };
