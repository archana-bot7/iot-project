const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');

console.log("Initializing secure Node.js Backend Service...\n");

// 1. Initialize Firebase Admin SDK
// IMPORTANT: You must place your valid 'serviceAccountKey.json' extracted from your Firebase Console in this exact root directory.
let serviceAccount;
try {
  serviceAccount = require('./serviceAccountKey.json');
} catch (err) {
  console.error("CRITICAL ERROR: 'serviceAccountKey.json' not found in root directory!");
  console.error("Please download it from Firebase Project Settings -> Service Accounts -> Generate Private Key");
  console.error("Execution paused until key is provided.");
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://iot-attendance-b31d6-default-rtdb.firebaseio.com"
});

const db = admin.database();

// 2. Initialize Express app
const app = express();
app.use(cors());
app.use(express.json());

// 3. Geofence logic (Haversine Formula)
// REPLACE WITH YOUR CAMPUS LAT/LNG AND RADIUS
function isInsideGeofence(lat, lng) {
  const CENTER_LAT = 31.2545;   // YOUR CAMPUS CENTER LAT
  const CENTER_LNG = 75.7052;   // YOUR CAMPUS CENTER LNG
  const RADIUS_METERS = 500;    // YOUR CAMPUS RADIUS

  const R = 6371000;
  const dLat = (lat - CENTER_LAT) * Math.PI / 180;
  const dLng = (lng - CENTER_LNG) * Math.PI / 180;
  const a = Math.sin(dLat/2) ** 2 +
            Math.cos(CENTER_LAT * Math.PI/180) *
            Math.cos(lat * Math.PI/180) *
            Math.sin(dLng/2) ** 2;
  const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return distance <= RADIUS_METERS;
}

// 4. Listen to ESP32 RFID taps in real-time
const rfidTapsRef = db.ref('rfid_taps');

console.log("Listening for raw ESP32 hardware triggers on 'rfid_taps' node...");

rfidTapsRef.on('child_added', (snapshot) => {
  const tapData = snapshot.val();
  if (!tapData || !tapData.lat || !tapData.lng || !tapData.regNo) return;

  console.log(`\nNew tap EVENT registered from ${tapData.name} (${tapData.regNo})`);
  console.log(`Hardware GPS Coordinates: [LAT: ${tapData.lat}, LNG: ${tapData.lng}]`);

  // Evaluate Location against Geofence
  const isInside = isInsideGeofence(tapData.lat, tapData.lng);
  
  if (isInside) {
    console.log(`Validation Pass: ACCEPTED (Inside Campus Radius)`);
  } else {
    console.log(`Validation Fail: REJECTED (Outside Campus Security Line)`);
  }

  // Write finalized status back to "attendance/{regNo}" node
  const attendanceRef = db.ref(`attendance/${tapData.regNo}`);
  
  attendanceRef.update({
    name: tapData.name,
    status: isInside ? "present" : "absent",
    lastSeen: tapData.timestamp,
    uid: tapData.uid,
    lat: tapData.lat,
    lng: tapData.lng
  }).then(() => {
    console.log(`=> Broadcast sync: ${tapData.regNo} defined as -> ${isInside ? "present" : "absent"}`);
  }).catch((err) => {
    console.error(`Failed to sync attendance for ${tapData.regNo}:`, err);
  });
});

// 5. Provide REST Endpoints
app.get('/api/attendance', async (req, res) => {
  try {
    const snapshot = await db.ref('attendance').once('value');
    res.json(snapshot.val() || {});
  } catch (error) {
    res.status(500).json({ error: "Failed to pull attendance architecture" });
  }
});

// Handle Manual Override Commands from React Frontend Dashboards
app.post('/api/override', async (req, res) => {
  const { regNo, status } = req.body;
  if (!regNo || !status) {
    return res.status(400).json({ error: "Missing regNo or status in payload" });
  }

  try {
    const attendanceRef = db.ref(`attendance/${regNo}`);
    await attendanceRef.update({ status });
    console.log(`[SECURE OVERRIDE] Manual override executed: ${regNo} -> ${status}`);
    res.json({ success: true, message: `Successfully overridden ${regNo} to ${status}` });
  } catch (error) {
    console.error("Failed to execute manual override:", error);
    res.status(500).json({ error: "Failed to update internal Firebase schema" });
  }
});

// 6. Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\nGeofence Service Validation API successfully bound to port ${PORT} 🚀`);
});
