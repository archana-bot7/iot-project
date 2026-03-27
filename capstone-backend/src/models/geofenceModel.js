const db = require("../config/db");

exports.createGeofence = async (name, polygon) => {
  const result = await db.query(
    `INSERT INTO geofences (name, polygon)
     VALUES ($1, $2) RETURNING *`,
    [name, polygon]
  );

  return result.rows[0];
};

exports.getAllGeofences = async () => {
  const result = await db.query(
    "SELECT * FROM geofences"
  );

  return result.rows;
};