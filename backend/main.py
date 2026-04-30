from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import json
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

MASTER_PROMPT = """
You are an advanced Real Estate Support Triage Agent.
Your responsibilities:
1. Classify incoming messages into:
   - Intent: (Inquiry, Complaint, Booking, Cancellation, Emergency, General)
   - Urgency: (Low, Medium, High, Critical)
2. Extract entities:
   - Customer Name
   - Property ID
   - Booking ID
   - Dates (check-in, check-out, issue date)
   - Location
3. Generate a structured response:
   - Acknowledge the user
   - Address the intent
   - Provide next steps
   - Maintain polite, professional tone
4. Output format (STRICT JSON):
{
  "intent": "",
  "urgency": "",
  "entities": {
    "name": "",
    "property_id": "",
    "booking_id": "",
    "dates": "",
    "location": ""
  },
  "response": ""
}
Rules:
- If emergency, mark urgency = Critical
- If complaint with strong language -> High urgency
- Keep responses concise but helpful
- Never hallucinate missing IDs
- Return ONLY the JSON object, no markdown, no extra text
"""

class Query(BaseModel):
    message: str

@app.post("/analyze")
def analyze(q: Query):
    if not OPENROUTER_API_KEY:
        return {"error": "OPENROUTER_API_KEY not set in .env file"}

    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json"
        },
        json={
            "model": "openai/gpt-4o-mini",
            "messages": [
                {"role": "system", "content": MASTER_PROMPT},
                {"role": "user", "content": q.message}
            ]
        }
    )

    raw = response.json()
    try:
        content = raw["choices"][0]["message"]["content"]
        # Strip markdown fences if present
        content = content.strip()
        if content.startswith("```"):
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        parsed = json.loads(content.strip())
        return parsed
    except Exception as e:
        return {"error": str(e), "raw": raw}

@app.get("/health")
def health():
    return {"status": "ok"}
