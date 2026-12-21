function authorizePatientAccess(req, res, next) {
  const requestedId = parseInt(req.params.patientId);
  const tokenPatientId = req.user.patient_id;
    console.log("Requested patientId:", requestedId, "Token patient_id:", tokenPatientId);
  if (requestedId !== tokenPatientId) {
    return res.status(403).json({ message: "Forbidden: Unauthorized access" });
  }

  next(); // Authorized, proceed to route handler
}

module.exports = authorizePatientAccess;
