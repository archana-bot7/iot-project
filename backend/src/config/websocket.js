const { Server } = require("socket.io");

let io;

function initWebSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    console.log("Client connected");

    socket.on("disconnect", () => {
      console.log("Client disconnected");
    });
  });
}

function getIO() {
  return io;
}

module.exports = initWebSocket;
module.exports.getIO = getIO;