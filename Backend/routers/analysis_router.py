from fastapi import APIRouter, HTTPException
from database.db import get_connection
from models.model import AnalyzeRequest, AnalysisOut
from services.analysis_service import analyze_text
from datetime import datetime
import json
from typing import List
from models.model import AnalysisOut

router = APIRouter()

@router.get("/user/{user_id}/recent", response_model=List[AnalysisOut])
def get_recent_analyses(user_id: int, limit: int = 10):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT a.*, s.user_id
        FROM analyses a
        JOIN sessions s ON a.session_id = s.id
        WHERE s.user_id = ?
        ORDER BY a.created_at DESC
        LIMIT ?
    """, (user_id, limit))

    rows = cursor.fetchall()
    conn.close()

    results = []
    for row in rows:
        results.append(AnalysisOut(
            id=row["id"],
            session_id=row["session_id"],
            user_id=row["user_id"],
            raw_text=row["raw_text"],
            hsrs_score=row["hsrs_score"],
            risk_level=row["risk_level"],
            emotional_state=json.loads(row["emotional_state_json"]),
            created_at=datetime.fromisoformat(row["created_at"]),
        ))

    return results

@router.post("/", response_model=AnalysisOut)
def analyze(req: AnalyzeRequest):
    """
    Creates a session, runs HSRS analysis via Groq,
    stores the result, and returns a full AnalysisOut object.
    """
    conn = get_connection()
    cursor = conn.cursor()

    # 1) Ensure user exists
    cursor.execute("SELECT * FROM users WHERE id = ?", (req.user_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="User not found")

    # 2) Create a session for this interaction
    cursor.execute(
        "INSERT INTO sessions (user_id, channel, context) VALUES (?, ?, ?)",
        (req.user_id, req.channel, req.context),
    )
    conn.commit()
    session_id = cursor.lastrowid

    # 3) Call AI analysis
    hsrs_score, risk_level, emotional_state = analyze_text(req.text, req.context)

    # 4) Store analysis record
    cursor.execute(
        """
        INSERT INTO analyses (session_id, raw_text, hsrs_score, risk_level, emotional_state_json)
        VALUES (?, ?, ?, ?, ?)
        """,
        (session_id, req.text, hsrs_score, risk_level, json.dumps(emotional_state)),
    )
    conn.commit()
    analysis_id = cursor.lastrowid

    # 5) Fetch full row (with user_id via join)
    cursor.execute(
        """
        SELECT a.*, s.user_id
        FROM analyses a
        JOIN sessions s ON a.session_id = s.id
        WHERE a.id = ?
        """,
        (analysis_id,),
    )
    row = cursor.fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=500, detail="Failed to load analysis row after insert")

    # SQLite gives created_at as "YYYY-MM-DD HH:MM:SS"
    created_at = datetime.fromisoformat(row["created_at"])

    return AnalysisOut(
        id=row["id"],
        session_id=row["session_id"],
        user_id=row["user_id"],
        raw_text=row["raw_text"],
        hsrs_score=row["hsrs_score"],
        risk_level=row["risk_level"],
        emotional_state=json.loads(row["emotional_state_json"]),
        created_at=created_at,
    )
