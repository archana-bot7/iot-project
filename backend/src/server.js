const http = require("http");
const app = require("./app");
const initWebSocket = require("./config/websocket");

const PORT = process.env.PORT || 5000;

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

const server = http.createServer(app);

try {
  initWebSocket(server);
} catch (error) {
  console.error("Error initializing WebSocket:", error);
}

server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

// Start geofence listener
const { startGeofenceListener } = require("./controllers/geofenceController");
startGeofenceListener();


