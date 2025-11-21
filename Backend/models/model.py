from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime


# ---------- User models ----------

class UserCreate(BaseModel):
    email: str
    name: Optional[str] = None
    role: Optional[str] = "user"  # psychologist, police, security_team, etc.


class UserOut(BaseModel):
    id: int
    email: str
    name: Optional[str]
    role: Optional[str]
    created_at: datetime


# ---------- Analysis models ----------

class AnalyzeRequest(BaseModel):
    user_id: int        # FK to users.id
    channel: str        # "text" | "voice"
    context: str        # "psychology" | "police" | "cybersecurity" | etc.
    text: str           # the text to analyze


class AnalysisOut(BaseModel):
    id: int
    session_id: int
    user_id: int
    raw_text: str
    hsrs_score: float          # 0–1 from backend
    risk_level: str            # "low" | "medium" | "high" | "error"
    emotional_state: Dict[str, Any]  # full JSON from Groq
    created_at: datetime
