const express = require("express");
const router = express.Router();

const geofenceController = require("../controllers/geofenceController");

router.post("/", geofenceController.createGeofence);
router.get("/", geofenceController.getGeofences);

module.exports = router;