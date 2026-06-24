import cv2
import base64
import numpy as np
import time
import asyncio
import os
import uuid
import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from backend.detection.yolo_detector import YOLODetector
from backend.tracking.sort_tracker import SortTracker
from backend.utils.video_processor import draw_tracking_info

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Models
print("Loading YOLOv8 Model...")
detector = YOLODetector("yolov8n.pt")
print("Model Loaded!")

@app.websocket("/ws/webcam")
async def webcam_endpoint(websocket: WebSocket):
    await websocket.accept()
    
    tracker = SortTracker()
    prev_time = time.time()
    
    try:
        while True:
            # Receive frame and settings as JSON from client
            text_data = await websocket.receive_text()
            payload = json.loads(text_data)
            
            img_b64 = payload.get("image", "")
            settings = payload.get("settings", {})
            conf_thresh = settings.get("confidence", 0.5)
            allowed_classes = settings.get("selectedClasses", None)
            
            # Start timer for FPS
            start_time = time.time()
            
            # Decode base64 to OpenCV frame
            if not img_b64:
                continue
            img_data = base64.b64decode(img_b64.split(',')[1])
            np_arr = np.frombuffer(img_data, np.uint8)
            frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
            
            if frame is None:
                continue

            # Detect
            detections = detector.detect(frame, conf_thresh=conf_thresh, allowed_classes=allowed_classes)
            
            # Track
            active_tracks = tracker.update(detections, frame)
            
            # Draw
            annotated_frame = draw_tracking_info(frame, active_tracks, detector.model.names)
            
            # Encode back to base64
            _, buffer = cv2.imencode('.jpg', annotated_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
            out_base64 = base64.b64encode(buffer).decode('utf-8')
            
            # Calculate FPS
            curr_time = time.time()
            fps = 1 / (curr_time - prev_time)
            prev_time = curr_time
            
            # Class distribution for current frame
            class_dist = {}
            for t in active_tracks:
                cls_name = detector.get_class_name(t['class_id'])
                class_dist[cls_name] = class_dist.get(cls_name, 0) + 1
            
            # Send stats and annotated frame
            payload = {
                "image": f"data:image/jpeg;base64,{out_base64}",
                "stats": {
                    "fps": round(fps, 1),
                    "total_objects": tracker.get_total_count(),
                    "active_tracks": len(active_tracks),
                    "class_distribution": class_dist
                }
            }
            await websocket.send_json(payload)
            
            # Yield to event loop
            await asyncio.sleep(0.001)
            
    except WebSocketDisconnect:
        print("Client disconnected.")
    except Exception as e:
        print(f"Error: {e}")

@app.post("/upload")
async def upload_video(file: UploadFile = File(...)):
    """
    Dummy endpoint for video upload processing.
    In a real scenario, this would save the video, process it frame by frame,
    and return a summary or a download link to the processed video.
    """
    try:
        # Save uploaded file temporarily
        os.makedirs("temp", exist_ok=True)
        file_path = f"temp/{uuid.uuid4()}_{file.filename}"
        with open(file_path, "wb") as f:
            f.write(await file.read())
            
        # Here we would initialize cv2.VideoCapture(file_path),
        # run YOLO and DeepSORT on all frames, and compile a new video.
        # For the sake of the real-time demo, we just acknowledge receipt.
        
        return JSONResponse(status_code=200, content={
            "message": "Video uploaded successfully. Processing queued.",
            "file_name": file.filename
        })
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
