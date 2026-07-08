"""
Database module for Carbon Footprint Tracker.
Uses SQLite to store predictions, goals, and provide aggregate stats.
"""

import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "carbon_tracker.db")


def get_connection():
    """Get a database connection with row_factory set for dict-like access."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize the database and create tables if they don't exist."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT DEFAULT 'default',
            body_type TEXT,
            sex TEXT,
            diet TEXT,
            shower TEXT,
            heating TEXT,
            transport TEXT,
            vehicle_type TEXT,
            social_activity TEXT,
            grocery_bill REAL,
            air_travel TEXT,
            vehicle_distance REAL,
            waste_bag_size TEXT,
            waste_bag_count INTEGER,
            screen_time REAL,
            new_clothes INTEGER,
            internet_hours REAL,
            energy_efficiency TEXT,
            recycling TEXT,
            cooking_with TEXT,
            predicted_emission REAL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS goals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT DEFAULT 'default',
            title TEXT,
            target_emission REAL,
            current_emission REAL,
            deadline TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            completed INTEGER DEFAULT 0
        )
    """)

    conn.commit()
    conn.close()


def save_prediction(user_id: str, data: dict, emission: float):
    """Save a prediction record to the database."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO predictions (
            user_id, body_type, sex, diet, shower, heating, transport,
            vehicle_type, social_activity, grocery_bill, air_travel,
            vehicle_distance, waste_bag_size, waste_bag_count, screen_time,
            new_clothes, internet_hours, energy_efficiency, recycling,
            cooking_with, predicted_emission
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        data.get("Body Type", ""),
        data.get("Sex", ""),
        data.get("Diet", ""),
        data.get("How Often Shower", ""),
        data.get("Heating Energy Source", ""),
        data.get("Transport", ""),
        data.get("Vehicle Type", ""),
        data.get("Social Activity", ""),
        data.get("Monthly Grocery Bill", 0),
        data.get("Frequency of Traveling by Air", ""),
        data.get("Vehicle Monthly Distance Km", 0),
        data.get("Waste Bag Size", ""),
        data.get("Waste Bag Weekly Count", 0),
        data.get("How Long TV PC Daily Hour", 0),
        data.get("How Many New Clothes Monthly", 0),
        data.get("How Long Internet Daily Hour", 0),
        data.get("Energy efficiency", ""),
        data.get("Recycling", ""),
        data.get("Cooking_With", ""),
        emission,
    ))

    conn.commit()
    prediction_id = cursor.lastrowid
    conn.close()
    return prediction_id


def get_predictions(user_id: str = "default", limit: int = 50):
    """Retrieve prediction history for a user, ordered by most recent first."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM predictions
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT ?
    """, (user_id, limit))

    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def save_goal(user_id: str, title: str, target: float, current: float, deadline: str):
    """Create a new emission reduction goal."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO goals (user_id, title, target_emission, current_emission, deadline)
        VALUES (?, ?, ?, ?, ?)
    """, (user_id, title, target, current, deadline))

    conn.commit()
    goal_id = cursor.lastrowid
    conn.close()
    return goal_id


def get_goals(user_id: str = "default"):
    """Retrieve all goals for a user, ordered by most recent first."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM goals
        WHERE user_id = ?
        ORDER BY created_at DESC
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def update_goal(goal_id: int, current_emission: float):
    """Update the current emission for a goal. Auto-mark completed if target is met."""
    conn = get_connection()
    cursor = conn.cursor()

    # Fetch the goal to check target
    cursor.execute("SELECT target_emission FROM goals WHERE id = ?", (goal_id,))
    goal = cursor.fetchone()

    if not goal:
        conn.close()
        return None

    completed = 1 if current_emission <= goal["target_emission"] else 0

    cursor.execute("""
        UPDATE goals
        SET current_emission = ?, completed = ?
        WHERE id = ?
    """, (current_emission, completed, goal_id))

    conn.commit()
    conn.close()
    return {"id": goal_id, "current_emission": current_emission, "completed": completed}


def delete_goal(goal_id: int):
    """Delete a goal by its ID."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM goals WHERE id = ?", (goal_id,))
    affected = cursor.rowcount

    conn.commit()
    conn.close()
    return affected > 0


def get_stats(user_id: str = "default"):
    """Get aggregate statistics for a user's predictions."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            COUNT(*) as count,
            COALESCE(AVG(predicted_emission), 0) as avg_emission,
            COALESCE(MIN(predicted_emission), 0) as min_emission,
            COALESCE(MAX(predicted_emission), 0) as max_emission
        FROM predictions
        WHERE user_id = ?
    """, (user_id,))

    stats = dict(cursor.fetchone())

    # Get latest emission
    cursor.execute("""
        SELECT predicted_emission FROM predictions
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT 1
    """, (user_id,))

    latest = cursor.fetchone()
    stats["latest_emission"] = latest["predicted_emission"] if latest else 0

    # Round values for cleaner output
    stats["avg_emission"] = round(stats["avg_emission"], 2)
    stats["min_emission"] = round(stats["min_emission"], 2)
    stats["max_emission"] = round(stats["max_emission"], 2)
    stats["latest_emission"] = round(stats["latest_emission"], 2)

    conn.close()
    return stats
