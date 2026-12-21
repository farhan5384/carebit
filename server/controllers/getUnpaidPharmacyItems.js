const oracledb = require('oracledb');
const initOracleConnection = require('../database/config');

const getUnpaidPharmacyItems = async (req, res) => {
  const { patientId } = req.params;
  let connection;

  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `
      SELECT 
        bi.item_id,
        ps.sale_date,
        ps.quantity,
        ps.total_price,
        p.name AS medicine_name,
        p.price AS unit_price,
        p.description
      FROM bill_item bi
      JOIN pharmacy_sales ps ON bi.service_ref_id = ps.sale_id
      JOIN pharmacy p ON ps.medicine_id = p.medicine_id
      WHERE bi.service_type = 'PHARMACY'
        AND bi.status = 'UNPAID'
        AND ps.patient_id = :patientId
      ORDER BY ps.sale_date DESC
      `,
      [patientId],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const formatted = result.rows.map(item => ({
      itemId: item.ITEM_ID,
      name: item.MEDICINE_NAME,
      quantity: item.QUANTITY,
      unitPrice: item.UNIT_PRICE,
      amount: item.TOTAL_PRICE,
      date: new Date(item.SALE_DATE).toLocaleDateString("en-CA"),
      description: item.DESCRIPTION
    }));

    res.json({ items: formatted });

  } catch (err) {
    console.error("Error fetching unpaid pharmacy items:", err);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { getUnpaidPharmacyItems };
