import copy
import json
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agents.ingestor import SignalIngestorAgent
from agents.detector import CrisisDetectorAgent
from agents.planner  import ResponsePlannerAgent
from agents.executor import ActionExecutorAgent
from agents.reporter import OutcomeReporterAgent

# ---------------------------------------------------------------------------
app = FastAPI(
    title="CIRO — Crisis Intelligence & Response Orchestrator",
    description=(
        "Google Antigravity Hackathon Challenge 3 Submission. "
        "A 5-agent AI pipeline for real-time crisis detection and coordinated "
        "emergency response in Karachi, Pakistan."
    ),
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Load mock datasets once at startup
# ---------------------------------------------------------------------------
BASE = os.path.dirname(__file__)

with open(os.path.join(BASE, "mock_data/weather_areas.json"), encoding="utf-8") as f:
    WEATHER_BASE: dict = json.load(f)

with open(os.path.join(BASE, "mock_data/traffic.json"), encoding="utf-8") as f:
    TRAFFIC: dict = json.load(f)

with open(os.path.join(BASE, "mock_data/karachi_areas.json"), encoding="utf-8") as f:
    KARACHI_AREAS: dict = json.load(f)


# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------
class CrisisInput(BaseModel):
    social_text: str
    scenario: str = "flooding"   # flooding | heatwave | normal


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/")
def root():
    return {
        "system":   "CIRO — Crisis Intelligence & Response Orchestrator",
        "version":  "2.0.0",
        "status":   "ONLINE",
        "hackathon": "Google Antigravity Challenge 3",
        "agents":   [
            "Signal Ingestor",
            "Crisis Detector",
            "Response Planner",
            "Action Executor",
            "Outcome Reporter",
        ],
        "endpoints": {
            "analyze": "POST /analyze",
            "health":  "GET /health",
            "docs":    "GET /docs",
        },
    }


@app.post("/analyze")
def analyze_crisis(data: CrisisInput):
    # Deep-copy base weather so each request gets an independent object
    weather = copy.deepcopy(WEATHER_BASE)

    # Apply scenario override on top of current conditions
    scenario_overrides = weather.get("scenarios", {})
    if data.scenario in scenario_overrides:
        weather["current"].update(scenario_overrides[data.scenario])

    # ------------------------------------------------------------------
    # Instantiate agents (stateless — safe to create per request)
    # ------------------------------------------------------------------
    ingestor = SignalIngestorAgent()
    detector = CrisisDetectorAgent()
    planner  = ResponsePlannerAgent()
    executor = ActionExecutorAgent()
    reporter = OutcomeReporterAgent()

    # ------------------------------------------------------------------
    # Run the 5-agent pipeline sequentially
    # ------------------------------------------------------------------
    ingestor_out = ingestor.process(data.social_text, weather, TRAFFIC)
    detector_out = detector.process(ingestor_out)
    planner_out  = planner.process(detector_out)
    executor_out = executor.process(planner_out)
    reporter_out = reporter.process(detector_out, executor_out)

    # ------------------------------------------------------------------
    # Build unified agent_trace from all 5 agents in order
    # ------------------------------------------------------------------
    agent_trace = (
        ingestor_out["logs"]
        + detector_out["logs"]
        + planner_out["logs"]
        + executor_out["logs"]
        + reporter_out["logs"]
    )

    # ------------------------------------------------------------------
    # Final response — exactly matches hackathon spec
    # ------------------------------------------------------------------
    return {
        "success": True,
        "agent_trace": agent_trace,
        "pipeline": {
            "ingestor": ingestor_out,
            "detector": detector_out,
            "planner":  planner_out,
            "executor": executor_out,
            "reporter": reporter_out,
        },
        "summary": reporter_out["outcome"],
    }


@app.get("/health")
def health():
    return {
        "status":  "healthy",
        "version": "2.0.0",
        "agents_loaded": 5,
    }