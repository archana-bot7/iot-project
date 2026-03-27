const locationModel = require("../models/locationModel");

exports.updateLocation = async (req, res) => {
  try {
    const { personnelId, latitude, longitude } = req.body;

    const location = await locationModel.saveLocation(
      personnelId,
      latitude,
      longitude
    );

    res.json({
      success: true,
      message: "Location updated",
      data: location,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};