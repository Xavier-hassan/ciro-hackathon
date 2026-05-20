import json
from datetime import datetime
from agents.gemini_client import call_gemini


AVAILABLE_RESOURCES = """
- Emergency Services: Rescue 1122, Edhi Foundation (115), KWSB Flood Unit, KMC (1242), Karachi Traffic Police, Sindh Emergency Relief
- Alternate Routes: Boat Basin Road, Khayaban-e-Ittehad, MA Jinnah Road, Mauripur Road, Korangi Road, University Road, Lyari Expressway, Rashid Minhas Road, Northern Bypass
- Action types you can use: traffic_reroute | emergency_dispatch | public_alert | cooling_centers | water_distribution | health_alert
"""

class ResponsePlannerAgent:
    """
    AGENT 3 — Response Planner (Pure AI)
    Asks Gemini to generate 3 specific, context-aware response actions 
    for the detected crisis using the provided Karachi resources context.
    """

    def __init__(self):
        self.name = "Response Planner"

    def process(self, detector_output: dict) -> dict:
        log = []
        crisis = detector_output["crisis"]

        log.append(f"[{self.name}] ▶ Generating Pure AI response plan...")
        log.append(f"[{self.name}] Crisis: {crisis['type']} | {crisis['location']} | {crisis['severity']}")
        log.append(f"[{self.name}] Injecting Karachi emergency services context...")

        prompt = f"""You are CIRO Response Planner — an AI agent generating emergency response actions for Karachi, Pakistan (population: 16 million).

DETECTED CRISIS:
- Type: {crisis['type']}
- Location: {crisis['location']}
- Severity: {crisis['severity']}
- Confidence: {crisis['confidence']}%
- Weather: {crisis['weather_condition']}
- Reasoning: {crisis['reasoning']}

AVAILABLE RESOURCES:
{AVAILABLE_RESOURCES}

Generate exactly 3 coordinated response actions in priority order.
Each action must be specific to this crisis and location — not generic.
CRITICAL: The "type" field MUST be exactly one of the provided action types. Do not invent new types.
CRITICAL: At least one of your 3 actions MUST be an alert ("public_alert" or "health_alert") so citizens are notified.

Respond with a strictly formatted JSON object:
{{
  "actions": [
    {{
      "id": "ACT001",
      "type": "<action_type>",
      "title": "<short title>",
      "description": "<specific, detailed description referencing actual routes, services, and location>",
      "priority": 1,
      "estimated_impact": "<quantified impact estimate>"
    }},
    {{
      "id": "ACT002",
      "type": "<action_type>",
      "title": "...",
      "description": "...",
      "priority": 2,
      "estimated_impact": "..."
    }},
    {{
      "id": "ACT003",
      "type": "<action_type>",
      "title": "...",
      "description": "...",
      "priority": 3,
      "estimated_impact": "..."
    }}
  ]
}}"""

        response = call_gemini(prompt)
        data = json.loads(response)
        actions = data.get("actions", [])

        log.append(f"[{self.name}] ✨ Gemini generated {len(actions)} context-aware actions")

        for action in actions:
            log.append(
                f"[{self.name}] Action {action['id']}: {action['title']} "
                f"(Priority {action['priority']}) — type: {action['type']}"
            )

        log.append(f"[{self.name}] ✅ Response plan complete")

        return {
            "agent": self.name,
            "powered_by": "Gemini 2.5 Flash",
            "timestamp": datetime.now().isoformat(),
            "plan": {
                "crisis_summary": crisis,
                "actions": actions,
                "total_actions": len(actions),
            },
            "logs": log,
        }