const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "../client")));

let drawData = [];
const colors = ["#e6194b","#3cb44b","#ffe119","#4363d8","#f58231","#911eb4","#46f0f0","#f032e6"];

io.on("connection", function(socket) {
  console.log("New user connected:", socket.id);

  // Assign random color
  const userColor = colors[Math.floor(Math.random()*colors.length)];
  socket.userColor = userColor;
  socket.emit("yourColor", userColor);

  // Send existing drawing to new user
  drawData.forEach(data => socket.emit("draw", data));

  // Broadcast online users
  updateOnlineUsers();

  socket.on("draw", function(data) {
    drawData.push(data);
    socket.broadcast.emit("draw", data);
  });

  socket.on("clearCanvas", function() {
    drawData = [];
    socket.broadcast.emit("clearCanvas");
  });

  socket.on("disconnect", function() {
    console.log("User disconnected:", socket.id);
    updateOnlineUsers();
  });

  function updateOnlineUsers() {
    const users = [];
    for(let [id,s] of io.sockets.sockets) {
      users.push({ id, color: s.userColor });
    }
    io.emit("onlineUsers", users);
  }
});

const PORT = 3000;
server.listen(PORT, function() {
  console.log("Server running at http://localhost:"+PORT);
});
