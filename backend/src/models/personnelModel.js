const { db } = require("../config/firebase");

exports.getAllPersonnel = async () => {
  const snapshot = await db.ref("personnel").once("value");
  const data = snapshot.val();
  if (!data) return [];
  return Object.keys(data).map(key => ({ id: key, ...data[key] }));
};

exports.getPersonnelById = async (id) => {
  const snapshot = await db.ref(`personnel/${id}`).once("value");
  return snapshot.exists() ? { id: snapshot.key, ...snapshot.val() } : null;
};

exports.getPersonnelByRFID = async (rfid) => {
  const snapshot = await db.ref("personnel")
    .orderByChild("rfid_tag")
    .equalTo(rfid)
    .limitToFirst(1)
    .once("value");
  
  if (!snapshot.exists()) return null;
  
  const key = Object.keys(snapshot.val())[0];
  return { id: key, ...snapshot.val()[key] };
};

exports.createPersonnel = async (data) => {
  const { name, email, rfid_tag, role } = data;
  const newRef = db.ref("personnel").push();
  const personnelData = {
    name,
    email,
    rfid_tag,
    role,
    created_at: new Date().toISOString()
  };
  
  await newRef.set(personnelData);
  return { id: newRef.key, ...personnelData };
};