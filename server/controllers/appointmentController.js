const oracledb = require("oracledb");
const initOracleConnection = require("../database/config");

// const bookAppointment = async (req, res) => {
//   const { patient_id, doctor_id, problem_description } = req.body;

//   if (!patient_id || !doctor_id || !problem_description) {
//     return res
//       .status(400)
//       .json({ success: false, message: "Missing required fields" });
//   }

//   let connection;

//   try {
//     connection = await initOracleConnection();

//     const result = await connection.execute(
//       `INSERT INTO appointment (
//           appointment_id,
//           patient_id,
//           doctor_id,
//           appointment_date,
//           serial_number,
//           expected_time,
//           problem_description,
//           status,
//           created_at
//         )
//        VALUES (
//           appointment_seq.NEXTVAL,
//           :patient_id,
//           :doctor_id,
//           TRUNC(SYSDATE),  -- যদি আলাদা date দেয়া না হয়, তাহলে আজকের দিন ধরছি
//           NULL,            -- serial_number পরে doctor approve এ set হবে
//           NULL,            -- expected_time পরে calculate হবে
//           :problem_description,
//           'PENDING',
//           SYSDATE
//        )
//        RETURNING appointment_id INTO :appointment_id`,
//       {
//         patient_id,
//         doctor_id,
//         problem_description,
//         appointment_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
//       }
//     );

//     await connection.commit();

//     return res.json({
//       success: true,
//       message: "Appointment booked successfully",
//       appointment_id: result.outBinds.appointment_id[0],
//     });
//   } catch (error) {
//     if (connection) await connection.rollback();
//     console.error("Error booking appointment:", error);
//     return res
//       .status(500)
//       .json({ success: false, message: "Failed to book appointment" });
//   } finally {
//     if (connection) await connection.close();
//   }
// };
const bookAppointment = async (req, res) => {
  const { patient_id, doctor_id, problem_description, appointment_date } = req.body;

  if (!patient_id || !doctor_id || !problem_description || !appointment_date) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }

  let connection;

  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `INSERT INTO appointment (
        
          patient_id,
          doctor_id,
          appointment_date,
          serial_number,
          expected_time,
          problem_description,
          status,
          created_at
        )
       VALUES (
 
          :patient_id,
          :doctor_id,
          TO_DATE(:appointment_date, 'YYYY-MM-DD'),  -- এখানে বাইন্ড প্যারামিটার হিসেবে নিচ্ছি
          NULL,
          NULL,
          :problem_description,
          'PENDING',
          SYSDATE
       )
       RETURNING appointment_id INTO :appointment_id`,
      {
        patient_id,
        doctor_id,
        problem_description,
        appointment_date, // bind param হিসেবে পাঠাচ্ছি
        appointment_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );

    await connection.commit();

    return res.json({
      success: true,
      message: "Appointment booked successfully",
      appointment_id: result.outBinds.appointment_id[0],
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error("Error booking appointment:", error);
    return res.status(500).json({ success: false, message: "Failed to book appointment" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = {
  bookAppointment,
};
