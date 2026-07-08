# 🌍 CarbonAI — AI-Powered Carbon Footprint Tracker

[![React](https://img.shields.io/badge/React-19.0-blue.svg?logo=react&logoColor=white)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.5-orange.svg?logo=scikit-learn&logoColor=white)](https://scikit-learn.org)
[![SQLite](https://img.shields.io/badge/SQLite-3-lightgrey.svg?logo=sqlite&logoColor=white)](https://sqlite.org)

CarbonAI is a full-stack, premium Machine Learning web application designed to calculate, track, simulate, and reduce personal carbon footprints. Combining a custom-trained **Gradient Boosting Regressor** with a reactive dashboard interface, the application shifts carbon tracking from simple retrospective calculations to proactive, simulation-driven lifestyle optimizations.

---

## ✨ Features

- **🏠 Interactive Dashboard**: Live overview of carbon diagnostics (Total Scans, Latest Footprint, Average Emission, Best Score) with color-coded rating badges and global average percentile indicators.
- **📊 Conic-Gradient CSS Charts**: High-fidelity category breakdown visualization (Transportation, Diet & Food, Energy, Waste, and Lifestyle) built entirely with pure CSS gradients to ensure speed and responsive scaling.
- **📋 3-Step Calculator Wizard**: An intuitive lifestyle habit questionnaire using all 19 columns from the ML dataset.
- **⚡ Real-Time Preview Banner**: Backed by a debounced input listener that calls the `/impact-calculator` API endpoint, displaying your estimated carbon score *as you fill out your habits*.
- **🧪 Advanced Scenario Sandbox**: A simulation playground pre-populated with your baseline data. Tweak sliders and toggles (e.g. travel less, switch to solar energy) to instantly preview CO₂ savings or increases side-by-side with your profile baseline.
- **🎯 Goal Tracker & Gamification**: Set custom carbon reduction goals with deadlines. Progress bars animate and unlock milestone badges (🥉, 🥈, 🥇, 🏆) as your actual score drops.
- **📈 History Log & Trends**: A timeline auditing saved runs alongside a pure-CSS progression chart tracking your last 10 scans.

---

## 🏗️ Architecture

```
┌─────────────────┐       API Queries        ┌────────────────┐
│   React UI      │ ◄──────────────────────► │  FastAPI Server│
│   (Port 3000)   │                          │  (Port 8000)   │
└─────────────────┘                          └───────┬────────┘
                                                     │
                                            ┌────────┴────────┐
                                            ▼                 ▼
                                    ┌──────────────┐  ┌──────────────┐
                                    │   SQLite DB  │  │  GBR Model   │
                                    │ (History/    │  │  (.pkl)      │
                                    │  Goals Tables│  └──────────────┘
                                    └──────────────┘
```

---

## 🛠️ Tech Stack

- **Frontend**: React (Create React App), Vanilla CSS (Premium Glassmorphic Light Eco Theme)
- **Backend**: FastAPI (Python), Uvicorn ASGI Server
- **Machine Learning**: Scikit-Learn (Gradient Boosting Regressor), Pandas, Joblib
- **Database**: SQLite3 (Persistent storage for predictions and user-defined goals)

---

## 🚀 Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v16+) and [Python](https://www.python.org/) (v3.9+) installed.

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install fastapi uvicorn scikit-learn pandas joblib pydantic
   ```
3. Run the FastAPI development server:
   ```bash
   python -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload
   ```
   The backend API will run at `http://127.0.0.1:8000`. You can access documentation at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup
1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node.js dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   # Windows (CMD)
   set BROWSER=none && npm start

   # macOS / Linux / Git Bash
   BROWSER=none npm start
   ```
4. Access the web dashboard in your browser at `http://localhost:3000`.

---

## 📁 Repository Structure

```
carbon-footprint-tracker/
├── backend/
│   ├── app.py             # FastAPI main routing
│   ├── database.py        # SQLite schema & DB functions
│   ├── breakdown.py       # Custom emission category weight mapper
│   └── recommendations.py # AI rule-based suggestion engine
├── frontend/
│   ├── public/            # Static files & index.html
│   └── src/
│       ├── App.js         # State management & tab routing
│       ├── index.css      # Core styles & Design tokens
│       └── components/    # Reusable dashboard widgets & views
├── data/
│   ├── Carbon Emission.csv# Dataset used for training
│   └── carbon_tracker.db  # SQLite database (auto-generated)
├── models/
│   └── final_carbon_model.pkl # Trained Scikit-Learn model binary
└── ml/
    └── train_local.py     # Local model training script
```

---

## 🧠 ML Model Details

The model is a **Gradient Boosting Regressor** trained on features covering:
- **Personal Profile**: Body Type, Sex, Diet, Shower Frequency
- **Transportation**: Mode (Public/Private), Vehicle Fuel Type, Monthly Distance (km), Air Travel Frequency
- **Household & Waste**: Heating Energy Source, Home Energy Efficiency, Monthly Grocery Bill, Cooking Appliances, Waste Bag Size, Waste Bag count, Recycling options
- **Digital & Social**: Screen Time, Internet usage hours, Monthly Clothes Purchased, Social Activity Frequency
