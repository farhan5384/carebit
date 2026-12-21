const oracledb = require("oracledb");
const initOracleConnection = require("../../database/config");

const getPendingAppointments = async (req, res) => {
  const { doctorId } = req.params;  // params থেকে doctorId নাও
  const { appointmentDate } = req.query;  // query থেকে date নাও

  if (!doctorId || !appointmentDate) {
    return res.status(400).json({ message: "Missing doctorId or date" });
  }

  let connection;

  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `
      SELECT * FROM (
        SELECT a.appointment_id,a.serial_number, a.problem_description, a.created_at,
               p.first_name AS patient_name, p.gender, p.age,
               ROW_NUMBER() OVER (PARTITION BY a.patient_id ORDER BY a.created_at) AS rn
        FROM appointment a
        JOIN patient p ON a.patient_id = p.patient_id
        WHERE a.doctor_id = :doctorId
          AND TO_CHAR(a.appointment_date, 'YYYY-MM-DD') = :appointmentDate
          AND a.status = 'PENDING'
      )
      WHERE rn = 1
      ORDER BY created_at ASC
      `,
      {
        doctorId: parseInt(doctorId),
        appointmentDate: appointmentDate, // bind variable নাম পরিবর্তন করলাম
      },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("Error fetching pending appointments:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = {
  getPendingAppointments,
};
