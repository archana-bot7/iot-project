const express = require("express");
const router = express.Router();

const attendanceController = require("../controllers/attendanceController");
const alertController = require("../controllers/alertController");
const locationController = require("../controllers/locationController");

// Attendance routes
router.post("/checkin", attendanceController.checkIn);
router.post("/checkout", attendanceController.checkOut);
router.get("/", attendanceController.getAllAttendance);
router.post("/", attendanceController.updateAttendance);
// New routes for geofence attendance
router.get("/", attendanceController.getAllAttendance); // Already present, kept for clarity
router.post("/override", attendanceController.manualOverride);
// Geofence status endpoint
router.get("/geofence-status", attendanceController.getGeofenceStatus);

// Alert routes
router.get("/alerts", alertController.getAlerts);
router.post("/alerts", alertController.createAlert);

// Location routes
router.post("/location/update", locationController.updateLocation);

module.exports = router;