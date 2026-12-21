
// const oracledb = require("oracledb");
// const initOracleConnection = require("../../database/config");

// const approveAppointment = async (req, res) => {
//   const { appointment_id } = req.body;

//   if (!appointment_id) {
//     return res.status(400).json({ error: "Appointment ID is required" });
//   }

//   let connection;
//   try {
//     connection = await initOracleConnection();

//     // Start transaction
//     await connection.execute("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");

//     // 1. Get appointment details with doctor's consultation fee
//     const appointmentResult = await connection.execute(
//       `SELECT a.appointment_date, a.doctor_id, a.patient_id, 
//               d.consultation_rate as fee
//        FROM appointment a
//        JOIN doctor d ON a.doctor_id = d.doctor_id
//        WHERE a.appointment_id = :id 
//        AND a.status = 'PENDING'
//        FOR UPDATE`,
//       { id: appointment_id },
//       { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: false }
//     );

//     if (appointmentResult.rows.length === 0) {
//       await connection.execute("ROLLBACK");
//       return res.status(404).json({ 
//         error: "Appointment not found or already approved" 
//       });
//     }

//     const { 
//       APPOINTMENT_DATE, 
//       DOCTOR_ID, 
//       PATIENT_ID, 
//       FEE 
//     } = appointmentResult.rows[0];

//     // 2. Calculate next serial number
//     const serialResult = await connection.execute(
//       `SELECT NVL(MAX(serial_number), 0) as max_serial 
//        FROM appointment 
//        WHERE doctor_id = :docId 
//        AND TRUNC(appointment_date) = TRUNC(:apptDate)
//        AND status = 'APPROVED'`,
//       { docId: DOCTOR_ID, apptDate: APPOINTMENT_DATE },
//       { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: false }
//     );
//     const nextSerialNumber = serialResult.rows[0].MAX_SERIAL + 1;

//     // 3. Calculate expected time
//     const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//     const dayOfWeek = days[new Date(APPOINTMENT_DATE).getDay()];
    
//     const scheduleResult = await connection.execute(
//       `SELECT start_time FROM doctor_schedule
//        WHERE doctor_id = :docId AND day_of_week = :day`,
//       { docId: DOCTOR_ID, day: dayOfWeek },
//       { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: false }
//     );

//     if (scheduleResult.rows.length === 0) {
//       await connection.execute("ROLLBACK");
//       return res.status(400).json({ 
//         error: "Doctor not available on this day" 
//       });
//     }

//     const expectedTime = new Date(scheduleResult.rows[0].START_TIME);
//     expectedTime.setMinutes(expectedTime.getMinutes() + nextSerialNumber * 5);

//     // 4. Update appointment status
//     await connection.execute(
//       `UPDATE appointment
//        SET serial_number = :serial,
//            expected_time = :expected,
//            status = 'APPROVED'
//        WHERE appointment_id = :id`,
//       { 
//         serial: nextSerialNumber, 
//         expected: expectedTime, 
//         id: appointment_id 
//       },
//       { autoCommit: false }
//     );

//     // 5. Handle billing
//     // Get or create unpaid bill
//     let billId;
//     const billResult = await connection.execute(
//       `SELECT bill_id FROM patient_bill 
//        WHERE patient_id = :pid AND status = 'UNPAID'`,
//       [PATIENT_ID],
//       { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: false }
//     );

//     if (billResult.rows.length > 0) {
//       billId = billResult.rows[0].BILL_ID;
//     } else {
//       const insertBillResult = await connection.execute(
//         `INSERT INTO patient_bill (bill_id, patient_id, bill_date)
//          VALUES (patient_bill_seq.NEXTVAL, :pid, SYSDATE)
//          RETURNING bill_id INTO :id`,
//         {
//           pid: PATIENT_ID,
//           id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
//         },
//         { autoCommit: false }
//       );
//       billId = insertBillResult.outBinds.id[0];
//     }

