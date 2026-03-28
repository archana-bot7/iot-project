const { db } = require("../config/firebase");
const { isInsideGeofence } = require("../services/geofenceService");
const attendanceModel = require("../models/attendanceModel");
const personnelModel = require("../models/personnelModel");

// Geofence status for scans
exports.getGeofenceStatus = async (req, res) => {
  try {
    const scansSnap = await db.ref("scans").once("value");
    const scans = scansSnap.val() || {};
    const results = [];
    for (const key in scans) {
      const scan = scans[key];
      if (scan && scan.lat !== undefined && scan.lng !== undefined) {
        const present = isInsideGeofence(scan.lat, scan.lng);
        results.push({
          uid: scan.uid,
          status: present ? "present" : "absent",
          ...scan,
        });
      }
    }
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all attendance records (Consolidated)
exports.getAllAttendance = async (req, res) => {
  try {
    const { date, uid } = req.query;
    let data;
    if (uid) {
      data = await attendanceModel.getAttendanceByUser(uid);
      if (date) {
        data = data.filter(r => r.check_in && r.check_in.startsWith(date));
      }
    } else {
      data = await attendanceModel.getAllAttendance(date);
    }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Manual override attendance status
exports.manualOverride = async (req, res) => {
  try {
    const { regNo, status } = req.body;
    if (!regNo || !status) {
      return res.status(400).json({ error: "regNo and status are required" });
    }
    // Update in both the attendance node (by regNo) and possibly the model-based records
    await db.ref(`attendance/${regNo}`).update({ status });
    
    res.json({ success: true, message: `Status for ${regNo} set to ${status}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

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

exports.updateAttendance = async (req, res) => {
  try {
    const { uid, date, status, clock_in, clock_out, notes } = req.body;
    const result = await attendanceModel.updateAttendance(uid, date, {
        status,
        clock_in,
        clock_out,
        notes
    });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};