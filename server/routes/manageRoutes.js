const express = require("express");
const router = express.Router();
const c = require("../controllers/manageController");
const authenticateToken = require("../controllers/authenticateToken");
const { requireAdmin } = require("../controllers/requireRole");
const { approveAppointment } = require("../controllers/doctor/afterApprove");

router.use(authenticateToken);

const pharmacy = requireAdmin("PHARMACY");
router.get("/medicines", pharmacy, c.listMedicines);
router.post("/medicines", pharmacy, c.addMedicine);
router.put("/medicines/:id", pharmacy, c.updateMedicine);
router.get("/sales", pharmacy, c.listSales);

const billing = requireAdmin("BILLING");
router.get("/bill-items", billing, c.listBillItems);
router.put("/bill-items/:itemId/pay", billing, c.markItemPaid);

const patients = requireAdmin("PATIENT_MANAGEMENT");
router.get("/patients", patients, c.listPatients);
router.get("/patients/:id", patients, c.getPatientRecord);

const appointments = requireAdmin("APPOINTMENT");
router.get("/appointments", appointments, c.listAppointments);
router.post("/appointments/approve", appointments, approveAppointment);
router.put("/appointments/:id/reject", appointments, c.rejectAppointment);

module.exports = router;
