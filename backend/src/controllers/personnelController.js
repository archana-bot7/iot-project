const personnelModel = require("../models/personnelModel");

exports.getAllPersonnel = async (req, res) => {
  try {
    const data = await personnelModel.getAllPersonnel();

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createPersonnel = async (req, res) => {
  try {
    const newUser = req.body;
    const createdPersonnel = await personnelModel.createPersonnel(newUser);

    res.json({
      success: true,
      message: "Personnel created",
      data: createdPersonnel,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.verifyPersonnel = async (req, res) => {
  try {
    const { uid } = req.body;
    // Assuming UID entered by user maps to rfid_tag in database
    const person = await personnelModel.getPersonnelByRFID(uid);

    if (person) {
      res.json({
        success: true,
        data: person
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Invalid UID"
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};