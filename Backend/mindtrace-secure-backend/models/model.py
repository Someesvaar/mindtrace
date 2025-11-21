from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

class UserCreate(BaseModel):
    email: str
    name: Optional[str] = None
    role: Optional[str] = "user"

class UserOut(BaseModel):
    id: int
    email: str
    name: Optional[str]
    role: Optional[str]
    created_at: datetime

class AnalyzeRequest(BaseModel):
    user_id: int
    channel: str
    context: str
    text: str

class AnalysisOut(BaseModel):
    id: int
    session_id: int
    user_id: int
    raw_text: str
    hsrs_score: float
    risk_level: str
    emotional_state: Dict[str, Any]
    created_at: datetime
