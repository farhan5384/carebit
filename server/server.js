require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json()); // ✅ For POST/PUT in future

// Routes
const departmentRoutes = require("./routes/departments");
app.use("/api/departments", departmentRoutes);

const patientRegisterRoutes = require("./routes/patientRegisterRoutes");
app.use("/api", patientRegisterRoutes);
const authenticationRoutes = require("./routes/authenticationRoutes");
app.use("/api", authenticationRoutes);

const pharmacyRoutes = require("./routes/pharmacyRoutes");
app.use("/api", pharmacyRoutes);
const pharmacyBillingRoutes = require("./routes/pharmacyBilling"); // adjust path
app.use("/api/billing", pharmacyBillingRoutes); // base URL
const doctorLoginRoutes = require("./routes/doctorLoginRoutes");
app.use("/api/doctors", doctorLoginRoutes);
const doctorBlogsRoutes = require('./routes/doctorBlogsRoutes');
app.use('/api/blogs', doctorBlogsRoutes);
const MdepartmentRoutes = require('./routes/ModifiedDeptRoutes');
app.use('/api', MdepartmentRoutes);
const diagnosticsRoutes = require("./routes/diagnosticsRoutes");
app.use("/api/diagnostics", diagnosticsRoutes);
const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admins", adminRoutes);

const adminDiagnosticsRoutes = require("./routes/diagoVerification");
app.use("/api/admins/diagnostics", adminDiagnosticsRoutes);

const patientDiagnosticsRoutes = require("./routes/patientDiagnosticsRoutes");
app.use("/api", patientDiagnosticsRoutes);
const diagnosticReportRoutes = require("./routes/diagnosticReportControllerRoutes");
app.use("/api/reports", diagnosticReportRoutes);

const doctorRoutes = require("./routes/doctorRoutes");
app.use("/api", doctorRoutes)
const appointmentRoutes = require("./routes/appointmentRoutes");
app.use("/api/appointments", appointmentRoutes);


const doctorAppointmentsRoutes = require("./routes/doctorAppointmentsRoutes");
app.use("/api/doctors/appointments", doctorAppointmentsRoutes);
const doctorApproveRoutes=require("./routes/afterApproveRoutes");
app.use("/api/appointments/review",doctorApproveRoutes);
app.use("/api/manage", require("./routes/manageRoutes"));

app.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});
