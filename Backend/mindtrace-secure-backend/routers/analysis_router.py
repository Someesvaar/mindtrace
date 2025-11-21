from fastapi import APIRouter, HTTPException
from database.db import get_connection
from models.model import AnalyzeRequest, AnalysisOut
from services.analysis_service import analyze_text
from datetime import datetime
import json

router = APIRouter()

@router.post("/", response_model=AnalysisOut)
def analyze(req: AnalyzeRequest):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM users WHERE id=?", (req.user_id,))
    if not cursor.fetchone():
        raise HTTPException(404, "User not found")

    cursor.execute("INSERT INTO sessions (user_id, channel, context) VALUES (?, ?, ?)",
                   (req.user_id, req.channel, req.context))
    conn.commit()
    session_id = cursor.lastrowid

    hsrs_score, risk_level, emotional_state = analyze_text(req.text)

    cursor.execute("INSERT INTO analyses (session_id, raw_text, hsrs_score, risk_level, emotional_state_json) VALUES (?, ?, ?, ?, ?)",
                   (session_id, req.text, hsrs_score, risk_level, json.dumps(emotional_state)))
    conn.commit()
    analysis_id = cursor.lastrowid

    cursor.execute("""SELECT a.*, s.user_id FROM analyses a JOIN sessions s ON a.session_id=s.id WHERE a.id=?""", (analysis_id,))
    row = cursor.fetchone()
    conn.close()

    return AnalysisOut(
        id=row["id"],
        session_id=row["session_id"],
        user_id=row["user_id"],
        raw_text=row["raw_text"],
        hsrs_score=row["hsrs_score"],
        risk_level=row["risk_level"],
        emotional_state=json.loads(row["emotional_state_json"]),
        created_at=datetime.fromisoformat(row["created_at"])
    )
