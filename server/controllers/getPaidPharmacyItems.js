const oracledb = require('oracledb');
const initOracleConnection = require('../database/config');

const getPaidPharmacyItems = async (req, res) => {
  const { patientId } = req.params;

  if (!patientId) {
    return res.status(400).json({ message: "Missing patientId" });
  }

  let connection;

  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT
         bi.item_id,
         bi.amount,
         bi.description,
         bi.bill_id,
         ps.sale_date,
         ps.quantity,
         ps.total_price,
         p.name AS medicine_name,
         p.price AS unit_price
       FROM bill_item bi
       JOIN patient_bill pb ON bi.bill_id = pb.bill_id
       JOIN pharmacy_sales ps ON bi.service_ref_id = ps.sale_id
       JOIN pharmacy p ON ps.medicine_id = p.medicine_id
       WHERE bi.status = 'PAID'
         AND bi.service_type = 'PHARMACY'
         AND pb.patient_id = :patientId`,
      { patientId: parseInt(patientId) },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const paidItems = result.rows.map(row => ({
      itemId: row.ITEM_ID,
      medicineName: row.MEDICINE_NAME,
      quantity: row.QUANTITY,
      unitPrice: row.UNIT_PRICE,
      amount: row.AMOUNT,
      date: new Date(row.SALE_DATE).toLocaleDateString("en-CA"),
      description: row.DESCRIPTION,
    }));

    res.json({ success: true, data: paidItems });

  } catch (error) {
    console.error("Error fetching paid pharmacy items:", error);
    res.status(500).json({ message: "Internal server error" });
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

module.exports = {
  getPaidPharmacyItems
};