//     // Add appointment to bill items
//     await connection.execute(
//       `INSERT INTO bill_item (
//         item_id, 
//         bill_id, 
//         service_type, 
//         service_ref_id, 
//         description, 
//         amount,
//         status
//        ) VALUES (
//         bill_item_seq.NEXTVAL, 
//         :billId, 
//         'APPOINTMENT', 
//         :apptId, 
//         'Doctor Consultation Fee', 
//         :fee,
//         'UNPAID'
//        )`,
//       { 
//         billId, 
//         apptId: appointment_id, 
//         fee: FEE 
//       },
//       { autoCommit: false }
//     );

//     // Update bill total
//     await connection.execute(
//       `UPDATE patient_bill
//        SET total_amount = (
//          SELECT NVL(SUM(amount), 0) FROM bill_item 
//          WHERE bill_id = :billId
//        )
//        WHERE bill_id = :billId`,
//       { billId },
//       { autoCommit: false }
//     );

//     // Commit transaction
//     await connection.execute("COMMIT");

//     res.status(200).json({ 
//       success: true,
//       message: "Appointment approved successfully",
//       details: {
//         appointmentId: appointment_id,
//         serialNumber: nextSerialNumber,
//         expectedTime: expectedTime.toLocaleTimeString(),
//         billId: billId,
//         consultationFee: FEE
//       }
//     });

//   } catch (err) {
//     if (connection) {
//       try {
//         await connection.execute("ROLLBACK");
//       } catch (rollbackErr) {
//         console.error("Error rolling back transaction:", rollbackErr);
//       }
//     }
//     console.error("Error approving appointment:", err);
//     res.status(500).json({ 
//       error: "Internal server error",
//       details: err.message 
//     });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (e) {
//         console.error("Error closing connection:", e);
//       }
//     }
//   }
// };

// module.exports = {
//   approveAppointment
// };


const oracledb = require("oracledb");
const initOracleConnection = require("../../database/config");

