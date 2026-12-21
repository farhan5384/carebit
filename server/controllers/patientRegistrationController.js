const initOracleConnection = require('../database/config');
const oracledb = require('oracledb');
const { hashPassword } = require('../utils/password');

const patientRegister = async (req, res) => {
  const {
    first_name,
    last_name,
    address,
    age,
    gender,
    phone,
    blood_group,
    email,
    password
  } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  let connection;

  try {
    connection = await initOracleConnection();

    const existing = await connection.execute(
      `SELECT patient_id FROM Patient WHERE email = :email OR phone = :phone`,
      [email, phone],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Email or phone already registered' });
    }

    const seqResult = await connection.execute(
      `SELECT patient_seq.NEXTVAL as patient_id FROM dual`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    const patient_id = seqResult.rows[0].PATIENT_ID;

    await connection.execute(
      `INSERT INTO Patient (
        patient_id, first_name, last_name, address, age, gender, phone, blood_group, email, password
      ) VALUES (
        :patient_id, :first_name, :last_name, :address, :age, :gender, :phone, :blood_group, :email, :password
      )`,
      {
        patient_id,
        first_name,
        last_name,
        address,
        age,
        gender,
        phone,
        blood_group,
        email,
        password: hashPassword(password)
      },
      { autoCommit: true }
    );

    res.json({ success: true, message: 'Registration successful', patient_id });

  } catch (err) {
    console.error('❌ Error during patient registration:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { patientRegister };
