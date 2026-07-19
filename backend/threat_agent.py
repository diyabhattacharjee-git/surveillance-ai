from datetime import datetime
def compute_threat_score(events: list, detections: list) -> dict:
    """
    compute a 0-100 threat score based on events and detections."""
    score = 0
    reasons = []
    # After-hours check (8pm to 6am)
    hour = datetime.utcnow().hour
    after_hours = hour >= 20 or hour < 6
    if after_hours and detections:
        score += 20
        reasons.append("Person detected after operational hours")
    for event in events:
        etype = event.get("event_type", "")
        if etype == "restricted_zone_entry":
            score += 40
            reasons.append("Restricted zone intrusion detected")
        elif etype == "loitering_detected":
             score += 20
             reasons.append("Extended loitering detected")
    restricted_count = sum(1 for d in detections if d.get("in_restricted_zone"))
    if restricted_count > 1:
        score += 15
        reasons.append(f"{restricted_count} people in restricted zone simultaneously")
    score = min(score, 100)
    level = "LOW"
    if score >= 60:
        level = "CRITICAL"
    elif score >= 40:
        level = "HIGH"
    elif score >= 20:
        level = "MEDIUM"
    return{
        "score": score,
        "level": level,
        "reasons": reasons,
        "timestamp": datetime.utcnow().isoformat()
    }