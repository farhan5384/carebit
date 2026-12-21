
const initOracleConnection = require("../database/config");
const oracledb = require("oracledb");
const { verifyPassword, hashPassword, isHashed } = require("../utils/password");
const jwt = require("jsonwebtoken");

const SECRET_KEY = process.env.JWT_SECRET;

const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  let connection;
  try {
    connection = await initOracleConnection();

    // fetch admin info including role
    const adminResult = await connection.execute(
      `SELECT admin_id, name, password, role FROM admin WHERE email = :email`,
      [email],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (adminResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Admin with this email does not exist.",
      });
    }

    const admin = adminResult.rows[0];

    if (!verifyPassword(password, admin.PASSWORD)) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password.",
      });
    }

    if (!isHashed(admin.PASSWORD)) {
      await connection.execute(
        `UPDATE admin SET password = :hash WHERE admin_id = :id`,
        { hash: hashPassword(password), id: admin.ADMIN_ID },
        { autoCommit: true }
      );
    }

    // fetch permissions
    const permResult = await connection.execute(
      `SELECT permission FROM admin_permissions WHERE admin_id = :adminId`,
      [admin.ADMIN_ID],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const permissions = permResult.rows.map(row => row.PERMISSION);

    // create JWT including role
    const token = jwt.sign(
      { admin_id: admin.ADMIN_ID, role: admin.ROLE, permissions },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    return res.json({
      success: true,
      message: "Admin login successful",
      admin_id: admin.ADMIN_ID,
      name: admin.NAME,
      role: admin.ROLE,
      permissions,
      token,
    });
  } catch (err) {
    console.error("Admin login error:", err);
    res.status(500).json({ success: false, message: "Internal server error." });
  } finally {
    if (connection) await connection.close();
  }
};


module.exports = { adminLogin };
