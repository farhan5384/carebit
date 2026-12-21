const initOracleConnection = require("../database/config");
const oracledb = require('oracledb');

const getAdminById = async (req, res) => {
  const adminId = req.params.id;
  let connection;

  try {
    connection = await initOracleConnection();
    const result = await connection.execute(
      `SELECT admin_id, name, email FROM admin WHERE admin_id = :id`,
      [adminId],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Admin not found" 
      });
    }

    const row = result.rows[0];
    res.json({
      success: true,
      data: {
        adminId: row.ADMIN_ID,
        name: row.NAME,
        email: row.EMAIL,
      },
    });
  } catch (error) {
    console.error("Get admin error:", error);
    res.status(500).json({ 
      success: false,
      message: "Internal server error" 
    });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { getAdminById };