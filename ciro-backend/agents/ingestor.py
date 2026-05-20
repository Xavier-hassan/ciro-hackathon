import json
from datetime import datetime
from agents.gemini_client import call_gemini

class SignalIngestorAgent:
    """
    AGENT 1 — Signal Ingestor (Pure AI)
    Uses Gemini to normalize raw multi-source inputs (social media, weather, traffic)
    into a single unified structured signal object.
    Automatically handles any language (English, Roman Urdu, native Urdu script).
    """

    def __init__(self):
        self.name = "Signal Ingestor"

    def process(self, social_text: str, weather_data: dict, traffic_data: dict) -> dict:
        log = []
        log.append(f"[{self.name}] ▶ Starting pure AI signal ingestion...")

        prompt = f"""You are CIRO Signal Ingestor Agent for Karachi.
Analyze the social media text and combine it with the API data into a structured format.

Social Text: "{social_text}"
Weather Data: {json.dumps(weather_data.get('current', {}))}
Traffic Data: {json.dumps(traffic_data.get('hotspots', []))}

Extract the following from the social text:
1. "language": Detect the language (e.g., English, Roman Urdu, or Urdu).
2. "location": The specific Karachi area mentioned (e.g., Clifton, Saddar, Lyari). Default to "Unknown Area" if none.
3. "keywords": A list of crisis keywords found in the text. Each keyword should have a "keyword" string and "crisis_type" string (e.g., flooding, heatwave, accident, blockage).

Respond with a strictly formatted JSON object:
{{
  "social": {{
    "text": "{social_text}",
    "language": "<detected_language>",
    "location": "<extracted_location>",
    "keywords": [ {{"keyword": "...", "crisis_type": "..."}} ]
  }},
  "weather": {{
    "alert_level": "<from weather data>",
    "rainfall_mm": <number>,
    "condition": "<from weather data>",
    "temperature": <number>
  }},
  "traffic": {{
    "blocked_zones": <count of hotspots with status BLOCKED>,
    "blocked_areas": ["<area names of BLOCKED hotspots>"],
    "vehicles_stuck": <sum of vehicles_stuck in BLOCKED hotspots>
  }}
}}
"""
        response = call_gemini(prompt)
        data = json.loads(response)

        log.append(f"[{self.name}] ✨ Gemini detected language: {data['social']['language']}")
        log.append(f"[{self.name}] ✨ Gemini extracted location: {data['social']['location']}")
        log.append(f"[{self.name}] ✨ Gemini found {len(data['social'].get('keywords', []))} keywords")
        log.append(f"[{self.name}] ✅ Signal ingestion complete")

        return {
            "agent": self.name,
            "powered_by": "Gemini 2.5 Flash",
            "timestamp": datetime.now().isoformat(),
            "signals": data,
            "logs": log,
        }