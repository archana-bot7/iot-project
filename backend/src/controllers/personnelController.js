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
    // Assuming UID entered by user maps to rfid_uid in Firebase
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

exports.updatePersonnel = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, rfid_uid, esp_id, role } = req.body;
    
    // Clean up request body (only update what's provided)
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (rfid_uid !== undefined) updateData.rfid_uid = rfid_uid;
    if (esp_id !== undefined) updateData.esp_id = esp_id;
    if (role !== undefined) updateData.role = role;

    const result = await personnelModel.updatePersonnel(id, updateData);

    if (result) {
      res.json({
        success: true,
        message: "Personnel updated",
        data: result,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Personnel not found",
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};