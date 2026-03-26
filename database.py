import sqlite3
from flask import g
import os

DATABASE = 'database.db'

def get_db():
    """Connect to the SQLite database."""
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        db.row_factory = sqlite3.Row
    return db

def close_connection(exception):
    """Close the database connection at the end of the request."""
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

def init_db(app):
    """Initialize the database tables."""
    with app.app_context():
        db = get_db()
        cursor = db.cursor()
        
        # Create attempts table to store quiz history
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                question TEXT NOT NULL,
                user_answer TEXT NOT NULL,
                ideal_answer TEXT,
                score INTEGER,
                explanation TEXT,
                mistakes TEXT,
                suggestion TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        db.commit()

        # Register teardown
        app.teardown_appcontext(close_connection)
