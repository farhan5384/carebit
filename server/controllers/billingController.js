const { withDb, OBJ } = require("../utils/db");

// All of one patient's bill items, grouped the way the billing page shows them.
const getBillItems = withDb(async (req, res, con) => {
  const result = await con.execute(
    `SELECT bi.item_id, bi.service_type, bi.amount, bi.status, bi.discount_reason,
            TO_CHAR(pb.bill_date, 'YYYY-MM-DD') AS bill_date,
            d.name AS doctor_name, TO_CHAR(a.appointment_date, 'YYYY-MM-DD') AS appointment_date,
            t.name AS test_name, TO_CHAR(b.booking_time, 'YYYY-MM-DD') AS booking_date,
            m.name AS medicine_name, m.description AS medicine_description,
            ps.quantity, ps.total_price, TO_CHAR(ps.sale_date, 'YYYY-MM-DD') AS sale_date
     FROM bill_item bi
     JOIN patient_bill pb ON pb.bill_id = bi.bill_id
     LEFT JOIN appointment a ON bi.service_type = 'APPOINTMENT' AND a.appointment_id = bi.service_ref_id
     LEFT JOIN doctor d ON d.doctor_id = a.doctor_id
     LEFT JOIN diagnostic_test_bookings b ON bi.service_type = 'DIAGNOSTIC' AND b.booking_id = bi.service_ref_id
     LEFT JOIN diagnostic_test_master t ON t.test_id = b.test_id
     LEFT JOIN pharmacy_sales ps ON bi.service_type = 'PHARMACY' AND ps.sale_id = bi.service_ref_id
     LEFT JOIN pharmacy m ON m.medicine_id = ps.medicine_id
     WHERE pb.patient_id = :patientId
     ORDER BY bi.item_id DESC`,
    { patientId: Number(req.params.patientId) },
    OBJ
  );

  const empty = () => ({ admission: [], appointment: [], test: [], pharmacy: [] });
  const data = { unpaid: empty(), paid: empty() };

  for (const r of result.rows) {
    const bucket = r.STATUS === "PAID" ? data.paid : data.unpaid;
    const base = { itemId: r.ITEM_ID, amount: r.AMOUNT || 0 };
    if (r.SERVICE_TYPE === "APPOINTMENT") {
      bucket.appointment.push({
        ...base,
        doctor: r.DOCTOR_NAME,
        date: r.APPOINTMENT_DATE,
        status: r.STATUS,
        discount: r.DISCOUNT_REASON,
      });
    } else if (r.SERVICE_TYPE === "DIAGNOSTIC") {
      bucket.test.push({ ...base, name: r.TEST_NAME, date: r.BOOKING_DATE });
    } else if (r.SERVICE_TYPE === "PHARMACY") {
      bucket.pharmacy.push({
        ...base,
        name: r.MEDICINE_NAME,
        quantity: r.QUANTITY,
        unitPrice: r.QUANTITY ? r.TOTAL_PRICE / r.QUANTITY : r.TOTAL_PRICE,
        date: r.SALE_DATE,
        description: r.MEDICINE_DESCRIPTION,
      });
    }
  }

  res.json({ success: true, ...data });
});

// A patient may only pay items on their own bills.
const ownsBillItems = async (req, res, next) => {
  const ids = req.body.itemIds || [req.body.itemId];
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every((id) => Number(id) > 0)) {
    return res.status(400).json({ message: "Missing itemId" });
  }
  let allowed = false;
  await withDb(async (_req, _res, con) => {
    for (const id of ids) {
      const found = await con.execute(
        `SELECT 1 FROM bill_item bi JOIN patient_bill pb ON pb.bill_id = bi.bill_id
         WHERE bi.item_id = :id AND pb.patient_id = :patientId`,
        { id: Number(id), patientId: req.user.patient_id }
      );
      if (found.rows.length === 0) {
        return res.status(403).json({ message: "This bill item is not yours" });
      }
    }
    allowed = true;
  })(req, res);
  if (allowed) next();
};

module.exports = { getBillItems, ownsBillItems };
