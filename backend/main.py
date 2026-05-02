from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .routes import router
import cv2
import asyncio
import os
import datetime
from .detector import Detector

app = FastAPI(title="Helmet Violation Detection System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connection manager for real-time alerts
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

manager = ConnectionManager()

# Create directories if they don't exist
os.makedirs("backend/processed", exist_ok=True)
os.makedirs("backend/violations", exist_ok=True)
os.makedirs("backend/uploads", exist_ok=True)

app.mount("/processed", StaticFiles(directory="backend/processed"), name="processed")
app.mount("/violations", StaticFiles(directory="backend/violations"), name="violations")

@app.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text() # Keep connection alive
    except WebSocketDisconnect:
        manager.disconnect(websocket)

app.include_router(router)

@app.get("/")
async def root():
    return {"message": "Helmet Violation Detection System API is running"}

# Live Detection Stream (MJPEG)
@app.get("/live-stream")
async def live_stream():
    from fastapi.responses import StreamingResponse
    
    detector = Detector()
    cap = cv2.VideoCapture(0) # Use 0 for webcam
    
    async def generate():
        try:
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                
                detections = detector.detect_frame(frame)
                annotated_frame = detector.draw_detections(frame, detections)
                
                # Broadcast violations to WS clients
                if detections["violations"]:
                    for v in detections["violations"]:
                        alert = {
                            "id": str(datetime.datetime.now().timestamp()),
                            "plate": v["plate_text"] or "UNKNOWN",
                            "status": "NO HELMET" if v["status"] == "faceWithNoHelmet" else "BAD HELMET",
                            "time": datetime.datetime.now().strftime("%H:%M:%S"),
                            "confidence": v["confidence"]
                        }
                        await manager.broadcast(alert)
                
                _, jpeg = cv2.imencode('.jpg', annotated_frame)
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + jpeg.tobytes() + b'\r\n')
                
                await asyncio.sleep(0.01) # Yield control
        finally:
            cap.release()
            print("Camera capture released.")
    
    return StreamingResponse(generate(), media_type="multipart/x-mixed-replace; boundary=frame")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
