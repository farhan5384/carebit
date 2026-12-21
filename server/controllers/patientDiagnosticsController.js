const initOracleConnection = require("../database/config");
const oracledb = require("oracledb");

const getPatientTestBookings = async (req, res) => {
  const patient_id = parseInt(req.params.patient_id);
  let connection;
  try {
    connection = await initOracleConnection();

  
    const result = await connection.execute(
      `SELECT b.booking_id, b.patient_id, b.test_id, b.status, b.booking_time,
              d.name AS test_name,
              b.report_path
       FROM diagnostic_test_bookings b
       JOIN diagnostic_test_master d ON b.test_id = d.test_id
       WHERE b.patient_id = :patient_id AND b.status IN ('APPROVED', 'REJECTED')
       ORDER BY b.booking_time DESC`,
      [patient_id],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error("Error fetching patient bookings:", error);
    res.status(500).json({ success: false, message: "Failed to fetch patient bookings" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = {
  getPatientTestBookings,
};
