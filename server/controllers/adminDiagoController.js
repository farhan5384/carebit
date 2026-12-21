const initOracleConnection = require("../database/config");
const oracledb = require("oracledb");



const approveBooking = async (req, res) => {
  const { booking_id } = req.params;

  if (!booking_id || isNaN(booking_id)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid booking ID" });
  }

  let connection;
  try {
    connection = await initOracleConnection();

    // 1. Get booking info
    const bookingResult = await connection.execute(
      `SELECT 
         b.patient_id, 
         b.test_id, 
         d.name, 
         d.cost
       FROM diagnostic_test_bookings b
       JOIN diagnostic_test_master d ON b.test_id = d.test_id
       WHERE b.booking_id = :booking_id`,
      { booking_id: parseInt(booking_id) },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (bookingResult.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    const booking = bookingResult.rows[0];
    const patient_id = booking.PATIENT_ID;
    const cost = booking.COST;
    
    console.log("✅ patient_id from DB:", patient_id, "cost:", cost);

    // 2. Approve the booking
    await connection.execute(
      `UPDATE diagnostic_test_bookings
       SET status = 'APPROVED', approved_time = SYSTIMESTAMP
       WHERE booking_id = :booking_id`,
      { booking_id: parseInt(booking_id) }
    );

    // 3. Check if there's already an UNPAID patient_bill for this patient
    let billId;
    const billResult = await connection.execute(
      `SELECT bill_id FROM patient_bill
       WHERE patient_id = :patient_id AND status = 'UNPAID'`,
      { patient_id },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (billResult.rows.length > 0) {
      billId = billResult.rows[0].BILL_ID;
    } else {
      // 3.1 Create new bill
      const billInsert = await connection.execute(
        `INSERT INTO patient_bill (bill_id, patient_id, status, total_amount)
         VALUES (patient_bill_seq.NEXTVAL, :patient_id, 'UNPAID', 0)
         RETURNING bill_id INTO :bill_id`,
        {
          patient_id,
          bill_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
        }
      );
      billId = billInsert.outBinds.bill_id[0];
    }

    // 4. Insert into bill_item
    await connection.execute(
      `INSERT INTO bill_item (item_id, bill_id, service_type, service_ref_id, amount)
       VALUES (bill_item_seq.NEXTVAL, :bill_id, 'DIAGNOSTIC', :booking_id, :cost)`,
      {
        bill_id: billId,
        booking_id: parseInt(booking_id),
        cost,
      }
    );

    // 5. Update total in patient_bill
    await connection.execute(
      `UPDATE patient_bill
       SET total_amount = (
         SELECT NVL(SUM(amount),0) FROM bill_item WHERE bill_id = :bill_id
       )
       WHERE bill_id = :bill_id`,
      { bill_id: billId }
    );

    await connection.commit();

    res.json({
      success: true,
      message: "Booking approved and billed successfully",
    });
  } catch (error) {
    console.error("❌ Error in approveBooking:", error);
    res.status(500).json({ success: false, message: "Approval failed" });
  } finally {
    if (connection) await connection.close();
  }
};

// Other functions
const getPendingBookings = async (req, res) => {
  let connection;
  try {
    connection = await initOracleConnection();
    const result = await connection.execute(
      `SELECT b.booking_id, b.patient_id, b.test_id, b.status, b.booking_time,
              p.first_name || ' ' || p.last_name AS patient_name,
              d.name AS test_name
       FROM diagnostic_test_bookings b
       JOIN patient p ON b.patient_id = p.patient_id
       JOIN diagnostic_test_master d ON b.test_id = d.test_id
       WHERE b.status = 'PENDING'
       ORDER BY b.booking_time DESC`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error("❌ Error in getPendingBookings:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch pending bookings" });
  } finally {
    if (connection) await connection.close();
  }
};

const rejectBooking = async (req, res) => {
  const { booking_id } = req.params;
  if (!booking_id || isNaN(booking_id)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid booking ID" });
  }

  let connection;
  try {
    connection = await initOracleConnection();
    await connection.execute(
      `UPDATE diagnostic_test_bookings
       SET status = 'REJECTED', approved_time = SYSTIMESTAMP
       WHERE booking_id = :booking_id`,
      { booking_id: parseInt(booking_id) },
      { autoCommit: true }
    );
    res.json({ success: true, message: "Booking rejected" });
  } catch (error) {
    console.error("❌ Error in rejectBooking:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to reject booking" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = {
  getPendingBookings,
  approveBooking,
  rejectBooking,
};

