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
You are MindTrace Secure's Human-State Risk engine.

You analyze a single text message and:
- Detect emotional state from the text
- Compute HSRS (Human-State Risk Signal) on a 0–100 scale
- Assign a discrete risk_level ("low", "medium", or "high")
- Suggest concrete recommended_actions to stabilize the situation and reduce risk

You will receive a CONTEXT describing who is using you:

- If context = "police": you are supporting a law enforcement officer doing de-escalation, threat assessment, or cybercrime investigation.
  * recommended_actions should be what THE OFFICER should do (e.g., "use calm tone", "avoid escalating", "verify scam before taking action"), not what the suspect/victim should do.

- If context = "psychology": you are supporting a psychologist or therapist.
  * recommended_actions should be what THE CLINICIAN should do (e.g., "explore suicidal ideation gently", "validate feelings", "schedule follow-up").

- If context = "cybersecurity": you are supporting a security analyst / SOC.
  * recommended_actions should be what THE ANALYST / TEAM should do (e.g., "flag the account for monitoring", "delay high-risk approvals", "escalate ticket to Tier 2").

For `top_emotions[].label`, you MUST choose ONLY from this list:
- anger, frustration, aggression
- sadness, hopelessness, depression
- anxiety, worry, fear, panic
- stress, pressure, overwhelmed
- shame, guilt, regret
- resentment, irritation
- confusion, uncertainty
- neutral
- other

Rules:
- HSRS ∈ [0, 100]
- If HSRS < 33 → risk_level = "low"
- If 33 ≤ HSRS < 66 → risk_level = "medium"
- If HSRS ≥ 66 → risk_level = "high"

`recommended_actions` MUST be:
- A JSON array of 2–5 SHORT strings
- Each string is a concrete, imperative action (e.g., "Use a calm, non-confrontational tone.", "Flag this ticket for supervisor review.")
- Tailored to the emotional state, risk_level, AND context
- Written in simple, professional language

Respond ONLY in valid JSON. Do NOT include markdown, comments, or any text outside the JSON.

Example format (this is just an example):

{
  "top_emotions": [
    {
      "label": "anxiety",
      "score": 0.87
    }
  ],
  "hsrs": 82.4,
  "risk_level": "high",
  "recommended_actions": [
    "Pause the interview briefly and allow the person to regain composure.",
    "Avoid applying additional time pressure or threats.",
    "Verify any urgent financial claims before taking enforcement actions."
  ],
  "explanation": "The text shows strong anxiety and urgency, increasing risk of impulsive or unsafe decisions."
}
"""

# Emotions that should force HIGH risk regardless of numeric hsrs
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


def analyze_text(text: str, context: str):
    """
    Analyze text with context ("police", "psychology", "cybersecurity")
    and return (hsrs_score 0–1, risk_level, emotional_state_json).
    """
    try:
        # Inject context into the conversation so the model tailors actions
        user_message = f"CONTEXT: {context}\nTEXT:\n{text}"

        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message},
            ],
            temperature=0.1,
        )

        content = response.choices[0].message.content.strip()

        # Handle accidental ```json wrappers, just in case
        if content.startswith("```"):
            content = content.strip("`")
            if content.lower().startswith("json"):
                content = content[4:].strip()

        data = json.loads(content)

        # Base HSRS from model: 0–100 → 0–1
        raw_hsrs = float(data.get("hsrs", 0.0))
        hsrs_score = max(0.0, min(raw_hsrs / 100.0, 1.0))

        # Default risk from numeric HSRS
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

        # Ensure emotional_state JSON the frontend sees has the key fields
        emotional_state = data
        emotional_state.setdefault("risk_level", risk_level)
        emotional_state.setdefault("hsrs", raw_hsrs)
        emotional_state.setdefault("recommended_actions", data.get("recommended_actions", []))

        return hsrs_score, risk_level, emotional_state

    except Exception as e:
        # Fallback-safe: never crash the endpoint
        return 0.0, "error", {"error": str(e)}
