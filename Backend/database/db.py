import sqlite3

DB_FILENAME = "mindtrace_secure.db"


def get_connection():
    conn = sqlite3.connect(DB_FILENAME)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.executescript("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        name TEXT,
        role TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        channel TEXT NOT NULL,
        context TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS analyses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        raw_text TEXT NOT NULL,
        hsrs_score REAL NOT NULL,
        risk_level TEXT NOT NULL,
        emotional_state_json TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES sessions(id)
    );
    """)

    # 🔹 Seed three default demo users (runs safely every startup)
    cursor.execute("""
        INSERT OR IGNORE INTO users (email, name, role)
        VALUES ('psychologist@mindtrace.local', 'Dr. MindTrace', 'psychologist');
    """)
    cursor.execute("""
        INSERT OR IGNORE INTO users (email, name, role)
        VALUES ('police@mindtrace.local', 'Officer MindTrace', 'police');
    """)
    cursor.execute("""
        INSERT OR IGNORE INTO users (email, name, role)
        VALUES ('security@mindtrace.local', 'Analyst MindTrace', 'security_team');
    """)

    conn.commit()
    conn.close()
