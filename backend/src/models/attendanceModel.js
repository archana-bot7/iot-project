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

exports.getAllAttendance = async (date) => {
  const snapshot = await db.ref("attendance").once("value");
  if (!snapshot.exists()) return [];
  const data = snapshot.val();
  let results = Object.keys(data).map(key => ({ id: key, ...data[key] }));
  if (date) {
    results = results.filter(r => r.check_in && r.check_in.startsWith(date));
  }
  return results;
};

exports.updateAttendance = async (uid, date, attendanceData) => {
  // Find record for this uid and date
  const snapshot = await db.ref("attendance").once("value");
  if (!snapshot.exists()) {
    // Create new if not exists
    const newRef = db.ref("attendance").push();
    await newRef.set({ personnel_id: uid, ...attendanceData, date });
    return { id: newRef.key, personnel_id: uid, ...attendanceData, date };
  }
  const data = snapshot.val();
  const key = Object.keys(data).find(k => data[k].personnel_id === uid && data[k].check_in && data[k].check_in.startsWith(date));
  if (key) {
    await db.ref(`attendance/${key}`).update(attendanceData);
    return { id: key, personnel_id: uid, ...attendanceData };
  } else {
    const newRef = db.ref("attendance").push();
    await newRef.set({ personnel_id: uid, ...attendanceData, date });
    return { id: newRef.key, personnel_id: uid, ...attendanceData, date };
  }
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