const { db } = require("../config/firebase");

exports.getAllPersonnel = async () => {
  const snapshot = await db.ref("students").once("value");
  const data = snapshot.val();
  if (!data) return [];
  return Object.keys(data).map(key => ({ id: key, ...data[key] }));
};

exports.getPersonnelById = async (id) => {
  const snapshot = await db.ref(`students/${id}`).once("value");
  return snapshot.exists() ? { id: snapshot.key, ...snapshot.val() } : null;
};

exports.getPersonnelByRFID = async (rfid) => {
  const snapshot = await db.ref("students")
    .orderByChild("rfid_uid")
    .equalTo(rfid)
    .limitToFirst(1)
    .once("value");
  
  if (!snapshot.exists()) return null;
  
  const key = Object.keys(snapshot.val())[0];
  return { id: key, ...snapshot.val()[key] };
};

exports.createPersonnel = async (data) => {
  const { name, email, rfid_uid, esp_id, role } = data;
  const newRef = db.ref("students").push();
  const personnelData = {
    name,
    email,
    rfid_uid,
    esp_id,
    role: role || "student",
    created_at: new Date().toISOString()
  };
  
  await newRef.set(personnelData);
  return { id: newRef.key, ...personnelData };
};

exports.updatePersonnel = async (id, data) => {
  const ref = db.ref(`students/${id}`);
  const snapshot = await ref.once("value");
  if (!snapshot.exists()) return null;
  
  await ref.update(data);
  return { id, ...snapshot.val(), ...data };
};