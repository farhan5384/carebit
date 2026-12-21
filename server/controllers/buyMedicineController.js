const oracledb = require("oracledb");
const initOracleConnection = require("../database/config");

const buyMedicine = async (req, res) => {
  const { medicineId, quantity, patientId } = req.body;
  console.log("Request body:", req.body);

  if (!medicineId || !quantity || !patientId) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  let connection;

  try {
    connection = await initOracleConnection();

    // 1. Lock medicine row, check stock and price
    const medicineResult = await connection.execute(
      `SELECT medicine_count, price, availability FROM pharmacy WHERE medicine_id = :id FOR UPDATE`,
      [medicineId],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (medicineResult.rows.length === 0) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    const medicine = medicineResult.rows[0];

    if (medicine.AVAILABILITY === "N") {
      return res.status(400).json({ message: "This medicine is not available" });
    }

    if (medicine.MEDICINE_COUNT < quantity) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    const price = medicine.PRICE;

    // 2. Deduct stock
    await connection.execute(
      `UPDATE pharmacy SET medicine_count = medicine_count - :qty WHERE medicine_id = :id`,
      { qty: quantity, id: medicineId },
      { autoCommit: false }
    );

    // 3. Insert into pharmacy_sales and get sale_id
    const saleInsertResult = await connection.execute(
      `INSERT INTO pharmacy_sales (sale_id, medicine_id, patient_id, sale_date, quantity, total_price)
       VALUES (pharmacy_sales_seq.NEXTVAL, :medId, :pid, SYSDATE, :qty, :totalPrice)
       RETURNING sale_id INTO :saleId`,
      {
        medId: medicineId,
        pid: patientId,
        qty: quantity,
        totalPrice: price * quantity,
        saleId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: false }
    );

    const saleId = saleInsertResult.outBinds.saleId[0];

    // 4. Get or create unpaid patient_bill
    let billId;
    const billResult = await connection.execute(
      `SELECT bill_id FROM patient_bill WHERE patient_id = :pid AND status = 'UNPAID'`,
      [patientId],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (billResult.rows.length > 0) {
      billId = billResult.rows[0].BILL_ID;
    } else {
      const insertBillResult = await connection.execute(
        `INSERT INTO patient_bill (bill_id, patient_id, bill_date, status, total_amount)
         VALUES (patient_bill_seq.NEXTVAL, :pid, SYSDATE, 'UNPAID', 0)
         RETURNING bill_id INTO :id`,
        {
          pid: patientId,
          id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
        },
        { autoCommit: false }
      );
      billId = insertBillResult.outBinds.id[0];
    }

    // 5. Insert bill_item with service_ref_id = sale_id
    await connection.execute(
      `INSERT INTO bill_item (item_id, bill_id, service_type, service_ref_id, description, amount, status)
       VALUES (bill_item_seq.NEXTVAL, :billId, 'PHARMACY', :saleId, 'Medicine purchase', :amount, 'UNPAID')`,
      { billId, saleId, amount: price * quantity },
      { autoCommit: false }
    );

    // 6. Update total_amount in patient_bill
    await connection.execute(
      `UPDATE patient_bill
       SET total_amount = (SELECT NVL(SUM(amount), 0) FROM bill_item WHERE bill_id = :billId)
       WHERE bill_id = :billId`,
      { billId },
      { autoCommit: false }
    );

    // 7. Commit transaction
    await connection.commit();

    res.json({
      message: "Purchase successful",
      billId,
      saleId,
      amount: price * quantity,
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error("Error during medicine purchase:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { buyMedicine };
