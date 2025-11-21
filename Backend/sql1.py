import sqlite3

# Connect to the SQLite DB
conn = sqlite3.connect("mindtrace_secure.db")
cursor = conn.cursor()

# Get all table names
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()

print("Tables in database:")
for table in tables:
    print(table[0])

conn.close()
