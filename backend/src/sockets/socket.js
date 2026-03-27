const { getIO } = require("../config/websocket");

exports.sendAlert = (alert) => {
  const io = getIO();
  io.emit("alert", alert);
};