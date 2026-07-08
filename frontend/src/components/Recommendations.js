import React, { useState, useEffect } from 'react';

function Recommendations({ latestPrediction, setActiveTab }) {
  const [recs, setRecs] = useState([]);
  const [activeSimulationIds, setActiveSimulationIds] = useState([]);
  const [projectedEmission, setProjectedEmission] = useState(0);

  useEffect(() => {
    if (latestPrediction && latestPrediction.recommendations) {
      setRecs(latestPrediction.recommendations);
      setProjectedEmission(latestPrediction.predicted_carbon_emission);
      setActiveSimulationIds([]);
    }
  }, [latestPrediction]);

  // If no prediction yet, fetch default recommendations based on average baseline profile
  useEffect(() => {
    if (!latestPrediction) {
      async function fetchDefaultRecs() {
        try {
          const res = await fetch('http://127.0.0.1:8000/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              "Body Type": "average",
              "Sex": "male",
              "Diet": "omnivore",
              "How Often Shower": "daily",
              "Heating Energy Source": "natural gas",
              "Transport": "private",
              "Vehicle Type": "petrol",
              "Social Activity": "sometimes",
              "Monthly Grocery Bill": 250,
              "Frequency of Traveling by Air": "rarely",
              "Vehicle Monthly Distance Km": 1200,
              "Waste Bag Size": "medium",
              "Waste Bag Weekly Count": 3,
              "How Long TV PC Daily Hour": 6,
              "How Many New Clothes Monthly": 8,
              "How Long Internet Daily Hour": 6,
              "Energy efficiency": "No",
              "Recycling": "No",
              "Cooking_With": "Stove"
            })
          });
          if (res.ok) {
            const data = await res.json();
            setRecs(data.recommendations || []);
            setProjectedEmission(data.predicted_carbon_emission);
          }
        } catch (e) {
          console.error("Failed to load default recommendations:", e);
        }
      }
      fetchDefaultRecs();
    }
  }, [latestPrediction]);

  const toggleSimulation = (recId, savings) => {
    setActiveSimulationIds(prev => {
      const isAlreadyActive = prev.includes(recId);
      let updatedList;
      if (isAlreadyActive) {
        updatedList = prev.filter(id => id !== recId);
        setProjectedEmission(curr => curr + savings);
      } else {
        updatedList = [...prev, recId];
        setProjectedEmission(curr => Math.max(curr - savings, 0));
      }
      return updatedList;
    });
  };

  const getDifficultyColor = (diff) => {
    switch (diff.toLowerCase()) {
      case 'easy': return { color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)' };
      case 'medium': return { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)' };
      case 'hard': return { color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)' };
      default: return { color: '#94A3B8', bg: 'rgba(148, 163, 184, 0.15)' };
    }
  };

  const totalPossibleSavings = recs.reduce((acc, rec) => acc + rec.estimated_savings, 0);

  if (recs.length === 0) {
    return (
      <div className="empty-state glass-card animate-slide">
        <div className="empty-icon">💡</div>
        <h2 className="empty-title">No Recommendations Generated</h2>
        <p className="empty-desc">
          Complete a carbon prediction calculation first to receive personalized AI recommendations.
        </p>
        <button className="btn btn-primary" onClick={() => setActiveTab('calculator')}>
          Start Calculation ⚡
        </button>
      </div>
    );
  }

  const initialEmission = latestPrediction ? latestPrediction.predicted_carbon_emission : 3480;

  return (
    <div className="animate-slide">
      <div className="tab-header">
        <h1 className="tab-title">AI Recommendations</h1>
        <p className="tab-subtitle">Personalized reduction plans ranked by environmental impact</p>
      </div>

      {/* Interactive Simulator Banner */}
      <div className="glass-card" style={{ 
        marginBottom: '2rem', 
        background: 'radial-gradient(circle at 100% 0%, rgba(16, 185, 129, 0.1), transparent 60%), linear-gradient(135deg, rgba(16, 26, 52, 0.7), rgba(10, 15, 36, 0.8))',
        border: '1px solid rgba(16, 185, 129, 0.25)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.5rem'
      }}>
        <div>
          <h3 style={{ color: '#34d399', fontSize: '1.2rem', fontWeight: 800 }}>"What-If" Scenario Simulator</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Adopt recommendations below to simulate your potential new emission score.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '2rem' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Current Baseline</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc' }}>{initialEmission.toFixed(1)} kg</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.75rem', color: '#34d399', textTransform: 'uppercase', fontWeight: 600 }}>Projected Target</span>
            <div style={{ fontSize: '2.25rem', fontWeight: 900, color: '#10b981', textShadow: '0 0 15px rgba(16, 185, 129, 0.2)' }}>
              {projectedEmission.toFixed(1)} kg
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="recs-grid">
        {recs.map((rec) => {
          const diffStyle = getDifficultyColor(rec.difficulty);
          const isAdopted = activeSimulationIds.includes(rec.id);
          
          return (
            <div key={rec.id} className="glass-card rec-card animate-fade">
              <div>
                <div className="rec-header">
                  <div className="rec-icon">{rec.icon}</div>
                  <div className="rec-title-block">
                    <span className="rec-category">{rec.category}</span>
                    <h4 className="rec-title">{rec.title}</h4>
                  </div>
                </div>

                <p className="rec-desc" style={{ marginTop: '1rem' }}>
                  {rec.description}
                </p>

                <div className="rec-metrics" style={{ marginTop: '1rem' }}>
                  <div className="rec-metric-row">
                    <span style={{ color: '#64748b' }}>Current:</span>
                    <span style={{ color: '#cbd5e1', fontWeight: 500 }}>{rec.current_value}</span>
                  </div>
                  <div className="rec-metric-row">
                    <span style={{ color: '#64748b' }}>Suggested:</span>
                    <span style={{ color: '#10b981', fontWeight: 600 }}>{rec.suggested_value}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="rec-footer">
                  <span className="rec-savings-tag">
                    🌱 Save {rec.estimated_savings} kg/yr
                  </span>
                  
                  <span 
                    className="badge-label"
                    style={{ backgroundColor: diffStyle.bg, color: diffStyle.color }}
                  >
                    {rec.difficulty}
                  </span>
                </div>

                <button 
                  className={`btn ${isAdopted ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ width: '100%', justifyContent: 'center', marginTop: '1rem', padding: '0.65rem' }}
                  onClick={() => toggleSimulation(rec.id, rec.estimated_savings)}
                >
                  {isAdopted ? "✓ Adopted in Simulation" : "Adopt Recommendation ⚡"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Recommendations;