const approveAppointment = async (req, res) => {
  const { appointment_id } = req.body;

  if (!appointment_id) {
    return res.status(400).json({ error: "Appointment ID is required" });
  }

  let connection;
  try {
    connection = await initOracleConnection();
    await connection.execute("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");

    // 1. Get appointment details with doctor's consultation fee
    const appointmentResult = await connection.execute(
      `SELECT a.appointment_date, a.doctor_id, a.patient_id, 
              d.consultation_rate as fee
       FROM appointment a
       JOIN doctor d ON a.doctor_id = d.doctor_id
       WHERE a.appointment_id = :id 
       AND a.status = 'PENDING'
       FOR UPDATE`,
      { id: appointment_id },
      { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: false }
    );

    if (appointmentResult.rows.length === 0) {
      await connection.execute("ROLLBACK");
      return res.status(404).json({ 
        error: "Appointment not found or already approved" 
      });
    }

    const { 
      APPOINTMENT_DATE, 
      DOCTOR_ID, 
      PATIENT_ID, 
      FEE 
    } = appointmentResult.rows[0];

    // 2. Check for previous prescriptions and calculate discount
    const prescriptionResult = await connection.execute(
      `SELECT a.appointment_date
       FROM prescription p
       JOIN appointment a ON p.appointment_id = a.appointment_id
       WHERE p.patient_id = :patientId
       AND p.doctor_id = :doctorId
       ORDER BY p.prescription_date DESC
       FETCH FIRST 1 ROW ONLY`,
      { patientId: PATIENT_ID, doctorId: DOCTOR_ID },
      { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: false }
    );

    let discountRate = 0;
    let discountAmount = 0;
    let discountReason = '';
    let finalFee = FEE;

    if (prescriptionResult.rows.length > 0) {
      const lastAppointmentDate = new Date(prescriptionResult.rows[0].APPOINTMENT_DATE);
      const currentAppointmentDate = new Date(APPOINTMENT_DATE);
      const diffTime = currentAppointmentDate - lastAppointmentDate;
      const diffDays = diffTime / (1000 * 60 * 60 * 24);

      if (diffDays <= 30) {
        discountRate = 0.4; // 40% discount
        discountReason = '40% discount for follow-up within 1 month';
      } else {
        discountRate = 0.2; // 20% discount
        discountReason = '20% discount for follow-up after 1 month';
      }
      
      discountAmount = FEE * discountRate;
      finalFee = FEE - discountAmount;
    }

    // 3. Calculate next serial number
    const serialResult = await connection.execute(
      `SELECT NVL(MAX(serial_number), 0) as max_serial 
       FROM appointment 
       WHERE doctor_id = :docId 
       AND TRUNC(appointment_date) = TRUNC(:apptDate)
       AND status = 'APPROVED'`,
      { docId: DOCTOR_ID, apptDate: APPOINTMENT_DATE },
      { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: false }
    );
    const nextSerialNumber = serialResult.rows[0].MAX_SERIAL + 1;

    // 4. Calculate expected time
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = days[new Date(APPOINTMENT_DATE).getDay()];
    
    const scheduleResult = await connection.execute(
      `SELECT start_time FROM doctor_schedule
       WHERE doctor_id = :docId AND day_of_week = :day`,
      { docId: DOCTOR_ID, day: dayOfWeek },
      { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: false }
    );

    if (scheduleResult.rows.length === 0) {
      await connection.execute("ROLLBACK");
      return res.status(400).json({ 
        error: "Doctor not available on this day" 
      });
    }

    const expectedTime = new Date(scheduleResult.rows[0].START_TIME);
    expectedTime.setMinutes(expectedTime.getMinutes() + nextSerialNumber * 5);

    // 5. Update appointment status
    await connection.execute(
      `UPDATE appointment
       SET serial_number = :serial,
           expected_time = :expected,
           status = 'APPROVED'
       WHERE appointment_id = :id`,
      { 
        serial: nextSerialNumber, 
        expected: expectedTime, 
        id: appointment_id 
      },
      { autoCommit: false }
    );

    // 6. Handle billing
    let billId;
    const billResult = await connection.execute(
      `SELECT bill_id FROM patient_bill 
       WHERE patient_id = :pid AND status = 'UNPAID'`,
      [PATIENT_ID],
      { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: false }
    );

    if (billResult.rows.length > 0) {
      billId = billResult.rows[0].BILL_ID;
    } else {
      const insertBillResult = await connection.execute(
        `INSERT INTO patient_bill (bill_id, patient_id, bill_date)
         VALUES (patient_bill_seq.NEXTVAL, :pid, SYSDATE)
         RETURNING bill_id INTO :id`,
        {
          pid: PATIENT_ID,
          id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
        },
        { autoCommit: false }
      );
      billId = insertBillResult.outBinds.id[0];
    }

    // Add appointment to bill items with discount info
    await connection.execute(
      `INSERT INTO bill_item (
        item_id, bill_id, service_type, service_ref_id, 
        description, amount, status,
        discount_applied, discount_reason
       ) VALUES (
        bill_item_seq.NEXTVAL, :billId, 'APPOINTMENT', :apptId, 
        'Doctor Consultation Fee', :fee, 'UNPAID',
        :discountAmount, :discountReason
       )`,
      { 
        billId, 
        apptId: appointment_id, 
        fee: finalFee,
        discountAmount,
        discountReason: discountReason || null
      },
      { autoCommit: false }
    );

    // Update bill total
    await connection.execute(
      `UPDATE patient_bill
       SET total_amount = (
         SELECT NVL(SUM(amount), 0) FROM bill_item 
         WHERE bill_id = :billId
       )
       WHERE bill_id = :billId`,
      { billId },
      { autoCommit: false }
    );

    await connection.execute("COMMIT");

    res.status(200).json({ 
      success: true,
      message: "Appointment approved successfully",
      details: {
        appointmentId: appointment_id,
        serialNumber: nextSerialNumber,
        expectedTime: expectedTime.toLocaleTimeString(),
        billId: billId,
        originalFee: FEE,
        discountApplied: discountAmount,
        finalFee: finalFee,
        discountReason: discountReason || "No discount applied"
      }
    });

  } catch (err) {
    if (connection) await connection.execute("ROLLBACK");
    console.error("Error approving appointment:", err);
    res.status(500).json({ 
      error: "Internal server error",
      details: err.message 
    });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = {
  approveAppointment
};