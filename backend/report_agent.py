import os
from groq import Groq
from dotenv import load_dotenv
import json
load_dotenv()
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
def generate_incident_report(events: list, threat: dict, camera_id: str) -> str:
    """
    Use Groq LLM to generate a human-readable incident report."""
    if not events and threat["score"] < 20:
        return None
    prompt = f"""
You are a professional security analyst AI. Based on the following surveillance data, 
generate a concise incident report in 3-4 sentences. Be factual and professional.

Camera: {camera_id}
Threat Score: {threat['score']}/100 ({threat['level']})
Reasons: {', '.join(threat['reasons']) if threat['reasons'] else 'None'}
Events Detected: {json.dumps(events, indent=2)}

Write the incident report:
"""
    try:
        response = groq_client.chat.completions.create(
            model="llama3-8b-8192",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=200,
            temperature=0.3
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"Auto-report unavaiable: {str(e)}"
