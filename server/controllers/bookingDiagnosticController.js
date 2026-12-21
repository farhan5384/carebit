
const oracledb = require("oracledb");
const initOracleConnection = require("../database/config");


const bookDiagnosticTest = async (req, res) => {
  const { patient_id, test_id } = req.body;

  if (!patient_id || !test_id) {
    return res.status(400).json({ message: "Missing patient_id or test_id" });
  }

  let connection;

  try {
    connection = await initOracleConnection();

    await connection.execute(
      `INSERT INTO diagnostic_test_bookings (
         booking_id, patient_id, test_id, status, booking_time, seen_by_user
       ) VALUES (
         diagnostic_booking_seq.NEXTVAL, :patient_id, :test_id, 'PENDING', SYSDATE, 'N'
       )`,
      { patient_id, test_id },
      { autoCommit: true }
    );

    res.status(200).json({
      message: "Booking request submitted to Diagnostic Section Manager.",
    });
  } catch (error) {
    console.error("Error in bookDiagnosticTest:", error);
    res.status(500).json({ message: "Failed to book test" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = {
  bookDiagnosticTest,
};
