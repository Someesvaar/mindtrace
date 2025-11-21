def analyze_text(text: str):
    base_score = min(len(text) / 500.0, 1.0)
    keywords_high = ["urgent", "panic", "scammed", "help", "threat", "pressure"]
    keywords_medium = ["tired", "confused", "overwhelmed", "stress"]

    score = base_score
    text_lower = text.lower()

    if any(k in text_lower for k in keywords_high):
        score += 0.4
    elif any(k in text_lower for k in keywords_medium):
        score += 0.2

    score = max(0, min(score, 1))

    risk_level = "low" if score < 0.33 else "medium" if score < 0.66 else "high"

    emotional_state = {
        "arousal": round(score, 2),
        "valence": round(1 - score, 2),
        "notes": "Dummy model output"
    }

    return score, risk_level, emotional_state
