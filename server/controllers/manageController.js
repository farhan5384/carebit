// Admin sections: pharmacy inventory, billing, patient records, appointments.
const { withDb, lowerKeys, OBJ } = require("../utils/db");

const fail = (res, message) => res.status(400).json({ success: false, message });

// ---------- Pharmacy ----------
function readMedicine(body) {
  const text = (v) => (v ? String(v).trim() : "") || null;
  const price = Number(body.price);
  const stock = Number(body.medicine_count);
  if (!text(body.name)) return { error: "Name is required" };
  if (body.price === "" || !Number.isFinite(price) || price < 0) return { error: "Price must be 0 or more" };
  if (body.medicine_count === "" || !Number.isInteger(stock) || stock < 0) {
    return { error: "Stock must be a whole number, 0 or more" };
  }
  return {
    values: {
      name: text(body.name),
      generic_name: text(body.generic_name),
      type_of: text(body.type_of),
      company: text(body.company),
      medicine_count: stock,
      price,
      availability: body.availability === "N" ? "N" : "Y",
      expiry_date: text(body.expiry_date),
      description: text(body.description),
    },
  };
}

const listMedicines = withDb(async (req, res, con) => {
  const result = await con.execute(
    `SELECT medicine_id, name, generic_name, type_of, company, medicine_count, price,
            availability, TO_CHAR(expiry_date, 'YYYY-MM-DD') AS expiry_date, description
     FROM pharmacy ORDER BY LOWER(name)`,
    [],
    OBJ
  );
  res.json({ success: true, data: result.rows.map(lowerKeys) });
});

const addMedicine = withDb(async (req, res, con) => {
  const { values, error } = readMedicine(req.body);
  if (error) return fail(res, error);
  await con.execute(
    `INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company,
                           medicine_count, price, availability, expiry_date, description)
     VALUES (medicine_id_seq.NEXTVAL, :name, :generic_name, 'PHARMACY', :type_of, :company,
             :medicine_count, :price, :availability, TO_DATE(:expiry_date, 'YYYY-MM-DD'), :description)`,
    values,
    { autoCommit: true }
  );
  res.status(201).json({ success: true });
});

const updateMedicine = withDb(async (req, res, con) => {
  const { values, error } = readMedicine(req.body);
  if (error) return fail(res, error);
  const result = await con.execute(
    `UPDATE pharmacy SET name = :name, generic_name = :generic_name, type_of = :type_of,
            company = :company, medicine_count = :medicine_count, price = :price,
            availability = :availability, expiry_date = TO_DATE(:expiry_date, 'YYYY-MM-DD'),
            description = :description
     WHERE medicine_id = :id`,
    { ...values, id: Number(req.params.id) },
    { autoCommit: true }
  );
  if (!result.rowsAffected) return fail(res, "Medicine not found");
  res.json({ success: true });
});

const listSales = withDb(async (req, res, con) => {
  const result = await con.execute(
    `SELECT s.sale_id, m.name AS medicine_name, p.first_name || ' ' || p.last_name AS patient_name,
            s.quantity, s.total_price, TO_CHAR(s.sale_date, 'YYYY-MM-DD') AS sale_date
     FROM pharmacy_sales s
     JOIN pharmacy m ON m.medicine_id = s.medicine_id
     JOIN patient p ON p.patient_id = s.patient_id
     ORDER BY s.sale_id DESC FETCH FIRST 20 ROWS ONLY`,
    [],
    OBJ
  );
  res.json({ success: true, data: result.rows.map(lowerKeys) });
});

// ---------- Billing ----------
const listBillItems = withDb(async (req, res, con) => {
  const status = ["PAID", "UNPAID"].includes(req.query.status) ? req.query.status : null;
  const result = await con.execute(
    `SELECT bi.item_id, bi.bill_id, pb.patient_id, p.first_name || ' ' || p.last_name AS patient_name,
            bi.service_type, bi.amount, bi.status, TO_CHAR(pb.bill_date, 'YYYY-MM-DD') AS bill_date
     FROM bill_item bi
     JOIN patient_bill pb ON pb.bill_id = bi.bill_id
     JOIN patient p ON p.patient_id = pb.patient_id
     WHERE (:status IS NULL OR bi.status = :status)
     ORDER BY bi.item_id DESC FETCH FIRST 200 ROWS ONLY`,
    { status },
    OBJ
  );
  const totals = await con.execute(
    `SELECT NVL(SUM(CASE WHEN status = 'PAID' THEN amount END), 0) AS paid,
            NVL(SUM(CASE WHEN status = 'UNPAID' THEN amount END), 0) AS unpaid
     FROM bill_item`,
    [],
    OBJ
  );
  res.json({ success: true, data: result.rows.map(lowerKeys), totals: lowerKeys(totals.rows[0]) });
});

