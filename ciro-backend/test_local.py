import sys
import copy
from main import analyze_crisis, CrisisInput
import traceback

def test_pipeline():
    print("Testing CIRO Python Pipeline Directly...")
    data = CrisisInput(
        social_text="Dreadful rain in Clifton! Clifton Underpass mein bohat pani bhar gaya hai, emergency. Rasta bilkul band hai and several gaari phans chuki hain!",
        scenario="flooding"
    )
    
    try:
        result = analyze_crisis(data)
        print(f"\n--- PIPELINE EXECUTION: {result['success']} ---")
        summary = result.get("summary", {})
        print(f"Severity: {summary.get('severity')}")
        print(f"Ticket ID: {summary.get('impact', {}).get('ticket_id')}")
        print(f"AI Reasoning: {summary.get('reasoning')}")
    except Exception as e:
        print(f"Test Failed:")
        traceback.print_exc()

if __name__ == '__main__':
    test_pipeline()
