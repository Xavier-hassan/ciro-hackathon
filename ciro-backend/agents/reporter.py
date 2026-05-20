import json
from datetime import datetime
from agents.gemini_client import call_gemini

class OutcomeReporterAgent:
    """
    AGENT 5 — Outcome Reporter (Pure AI)
    Uses Gemini to compile the final structured outcome report with before/after comparison,
    aggregated impact metrics, and an executive summary narrative.
    """

    def __init__(self):
        self.name = "Outcome Reporter"

    def process(self, detector_output: dict, executor_output: dict) -> dict:
        log = []
        log.append(f"[{self.name}] ▶ Compiling final outcome report using Pure AI...")

        crisis = detector_output["crisis"]
        results = executor_output["execution"]["results"]

        prompt = f"""You are CIRO Outcome Reporter Agent.
Analyze the detected crisis and the simulated execution results to produce a final outcome report.

CRISIS CONTEXT:
{json.dumps(crisis, indent=2)}

EXECUTED ACTIONS:
{json.dumps(results, indent=2)}

INSTRUCTIONS:
1. Review the executed actions and aggregate the total impact metrics.
2. Determine realistic "before" and "after" congestion levels and system states based on the executed actions.
3. Write a 3-4 sentence professional executive narrative summarizing the AI's detection, response, and impact.

Respond with a strictly formatted JSON object:
{{
  "before": {{
    "congestion_level": "<e.g., 95%>",
    "alert_status": "<e.g., None>",
    "emergency_response": "<e.g., Not deployed>",
    "system_state": "<short text>"
  }},
  "after": {{
    "congestion_level": "<e.g., 35%>",
    "alert_status": "<e.g., Active>",
    "emergency_response": "<e.g., Deployed>",
    "system_state": "<short text>"
  }},
  "impact": {{
    "citizens_notified": <total number aggregated>,
    "routes_updated": <total number aggregated>,
    "units_dispatched": <total number aggregated>,
    "ticket_id": "<primary ticket id or 'N/A'>",
    "alert_id": "<primary alert id or 'N/A'>",
    "congestion_reduction": "<e.g., 60%>",
    "response_time_minutes": <average eta>
  }},
  "narrative": "<Executive summary string>"
}}
"""
        response = call_gemini(prompt)
        outcome_data = json.loads(response)
        
        before = outcome_data["before"]
        after = outcome_data["after"]
        impact = outcome_data["impact"]

        log.append(f"[{self.name}] Before state — congestion: {before.get('congestion_level')}, "
                   f"response: {before.get('emergency_response')}")
        log.append(f"[{self.name}] After state  — congestion: {after.get('congestion_level')}, "
                   f"response: {after.get('emergency_response')}")
        log.append(f"[{self.name}] Impact — citizens notified: {impact.get('citizens_notified', 0):,}, "
                   f"units dispatched: {impact.get('units_dispatched', 0)}, "
                   f"routes updated: {impact.get('routes_updated', 0)}")
        log.append(f"[{self.name}] Emergency ticket: {impact.get('ticket_id')} | "
                   f"Alert ID: {impact.get('alert_id')}")
        log.append(f"[{self.name}] ✨ Gemini generated executive summary.")
        log.append(f"[{self.name}] ✅ Outcome report complete")

        return {
            "agent": self.name,
            "powered_by": "Gemini 2.5 Flash",
            "timestamp": datetime.now().isoformat(),
            "outcome": {
                "crisis_type": crisis["type"],
                "location": crisis["location"],
                "severity": crisis["severity"],
                "confidence": crisis["confidence"],
                "reasoning": crisis.get("reasoning", ""),
                "before": before,
                "after": after,
                "impact": impact,
                "narrative": outcome_data["narrative"],
            },
            "logs": log,
        }