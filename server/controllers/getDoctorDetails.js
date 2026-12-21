const oracledb = require("oracledb");
const initOracleConnection = require("../database/config");

// Fetch all doctors
const getDoctors = async (req, res) => {
  let connection;
  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT 
         d.doctor_id,
         d.name,
         d.specialization,
         dept.dept_name
       FROM 
         Doctor d
       LEFT JOIN 
         Department dept ON d.dept_id = dept.dept_id
       ORDER BY 
         d.name`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const doctors = result.rows.map((row) => ({
      doctor_id: row.DOCTOR_ID,
      name: row.NAME,
      specialization: row.SPECIALIZATION,
      dept_name: row.DEPT_NAME,
    }));

    res.json({ success: true, data: doctors });
  } catch (err) {
    console.error("Error fetching doctors:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing connection:", err);
      }
    }
  }
};

// Fetch a single doctor by ID
const getDoctorById = async (req, res) => {
  const doctorId = req.params.id;
  let connection;

  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT 
         d.doctor_id,
         d.name,
         d.sex,
         d.blood_group,
         d.rating,
         d.consultation_rate,
         d.specialization,
         d.degrees,
         d.email,
         d.phone_no,
         dept.dept_name
       FROM 
         Doctor d
         LEFT JOIN Department dept ON d.dept_id = dept.dept_id
       WHERE d.doctor_id = :id`,
      [doctorId],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found" });
    }

    const raw = result.rows[0];
    const doctor = {};

    // Lowercase all keys
    for (const key in raw) {
      doctor[key.toLowerCase()] = raw[key];
    }

    // Split degrees into array
    if (doctor.degrees && typeof doctor.degrees === "string") {
      doctor.degrees = doctor.degrees.split(";").map((deg) => deg.trim());
    }

    res.json({ success: true, data: doctor });
  } catch (err) {
    console.error("❌ Error fetching doctor:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing connection:", err);
      }
    }
  }
};


const getDoctorSchedule = async (req, res) => {
  const doctorId = req.params.id;
  let connection;

  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT 
         schedule_id,
         doctor_id,
         day_of_week,
         TO_CHAR(start_time, 'HH24:MI') as start_time,
         TO_CHAR(end_time, 'HH24:MI') as end_time,
         max_patients_per_day
       FROM 
         doctor_schedule
       WHERE doctor_id = :id`,
      [doctorId],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({ 
      success: true, 
      data: result.rows.map(row => {
        const item = {};
        // Convert to lowercase keys
        for (const key in row) {
          item[key.toLowerCase()] = row[key];
        }
        return item;
      })
    });
  } catch (err) {
    console.error("Error fetching doctor schedule:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing connection:", err);
      }
    }
  }
};

module.exports = { getDoctors, getDoctorById ,getDoctorSchedule};
