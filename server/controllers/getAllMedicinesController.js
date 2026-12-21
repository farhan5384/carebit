const oracledb = require('oracledb');
const initOracleConnection = require('../database/config');

const getAllMedicines = async (req, res) => {
  let connection;

  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT medicine_id, name, generic_name, bill_type, type_of, company,
              medicine_count, price, availability, expiry_date, description
       FROM pharmacy`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    // result.rows ekhon object array
    res.json(result.rows);

  } catch (err) {
    console.error('❌ Error fetching medicines:', err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { getAllMedicines };
