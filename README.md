# 🚨 CIRO — Crisis Intelligence & Response Orchestrator

**Google Antigravity Hackathon | Challenge 3: Smart City Crisis Management**
**Team: AI Seekho**

---

## 📌 Brief Overview

CIRO is a **fully Agentic AI system** that detects emerging urban crises in Karachi, Pakistan (population 16M+) and orchestrates coordinated emergency responses in real time. It replaces traditional rule-based emergency systems with a **5-agent AI pipeline** powered by **Google Antigravity (Gemini 2.5 Flash)**, where each agent autonomously reasons, decides, and acts without any hardcoded logic.

**Key Innovation:** Zero hardcoded if/else rules. Every decision — from crisis classification to emergency ticket generation — is made by Gemini AI through structured JSON reasoning.

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    CIRO SYSTEM ARCHITECTURE                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐               │
│  │  Social   │   │ Weather  │   │ Traffic  │  ← INPUT      │
│  │  Media    │   │   API    │   │   API    │  SIGNALS      │
│  │ (Roman    │   │ (Mock)   │   │ (Mock)   │               │
│  │  Urdu)    │   │          │   │          │               │
│  └────┬─────┘   └────┬─────┘   └────┬─────┘               │
│       │              │              │                       │
│       └──────────────┼──────────────┘                       │
│                      ▼                                      │
│  ┌─────────────────────────────────────┐                   │
│  │  AGENT 1: Signal Ingestor          │ ← Gemini AI       │
│  │  Normalizes noisy multi-lang input  │                   │
│  └──────────────┬──────────────────────┘                   │
│                 ▼                                           │
│  ┌─────────────────────────────────────┐                   │
│  │  AGENT 2: Crisis Detector          │ ← Gemini AI       │
│  │  Classifies crisis + severity       │                   │
│  └──────────────┬──────────────────────┘                   │
│                 ▼                                           │
│  ┌─────────────────────────────────────┐                   │
│  │  AGENT 3: Response Planner         │ ← Gemini AI       │
│  │  Generates 3 coordinated actions    │                   │
│  └──────────────┬──────────────────────┘                   │
│                 ▼                                           │
│  ┌─────────────────────────────────────┐                   │
│  │  AGENT 4: Action Executor          │ ← Gemini AI       │
│  │  Simulates tickets, alerts, routes  │                   │
│  └──────────────┬──────────────────────┘                   │
│                 ▼                                           │
│  ┌─────────────────────────────────────┐                   │
│  │  AGENT 5: Outcome Reporter         │ ← Gemini AI       │
│  │  Before/After analysis + narrative  │                   │
│  └─────────────────────────────────────┘                   │
│                 ▼                                           │
│         MOBILE APP (React Native / Expo)                    │
│         Live Agent Trace Logs + Karachi Map                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 🧠 The 5-Agent Agentic Pipeline

### Agent 1: Signal Ingestor (`agents/ingestor.py`)
- **Input:** Raw social media text (English, Roman Urdu, Urdu script) + Weather JSON + Traffic JSON
- **Task:** Uses Gemini to extract locations (e.g., "Clifton"), detect language, identify crisis keywords, and build a unified signal object
- **Output:** Structured JSON signal with `social`, `weather`, and `traffic` sub-objects

### Agent 2: Crisis Detector (`agents/detector.py`)
- **Input:** Unified signal from Agent 1
- **Task:** Gemini correlates rainfall data, temperature, social media keywords, and traffic blockages to classify the crisis type, calculate a **Confidence Score (0-100%)**, assign **Severity (CRITICAL/HIGH/MEDIUM/LOW)**, and generate an explicit **Reasoning Narrative**
- **Output:** Crisis assessment with `type`, `confidence`, `severity`, `reasoning`

### Agent 3: Response Planner (`agents/planner.py`)
- **Input:** Crisis assessment from Agent 2
- **Task:** Gemini cross-references Karachi-specific emergency resources (Rescue 1122, Edhi Foundation, KWSB, alternate road routes) to generate exactly **3 prioritized response actions** (e.g., `traffic_reroute`, `emergency_dispatch`, `public_alert`)
- **Output:** Prioritized action plan with ETAs and resource assignments

### Agent 4: Action Executor (`agents/executor.py`)
- **Input:** Action plan from Agent 3
- **Task:** Gemini simulates realistic execution artifacts — emergency ticket IDs (`TKT-492101`), alert IDs (`ALT-B8F12`), citizen notification counts (75,000+), and vehicle rerouting stats
- **Output:** Execution results with verifiable artifact IDs

### Agent 5: Outcome Reporter (`agents/reporter.py`)
- **Input:** Crisis data from Agent 2 + Execution results from Agent 4
- **Task:** Gemini compiles Before vs. After state comparison (e.g., congestion 95% → 35%), aggregates impact metrics, and generates an executive summary narrative
- **Output:** Final outcome report with `before`, `after`, `impact`, and `narrative`

