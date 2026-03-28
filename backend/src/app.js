const express = require("express");
const cors = require("cors");
require("dotenv").config();

const personnelRoutes = require("./routes/personnelRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const geofenceRoutes = require("./routes/geofenceRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/personnel", personnelRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/geofence", geofenceRoutes);

const statusTemplate = require("./utils/statusTemplate");

app.get("/", (req, res) => {
  const { admin } = require("./config/firebase");
  const isFirebaseConnected = admin.apps.length > 0;
  res.send(statusTemplate(isFirebaseConnected));
});

module.exports = app;