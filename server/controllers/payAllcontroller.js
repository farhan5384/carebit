const oracledb = require('oracledb');
const initOracleConnection = require('../database/config');

const payMultipleBillItems = async (req, res) => {
  const { itemIds } = req.body;
  if (!Array.isArray(itemIds) || itemIds.length === 0) {
    return res.status(400).json({ message: "Missing or empty itemIds array" });
  }

  let connection;
  try {
    connection = await initOracleConnection();

    // 1. Mark all items PAID
    await connection.executeMany(
      `UPDATE bill_item SET status = 'PAID' WHERE item_id = :itemId`,
      itemIds.map(id => ({ itemId: id })),
      { autoCommit: false }
    );

    // Prepare dynamic binds
    const placeholders = itemIds.map((_, i) => `:id${i}`).join(',');
    const binds = {};
    itemIds.forEach((id, i) => binds[`id${i}`] = id);

    // 2. Get distinct bill_ids from these items
    const result = await connection.execute(
      `SELECT DISTINCT bill_id FROM bill_item WHERE item_id IN (${placeholders})`,
      binds,
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const billIds = result.rows.map(row => row.BILL_ID);

    for (const billId of billIds) {
      // Optional: only update if needed
      // Update total_amount for each bill (usually done when adding items)
      await connection.execute(
        `UPDATE patient_bill
         SET total_amount = (SELECT NVL(SUM(amount), 0) FROM bill_item WHERE bill_id = :billId)
         WHERE bill_id = :billId`,
        { billId },
        { autoCommit: false }
      );

      // Mark bill as PAID if all items are paid
      await connection.execute(
        `UPDATE patient_bill
         SET status = 'PAID'
         WHERE bill_id = :billId AND NOT EXISTS (
           SELECT 1 FROM bill_item WHERE bill_id = :billId AND status = 'UNPAID'
         )`,
        { billId },
        { autoCommit: false }
      );
    }

    await connection.commit();
    res.json({ success: true, billIds });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error("Error in payMultipleBillItems:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { payMultipleBillItems };
