import React, { useState, useEffect } from 'react';
import DonutChart from './DonutChart';
import { API_BASE_URL } from '../config';

function Calculator({ setLatestPrediction, latestPrediction, setActiveTab }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    "Body Type": "normal",
    "Sex": "male",
    "Diet": "omnivore",
    "How Often Shower": "daily",
    "Transport": "public",
    "Vehicle Type": "",
    "Vehicle Monthly Distance Km": "0",
    "Frequency of Traveling by Air": "rarely",
    "Social Activity": "sometimes",
    "How Many New Clothes Monthly": "3",
    "How Long TV PC Daily Hour": "4",
    "How Long Internet Daily Hour": "4",
    "Heating Energy Source": "natural gas",
    "Energy efficiency": "Sometimes",
    "Monthly Grocery Bill": "150",
    "Waste Bag Size": "medium",
    "Waste Bag Weekly Count": "2",
  });

  // Multiselect state
  const [recyclingOptions, setRecyclingOptions] = useState({
    Paper: false,
    Plastic: false,
    Glass: false,
    Metal: false
  });

  const [cookingOptions, setCookingOptions] = useState({
    Stove: true,
    Oven: false,
    Microwave: false,
    Grill: false,
    Airfryer: false
  });

  const [realtimePreview, setRealtimePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showResultPanel, setShowResultPanel] = useState(false);

  // Helper to stringify arrays to match dataset format
  const formatMultiSelect = (optionsObj, fallback = "No") => {
    const selected = Object.keys(optionsObj).filter(key => optionsObj[key]);
    if (selected.length === 0) return fallback;
    return `['${selected.join("', '")}']`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const next = { ...prev, [name]: value };
      // Reset vehicle type if transport is changed to non-private
      if (name === "Transport" && value !== "private") {
        next["Vehicle Type"] = "";
        next["Vehicle Monthly Distance Km"] = "0";
      }
      return next;
    });
    setSaved(false);
  };

  const handleCheckboxChange = (category, option) => {
    if (category === 'recycling') {
      setRecyclingOptions(prev => ({ ...prev, [option]: !prev[option] }));
    } else if (category === 'cooking') {
      setCookingOptions(prev => ({ ...prev, [option]: !prev[option] }));
    }
    setSaved(false);
  };

  // Real-time Preview API Debouncer
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      // Reconstruct payload for impact calculator
      const payload = {
        ...formData,
        "Monthly Grocery Bill": Number(formData["Monthly Grocery Bill"]) || 0,
        "Vehicle Monthly Distance Km": Number(formData["Vehicle Monthly Distance Km"]) || 0,
        "How Long TV PC Daily Hour": Number(formData["How Long TV PC Daily Hour"]) || 0,
        "How Long Internet Daily Hour": Number(formData["How Long Internet Daily Hour"]) || 0,
        "How Many New Clothes Monthly": Number(formData["How Many New Clothes Monthly"]) || 0,
        "Waste Bag Weekly Count": Number(formData["Waste Bag Weekly Count"]) || 0,
        "Recycling": formatMultiSelect(recyclingOptions, "No"),
        "Cooking_With": formatMultiSelect(cookingOptions, "Stove")
      };

      try {
        const response = await fetch(`${API_BASE_URL}/impact-calculator`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          const data = await response.json();
          setRealtimePreview(data.predicted_carbon_emission);
        }
      } catch (err) {
        console.error("Preview connection failed:", err);
      }
    }, 600); // 600ms debounce delay

    return () => clearTimeout(delayDebounceFn);
  }, [formData, recyclingOptions, cookingOptions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...formData,
      "Monthly Grocery Bill": Number(formData["Monthly Grocery Bill"]) || 0,
      "Vehicle Monthly Distance Km": Number(formData["Vehicle Monthly Distance Km"]) || 0,
      "How Long TV PC Daily Hour": Number(formData["How Long TV PC Daily Hour"]) || 0,
      "How Long Internet Daily Hour": Number(formData["How Long Internet Daily Hour"]) || 0,
      "How Many New Clothes Monthly": Number(formData["How Many New Clothes Monthly"]) || 0,
      "Waste Bag Weekly Count": Number(formData["Waste Bag Weekly Count"]) || 0,
      "Recycling": formatMultiSelect(recyclingOptions, "No"),
      "Cooking_With": formatMultiSelect(cookingOptions, "Stove")
    };

    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        const data = await response.json();
        setLatestPrediction(data);
        setShowResultPanel(true);
        setSaved(false);
      } else {
        alert("Error predicting emission. Please make sure backend is running.");
      }
    } catch (err) {
      alert("Failed to connect to API server. Ensure backend/app.py is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToHistory = async () => {
    if (!latestPrediction) return;
    try {
      const payload = {
        ...formData,
        "Monthly Grocery Bill": Number(formData["Monthly Grocery Bill"]) || 0,
        "Vehicle Monthly Distance Km": Number(formData["Vehicle Monthly Distance Km"]) || 0,
        "How Long TV PC Daily Hour": Number(formData["How Long TV PC Daily Hour"]) || 0,
        "How Long Internet Daily Hour": Number(formData["How Long Internet Daily Hour"]) || 0,
        "How Many New Clothes Monthly": Number(formData["How Many New Clothes Monthly"]) || 0,
        "Waste Bag Weekly Count": Number(formData["Waste Bag Weekly Count"]) || 0,
        "Recycling": formatMultiSelect(recyclingOptions, "No"),
        "Cooking_With": formatMultiSelect(cookingOptions, "Stove")
      };

      const response = await fetch(`${API_BASE_URL}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: payload,
          emission: latestPrediction.predicted_carbon_emission,
          user_id: "default"
        })
      });
      if (response.ok) {
        setSaved(true);
        // Sync new saved inputs automatically to stats inside backend DB
      }
    } catch (e) {
      alert("Could not save to history table database.");
    }
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  if (showResultPanel && latestPrediction) {
    return (
      <div className="glass-card animate-slide" style={{ padding: '2.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: varColor('#10B981'), textAlign: 'center', marginBottom: '1.5rem' }}>
          Calculation Results
        </h2>
        
        <div className="result-reveal-container">
          <div className="glass-card result-primary-panel">
            <span className="result-badge" style={{ backgroundColor: `${latestPrediction.rating_color}22`, color: latestPrediction.rating_color, border: `1px solid ${latestPrediction.rating_color}44` }}>
              {latestPrediction.rating} Impact
            </span>
            <div className="result-val-large" style={{ color: latestPrediction.rating_color }}>
              {latestPrediction.predicted_carbon_emission}
            </div>
            <span style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: 500 }}>kg CO₂e / Year</span>
            
            <div className="result-percentile-box">
              {latestPrediction.percentile_message}
            </div>

            <div className="result-actions">
              <button 
                className="btn btn-primary" 
                onClick={handleSaveToHistory}
                disabled={saved}
              >
                {saved ? "Saved to History ✓" : "Save Record 💾"}
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowResultPanel(false);
                  setStep(1);
                }}
              >
                Recalculate 🔄
              </button>
            </div>
          </div>

          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#34d399', textAlign: 'center' }}>
              Footprint Distribution
            </h3>
            <DonutChart 
              data={latestPrediction.breakdown.categories}
              centerValue={`${Math.round(latestPrediction.predicted_carbon_emission)}`}
              centerLabel="kg CO₂e"
            />
            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <button 
                className="btn btn-primary" 
                onClick={() => setActiveTab('recommendations')}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                View Actionable AI Tips 💡
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Simple local color dynamic styling helper
  function varColor(val) {
    return val;
  }

  return (
    <div className="glass-card animate-slide">
      <div className="tab-header">
        <h1 className="tab-title">Carbon Calculator</h1>
        <p className="tab-subtitle">Answer simple habit queries to predict your footprint using ML</p>
      </div>

      {/* Real-time Preview Banner */}
      {realtimePreview !== null && (
        <div className="realtime-preview-banner">
          <div className="preview-text">
            <span>⚡ <b>Real-time Preview:</b> Estimating your current emission based on choices...</span>
          </div>
          <div className="preview-value">
            {realtimePreview} kg CO₂ / yr
          </div>
        </div>
      )}

      {/* Steps nodes */}
      <div className="wizard-stepper">
        <div className="wizard-line" />
        <div className="wizard-line-progress" style={{ width: `${((step - 1) / 2) * 100}%` }} />
        
        <div className={`wizard-step-node ${step >= 1 ? 'completed' : ''} ${step === 1 ? 'active' : ''}`}>1</div>
        <div className={`wizard-step-node ${step >= 2 ? 'completed' : ''} ${step === 2 ? 'active' : ''}`}>2</div>
        <div className={`wizard-step-node ${step >= 3 ? 'completed' : ''} ${step === 3 ? 'active' : ''}`}>3</div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* STEP 1: Personal Attributes */}
        {step === 1 && (
          <div className="animate-fade">
            <h3 className="form-section-title">Step 1: Personal Profile</h3>
            <div className="inputs-grid">
              <div className="input-group">
                <label>Body Type</label>
                <select name="Body Type" value={formData["Body Type"]} onChange={handleInputChange} className="form-select">
                  <option value="underweight">Underweight</option>
                  <option value="normal">Normal</option>
                  <option value="overweight">Overweight</option>
                  <option value="obese">Obese</option>
                </select>
              </div>

              <div className="input-group">
                <label>Sex</label>
                <select name="Sex" value={formData["Sex"]} onChange={handleInputChange} className="form-select">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div className="input-group">
                <label>Diet</label>
                <select name="Diet" value={formData["Diet"]} onChange={handleInputChange} className="form-select">
                  <option value="vegan">Vegan</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="pescatarian">Pescatarian</option>
                  <option value="omnivore">Omnivore</option>
                </select>
              </div>

              <div className="input-group">
                <label>Shower Frequency</label>
                <select name="How Often Shower" value={formData["How Often Shower"]} onChange={handleInputChange} className="form-select">
                  <option value="less frequently">Less Frequently</option>
                  <option value="daily">Daily</option>
                  <option value="twice a day">Twice a day</option>
                  <option value="more frequently">More frequently</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Transport & Digital Habits */}
        {step === 2 && (
          <div className="animate-fade">
            <h3 className="form-section-title">Step 2: Commute & Digital Footprint</h3>
            <div className="inputs-grid">
              <div className="input-group">
                <label>Transportation Mode</label>
                <select name="Transport" value={formData["Transport"]} onChange={handleInputChange} className="form-select">
                  <option value="public">Public Transport</option>
                  <option value="private">Private Vehicle</option>
                  <option value="walk/bicycle">Walk / Bicycle</option>
                </select>
              </div>

              {formData["Transport"] === "private" && (
                <>
                  <div className="input-group">
                    <label>Vehicle Fuel Type</label>
                    <select name="Vehicle Type" value={formData["Vehicle Type"]} onChange={handleInputChange} className="form-select">
                      <option value="">Choose Fuel...</option>
                      <option value="petrol">Petrol</option>
                      <option value="diesel">Diesel</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="lpg">LPG</option>
                      <option value="electric">Electric</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label>Monthly Distance Traveled (km)</label>
                    <input 
                      type="number" 
                      name="Vehicle Monthly Distance Km" 
                      value={formData["Vehicle Monthly Distance Km"]} 
                      onChange={handleInputChange}
                      className="form-input" 
                      min="0"
                    />
                  </div>
                </>
              )}

              <div className="input-group">
                <label>Air Travel Frequency</label>
                <select name="Frequency of Traveling by Air" value={formData["Frequency of Traveling by Air"]} onChange={handleInputChange} className="form-select">
                  <option value="never">Never</option>
                  <option value="rarely">Rarely (1-2 flights/yr)</option>
                  <option value="frequently">Frequently (domestic/regional)</option>
                  <option value="very frequently">Very Frequently (international/frequent)</option>
                </select>
              </div>

              <div className="input-group">
                <label>Social Activity</label>
                <select name="Social Activity" value={formData["Social Activity"]} onChange={handleInputChange} className="form-select">
                  <option value="never">Never</option>
                  <option value="sometimes">Sometimes</option>
                  <option value="often">Often</option>
                </select>
              </div>

              <div className="input-group">
                <label>New Clothes Purchased / Month</label>
                <input 
                  type="number" 
                  name="How Many New Clothes Monthly" 
                  value={formData["How Many New Clothes Monthly"]} 
                  onChange={handleInputChange}
                  className="form-input"
                  min="0"
                />
              </div>

              <div className="input-group">
                <label>Screen Time (TV & PC - hrs/day)</label>
                <input 
                  type="number" 
                  name="How Long TV PC Daily Hour" 
                  value={formData["How Long TV PC Daily Hour"]} 
                  onChange={handleInputChange}
                  className="form-input"
                  min="0"
                  max="24"
                />
              </div>

              <div className="input-group">
                <label>Internet Usage (hrs/day)</label>
                <input 
                  type="number" 
                  name="How Long Internet Daily Hour" 
                  value={formData["How Long Internet Daily Hour"]} 
                  onChange={handleInputChange}
                  className="form-input"
                  min="0"
                  max="24"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Energy, Waste & Food */}
        {step === 3 && (
          <div className="animate-fade">
            <h3 className="form-section-title">Step 3: Home Energy & Waste Management</h3>
            <div className="inputs-grid">
              <div className="input-group">
                <label>Heating Energy Source</label>
                <select name="Heating Energy Source" value={formData["Heating Energy Source"]} onChange={handleInputChange} className="form-select">
                  <option value="natural gas">Natural Gas</option>
                  <option value="electricity">Electricity</option>
                  <option value="wood">Wood</option>
                  <option value="coal">Coal</option>
                </select>
              </div>

              <div className="input-group">
                <label>Energy Efficient Home</label>
                <select name="Energy efficiency" value={formData["Energy efficiency"]} onChange={handleInputChange} className="form-select">
                  <option value="No">No</option>
                  <option value="Sometimes">Sometimes</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              <div className="input-group">
                <label>Monthly Grocery Bill ($)</label>
                <input 
                  type="number" 
                  name="Monthly Grocery Bill" 
                  value={formData["Monthly Grocery Bill"]} 
                  onChange={handleInputChange}
                  className="form-input"
                  min="0"
                />
              </div>

              <div className="input-group">
                <label>Waste Bag Size</label>
                <select name="Waste Bag Size" value={formData["Waste Bag Size"]} onChange={handleInputChange} className="form-select">
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                  <option value="extra large">Extra Large</option>
                </select>
              </div>

              <div className="input-group">
                <label>Waste Bags / Week</label>
                <input 
                  type="number" 
                  name="Waste Bag Weekly Count" 
                  value={formData["Waste Bag Weekly Count"]} 
                  onChange={handleInputChange}
                  className="form-input"
                  min="0"
                />
              </div>
            </div>

            {/* Multiselect Checkboxes */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '1.5rem', marginBottom: '2rem' }}>
              <div className="input-group">
                <label>How do you cook your food? (Select all)</label>
                <div className="checkbox-grid">
                  {Object.keys(cookingOptions).map((option) => (
                    <div 
                      key={option} 
                      className={`checkbox-tile ${cookingOptions[option] ? 'checked' : ''}`}
                      onClick={() => handleCheckboxChange('cooking', option)}
                    >
                      <span>🍳</span>
                      {option}
                    </div>
                  ))}
                </div>
              </div>

              <div className="input-group">
                <label>What items do you recycle? (Select all)</label>
                <div className="checkbox-grid">
                  {Object.keys(recyclingOptions).map((option) => (
                    <div 
                      key={option} 
                      className={`checkbox-tile ${recyclingOptions[option] ? 'checked' : ''}`}
                      onClick={() => handleCheckboxChange('recycling', option)}
                    >
                      <span>♻️</span>
                      {option}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Controls buttons */}
        <div className="wizard-buttons">
          {step > 1 ? (
            <button type="button" className="btn btn-secondary" onClick={prevStep}>
              ← Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button type="button" className="btn btn-primary" onClick={nextStep}>
              Next Step →
            </button>
          ) : (
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Analyzing..." : "Calculate Carbon Footprint ⚡"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default Calculator;
