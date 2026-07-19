from datetime import datetime, timedelta
from collections import defaultdict

person_zone_times = defaultdict(lambda: None)
person_loiter_times = defaultdict(lambda: None)

LOITER_THRESHOLD_SECONDS = 30
def analyze_events(detections, camera_id, current_time=None):
    """
    Convert raw detections into meaningful events.
    Returns list of event dicts.
    """
    if current_time is None:
        current_time = datetime.utcnow()
    events = []
    for det in detections:
        pid = det.get("track_id", -1)
        if pid == -1:
            continue
        key = f"{camera_id}_P{pid}"
        # Event: restricted zone entry
        if det["in_restricted_zone"]:
            last_time = person_zone_times[key]
            if last_time is None or (current_time - last_time).total_seconds() > 10:
                events.append({
                    "event_type":"restricted_zone_entry",
                    "camera_id": camera_id,
                    "entity_id": f"P{pid}",
                    "severity": "HIGH",
                    "description": f"Person P{pid} entered restricted zone on {camera_id}",
                    "timestamp": current_time.isoformat()
                })
            person_zone_times[key] = current_time
        else:
            person_zone_times[key] = None
        # Event: loitering detection
        if person_loiter_times[key] is None:
            person_loiter_times[key] = current_time
        else:
            elapsed = (current_time - person_loiter_times[key]).total_seconds()
            if elapsed > LOITER_THRESHOLD_SECONDS:
                events.append({
                    "event_type":"loitering_detected",
                    "camera_id": camera_id,
                    "entity_id": f"P{pid}",
                    "severity": "MEDIUM",
                    "description": f"Person P{pid} has been loitering for {int(elapsed)}s on {camera_id}",
                    "timestamp": current_time.isoformat()
                })
                person_loiter_times[key] = current_time #reset
    return events