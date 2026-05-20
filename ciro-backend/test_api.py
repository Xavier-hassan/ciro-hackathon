import requests
import json

def test_pipeline():
    print("Testing CIRO FastAPI Endpoint (Port 8080)...")
    url = "http://localhost:8080/analyze"
    payload = {
        "social_text": "Dreadful rain in Clifton! Clifton Underpass mein bohat pani bhar gaya hai, emergency. Rasta bilkul band hai and several gaari phans chuki hain!",
        "scenario": "flooding"
    }
    
    try:
        response = requests.post(url, json=payload, timeout=30)
        response.raise_for_status()
        data = response.json()
        
        print(f"\n--- PIPELINE EXECUTION: {data.get('success')} ---")
        
        pipeline = data.get("pipeline", {})
        print("\n--- AGENT VERIFICATION ---")
        print(f"1. Ingestor Agent: {'✅ OK' if 'ingestor' in pipeline else '❌ FAIL'}")
        print(f"2. Detector Agent: {'✅ OK' if 'detector' in pipeline else '❌ FAIL'} (Confidence: {pipeline.get('detector', {}).get('crisis', {}).get('confidence')}%)")
        print(f"3. Planner Agent:  {'✅ OK' if 'planner' in pipeline else '❌ FAIL'} (Actions planned: {len(pipeline.get('planner', {}).get('plan', {}).get('actions', []))})")
        print(f"4. Executor Agent: {'✅ OK' if 'executor' in pipeline else '❌ FAIL'}")
        print(f"5. Reporter Agent: {'✅ OK' if 'reporter' in pipeline else '❌ FAIL'}")
        
        summary = data.get("summary", {})
        print("\n--- GEMINI OUTPUT CHECK ---")
        print(f"Severity: {summary.get('severity')}")
        print(f"Ticket ID: {summary.get('impact', {}).get('ticket_id')}")
        print(f"AI Reasoning: {summary.get('reasoning')}")
        
    except Exception as e:
        print(f"Test Failed: {e}")

if __name__ == '__main__':
    test_pipeline()
