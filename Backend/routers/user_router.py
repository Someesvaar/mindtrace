from fastapi import APIRouter, HTTPException
from database.db import get_connection
from models.model import UserCreate, UserOut
from datetime import datetime
import sqlite3

router = APIRouter()


@router.post("/", response_model=UserOut)
def create_user(user: UserCreate):
    """
    Still supports POST /users/, but if email already exists we return that user
    instead of throwing a 400.
    """
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "INSERT INTO users (email, name, role) VALUES (?, ?, ?)",
            (user.email, user.name, user.role),
        )
        conn.commit()
        user_id = cursor.lastrowid
        cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        row = cursor.fetchone()

    except sqlite3.IntegrityError:
        # Email already exists -> fetch existing user
        cursor.execute("SELECT * FROM users WHERE email = ?", (user.email,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            raise HTTPException(status_code=400, detail="User creation failed")

    conn.close()
    created_at = datetime.fromisoformat(row["created_at"])

    return UserOut(
        id=row["id"],
        email=row["email"],
        name=row["name"],
        role=row["role"],
        created_at=created_at,
    )


@router.get("/by-role/{role}", response_model=UserOut)
def get_user_by_role(role: str):
    """
    Returns one of the seeded demo users for a given role:
    - psychologist
    - police
    - security_team
    """
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE role = ? LIMIT 1", (role,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="No user found for this role")

    created_at = datetime.fromisoformat(row["created_at"])

    return UserOut(
        id=row["id"],
        email=row["email"],
        name=row["name"],
        role=row["role"],
        created_at=created_at,
    )
