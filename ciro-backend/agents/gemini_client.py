"""
CIRO — Gemini AI Client (google-genai SDK)
Central module that configures the Google Gen AI SDK.
"""
import os
from dotenv import load_dotenv

load_dotenv()

_api_key    = os.getenv("GEMINI_API_KEY", "")
_model_name = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

if not _api_key or _api_key == "your_api_key_here":
    raise ValueError("GEMINI_API_KEY is missing. CIRO is now 100% Agentic — hardcoded fallbacks have been removed. Please provide your API key in .env.")

from google import genai
from google.genai import types

_client = genai.Client(api_key=_api_key)

def call_gemini(prompt: str) -> str:
    """
    Make a single Gemini API call.
    Enforces JSON response format natively via the API to prevent hallucinated markdown.
    """
    response = _client.models.generate_content(
        model=_model_name,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.1,
            response_mime_type="application/json"
        )
    )
    return response.text.strip()
