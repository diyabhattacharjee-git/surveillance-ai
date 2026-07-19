import asyncio
import cv2
import json
import os
import redis.asyncio as aioredis
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import tempfile

from vision_agent import detect_and_track
from event_agent import analyze_events
from threat_agent import compute_threat_score
from report_agent import generate_incident_report
from database import save_event, save_incident, get_recent_events, get_incidents

load_dotenv()

app = FastAPI(title="Surveillance AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory state
connected_clients = []
current_source = None  # "webcam" or video path
is_processing = False

# Configurable restricted zones per camera: list of [x1,y1,x2,y2]
camera_configs = {
    "CAM_01": {
        "restricted_zones": []
    }
}

@app.get("/")
def root():
    return {"status": "Surveillance AI Backend Running"}

@app.get("/events")
async def get_events():
    events = await get_recent_events(50)
    return JSONResponse(content=events)

@app.get("/incidents")
async def get_incidents_route():
    incidents = await get_incidents(20)
    return JSONResponse(content=incidents)

@app.post("/config/zone")
async def set_zone(data: dict):
    """Set restricted zone for a camera. body: {camera_id, zone: [x1,y1,x2,y2]}"""
    cam = data.get("camera_id", "CAM_01")
    zone = data.get("zone")
    if cam not in camera_configs:
        camera_configs[cam] = {"restricted_zones": []}
    camera_configs[cam]["restricted_zones"] = [zone] if zone else []
    return {"status": "ok", "zones": camera_configs[cam]["restricted_zones"]}

@app.post("/start/webcam")
async def start_webcam():
    global current_source, is_processing
    current_source = 0  # webcam index
    is_processing = True
    return {"status": "webcam_started"}

@app.post("/stop")
async def stop_processing():
    global is_processing
    is_processing = False
    return {"status": "stopped"}

@app.post("/upload")
async def upload_video(file: UploadFile = File(...)):
    global current_source, is_processing
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".mp4")
    tmp.write(await file.read())
    tmp.close()
    current_source = tmp.name
    is_processing = True
    return {"status": "video_uploaded", "path": tmp.name}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.append(websocket)
    try:
        while True:
            await websocket.receive_text()  # keep-alive ping
    except WebSocketDisconnect:
        pass  # normal client disconnect, no action needed
    except Exception:
        pass  # any other error, just clean up
    finally:
        # Safe remove — only remove if still in the list
        if websocket in connected_clients:
            connected_clients.remove(websocket)
            
async def broadcast(data: dict):
    dead = []
    for client in connected_clients:
        try:
            await client.send_json(data)
        except Exception:
            dead.append(client)
    for d in dead:
        connected_clients.remove(d)

async def processing_loop():
    global is_processing, current_source

    while True:
        if not is_processing or current_source is None:
            await asyncio.sleep(0.5)
            continue

        cap = cv2.VideoCapture(current_source)
        if not cap.isOpened():
            is_processing = False
            await asyncio.sleep(1)
            continue

        cam_id = "CAM_01"
        zones = camera_configs.get(cam_id, {}).get("restricted_zones", [])

        while is_processing:
            ret, frame = cap.read()
            if not ret:
                # Loop video
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                await asyncio.sleep(0.03)
                continue

            frame = cv2.resize(frame, (640, 480))
            detections, frame_b64 = detect_and_track(frame, cam_id, zones)
            events = analyze_events(detections, cam_id)
            threat = compute_threat_score(events, detections)

            # Save events to DB
            for ev in events:
                await save_event(ev)

            # Generate incident report if threat is HIGH or CRITICAL
            report_text = None
            if threat["level"] in ["HIGH", "CRITICAL"] and events:
                report_text = generate_incident_report(events, threat, cam_id)
                if report_text:
                    await save_incident({
                        "camera_id": cam_id,
                        "threat": threat,
                        "events": events,
                        "report": report_text
                    })

            # Broadcast to all WebSocket clients
            payload = {
                "type": "frame",
                "camera_id": cam_id,
                "frame": frame_b64,
                "detections": detections,
                "events": events,
                "threat": threat,
                "report": report_text
            }
            await broadcast(payload)
            await asyncio.sleep(0.05)  # ~20fps

        cap.release()

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(processing_loop())