const express = require("express");
const router = express.Router();

const attendanceController = require("../controllers/attendanceController");
const alertController = require("../controllers/alertController");
const locationController = require("../controllers/locationController");

// Attendance routes
router.post("/checkin", attendanceController.checkIn);
router.post("/checkout", attendanceController.checkOut);

// Alert routes
router.get("/alerts", alertController.getAlerts);
router.post("/alerts", alertController.createAlert);

// Location routes
router.post("/location/update", locationController.updateLocation);

module.exports = router;