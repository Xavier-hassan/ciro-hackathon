import json
from datetime import datetime
from agents.gemini_client import call_gemini


class CrisisDetectorAgent:
    """
    AGENT 2 — Crisis Detector (Pure AI)
    Uses Gemini 2.5 Flash exclusively to reason over the unified signal object
    and produce a structured crisis assessment. All hardcoded scoring is gone.
    """

    def __init__(self):
        self.name = "Crisis Detector"

    def process(self, ingestor_output: dict) -> dict:
        log = []
        signals = ingestor_output["signals"]
        location = signals["social"]["location"]

        log.append(f"[{self.name}] ▶ Analyzing signals with Pure Gemini AI...")

        prompt = f"""You are CIRO Crisis Detector — an AI agent in an emergency response system for Karachi, Pakistan.

Analyze the following multi-source crisis signals and return a structured JSON assessment.

SIGNALS:
- Social media text: "{signals['social']['text']}"
- Detected language: {signals['social']['language']}
- Location extracted: {location}
- Crisis keywords found: {[k.get('keyword', '') for k in signals['social'].get('keywords', [])]}
- Weather alert level: {signals['weather']['alert_level']}
- Temperature: {signals['weather'].get('temperature', 'N/A')}°C
- Rainfall: {signals['weather']['rainfall_mm']}mm
- Weather condition: {signals['weather']['condition']}
- Blocked traffic zones: {signals['traffic']['blocked_zones']}
- Blocked areas: {signals['traffic']['blocked_areas']}
- Vehicles stuck: {signals['traffic'].get('vehicles_stuck', 0)}

INSTRUCTIONS:
1. Heavily weight the social media keywords and weather condition/temperature when determining the crisis type.
2. Calculate the confidence score using exactly the rules below.

CONFIDENCE SCORING RULES (apply these exactly):
- Weather alert HIGH = +30, CRITICAL = +40, MEDIUM = +15
- Rainfall > 30mm = +20, > 15mm = +10
- Blocked zones > 0 = +20
- Heavy traffic / blockage keywords = +10
- Crisis keywords = +5 each (max 20 total)

CRISIS TYPES: Urban Flooding | Extreme Heatwave | Road Accident | Road Blockage | General Disturbance

Respond with a strictly formatted JSON object:
{{
  "type": "<crisis type>",
  "confidence": <integer 0-99>,
  "severity": "<CRITICAL|HIGH|MEDIUM|LOW>",
  "reasoning": "<2-3 sentence explanation of your classification decision, referencing specific signal evidence>"
}}"""

        response = call_gemini(prompt)
        data = json.loads(response)

        log.append(f"[{self.name}] ✨ Gemini classified crisis as: {data['type']}")
        log.append(f"[{self.name}] Gemini confidence: {data['confidence']}% | Severity: {data['severity']}")
        log.append(f"[{self.name}] Reasoning: {data['reasoning'][:120]}...")
        log.append(f"[{self.name}] ✅ Crisis detection complete")

        return {
            "agent": self.name,
            "powered_by": "Gemini 2.5 Flash",
            "timestamp": datetime.now().isoformat(),
            "crisis": {
                "type": data["type"],
                "location": location,
                "confidence": data["confidence"],
                "severity": data["severity"],
                "weather_condition": signals["weather"]["condition"],
                "blocked_zones": signals["traffic"]["blocked_zones"],
                "reasoning": data["reasoning"],
            },
            "logs": log,
        }