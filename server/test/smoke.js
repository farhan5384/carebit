// End-to-end API test. Needs a running server on a database loaded with
// schema.sql and seed.sql (it creates data, so never run it on real data).
const assert = require("node:assert");

const BASE = process.env.API_URL || "http://localhost:5000/api";
let failures = 0;

async function call(path, { method = "GET", token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

async function step(name, fn) {
  try {
    await fn();
    console.log("PASS", name);
  } catch (err) {
    failures += 1;
    console.log("FAIL", name, "-", err.message);
  }
}

async function ok(path, options) {
  const res = await call(path, options);
  assert.ok(res.status < 300, `${path} -> ${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
}

const login = async (role, email, password) =>
  (await ok(`/${role}/login`, { method: "POST", body: { email, password } }));

const tomorrow = (n = 1) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

(async () => {
  let patient, doctor, admin, other;

  await step("public pages", async () => {
    for (const path of [
      "/departments", "/departments/9000", "/Apdepartments", "/doctors", "/doctor/7001",
      "/doctor/7001/schedule", "/pharmacy", "/diagnostics/all",
    ]) await ok(path);
  });

  await step("demo logins (twice, so the hashed password is used)", async () => {
    for (let i = 0; i < 2; i++) {
      patient = await login("patients", "demo.patient@example.com", "Patient@123");
      doctor = await login("doctors", "demo.doctor@example.com", "Doctor@123");
      admin = await login("admins", "demo.admin@example.com", "Admin@123");
    }
  });

  await step("register a new patient", async () => {
    const body = {
      first_name: "Test", last_name: "User", email: "test.user@example.com", password: "Secret@123",
      age: 30, gender: "Female", phone: "01800000000", blood_group: "A+", address: "Dhaka",
    };
    await ok("/patients/register", { method: "POST", body });
    other = await login("patients", body.email, body.password);
  });

  await step("own profiles", async () => {
    await ok(`/patients/${patient.patient_id}`, { token: patient.token });
    await ok(`/doctors/${doctor.doctor_id}`, { token: doctor.token });
    await ok(`/admins/${admin.admin_id}`, { token: admin.token });
  });

  const book = async (days) =>
    (await ok("/appointments/book", {
      method: "POST", token: patient.token,
      body: { doctor_id: 7001, problem_description: "Checkup", appointment_date: tomorrow(days) },
    })).appointment_id;

  await step("appointments: book, approve, reject, cancel", async () => {
    const first = await book(1);
    const pending = await ok(`/doctors/appointments/7001/pending?appointmentDate=${tomorrow(1)}`, { token: doctor.token });
    assert.strictEqual(pending.data.length, 1);
    await ok("/appointments/review/approve", { method: "POST", token: doctor.token, body: { appointment_id: first } });
    const second = await book(2);
    await ok("/manage/appointments/approve", { method: "POST", token: admin.token, body: { appointment_id: second } });
    await ok(`/manage/appointments/${await book(3)}/reject`, { method: "PUT", token: admin.token });
    await ok(`/appointments/${await book(4)}/cancel`, { method: "PUT", token: patient.token });
    const mine = await ok("/appointments/mine", { token: patient.token });
    assert.strictEqual(mine.data.filter((a) => a.is_upcoming === 1).length, 2);
  });

  await step("diagnostic test: book and approve", async () => {
    await ok("/diagnostics/book", { method: "POST", token: patient.token, body: { test_id: 1803 } });
    const pending = await ok(`/admins/diagnostics/${admin.admin_id}/pending`, { token: admin.token });
    await ok(`/admins/diagnostics/${admin.admin_id}/approve/${pending.data[0].BOOKING_ID}`, { method: "PUT", token: admin.token });
    const history = await ok(`/patients/${patient.patient_id}/bookings`, { token: patient.token });
    assert.strictEqual(history.data[0].STATUS, "APPROVED");
  });

  await step("pharmacy: admin adds and edits, patient buys", async () => {
    const medicine = { name: "Test Medicine", medicine_count: 10, price: 4, availability: "Y", expiry_date: "2030-01-01" };
    await ok("/manage/medicines", { method: "POST", token: admin.token, body: medicine });
    const list = await ok("/manage/medicines", { token: admin.token });
    const id = list.data.find((m) => m.name === "Test Medicine").medicine_id;
    await ok(`/manage/medicines/${id}`, { method: "PUT", token: admin.token, body: { ...medicine, medicine_count: 20 } });
    for (let i = 0; i < 2; i++) {
      await ok("/pharmacy/buy", { method: "POST", token: patient.token, body: { medicineId: id, quantity: 2 } });
    }
    assert.ok((await ok("/manage/sales", { token: admin.token })).data.length >= 2);
  });

  await step("billing: pay one, pay rest, counter payment, lab report", async () => {
    const bills = () => ok(`/billing/items/${patient.patient_id}`, { token: patient.token });
    let data = await bills();
    assert.strictEqual(data.unpaid.appointment.length, 2);
    assert.strictEqual(data.unpaid.test.length, 1);
    assert.strictEqual(data.unpaid.pharmacy.length, 2);
    await ok("/billing/pay-item", { method: "POST", token: patient.token, body: { itemId: data.unpaid.test[0].itemId } });
    await ok(`/manage/bill-items/${data.unpaid.appointment[0].itemId}/pay`, { method: "PUT", token: admin.token });
    data = await bills();
    const rest = Object.values(data.unpaid).flat().map((i) => i.itemId);
    await ok("/billing/pay-items", { method: "POST", token: patient.token, body: { itemIds: rest } });
    assert.strictEqual(Object.values((await bills()).unpaid).flat().length, 0);
    await ok(`/billing/unpaid-pharmacy/${patient.patient_id}`, { token: patient.token });
    await ok(`/billing/paid-pharmacy/${patient.patient_id}`, { token: patient.token });

    await ok("/reports/test-types", { token: admin.token });
    const pending = await ok("/reports/pending/1803", { token: admin.token });
    assert.strictEqual(pending.data.length, 1);
    await ok(`/reports/submit/${pending.data[0].booking_id}`, {
      method: "POST", token: admin.token, body: { findings: "ok", recommendations: "none", summary: "normal" },
    });
  });

  await step("admin records and billing lists", async () => {
    await ok("/manage/bill-items", { token: admin.token });
    await ok("/manage/bill-items?status=PAID", { token: admin.token });
    await ok("/manage/appointments", { token: admin.token });
    assert.strictEqual((await ok("/manage/patients?q=test.user", { token: admin.token })).data.length, 1);
    await ok(`/manage/patients/${patient.patient_id}`, { token: admin.token });
  });

  await step("doctor blogs: create, read, edit, delete", async () => {
    await ok("/blogs", { method: "POST", token: doctor.token, body: { title: "T", content: "C" } });
    const blog = (await ok("/blogs/doctor/7001")).data[0];
    await ok(`/blogs/${blog.blogId}`);
    await ok(`/blogs/${blog.blogId}`, { method: "PUT", token: doctor.token, body: { title: "T2" } });
    await ok(`/blogs/${blog.blogId}`, { method: "DELETE", token: doctor.token });
  });

  await step("access control", async () => {
    const status = async (path, options) => (await call(path, options)).status;
    assert.strictEqual(await status("/manage/patients"), 401);
    assert.strictEqual(await status("/manage/patients", { token: patient.token }), 403);
    assert.strictEqual(await status(`/billing/items/${patient.patient_id}`, { token: other.token }), 403);
    assert.strictEqual(await status("/pharmacy/buy", { method: "POST", token: patient.token, body: { medicineId: 6401, quantity: -1 } }), 400);
    assert.strictEqual(await status("/blogs", { method: "POST", token: patient.token, body: { title: "x", content: "x" } }), 403);
  });

  console.log(failures ? `${failures} step(s) failed` : "All steps passed");
  process.exit(failures ? 1 : 0);
})();
