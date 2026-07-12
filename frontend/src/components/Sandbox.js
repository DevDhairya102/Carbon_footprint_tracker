import React, { useState, useEffect } from 'react';
import BarChart from './BarChart';
import { API_BASE_URL } from '../config';

function Sandbox({ latestPrediction, setLatestPrediction, setActiveTab }) {
  const [sandboxData, setSandboxData] = useState({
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
    "Recycling": "No",
    "Cooking_With": "Stove"
  });

  const [sandboxEmission, setSandboxEmission] = useState(0);
  const [sandboxRating, setSandboxRating] = useState('Medium');
  const [sandboxRatingColor, setSandboxRatingColor] = useState('#F59E0B');
  const [loading, setLoading] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');

  // Sync sandbox with latest prediction when tab loads
  useEffect(() => {
    if (latestPrediction) {
      // Reconstruct payload details from baseline
      const baseStats = latestPrediction.breakdown.total;
      setSandboxEmission(baseStats);
      setSandboxRating(latestPrediction.rating);
      setSandboxRatingColor(latestPrediction.rating_color);

      // Attempt to load baseline data parameters if stored
      // Since App state passes latest prediction, let's map defaults or use what's provided
      // If we don't have raw inputs from latestPrediction directly, we retain defaults or look for history records
    } else {
      setSandboxEmission(2250);
    }
  }, [latestPrediction]);

  // Handle value modifications
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSandboxData(prev => {
      const next = { ...prev, [name]: value };
      if (name === "Transport" && value !== "private") {
        next["Vehicle Type"] = "";
        next["Vehicle Monthly Distance Km"] = "0";
      }
      return next;
    });
    setSavedMessage('');
  };

  // Run calculation debounced
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      const payload = {
        ...sandboxData,
        "Monthly Grocery Bill": Number(sandboxData["Monthly Grocery Bill"]) || 0,
        "Vehicle Monthly Distance Km": Number(sandboxData["Vehicle Monthly Distance Km"]) || 0,
        "How Long TV PC Daily Hour": Number(sandboxData["How Long TV PC Daily Hour"]) || 0,
        "How Long Internet Daily Hour": Number(sandboxData["How Long Internet Daily Hour"]) || 0,
        "How Many New Clothes Monthly": Number(sandboxData["How Many New Clothes Monthly"]) || 0,
        "Waste Bag Weekly Count": Number(sandboxData["Waste Bag Weekly Count"]) || 0
      };

      try {
        const res = await fetch(`${API_BASE_URL}/impact-calculator`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          setSandboxEmission(data.predicted_carbon_emission);
          setSandboxRating(data.rating);
          setSandboxRatingColor(data.rating_color);
        }
      } catch (err) {
        console.error("Sandbox sync failed", err);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [sandboxData]);

  const handleCommitScenario = async () => {
    setLoading(true);
    const payload = {
      ...sandboxData,
      "Monthly Grocery Bill": Number(sandboxData["Monthly Grocery Bill"]) || 0,
      "Vehicle Monthly Distance Km": Number(sandboxData["Vehicle Monthly Distance Km"]) || 0,
      "How Long TV PC Daily Hour": Number(sandboxData["How Long TV PC Daily Hour"]) || 0,
      "How Long Internet Daily Hour": Number(sandboxData["How Long Internet Daily Hour"]) || 0,
      "How Many New Clothes Monthly": Number(sandboxData["How Many New Clothes Monthly"]) || 0,
      "Waste Bag Weekly Count": Number(sandboxData["Waste Bag Weekly Count"]) || 0
    };

    try {
      // Save scenario to history DB
      const histResponse = await fetch(`${API_BASE_URL}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: payload,
          emission: sandboxEmission,
          user_id: "default"
        })
      });

      // Fetch full prediction statistics with categories and recommendations to update active profile
      const predResponse = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (histResponse.ok && predResponse.ok) {
        const fullPredictionData = await predResponse.json();
        setLatestPrediction(fullPredictionData);
        setSavedMessage('✓ Scenario successfully applied as active profile!');
      }
    } catch (e) {
      alert("Failed to commit sandbox configuration.");
    } finally {
      setLoading(false);
    }
  };

  const baselineEmission = latestPrediction ? latestPrediction.predicted_carbon_emission : 2250;
  const difference = sandboxEmission - baselineEmission;
  const percentDiff = baselineEmission > 0 ? (difference / baselineEmission) * 100 : 0;

  const chartData = [
    { label: 'Baseline Profile', value: baselineEmission, color: '#3B82F6' },
    { label: 'Sandbox Scenario', value: sandboxEmission, color: sandboxRatingColor }
  ];

  return (
    <div className="animate-slide">
      <div className="tab-header">
        <h1 className="tab-title">Advanced Scenario Sandbox</h1>
        <p className="tab-subtitle">Tweak individual lifestyle choices and observe instant footprint simulations</p>
      </div>

      <div className="dashboard-grid">
        {/* Left Side: Parameters playground */}
        <div className="dashboard-left glass-card" style={{ padding: '1.5rem', maxHeight: '78vh', overflowY: 'auto' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', color: '#34d399' }}>
            Modify Lifestyle Variables
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Category: Transportation */}
            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#3b82f6', letterSpacing: '0.05em' }}>
                🚗 Transportation
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                <div className="input-group">
                  <label>Commute Mode</label>
                  <select name="Transport" value={sandboxData.Transport} onChange={handleInputChange} className="form-select">
                    <option value="public">Public Transport</option>
                    <option value="private">Private Vehicle</option>
                    <option value="walk/bicycle">Walk / Bicycle</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Air Travel Frequency</label>
                  <select name="Frequency of Traveling by Air" value={sandboxData["Frequency of Traveling by Air"]} onChange={handleInputChange} className="form-select">
                    <option value="never">Never</option>
                    <option value="rarely">Rarely</option>
                    <option value="frequently">Frequently</option>
                    <option value="very frequently">Very Frequently</option>
                  </select>
                </div>
              </div>

              {sandboxData.Transport === 'private' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                  <div className="input-group">
                    <label>Fuel Type</label>
                    <select name="Vehicle Type" value={sandboxData["Vehicle Type"]} onChange={handleInputChange} className="form-select">
                      <option value="">No Vehicle</option>
                      <option value="petrol">Petrol</option>
                      <option value="diesel">Diesel</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="lpg">LPG</option>
                      <option value="electric">Electric</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Monthly Distance (km): {sandboxData["Vehicle Monthly Distance Km"]}</label>
                    <input 
                      type="range" 
                      name="Vehicle Monthly Distance Km" 
                      min="0" 
                      max="5000" 
                      step="50"
                      value={sandboxData["Vehicle Monthly Distance Km"]} 
                      onChange={handleInputChange}
                      style={{ cursor: 'pointer', accentColor: '#10b981' }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Category: Food & Diet */}
            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#10b981', letterSpacing: '0.05em' }}>
                🥗 Food & Diet
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                <div className="input-group">
                  <label>Diet Type</label>
                  <select name="Diet" value={sandboxData.Diet} onChange={handleInputChange} className="form-select">
                    <option value="vegan">Vegan</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="pescatarian">Pescatarian</option>
                    <option value="omnivore">Omnivore</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Monthly Grocery Spending ($): {sandboxData["Monthly Grocery Bill"]}</label>
                  <input 
                    type="range" 
                    name="Monthly Grocery Bill" 
                    min="50" 
                    max="600" 
                    step="10"
                    value={sandboxData["Monthly Grocery Bill"]} 
                    onChange={handleInputChange}
                    style={{ cursor: 'pointer', accentColor: '#10b981' }}
                  />
                </div>
              </div>
            </div>

            {/* Category: Energy & Waste */}
            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#f59e0b', letterSpacing: '0.05em' }}>
                ⚡ Energy & Waste
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                <div className="input-group">
                  <label>Heating Source</label>
                  <select name="Heating Energy Source" value={sandboxData["Heating Energy Source"]} onChange={handleInputChange} className="form-select">
                    <option value="natural gas">Natural Gas</option>
                    <option value="electricity">Electricity</option>
                    <option value="wood">Wood</option>
                    <option value="coal">Coal</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Energy Efficient Home</label>
                  <select name="Energy efficiency" value={sandboxData["Energy efficiency"]} onChange={handleInputChange} className="form-select">
                    <option value="No">No</option>
                    <option value="Sometimes">Sometimes</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                <div className="input-group">
                  <label>Shower Frequency</label>
                  <select name="How Often Shower" value={sandboxData["How Often Shower"]} onChange={handleInputChange} className="form-select">
                    <option value="less frequently">Less Frequently</option>
                    <option value="daily">Daily</option>
                    <option value="twice a day">Twice a day</option>
                    <option value="more frequently">More frequently</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Waste Bag Weekly Count: {sandboxData["Waste Bag Weekly Count"]}</label>
                  <input 
                    type="range" 
                    name="Waste Bag Weekly Count" 
                    min="0" 
                    max="10" 
                    step="1"
                    value={sandboxData["Waste Bag Weekly Count"]} 
                    onChange={handleInputChange}
                    style={{ cursor: 'pointer', accentColor: '#10b981' }}
                  />
                </div>
              </div>
            </div>

            {/* Category: Digital & Lifestyle */}
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#8b5cf6', letterSpacing: '0.05em' }}>
                💻 Digital & Lifestyle
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                <div className="input-group">
                  <label>Screen Time (hrs/day): {sandboxData["How Long TV PC Daily Hour"]}</label>
                  <input 
                    type="range" 
                    name="How Long TV PC Daily Hour" 
                    min="0" 
                    max="18" 
                    step="1"
                    value={sandboxData["How Long TV PC Daily Hour"]} 
                    onChange={handleInputChange}
                    style={{ cursor: 'pointer', accentColor: '#10b981' }}
                  />
                </div>
                <div className="input-group">
                  <label>Internet Hours: {sandboxData["How Long Internet Daily Hour"]}</label>
                  <input 
                    type="range" 
                    name="How Long Internet Daily Hour" 
                    min="0" 
                    max="18" 
                    step="1"
                    value={sandboxData["How Long Internet Daily Hour"]} 
                    onChange={handleInputChange}
                    style={{ cursor: 'pointer', accentColor: '#10b981' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Simulation outputs & comparison */}
        <div className="dashboard-right">
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#34d399', textAlign: 'center' }}>
              Simulation Output
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '0.5rem 0' }}>
              <span className="badge-label" style={{ backgroundColor: `${sandboxRatingColor}22`, color: sandboxRatingColor, border: `1px solid ${sandboxRatingColor}44`, fontSize: '0.85rem' }}>
                {sandboxRating} Impact
              </span>
              <div style={{ fontSize: '3rem', fontWeight: 900, color: sandboxRatingColor, margin: '0.5rem 0' }}>
                {loading ? "..." : `${sandboxEmission.toFixed(1)} kg`}
              </div>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Projected Annual Emission</span>
            </div>

            {/* Difference Indicator */}
            <div style={{
              background: difference < 0 ? 'rgba(16, 185, 129, 0.08)' : difference === 0 ? '#f1f5f9' : 'rgba(239, 68, 68, 0.08)',
              border: `1px solid ${difference < 0 ? 'rgba(16, 185, 129, 0.2)' : difference === 0 ? '#cbd5e1' : 'rgba(239, 68, 68, 0.2)'}`,
              borderRadius: '12px',
              padding: '0.85rem',
              textAlign: 'center'
            }}>
              {difference < 0 ? (
                <span style={{ color: '#059669', fontWeight: 700 }}>
                  🎉 Saving {Math.abs(difference).toFixed(1)} kg ({Math.abs(percentDiff).toFixed(1)}%) less than baseline!
                </span>
              ) : difference > 0 ? (
                <span style={{ color: '#ef4444', fontWeight: 700 }}>
                  ⚠️ Emitting {difference.toFixed(1)} kg ({percentDiff.toFixed(1)}%) more than baseline!
                </span>
              ) : (
                <span style={{ color: '#475569', fontWeight: 600 }}>Matches baseline scenario values</span>
              )}
            </div>

            {/* Simple comparison bars chart */}
            <div style={{ padding: '0.5rem 0' }}>
              <BarChart data={chartData} maxValue={Math.max(baselineEmission, sandboxEmission, 2000)} />
            </div>

            {/* Commit controls */}
            <div style={{ marginTop: '0.5rem' }}>
              <button 
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={loading || difference === 0}
                onClick={handleCommitScenario}
              >
                Commit Simulation to Active Profile 🚀
              </button>
              
              {savedMessage && (
                <div style={{ textAlign: 'center', color: '#10b981', fontSize: '0.8rem', marginTop: '0.5rem', fontWeight: 600 }}>
                  {savedMessage}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sandbox;
