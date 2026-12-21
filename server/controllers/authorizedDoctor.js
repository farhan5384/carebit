const authenticateToken = require("./authenticateToken");

function authorizeDoctor(req, res, next) {
  const requestedDoctorId = req.params.id;
  if (String(req.user.doctor_id) !== requestedDoctorId) {
    return res.status(403).json({ message: "Forbidden: You cannot access other doctors' data" });
  }
  next();
}
module.exports = authorizeDoctor ;