---

## 🔧 Use of Google Antigravity (Gemini)

| Feature | Implementation |
|---|---|
| **SDK** | `google-genai` (Google Gen AI Python SDK) |
| **Model** | `gemini-2.5-flash` |
| **Orchestration** | 5 sequential agents, each making independent Gemini API calls |
| **JSON Enforcement** | `response_mime_type="application/json"` ensures machine-readable output |
| **Contextual Grounding** | Karachi-specific geography, emergency services, and road networks injected into prompts |
| **Zero Hardcoding** | No if/else logic — all decisions are made by Gemini autonomously |
| **Agentic Workflow** | Planning → Decision → Execution flow with inter-agent JSON communication |

---

## 📱 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React Native (Expo SDK 54) — Mobile App |
| **Backend** | Python FastAPI |
| **AI Engine** | Google Gemini 2.5 Flash via `google-genai` SDK |
| **Communication** | REST API (JSON) between mobile app and FastAPI backend |
| **Data Sources** | Mock/Simulated APIs (Weather, Traffic) as per hackathon guidelines |

---

## 🗂️ Project Structure

```
ciro-app/
├── App.js                          # React Native mobile frontend
├── package.json                    # Frontend dependencies
├── app.json                        # Expo configuration
├── ciro-backend/
│   ├── main.py                     # FastAPI server + pipeline orchestration
│   ├── .env                        # API keys configuration
│   ├── agents/
│   │   ├── gemini_client.py        # Central Gemini SDK client
│   │   ├── ingestor.py             # Agent 1: Signal Ingestor
│   │   ├── detector.py             # Agent 2: Crisis Detector
│   │   ├── planner.py              # Agent 3: Response Planner
│   │   ├── executor.py             # Agent 4: Action Executor
│   │   └── reporter.py             # Agent 5: Outcome Reporter
│   └── mock_data/
│       ├── weather_areas.json      # Simulated weather API
│       ├── traffic.json            # Simulated traffic API
│       └── karachi_areas.json      # Karachi area reference data
└── README.md
```

---

## 🚀 How to Run

### 1. Backend (FastAPI)
```bash
cd ciro-backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install fastapi uvicorn python-dotenv google-genai requests
```

Create a `.env` file:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

Start the server:
```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8080
```

### 2. Frontend (React Native / Expo)
```bash
cd ciro-app
npm install
npx expo start
```
Scan the QR code with **Expo Go** app on your mobile phone.

> **Note:** Update `BACKEND_URL` in `App.js` (line 17) to your computer's local IP address.

---

## 🧪 Demo Scenarios

The system handles three crisis scenarios common in Karachi:

| Scenario | Input Signal | Expected Detection |
|---|---|---|
| 🌊 **Urban Flooding** | "Clifton Underpass mein bohat pani bhar gaya hai" + Heavy rainfall data | CRITICAL Urban Flooding |
| 🔥 **Extreme Heatwave** | "Saddar mein shadeed garmi, 47°C" + Heat alert data | CRITICAL Extreme Heatwave |
| 🚗 **Road Accident** | "Shahrae Faisal par accident, traffic jammed" + Congestion data | HIGH Road Blockage |

---

## 📊 Mock / Simulated APIs Used

As per hackathon guidelines ("Use simulated datasets/APIs where needed"):

1. **Weather API** (`mock_data/weather_areas.json`) — Simulates Karachi meteorological data with scenario overrides for flooding/heatwave conditions
2. **Traffic API** (`mock_data/traffic.json`) — Simulates real-time traffic congestion hotspots and blocked zones across Karachi
3. **Karachi Areas** (`mock_data/karachi_areas.json`) — Reference data for area coordinates and zone classifications

---

## 🎯 Hackathon Requirements Compliance

| # | Requirement | Status | Implementation |
|---|---|---|---|
| 1 | Multi-Source Input Processing | ✅ | Accepts text (Roman Urdu/English/Urdu) + Weather API + Traffic API |
| 2 | Event Detection | ✅ | Gemini-powered anomaly and crisis signal identification |
| 3 | Reasoning & Situation Analysis | ✅ | AI-generated confidence scores, severity levels, and reasoning narratives |
| 4 | Action Planning | ✅ | Coordinated routing, alerts, and resource allocation via Gemini |
| 5 | Action Simulation (CRITICAL) | ✅ | Simulated tickets, emergency dispatch, alerts, route updates |
| 6 | Outcome Visualization | ✅ | Before/After congestion meters, impact metrics, system agent logs |
| 7 | Agentic Workflow (MANDATORY) | ✅ | 5 independent agents with planning → decision → execution flow |

---

*Built with ❤️ for Google Antigravity Hackathon Challenge 3 by Team AI Seekho*
