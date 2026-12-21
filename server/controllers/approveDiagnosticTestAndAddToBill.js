// const oracledb = require("oracledb");
// const initOracleConnection = require("../database/config");

// const approveDiagnosticTest = async (req, res) => {
//   const { bookingId, adminId } = req.body;

// if (!bookingId || !adminId) {
//     return res.status(400).json({ success: false, message: "Missing bookingId or adminId" });
// }

//   let connection;
//   try {
//     connection = await initOracleConnection();

   
//     const bookingResult = await connection.execute(
//       `SELECT b.patient_id, b.test_id, d.cost, d.name
//        FROM diagnostic_test_bookings b
//        JOIN diagnostic_test_master d ON b.test_id = d.test_id
//        WHERE b.booking_id = :bookingId AND b.status = 'PENDING'`,
//       [bookingId],
//       { outFormat: oracledb.OUT_FORMAT_OBJECT }
//     );

//     if (bookingResult.rows.length === 0) {
//       return res.status(404).json({ success: false, message: "Booking not found or already processed" });
//     }

//     const { PATIENT_ID, TEST_ID, COST, NAME } = bookingResult.rows[0];

//     // 2. Approve the booking
//     await connection.execute(
//       `UPDATE diagnostic_test_bookings
//        SET status = 'APPROVED', approved_by = :adminId, approved_time = SYSTIMESTAMP
//        WHERE booking_id = :bookingId`,
//       { bookingId, adminId },
//       { autoCommit: false }
//     );

//     // 3. Find or create patient_bill
//     let billId;
//     const billResult = await connection.execute(
//       `SELECT bill_id FROM patient_bill WHERE patient_id = :patientId AND status = 'UNPAID'`,
//       [PATIENT_ID],
//       { outFormat: oracledb.OUT_FORMAT_OBJECT }
//     );

//     if (billResult.rows.length > 0) {
//       billId = billResult.rows[0].BILL_ID;
//     } else {
//       const newBillResult = await connection.execute(
//         `INSERT INTO patient_bill (bill_id, patient_id)
//          VALUES (patient_bill_seq.NEXTVAL, :patientId)
//          RETURNING bill_id INTO :billId`,
//         {
//           patientId: PATIENT_ID,
//           billId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
//         },
//         { autoCommit: false }
//       );
//       billId = newBillResult.outBinds.billId[0];
//     }

//     // 4. Add to bill_item
//     await connection.execute(
//       `INSERT INTO bill_item (item_id, bill_id, service_type, service_ref_id, description, amount)
//        VALUES (bill_item_seq.NEXTVAL, :billId, 'TEST', :bookingId, :description, :amount)`,
//       {
//         billId,
//         bookingId,
//         description: `Diagnostic Test: ${NAME}`,
//         amount: COST,
//       },
//       { autoCommit: false }
//     );

//     // 5. Update patient_bill total_amount
//     await connection.execute(
//       `UPDATE patient_bill
//        SET total_amount = (SELECT NVL(SUM(amount), 0) FROM bill_item WHERE bill_id = :billId)
//        WHERE bill_id = :billId`,
//       { billId },
//       { autoCommit: false }
//     );

//     await connection.commit();
//     res.json({ success: true, message: "Test approved and added to billing", billId });

//   } catch (err) {
//     if (connection) await connection.rollback();
//     console.error("❌ Error approving test:", err);
//     res.status(500).json({ success: false, message: "Internal server error" });
//   } finally {
//     if (connection) await connection.close();
//   }
// };

// module.exports = { approveDiagnosticTest };
