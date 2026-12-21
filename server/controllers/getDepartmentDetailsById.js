const initOracleConnection = require('../database/config');

const getDepartmentDetailsById = async (req, res) => {
   console.log("📥 getDepartmentDetailsById loaded");
 
  let connection;
  const deptId = req.params.id;  // ✅ fix here

  console.log("✅ getDepartmentDetailsById called with ID:", deptId);


  try {
    connection = await initOracleConnection();

    // ✅ Include location in SELECT
    const deptResult = await connection.execute(
      `SELECT dept_id, dept_name, dept_head, location FROM Department WHERE dept_id = :id`,
      [deptId]
    );

    if (deptResult.rows.length === 0) {
      return res.status(404).json({ error: 'Department not found' });
    }
  console.log("📦 deptResult.rows[0] =", deptResult.rows[0]);
    //const [dept_id, dept_name, dept_head, location] = deptResult.rows[0];
    const { DEPT_ID: dept_id, DEPT_NAME: dept_name, DEPT_HEAD: dept_head, LOCATION: location } = deptResult.rows[0];

    

    const doctorResult = await connection.execute(
      `SELECT doctor_id, name FROM Doctor WHERE dept_id = :id`,
      [deptId]
    );

   console.log("📋 Raw doctorResult.rows =", doctorResult.rows);

   const doctors = doctorResult.rows.map(row => ({
  doctor_id: row.DOCTOR_ID,
  name: row.NAME
}));



    // ✅ location added to response
    res.json({ dept_id, dept_name, dept_head, location, doctors });

  } catch (err) {
    console.error('❌ Dept details fetch error:', err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { getDepartmentDetailsById };
