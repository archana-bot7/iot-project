const { db } = require("../config/firebase");

exports.saveLocation = async (personnelId, latitude, longitude) => {
  const newRef = db.ref("locations").push();
  const locationData = {
    personnel_id: personnelId,
    latitude,
    longitude,
    timestamp: new Date().toISOString()
  };
  
  await newRef.set(locationData);
  return { id: newRef.key, ...locationData };
};

exports.getLatestLocation = async (personnelId) => {
  const snapshot = await db.ref("locations")
    .orderByChild("personnel_id")
    .equalTo(personnelId)
    .limitToLast(1)
    .once("value");

  if (!snapshot.exists()) return null;
  
  const key = Object.keys(snapshot.val())[0];
  return { id: key, ...snapshot.val()[key] };
};