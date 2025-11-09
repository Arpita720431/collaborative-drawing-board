function Canvas(canvasElement, socket) {
  this.canvas = canvasElement;
  this.ctx = canvasElement.getContext("2d");
  this.socket = socket;

  this.color = "black";      
  this.size = 10;            
  this.isDrawing = false;
  this.lastX = 0;
  this.lastY = 0;
  this.eraserMode = false;   

  this.undoStack = [];
  this.redoStack = [];

  this.resizeCanvas();
  this.saveState();

  var self = this;
  window.addEventListener("resize", function() { self.resizeCanvas(); });

  this.canvas.addEventListener("mousedown", function(e) { self.startDrawing(e); });
  this.canvas.addEventListener("mousemove", function(e) { self.drawLine(e); });
  this.canvas.addEventListener("mouseup", function() { self.stopDrawing(); });
  this.canvas.addEventListener("mouseleave", function() { self.stopDrawing(); });

  // Handle drawing from server
  if(socket) {
    socket.on("draw", (data) => this.drawFromServer(data));
    socket.on("clearCanvas", () => this.clearBoard());
    socket.on("yourColor", (color) => { this.userColor = color; });
  }
}

Canvas.prototype.resizeCanvas = function() {
  const prevWidth = this.canvas.width;
  const prevHeight = this.canvas.height;
  const imageData = this.ctx.getImageData(0,0,prevWidth,prevHeight);
  this.canvas.width = this.canvas.parentElement.offsetWidth;
  this.canvas.height = this.canvas.parentElement.offsetHeight;
  this.ctx.putImageData(imageData,0,0);
};

Canvas.prototype.saveState = function() {
  this.undoStack.push(this.ctx.getImageData(0,0,this.canvas.width,this.canvas.height));
  this.redoStack = [];
};

Canvas.prototype.startDrawing = function(e) {
  this.isDrawing = true;
  this.lastX = e.offsetX;
  this.lastY = e.offsetY;
  this.ctx.beginPath();
  this.ctx.moveTo(this.lastX,this.lastY);
};

Canvas.prototype.drawLine = function(e) {
  if(!this.isDrawing) return;

  var x = e.offsetX;
  var y = e.offsetY;

  this.ctx.beginPath();
  this.ctx.moveTo(this.lastX,this.lastY);
  this.ctx.lineTo(x,y);
  this.ctx.strokeStyle = this.eraserMode ? "white" : this.color;
  this.ctx.lineWidth = this.size;
  this.ctx.lineCap = "round";
  this.ctx.lineJoin = "round";
  this.ctx.stroke();

  if(this.socket) {
    this.socket.emit("draw", {
      x1: this.lastX,
      y1: this.lastY,
      x2: x,
      y2: y,
      color: this.color,
      size: this.size,
      eraser: this.eraserMode,
      userColor: this.userColor
    });
  }

  this.lastX = x;
  this.lastY = y;
};

Canvas.prototype.stopDrawing = function() {
  if(!this.isDrawing) return;
  this.isDrawing = false;
  this.ctx.closePath();
  this.saveState();
};

Canvas.prototype.drawFromServer = function(data) {
  this.ctx.beginPath();
  this.ctx.moveTo(data.x1, data.y1);
  this.ctx.lineTo(data.x2, data.y2);
  this.ctx.strokeStyle = data.eraser ? "white" : data.color;
  this.ctx.lineWidth = data.size;
  this.ctx.lineCap = "round";
  this.ctx.lineJoin = "round";
  this.ctx.stroke();
  this.ctx.closePath();
};

Canvas.prototype.setColor = function(newColor) {
  this.color = newColor;
  this.eraserMode = false;
};

Canvas.prototype.setPen = function() {
  this.color = "black";
  this.eraserMode = false;
};

Canvas.prototype.setEraser = function() {
  this.eraserMode = true;
};

Canvas.prototype.clearBoard = function() {
  this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
  this.saveState();
};

Canvas.prototype.undo = function() {
  if(this.undoStack.length>1){
    const last = this.undoStack.pop();
    this.redoStack.push(last);
    this.ctx.putImageData(this.undoStack[this.undoStack.length-1],0,0);
  } else if(this.undoStack.length===1){
    this.clearBoard();
  }
};

Canvas.prototype.redo = function() {
  if(this.redoStack.length>0){
    const redo = this.redoStack.pop();
    this.ctx.putImageData(redo,0,0);
    this.undoStack.push(redo);
  }
};
