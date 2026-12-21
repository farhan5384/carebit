const oracledb = require('oracledb');
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

async function initOracleConnection() {
  let con;

  try {
    con = await oracledb.getConnection({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECT_STRING
    });

    console.log(' Oracle DB connected');
    return con;
  } catch (err) {
    console.error(' Oracle connection error:', err);
    throw err;
  }
}

module.exports=initOracleConnection;