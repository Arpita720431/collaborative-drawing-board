---

## **ARCHITECTURE.md**

```markdown
# Collaborative Drawing Board - Architecture

---

## **1. Data Flow Diagram**

User Input (Mouse Events)
↓
Canvas.js (startDrawing, drawLine)
↓
Socket.io emits "draw" message
↓
Server.js receives "draw" message
↓
Server broadcasts "draw" to other connected clients
↓
Other clients Canvas.js drawFromServer
↓
Canvas updated in real-time


- Each user’s **mouse movements** are captured and sent as small line segments.  
- Server stores all drawing events in memory (`drawData`) for new users.  
- New users receive past drawing events and replay them on their canvas.  

---

## **2. WebSocket Protocol**

- **Messages Sent:**
  - `"draw"`: sent whenever a user draws a line segment. Contains `{x1, y1, x2, y2, color, size, eraser, userColor}`.
  - `"clearCanvas"`: sent when a user clears their canvas.
  - `"requestDrawData"`: sent by client to get existing drawing data when joining.

- **Messages Received:**
  - `"draw"`: line segments from other users.
  - `"clearCanvas"`: clears the canvas when another user clears.
  - `"yourColor"`: the assigned user color.
  - `"onlineUsers"`: list of connected users and their colors.

---

## **3. Undo/Redo Strategy**

- **Local only**: each client maintains their own `undoStack` and `redoStack`.  
- On undo:
  - Pop the last state from `undoStack` and push to `redoStack`.  
  - Restore the previous canvas state.  
- On redo:
  - Pop from `redoStack` and push back to `undoStack`.  
  - Restore that state.  

> Undo/redo is **not global**, so other users won’t see your undo actions.  

---

## **4. Performance Decisions**

- Store drawing data as **line segments**, not full images, to reduce memory usage.  
- **Emit only small line segments** rather than full canvas for each movement.  
- Canvas resizing and state saving are done **locally** to avoid performance hits on server.  

---

## **5. Conflict Resolution**

- Multiple users drawing in the same area will **overwrite each other visually**, but no errors occur.  
- Each line segment has a **color and size**, so even overlapping lines remain distinguishable.  
- There is **no locking**, but small conflicts are acceptable in collaborative drawing.  
