const oracledb = require("oracledb");
const initOracleConnection = require("../database/config");

// ✅ টেস্ট টাইপ লোড
const getAllTestTypes = async (req, res) => {
  let connection;
  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT 
         test_id AS "test_id", 
         name AS "name", 
         test_type AS "test_type", 
         department AS "department"
       FROM diagnostic_test_master
       WHERE availability = 'Y'`,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error("টেস্ট টাইপ লোড করতে সমস্যা:", err);
    res.status(500).json({ success: false, message: "সার্ভার এরর" });
  } finally {
    if (connection) await connection.close();
  }
};

const getPendingReportsByTest = async (req, res) => {
  const { testId } = req.params;
  console.log("🔍 Controller received testId:", testId);

  if (!testId || isNaN(testId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid or missing testId" });
  }

  let connection;
  try {
    connection = await initOracleConnection();

    const result = await connection.execute(
      `SELECT 
         bi.item_id AS "item_id", 
         bi.bill_id AS "bill_id", 
         bi.service_ref_id AS "booking_id", 
         dtm.name AS "test_name",
         dtm.test_type AS "test_type", 
         dtm.department AS "department", 
         dtm.cost AS "cost", 
         dtb.booking_time AS "booking_time"
       FROM bill_item bi
       JOIN diagnostic_test_bookings dtb ON bi.service_ref_id = dtb.booking_id
       JOIN diagnostic_test_master dtm ON dtb.test_id = dtm.test_id
       WHERE bi.service_type = 'DIAGNOSTIC'
         AND bi.status = 'PAID'
         AND dtm.test_id = :testId
         AND NOT EXISTS (
           SELECT 1 FROM diagnostic_test_reports r
           WHERE r.booking_id = bi.service_ref_id
         )`,
      { testId: parseInt(testId) },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error("পেন্ডিং রিপোর্ট লোড করতে সমস্যা:", err);
    res.status(500).json({ success: false, message: "সার্ভার এরর" });
  } finally {
    if (connection) await connection.close();
  }
};

// ✅ রিপোর্ট সাবমিট
const submitTestReport = async (req, res) => {
  const { bookingId } = req.params;
  const { findings, recommendations, summary } = req.body;
  let connection;

  try {
    connection = await initOracleConnection();

    // Optional early commit to avoid hanging transactions
    await connection.execute(`BEGIN COMMIT; END;`);

    const insertReport = await connection.execute(
      `INSERT INTO diagnostic_test_reports (
         report_id,
         booking_id,
         technician_id,
         findings,
         recommendations,
         summary,
         status
       ) VALUES (
         diagnostic_report_seq.NEXTVAL,
         :bookingId,
         :techId,
         :findings,
         :recommendations,
         :summary,
         'COMPLETED'
       ) RETURNING report_id INTO :reportId`,
      {
        bookingId,
        techId: req.user.admin_id, // ✅ ঠিক এই নামটাই ব্যবহার করতে হবে

        findings,
        recommendations,
        summary,
        reportId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );

  

    await connection.commit();
    res.json({
      success: true,
      message: "রিপোর্ট সফলভাবে সাবমিট হয়েছে",
      reportId: insertReport.outBinds.reportId[0],
    });
  } catch (err) {
    if (connection) await connection.rollback();
    console.error("রিপোর্ট সাবমিট করতে সমস্যা:", err);
    res.status(500).json({ success: false, message: "রিপোর্ট সাবমিট ব্যর্থ" });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = {
  getAllTestTypes,
  getPendingReportsByTest,
  submitTestReport,
};
