const geofenceService = require("../services/geofenceService");

exports.createGeofence = async (req, res) => {
  try {
    const { name, coordinates } = req.body;

    const geofence = await geofenceService.createGeofence(name, coordinates);

    res.json({
      success: true,
      message: "Geofence created",
      data: geofence,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getGeofences = async (req, res) => {
  try {
    const fences = await geofenceService.getAllGeofences();

    res.json({
      success: true,
      data: fences,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};