"""
Carbon Footprint Tracker – FastAPI Backend
Full REST API with prediction, history, goals, stats, and impact calculator.
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import joblib
import pandas as pd
import os

from database import init_db, save_prediction, get_predictions, save_goal, get_goals, update_goal, delete_goal, get_stats
from breakdown import get_breakdown
from recommendations import get_recommendations

# ── App setup ──────────────────────────────────────────────────────────────────

app = FastAPI(
    title="Carbon Footprint Tracker API",
    description="Predict, track, and reduce your carbon footprint.",
    version="2.0.0",
)

# Robust CORS Configuration supporting local development and production URLs
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    origins = [url.strip() for url in frontend_url.split(",") if url.strip()]
else:
    origins = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

# If FRONTEND_URL is set, allow credentials, otherwise disable to prevent browser CORS issues with * wildcard
allow_creds = True if frontend_url else False

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if frontend_url else ["*"],
    allow_credentials=allow_creds,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load trained model (robust absolute path)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "final_carbon_model.pkl")
model = joblib.load(MODEL_PATH)

# Initialize database on startup
init_db()


# ── Pydantic models ───────────────────────────────────────────────────────────

class HistorySaveRequest(BaseModel):
    data: dict
    emission: float
    user_id: Optional[str] = "default"


class GoalCreateRequest(BaseModel):
    title: str
    target_emission: float
    deadline: str
    current_emission: Optional[float] = 0.0
    user_id: Optional[str] = "default"


class GoalUpdateRequest(BaseModel):
    current_emission: float


# ── Default values for impact calculator ───────────────────────────────────────

DEFAULT_INPUT = {
    "Body Type": "average",
    "Sex": "male",
    "Diet": "omnivore",
    "How Often Shower": "daily",
    "Heating Energy Source": "natural gas",
    "Transport": "public",
    "Vehicle Type": "",
    "Social Activity": "sometimes",
    "Monthly Grocery Bill": 200,
    "Frequency of Traveling by Air": "rarely",
    "Vehicle Monthly Distance Km": 0,
    "Waste Bag Size": "medium",
    "Waste Bag Weekly Count": 2,
    "How Long TV PC Daily Hour": 4,
    "How Many New Clothes Monthly": 5,
    "How Long Internet Daily Hour": 4,
    "Energy efficiency": "Sometimes",
    "Recycling": "Paper,Plastic",
    "Cooking_With": "Stove",
}


# ── Helper functions ───────────────────────────────────────────────────────────

def _predict_emission(data: dict) -> float:
    """Run the model prediction pipeline on a data dict."""
    df = pd.DataFrame([data])

    # One-hot encode (match training)
    df = pd.get_dummies(df)

    # Align with model features
    model_features = model.feature_names_in_
    df = df.reindex(columns=model_features, fill_value=0)

    # Predict
    prediction = model.predict(df)[0]
    return round(float(prediction), 2)


def _get_rating(emission: float) -> tuple:
    """Return (rating_label, color) based on emission level."""
    if emission < 1000:
        return "Low", "#10B981"
    elif emission < 2000:
        return "Medium", "#F59E0B"
    elif emission < 3000:
        return "High", "#F97316"
    else:
        return "Critical", "#EF4444"


def _get_percentile_message(emission: float) -> str:
    """Generate a percentile comparison message.

    Based on global averages: world avg ~4700 kg CO2/person/year,
    US avg ~15000, EU avg ~6500, India avg ~1900.
    """
    if emission < 1000:
        return "🌟 Excellent! Your footprint is well below the global average of 4,700 kg CO2/year. You're in the top 10% of low emitters!"
    elif emission < 2000:
        return "👍 Good job! Your footprint is below the global average. You're doing better than ~60% of the world population."
    elif emission < 3000:
        return "⚠️ Your footprint is around the global average of 4,700 kg CO2/year. There's room for improvement."
    elif emission < 5000:
        return "🔶 Your footprint is above average. You're in the higher 30% of emitters globally. Consider adopting some green habits."
    else:
        return "🔴 Your carbon footprint is significantly above the global average. Immediate action is recommended to reduce your impact."


# ── Endpoints ──────────────────────────────────────────────────────────────────

@app.get("/")
def home():
    """Health check endpoint."""
    return {"message": "Carbon Footprint API is running 🚀", "version": "2.0.0"}


@app.post("/predict")
def predict(data: dict):
    """
    Predict carbon emission from full user input.

    Returns the predicted emission, rating, breakdown by category,
    and personalized recommendations.
    """
    emission = _predict_emission(data)
    rating, rating_color = _get_rating(emission)
    breakdown = get_breakdown(data, total_emission=emission)
    recs = get_recommendations(data, predicted_emission=emission)
    percentile = _get_percentile_message(emission)

    return {
        "predicted_carbon_emission": emission,
        "rating": rating,
        "rating_color": rating_color,
        "breakdown": breakdown,
        "recommendations": recs,
        "percentile_message": percentile,
    }


@app.post("/history")
def save_history(request: HistorySaveRequest):
    """Save a prediction to the history database."""
    prediction_id = save_prediction(
        user_id=request.user_id,
        data=request.data,
        emission=request.emission,
    )
    return {"message": "Prediction saved", "id": prediction_id}


@app.get("/history")
def get_history(
    user_id: str = Query("default", description="User ID to fetch history for"),
    limit: int = Query(50, ge=1, le=500, description="Number of records to return"),
):
    """Retrieve prediction history for a user."""
    predictions = get_predictions(user_id=user_id, limit=limit)
    return {"predictions": predictions, "count": len(predictions)}


@app.post("/goals")
def create_goal(request: GoalCreateRequest):
    """Create a new emission reduction goal."""
    goal_id = save_goal(
        user_id=request.user_id,
        title=request.title,
        target=request.target_emission,
        current=request.current_emission,
        deadline=request.deadline,
    )
    return {"message": "Goal created", "id": goal_id}


@app.get("/goals")
def list_goals(
    user_id: str = Query("default", description="User ID to fetch goals for"),
):
    """Get all goals for a user."""
    goals = get_goals(user_id=user_id)
    return {"goals": goals, "count": len(goals)}


@app.put("/goals/{goal_id}")
def modify_goal(goal_id: int, request: GoalUpdateRequest):
    """Update the current emission for a goal."""
    result = update_goal(goal_id=goal_id, current_emission=request.current_emission)
    if result is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    return {"message": "Goal updated", **result}


@app.delete("/goals/{goal_id}")
def remove_goal(goal_id: int):
    """Delete a goal."""
    success = delete_goal(goal_id=goal_id)
    if not success:
        raise HTTPException(status_code=404, detail="Goal not found")
    return {"message": "Goal deleted"}


@app.get("/stats")
def get_user_stats(
    user_id: str = Query("default", description="User ID to fetch stats for"),
):
    """Get aggregate statistics for a user's prediction history."""
    stats = get_stats(user_id=user_id)
    return stats


@app.post("/impact-calculator")
def impact_calculator(data: dict):
    """
    Quick impact calculation without saving to history.

    Accepts partial input – missing fields are filled with sensible defaults.
    Returns only the prediction and rating (no breakdown/recommendations).
    """
    # Merge provided data with defaults
    full_data = {**DEFAULT_INPUT, **data}

    emission = _predict_emission(full_data)
    rating, rating_color = _get_rating(emission)

    return {
        "predicted_carbon_emission": emission,
        "rating": rating,
        "rating_color": rating_color,
        "input_used": full_data,
    }
