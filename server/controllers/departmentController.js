const initOracleConnection=require('../database/config')
const getAllDepartments = async (req, res) => {
     console.log("📥 getDepartmentDetailsById loaded");   
  let connection;
  try {
    connection = await initOracleConnection();
    const result = await connection.execute('SELECT dept_name,dept_id FROM DEPARTMENT');
    console.log("kjhbfdk");
      console.log(result.rows);
    const departments = result.rows.map(row => ({ name: row.DEPT_NAME ,
           id: row.DEPT_ID }));
    console.log(departments);
    res.json(departments);
  } catch (err) {
    console.error('❌ Department fetch error:', err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { getAllDepartments };