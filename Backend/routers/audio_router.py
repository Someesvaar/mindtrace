from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from database.db import get_connection
from models.model import AnalysisOut
from services.audio_service import transcribe_audio_file
from services.analysis_service import analyze_text
from datetime import datetime
import json

router = APIRouter()


@router.post("/analyze", response_model=AnalysisOut)
async def analyze_audio(
    user_id: int = Form(...),
    context: str = Form(...),
    audio_file: UploadFile = File(...),
):
    """
    Analyze AUDIO input:
    1) Transcribe with Groq Whisper
    2) Run the SAME HSRS pipeline as text (analyze_text)
    3) Store in DB with channel='audio'
    """
    conn = get_connection()
    cursor = conn.cursor()

    # 1) Ensure user exists
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="User not found")

    # 2) Create a session with channel='audio'
    channel = "audio"
    cursor.execute(
        "INSERT INTO sessions (user_id, channel, context) VALUES (?, ?, ?)",
        (user_id, channel, context),
    )
    conn.commit()
    session_id = cursor.lastrowid

    try:
        # 3) Transcribe audio via Whisper
        transcript = await transcribe_audio_file(audio_file)

        # 4) Run existing text analysis pipeline with context
        hsrs_score, risk_level, emotional_state = analyze_text(transcript, context)

        # 5) Store analysis in DB (raw_text = transcript)
        cursor.execute(
            """
            INSERT INTO analyses (session_id, raw_text, hsrs_score, risk_level, emotional_state_json)
            VALUES (?, ?, ?, ?, ?)
            """,
            (session_id, transcript, hsrs_score, risk_level, json.dumps(emotional_state)),
        )
        conn.commit()
        analysis_id = cursor.lastrowid

        # 6) Fetch full row and return as AnalysisOut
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

        created_at = datetime.fromisoformat(row["created_at"])

        return AnalysisOut(
            id=row["id"],
            session_id=row["session_id"],
            user_id=row["user_id"],
            raw_text=row["raw_text"],  # transcript
            hsrs_score=row["hsrs_score"],
            risk_level=row["risk_level"],
            emotional_state=json.loads(row["emotional_state_json"]),
            created_at=created_at,
        )

    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))
