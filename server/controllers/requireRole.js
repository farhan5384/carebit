const requirePatient = (req, res, next) =>
  req.user?.patient_id ? next() : res.status(403).json({ message: "Patients only" });

const requireDoctor = (req, res, next) =>
  req.user?.doctor_id ? next() : res.status(403).json({ message: "Doctors only" });

const hasPermission = (user, permission) =>
  Boolean(user?.admin_id) &&
  (user.role === "SUPERADMIN" || Boolean(user.permissions?.includes(permission)));

const requireAdmin = (permission) => (req, res, next) =>
  hasPermission(req.user, permission)
    ? next()
    : res.status(403).json({ message: "Access denied" });

module.exports = { requirePatient, requireDoctor, requireAdmin, hasPermission };
