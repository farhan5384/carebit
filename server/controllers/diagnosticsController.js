const oracledb = require("oracledb");
const initOracleConnection = require("../database/config");

const getAllDiagnosticTests = async (req, res) => {
  let connection;

  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT 
        test_id,
        name,
        test_type,
        department,
        cost,
        availability,
        required_fasting,
        normal_range,
        description
      FROM diagnostic_test_master
      ORDER BY test_id`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (err) {
    console.error("❌ Error fetching diagnostic tests:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = {
  getAllDiagnosticTests
};
