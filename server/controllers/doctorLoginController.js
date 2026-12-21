const oracledb = require("oracledb");
const initOracleConnection = require("../database/config");
const jwt = require("jsonwebtoken");

const SECRET_KEY = process.env.JWT_SECRET;
const doctorLogin = async (req, res) => {
  const { email, password } = req.body;

  let connection;
  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT doctor_id, password FROM Doctor WHERE email = :email`,
      [email],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Doctor with this email does not exist.",
      });
    }

    const doctor = result.rows[0];

    if (doctor.PASSWORD === password) {
      const token = jwt.sign({ doctor_id: doctor.DOCTOR_ID }, SECRET_KEY, {
        expiresIn: "1h",
      });

        return res.json({
          success: true,
          message: "Doctor login successful",
          doctor_id: doctor.DOCTOR_ID,
          token,
        });

    } else {
      return res.status(401).json({
        success: false,
        message: "Incorrect password.",
      });
    }
  } catch (err) {
    console.error("Doctor login error:", err);
    res.status(500).json({ success: false, message: "Internal server error." });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { doctorLogin };
