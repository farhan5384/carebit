const oracledb = require("oracledb");
const initOracleConnection = require("../database/config");

const OBJ = { outFormat: oracledb.OUT_FORMAT_OBJECT };

// Opens a connection, runs the handler, rolls back on error and always closes.
const withDb = (handler) => async (req, res) => {
  let connection;
  try {
    connection = await initOracleConnection();
    await handler(req, res, connection);
  } catch (err) {
    console.error(err);
    if (connection) await connection.rollback().catch(() => {});
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    if (connection) await connection.close().catch(() => {});
  }
};

const lowerKeys = (row) =>
  Object.fromEntries(Object.entries(row).map(([k, v]) => [k.toLowerCase(), v]));

module.exports = { withDb, lowerKeys, OBJ };
