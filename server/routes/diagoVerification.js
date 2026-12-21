const express = require("express");
const router = express.Router();

const {
  getPendingBookings,
  approveBooking,
  rejectBooking,
} = require("../controllers/adminDiagoController");

const authenticateToken = require("../controllers/authenticateToken");

const authorizeManager = require("../controllers/authorizeAdmin");

//router.use(authenticateToken);
//router.use(authorizeManager); 


router.get("/:id/pending", getPendingBookings);
router.put("/:id/approve/:booking_id", approveBooking);
router.put("/:id/reject/:booking_id", rejectBooking);


module.exports = router;
