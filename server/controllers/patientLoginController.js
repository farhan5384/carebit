const oracledb = require("oracledb");
const { verifyPassword, hashPassword, isHashed } = require("../utils/password");
const initOracleConnection = require("../database/config");
const jwt = require("jsonwebtoken");
const SECRET_KEY = process.env.JWT_SECRET;
const patientLogin = async (req, res) => {
  const { email, password } = req.body;

  let connection;
  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT patient_id, password FROM Patient WHERE email = :email`,
      [email],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (result.rows.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Email not registered" });
    }

    const user = result.rows[0];

    if (verifyPassword(password, user.PASSWORD)) {
      if (!isHashed(user.PASSWORD)) {
        await connection.execute(
          `UPDATE patient SET password = :hash WHERE patient_id = :id`,
          { hash: hashPassword(password), id: user.PATIENT_ID },
          { autoCommit: true }
        );
      }
      const token = jwt.sign({ patient_id: user.PATIENT_ID }, SECRET_KEY, {
        expiresIn: "1h",
      });
      return res.json({
        success: true,
        message: "Login successful",
        patient_id: user.PATIENT_ID,
        token,
      });
    } else {
      return res
        .status(401)
        .json({ success: false, message: "Wrong password" });
    }
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { patientLogin };
