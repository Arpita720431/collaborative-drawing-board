function initSocket(canvasElement) {
  var socket = io();
  var myCanvas = new Canvas(canvasElement, socket);

  socket.on("connect", function() {
    console.log("Connected with ID:", socket.id);
  });
  socket.on("disconnect", function() {
    console.log("Disconnected");
  });

  return myCanvas;
}
