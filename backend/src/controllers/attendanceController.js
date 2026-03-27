const attendanceModel = require("../models/attendanceModel");
const personnelModel = require("../models/personnelModel");

exports.checkIn = async (req, res) => {
  try {
    const { rfid } = req.body;

    const personnel = await personnelModel.getPersonnelByRFID(rfid);
    if (!personnel) {
      return res.status(404).json({ error: "Personnel not found for this RFID tag" });
    }

    const result = await attendanceModel.createCheckIn(personnel.id);

    res.json({
      success: true,
      message: "Check-in recorded",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.checkOut = async (req, res) => {
  try {
    const { rfid } = req.body;

    const personnel = await personnelModel.getPersonnelByRFID(rfid);
    if (!personnel) {
      return res.status(404).json({ error: "Personnel not found for this RFID tag" });
    }

    const result = await attendanceModel.createCheckOut(personnel.id);

    res.json({
      success: true,
      message: "Check-out recorded",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};