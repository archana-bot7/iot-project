const admin = require("firebase-admin");
const path = require("path");

// Load service account key
const serviceAccount = require(path.join(__dirname, "../../serviceAccountKey.json"));

// Initialize Firebase Admin
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: "https://iot-attendance-b31d6-default-rtdb.asia-southeast1.firebasedatabase.app"
    });

    console.log("🔥 Firebase Admin initialized successfully");
  } catch (error) {
    console.error("❌ Firebase initialization error:", error.message);
  }
}

// Realtime Database reference
let db;

if (admin.apps.length > 0) {
  db = admin.database();

  // Test connection
  db.ref(".info/connected").on("value", (snapshot) => {
    if (snapshot.val() === true) {
      console.log("📂 Realtime Database connection established");
    }
  });
} else {
  console.error("❌ Firebase not initialized");
  db = null;
}

module.exports = { admin, db };