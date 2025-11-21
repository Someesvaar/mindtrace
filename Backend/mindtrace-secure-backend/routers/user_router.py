from fastapi import APIRouter, HTTPException
from database.db import get_connection
from models.model import UserCreate, UserOut
from datetime import datetime

router = APIRouter()

@router.post("/", response_model=UserOut)
def create_user(user: UserCreate):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO users (email, name, role) VALUES (?, ?, ?)",
                       (user.email, user.name, user.role))
        conn.commit()
        user_id = cursor.lastrowid
    except:
        raise HTTPException(400, "Email already exists")

    cursor.execute("SELECT * FROM users WHERE id=?", (user_id,))
    row = cursor.fetchone()
    conn.close()

    return UserOut(
        id=row["id"],
        email=row["email"],
        name=row["name"],
        role=row["role"],
        created_at=datetime.fromisoformat(row["created_at"])
    )
