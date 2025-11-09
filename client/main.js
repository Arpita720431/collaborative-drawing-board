window.onload = function() {
  var canvasElement = document.getElementById("canvas");
  var canvas = initSocket(canvasElement); // Canvas object with socket

  // ===== Default Pen Settings =====
  canvas.setPen();
  canvas.setColor("#000000"); // default black
  canvas.size = 3;
  document.getElementById("penSizeValue").textContent = 3;

  // ===== Pen Tool =====
  document.getElementById("penBtn").onclick = function() {
    canvas.setPen();
    canvas.size = parseInt(document.getElementById("penSizeSlider").value);
  };

  // ===== Pen size slider =====
  var penSlider = document.getElementById("penSizeSlider");
  var penValueDisplay = document.getElementById("penSizeValue");
  penSlider.oninput = function() {
    var size = parseInt(this.value);
    if(size) canvas.size = size;
    penValueDisplay.textContent = size;
  };

  // ===== Eraser Tool =====
  document.getElementById("eraserBtn").onclick = function() {
    canvas.setEraser();
    canvas.size = parseInt(penSlider.value) || 20;
  };

var colorBtn = document.getElementById("colorBtn");
var colorPicker = document.getElementById("colorPicker");

colorBtn.onclick = function() {
  // Just open the native color picker
  colorPicker.click();
};

colorPicker.oninput = function() {
  // Update pen color
  canvas.setColor(this.value);

  // Update the circle on the button
  colorBtn.style.setProperty("--current-color", this.value);
};

  // ===== Clear / New Canvas =====
  document.getElementById("clearBtn").onclick = function() {
    canvas.clearBoard();
    if(canvas.socket) canvas.socket.emit("clearCanvas");
  };

  // ===== Undo / Redo =====
  document.getElementById("undoBtn").onclick = function() {
    canvas.undo();
  };
  document.getElementById("redoBtn").onclick = function() {
    canvas.redo();
  };

  // ===== Handle online users =====
  if(canvas.socket) {
    canvas.socket.on("onlineUsers", function(users) {
      const ul = document.getElementById("usersUl");
      ul.innerHTML = "";
      users.forEach(user => {
        const li = document.createElement("li");
        li.textContent = user.id.slice(0,5);
        li.style.color = user.color;
        ul.appendChild(li);
      });
    });
  }
};
