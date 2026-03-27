const { db } = require("../config/firebase");

exports.createCheckIn = async (personnelId) => {
  const newRef = db.ref("attendance").push();
  const attendanceData = {
    personnel_id: personnelId,
    check_in: new Date().toISOString(),
    check_out: null
  };
  
  await newRef.set(attendanceData);
  return { id: newRef.key, ...attendanceData };
};

exports.createCheckOut = async (personnelId) => {
  const snapshot = await db.ref("attendance")
    .orderByChild("personnel_id")
    .equalTo(personnelId)
    .once("value");

  if (!snapshot.exists()) return null;

  const data = snapshot.val();
  const openAttendanceKey = Object.keys(data).find(key => data[key].check_out === null);

  if (!openAttendanceKey) return null;

  const checkOutTime = new Date().toISOString();
  await db.ref(`attendance/${openAttendanceKey}`).update({ check_out: checkOutTime });
  
  return { id: openAttendanceKey, ...data[openAttendanceKey], check_out: checkOutTime };
};

exports.getAttendanceByUser = async (personnelId) => {
  const snapshot = await db.ref("attendance")
    .orderByChild("personnel_id")
    .equalTo(personnelId)
    .once("value");
    
  if (!snapshot.exists()) return [];
  
  const data = snapshot.val();
  return Object.keys(data).map(key => ({ id: key, ...data[key] }));
};

// Alert-related model functions
exports.createAlert = async (personnelId, type, message) => {
  const newRef = db.ref("alerts").push();
  const alertData = {
    personnel_id: personnelId,
    type,
    message,
    created_at: new Date().toISOString()
  };
  
  await newRef.set(alertData);
  return { id: newRef.key, ...alertData };
};

exports.getAllAlerts = async () => {
  const snapshot = await db.ref("alerts")
    .orderByChild("created_at")
    .once("value");
    
  if (!snapshot.exists()) return [];
  
  const data = snapshot.val();
  // Reverse to get descending order
  return Object.keys(data).map(key => ({ id: key, ...data[key] })).reverse();
};