// Records a payment received at the counter.
const markItemPaid = withDb(async (req, res, con) => {
  const id = Number(req.params.itemId);
  const updated = await con.execute(
    `UPDATE bill_item SET status = 'PAID' WHERE item_id = :id AND status = 'UNPAID'`,
    { id }
  );
  if (!updated.rowsAffected) return fail(res, "Item not found or already paid");
  await con.execute(
    `UPDATE patient_bill pb SET status = 'PAID'
     WHERE pb.bill_id = (SELECT bill_id FROM bill_item WHERE item_id = :id)
       AND NOT EXISTS (SELECT 1 FROM bill_item x WHERE x.bill_id = pb.bill_id AND x.status = 'UNPAID')`,
    { id }
  );
  await con.commit();
  res.json({ success: true });
});

// ---------- Patient records ----------
const listPatients = withDb(async (req, res, con) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  const result = await con.execute(
    `SELECT patient_id, first_name || ' ' || last_name AS name, email, phone, age, gender, blood_group
     FROM patient
     WHERE :q IS NULL
        OR LOWER(first_name || ' ' || last_name) LIKE '%' || :q || '%'
        OR LOWER(email) LIKE '%' || :q || '%'
        OR phone LIKE '%' || :q || '%'
     ORDER BY patient_id DESC FETCH FIRST 100 ROWS ONLY`,
    { q: q || null },
    OBJ
  );
  res.json({ success: true, data: result.rows.map(lowerKeys) });
});

const getPatientRecord = withDb(async (req, res, con) => {
  const id = Number(req.params.id);
  const appointments = await con.execute(
    `SELECT TO_CHAR(a.appointment_date, 'YYYY-MM-DD') AS appointment_date, d.name AS doctor_name, a.status
     FROM appointment a JOIN doctor d ON d.doctor_id = a.doctor_id
     WHERE a.patient_id = :id ORDER BY a.appointment_date DESC`,
    { id },
    OBJ
  );
  const tests = await con.execute(
    `SELECT TO_CHAR(b.booking_time, 'YYYY-MM-DD') AS booking_date, t.name AS test_name, b.status
     FROM diagnostic_test_bookings b JOIN diagnostic_test_master t ON t.test_id = b.test_id
     WHERE b.patient_id = :id ORDER BY b.booking_time DESC`,
    { id },
    OBJ
  );
  const due = await con.execute(
    `SELECT NVL(SUM(bi.amount), 0) AS due FROM bill_item bi
     JOIN patient_bill pb ON pb.bill_id = bi.bill_id
     WHERE pb.patient_id = :id AND bi.status = 'UNPAID'`,
    { id },
    OBJ
  );
  res.json({
    success: true,
    appointments: appointments.rows.map(lowerKeys),
    tests: tests.rows.map(lowerKeys),
    due: due.rows[0].DUE,
  });
});

// ---------- Appointments ----------
const listAppointments = withDb(async (req, res, con) => {
  const allowed = ["PENDING", "APPROVED", "REJECTED", "CANCELLED_BY_PATIENT"];
  const status = allowed.includes(req.query.status) ? req.query.status : null;
  const result = await con.execute(
    `SELECT a.appointment_id, TO_CHAR(a.appointment_date, 'YYYY-MM-DD') AS appointment_date,
            p.first_name || ' ' || p.last_name AS patient_name, d.name AS doctor_name,
            a.serial_number, TO_CHAR(a.expected_time, 'HH24:MI') AS expected_time, a.status
     FROM appointment a
     JOIN patient p ON p.patient_id = a.patient_id
     JOIN doctor d ON d.doctor_id = a.doctor_id
     WHERE (:status IS NULL OR a.status = :status)
     ORDER BY a.appointment_date DESC, a.appointment_id DESC FETCH FIRST 200 ROWS ONLY`,
    { status },
    OBJ
  );
  res.json({ success: true, data: result.rows.map(lowerKeys) });
});

const rejectAppointment = withDb(async (req, res, con) => {
  const result = await con.execute(
    `UPDATE appointment SET status = 'REJECTED' WHERE appointment_id = :id AND status = 'PENDING'`,
    { id: Number(req.params.id) },
    { autoCommit: true }
  );
  if (!result.rowsAffected) return fail(res, "Appointment is not pending");
  res.json({ success: true });
});

module.exports = {
  listMedicines, addMedicine, updateMedicine, listSales,
  listBillItems, markItemPaid,
  listPatients, getPatientRecord,
  listAppointments, rejectAppointment,
};
