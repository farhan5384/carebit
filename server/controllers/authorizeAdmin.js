const authenticateToken = require("./authenticateToken");

function authorizeAdmin(req, res, next) {
  const requestedAdminId = req.params.id;
    console.log("authorizeAdmin: req.user.admin_id =", req.user.admin_id.toString());
  console.log("authorizeAdmin: req.params.id =", req.params.id);
  if (!req.user || req.user.admin_id.toString() !== requestedAdminId) {
    return res.status(403).json({ message: "Forbidden: You cannot access other admins' data" });
  }
  next();
}

module.exports = authorizeAdmin;
