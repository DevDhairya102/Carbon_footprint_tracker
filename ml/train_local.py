import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingRegressor


# Load dataset (correct path)
df = pd.read_csv("data/Carbon Emission.csv")

# Handle missing values
df["Vehicle Type"] = df["Vehicle Type"].fillna("No_Vehicle")

# Separate features and target
X = df.drop("CarbonEmission", axis=1)
y = df["CarbonEmission"]

# One-hot encode categorical columns
X = pd.get_dummies(X, drop_first=True)

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42
)

# Train final model
model = GradientBoostingRegressor(random_state=42)
model.fit(X_train, y_train)

# Save trained model
joblib.dump(model, "models/final_carbon_model.pkl")

print("✅ Model trained and saved successfully!")
