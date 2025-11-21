import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY not set. Create a .env file with GROQ_API_KEY=your_key_here")

client = Groq(api_key=GROQ_API_KEY)

SYSTEM_PROMPT = """
You analyze emotions in text and compute HSRS (0-100).

For `top_emotions[].label`, you MUST choose from this list only:
anger, frustration, aggression, sadness, hopelessness, depression,
anxiety, worry, fear, panic, stress, pressure, overwhelmed,
shame, guilt, regret, resentment, irritation, confusion, uncertainty, neutral, other

If uncertain, use "other".

Respond ONLY in valid JSON.
Do NOT include markdown formatting or ```json blocks.
Do NOT add any extra explanation outside the JSON.

Example ONLY:
{
  "top_emotions": [{"label": "anxiety", "score": 0.85}],
  "hsrs": 82.4,
  "explanation": "Short explanation"
}
"""

# Emotions that should force HIGH risk
HIGH_RISK_EMOTION_KEYWORDS = [
    "anger", "angry", "rage", "furious",
    "frustration", "frustrated",
    "aggression", "aggressive",
    "sadness", "sad", "hopelessness", "hopeless",
    "depression", "depressed",
    "anxiety", "anxious", "worry", "worried",
    "fear", "afraid", "scared", "panic", "panicked",
    "stress", "stressed", "pressure", "overwhelmed",
    "shame", "guilt", "guilty", "regret", "regretful",
    "resentment", "resentful", "irritation", "irritated",
    "confusion", "confused", "uncertainty", "uncertain",
]


def analyze_text(text: str):
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": text},
            ],
            temperature=0.1,
        )

        content = response.choices[0].message.content.strip()
        data = json.loads(content)

        # Base HSRS (0–100 → 0–1)
        raw_hsrs = float(data.get("hsrs", 0.0))
        hsrs_score = max(0.0, min(raw_hsrs / 100.0, 1.0))

        # Default risk from HSRS
        if hsrs_score < 0.33:
            risk_level = "low"
        elif hsrs_score < 0.66:
            risk_level = "medium"
        else:
            risk_level = "high"

        # Emotion-based override
        top_emotions = data.get("top_emotions", []) or []
        emotion_labels = [str(e.get("label", "")).lower() for e in top_emotions]

        high_risk_from_emotion = any(
            kw in lbl
            for lbl in emotion_labels
            for kw in HIGH_RISK_EMOTION_KEYWORDS
        )

        if high_risk_from_emotion:
            risk_level = "high"
            hsrs_score = max(hsrs_score, 0.7)  # bump to at least 70%

        emotional_state = data
        return hsrs_score, risk_level, emotional_state

    except Exception as e:
        return 0.0, "error", {"error": str(e)}
