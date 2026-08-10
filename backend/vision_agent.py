import cv2
import numpy as np
import base64
import asyncio
from datetime import datetime
from ultralytics import YOLO

model = YOLO("yolov8n.pt")
active_tracks = {}
def encode_frame(frame):
    _, buffer = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 70])
    return base64.b64encode(buffer).decode("utf-8")
def detect_and_track(frame, camera_id="CAM_01", restricted_zones=None):
    """
    Run YOLOv8 detection + basic tracking on a frame.
    Returns detections list and annotated frame base64.
    """
    if restricted_zones is None:
        restricted_zones = []
    results = model.track(frame, persist=True, classes=[0], verbose=False)
    detections = []
    annotated = frame.copy()
    if results[0].boxes is not None:
        boxes = results[0].boxes
        for box in boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            conf = float(box.conf[0])
            track_id = int(box.id[0]) if box.id is not None else -1
            if conf < 0.4:
                continue
            cx, cy = (x1 + x2) // 2, (y1 + y2) // 2
            in_restricted = False
            for zone in restricted_zones:
                zx1, zy1, zx2, zy2 = zone
                if zx1 <= cx <= zx2 and zy1 <= cy <= zy2:
                    in_restricted = True
                    break
            detection = {
                "camera_id": camera_id,
                "track_id": track_id,
                "bbox": [x1, y1, x2, y2],
                "confidence": round(conf, 3),
                "center": [cx, cy],
                "in_restricted_zone": in_restricted,
                "timestamp": datetime.utcnow().isoformat()
            }
            detections.append(detection)
            color = (0, 0, 255) if in_restricted else (0, 255, 0)
            cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 2)
            label = f"P{track_id}" if track_id != -1 else "Person"
            if in_restricted:
                label += "[RESTRICTED]"
            cv2.putText(annotated, label, (x1, y1 - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.55, color, 2)
    for zone in restricted_zones:
        zx1, zy1, zx2, zy2 = zone
        cv2.rectangle(annotated, (zx1, zy1), (zx2, zy2), (0, 0, 200), 1)
        cv2.putText(annotated, "RESTRICTED", (zx1 + 4, zy1 + 16),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 200), 1)

    frame_b64 = encode_frame(annotated)
    return detections, frame_b64
