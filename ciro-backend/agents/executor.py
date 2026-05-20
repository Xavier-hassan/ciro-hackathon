import json
from datetime import datetime
from agents.gemini_client import call_gemini

class ActionExecutorAgent:
    """
    AGENT 4 — Action Executor (Pure AI)
    Uses Gemini to simulate realistic end-to-end execution of every planned action.
    Gemini generates verifiable artifacts (ticket IDs, alert IDs, timestamps) 
    calibrated for a city of 16 million.
    """

    def __init__(self):
        self.name = "Action Executor"

    def process(self, planner_output: dict) -> dict:
        log = []
        log.append(f"[{self.name}] ▶ Beginning Pure AI action execution simulation...")

        actions = planner_output["plan"]["actions"]
        location = planner_output["plan"]["crisis_summary"]["location"]

        prompt = f"""You are CIRO Action Executor Agent for Karachi (Population: 16 million).
Simulate the real-world execution of the following emergency response actions.

LOCATION: {location}
ACTIONS TO SIMULATE:
{json.dumps(actions, indent=2)}

INSTRUCTIONS:
1. For each action, generate highly realistic, quantified simulation results.
2. For "traffic_reroute", include "routes_updated" and "estimated_rerouted_vehicles".
3. For "emergency_dispatch", include a "ticket_id" (TKT-XXXXXX format), "units_dispatched", and "eta_minutes".
4. For "public_alert" or "health_alert", include an "alert_id" (ALT-XXXXXX format), a list of broadcast channels, and "citizens_notified" (usually 10,000+).
5. For "cooling_centers" or "water_distribution", include "ticket_id" (TKT-XXXXXX), "centers_activated", or "tankers_deployed".

Respond with a strictly formatted JSON array of results:
[
  {{
    "action_id": "<must match the input action id>",
    "type": "<must match the input action type>",
    "status": "EXECUTED",
    "details": {{
      "ticket_id": "TKT-...",
      "alert_id": "ALT-...",
      "citizens_notified": <number>,
      "routes_updated": <number>,
      "units_dispatched": <number>,
      "eta_minutes": <number>,
      "message": "<execution summary>",
      "...": "<other relevant realistic metrics>"
    }},
    "timestamp": "{datetime.now().isoformat()}"
  }}
]
"""
        response = call_gemini(prompt)
        executed = json.loads(response)

        for result in executed:
            action_title = next((a["title"] for a in actions if a["id"] == result["action_id"]), result["action_id"])
            status_detail = ""
            details = result.get("details", {})
            if "ticket_id" in details:
                status_detail = f" | Ticket: {details['ticket_id']}"
            elif "alert_id" in details:
                status_detail = f" | Alert: {details['alert_id']}"
            
            log.append(
                f"[{self.name}] ✅ Simulated {action_title} — Status: EXECUTED{status_detail}"
            )

        log.append(f"[{self.name}] ✅ All {len(executed)} actions executed via Gemini")

        return {
            "agent": self.name,
            "powered_by": "Gemini 2.5 Flash",
            "timestamp": datetime.now().isoformat(),
            "execution": {
                "total_executed": len(executed),
                "results": executed,
            },
            "logs": log,
        }
