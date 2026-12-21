const oracledb = require('oracledb');
const initOracleConnection = require('../database/config');

const payBillItem = async (req, res) => {
  const { itemId } = req.body;  // itemId here

  if (!itemId) {
    return res.status(400).json({ message: "Missing itemId" });
  }

  let connection;

  try {
    connection = await initOracleConnection();

    // 1. Get bill_id of the item
    const billItemResult = await connection.execute(
      `SELECT bill_id FROM bill_item WHERE item_id = :id`,
      [itemId],  // changed here
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (billItemResult.rows.length === 0) {
      return res.status(404).json({ message: "Bill item not found" });
    }

    const billId = billItemResult.rows[0].BILL_ID;

    // 2. Mark bill item as PAID
    await connection.execute(
      `UPDATE bill_item SET status = 'PAID' WHERE item_id = :id`,
      [itemId],  // changed here
      { autoCommit: false }
    );

    // 3. Recalculate patient_bill total (only remaining UNPAID items)
    await connection.execute(
      `UPDATE patient_bill
       SET total_amount = (SELECT NVL(SUM(amount), 0) FROM bill_item WHERE bill_id = :billId)
       WHERE bill_id = :billId`,
      { billId },
      { autoCommit: false }
    );

    // 4. Optionally: if all items are paid, mark whole bill as PAID
    await connection.execute(
      `UPDATE patient_bill
       SET status = 'PAID'
       WHERE bill_id = :billId AND NOT EXISTS (
         SELECT 1 FROM bill_item WHERE bill_id = :billId AND status = 'UNPAID'
       )`,
      { billId },
      { autoCommit: false }
    );

    await connection.commit();

    res.json({ success: true, message: "Bill item paid successfully", itemId });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error("Error in payBillItem:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { payBillItem };
