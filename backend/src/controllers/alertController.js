const attendanceModel = require("../models/attendanceModel");

exports.getAlerts = async (req, res) => {
  try {
    const alerts = await attendanceModel.getAllAlerts();

    res.json({
      success: true,
      data: alerts,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createAlert = async (req, res) => {
  try {
    const { personnelId, type, message } = req.body;

    const alert = await attendanceModel.createAlert(personnelId, type, message);

    res.json({
      success: true,
      message: "Alert created",
      data: alert,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};