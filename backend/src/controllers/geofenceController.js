// Geofence listener for RFID taps
const { db } = require("../config/firebase");
const { isInsideGeofence } = require("../services/geofenceService");

function startGeofenceListener() {
  // Listen for RFID taps (existing)
  db.ref("rfid_taps").on("child_added", (snapshot) => {
    const tap = snapshot.val();
    if (!tap) return;
    const { regNo, name, uid, timestamp, lat, lng } = tap;
    const inside = isInsideGeofence(lat, lng);
    const status = inside ? "present" : "absent";
    console.log(`RFID tap received for ${regNo} (${name}) at [${lat}, ${lng}] → status: ${status}`);
    db.ref(`attendance/${regNo}`).update({
      name,
      status,
      lastSeen: timestamp,
      uid,
      lat,
      lng
    });
    try {
      const { getIO } = require("../config/websocket");
      const io = getIO();
      if (io) {
        io.emit("geofence-status", {
          regNo,
          name,
          uid,
          timestamp,
          lat,
          lng,
          status
        });
      }
    } catch (err) {
      console.error("WebSocket emit error:", err);
    }
  });

  // Listen for mock scan data (scans/latest)
  db.ref("scans/latest").on("value", async (snapshot) => {
    const scan = snapshot.val();
    if (!scan || !scan.uid) return;
    const { uid, timestamp } = scan;
    let { lat, lng } = scan;

    // Map uid to student info from students node (using rfid_uid as seen in screenshot)
    let regNo = uid;
    let student = null;
    try {
      const studentsSnap = await db.ref("students").once("value");
      const students = studentsSnap.val() || {};
      for (const key in students) {
        if (students[key].rfid_uid === uid || students[key].uid === uid) {
          regNo = key;
          student = students[key];
          break;
        }
      }
    } catch (err) {
      console.error("Error mapping uid to student info:", err);
    }

    // If scan doesn't have lat/lng, try to fetch from device location (using esp_id)
    if ((lat === undefined || lng === undefined) && student && student.esp_id) {
      try {
        const locSnap = await db.ref(`location/${student.esp_id}`).once("value");
        const loc = locSnap.val();
        if (loc && loc.lat !== undefined && loc.lng !== undefined) {
          lat = loc.lat;
          lng = loc.lng;
        }
      } catch (err) {
        console.error(`Error fetching location for device ${student.esp_id}:`, err);
      }
    }

    // Default coordinates if still missing (for demo purposes if needed, otherwise skip)
    if (lat === undefined || lng === undefined) {
      console.log(`No location found for student ${regNo}. Skipping geofence update.`);
      return;
    }

    const inside = isInsideGeofence(lat, lng);
    const status = inside ? "present" : "absent";
    const name = student ? student.name : "Unknown";

    console.log(`Scan processed for ${regNo} (${name}) at [${lat}, ${lng}] → status: ${status}`);

    db.ref(`attendance/${regNo}`).update({
      name,
      status,
      lastSeen: timestamp,
      uid,
      lat,
      lng
    });

    try {
      const { getIO } = require("../config/websocket");
      const io = getIO();
      if (io) {
        io.emit("geofence-status", {
          regNo,
          name,
          uid,
          timestamp,
          lat,
          lng,
          status
        });
      }
    } catch (err) {
      console.error("WebSocket emit error (scans/latest):", err);
    }
  });
}

module.exports.startGeofenceListener = startGeofenceListener;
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