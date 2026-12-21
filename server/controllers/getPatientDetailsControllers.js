const initOracleConnection = require('../database/config');
const oracledb = require('oracledb');

const getPatientDetails = async (req, res) => {
  const { id } = req.params;

  let connection;
  try {
    connection = await initOracleConnection();

    console.log("Fetching patient with ID:", id);

    const patientIdNum = Number(id);

    const result = await connection.execute(
      `SELECT patient_id, first_name, last_name, email, phone, age, gender, blood_group, address 
       FROM Patient 
       WHERE patient_id = :patient_id`,
      [patientIdNum],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Patient not found" });
    }

    // Extract raw patient data from DB result
    const patientRaw = result.rows[0];
    const patient = {};

    // Clean the patient object to avoid circular references
    for (const key in patientRaw) {
      const val = patientRaw[key];

      if (val && typeof val === 'object') {
        // If value is a CLOB, fetch string data
        if (typeof val.getData === 'function') {
          patient[key] = await val.getData();
        } else {
          // Try to safely convert other Oracle objects to JSON or fallback to string
          try {
            patient[key] = JSON.parse(JSON.stringify(val));
          } catch {
            patient[key] = String(val);
          }
        }
      } else {
        // Primitive values can be assigned directly
        patient[key] = val;
      }
    }

    // Send cleaned patient object as JSON response
    res.json({ success: true, data: patient });

  } catch (err) {
    console.error("Error fetching patient details:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { getPatientDetails };
