const initOracleConnection = require('../database/config');
const oracledb = require('oracledb');

const getDepartmentsWithDoctorCount = async (req, res) => {
  let connection;
  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT 
         d.dept_id, 
         d.dept_name, 
         COUNT(doc.doctor_id) AS doctor_count
       FROM 
         Department d
       LEFT JOIN 
         Doctor doc ON d.dept_id = doc.dept_id
       GROUP BY 
         d.dept_id, d.dept_name
       ORDER BY 
         d.dept_id`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const departments = result.rows.map(row => ({
      dept_id: row.DEPT_ID,
      dept_name: row.DEPT_NAME,
      doctor_count: row.DOCTOR_COUNT
    }));

    res.json({ success: true, data: departments });
  } catch (err) {
    console.error("Error fetching departments:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { getDepartmentsWithDoctorCount };
