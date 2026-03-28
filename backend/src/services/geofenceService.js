const CENTER_LAT = 31.2545;  // REPLACE WITH CAMPUS LAT
const CENTER_LNG = 75.7052;  // REPLACE WITH CAMPUS LNG
const RADIUS_METERS = 500;   // REPLACE WITH CAMPUS RADIUS

function isInsideGeofence(lat, lng) {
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
module.exports = { isInsideGeofence };
