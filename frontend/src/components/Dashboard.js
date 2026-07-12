import React, { useState, useEffect } from 'react';
import StatCard from './StatCard';
import DonutChart from './DonutChart';
import { API_BASE_URL } from '../config';

function Dashboard({ setActiveTab, latestPrediction, setLatestPrediction }) {
  const [stats, setStats] = useState({
    count: 0,
    avg_emission: 0,
    min_emission: 0,
    max_emission: 0,
    latest_emission: 0
  });
  const [recentHistory, setRecentHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        // Fetch Stats
        const statsRes = await fetch(`${API_BASE_URL}/stats`);
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        // Fetch History
        const historyRes = await fetch(`${API_BASE_URL}/history?limit=5`);
        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setRecentHistory(historyData.predictions || []);
          
          // Sync latest prediction in App parent state if not already set
          if (!latestPrediction && historyData.predictions && historyData.predictions.length > 0) {
            const latest = historyData.predictions[0];
            // Since history records from db don't store full nested recommendations / breakdown directly
            // we call predict to reconstruct or fetch it, but here we can just display database representation.
            // Let's trigger a prediction for latest saved details or reconstruct mock breakdown based on stored items
            reconstructLatestPrediction(latest);
          }
        }
      } catch (err) {
        console.error("Error fetching dashboard details:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latestPrediction]);

  const reconstructLatestPrediction = async (dbRecord) => {
    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          "Body Type": dbRecord.body_type,
          "Sex": dbRecord.sex,
          "Diet": dbRecord.diet,
          "How Often Shower": dbRecord.shower,
          "Heating Energy Source": dbRecord.heating,
          "Transport": dbRecord.transport,
          "Vehicle Type": dbRecord.vehicle_type || "",
          "Social Activity": dbRecord.social_activity,
          "Monthly Grocery Bill": dbRecord.grocery_bill,
          "Frequency of Traveling by Air": dbRecord.air_travel,
          "Vehicle Monthly Distance Km": dbRecord.vehicle_distance,
          "Waste Bag Size": dbRecord.waste_bag_size,
          "Waste Bag Weekly Count": dbRecord.waste_bag_count,
          "How Long TV PC Daily Hour": dbRecord.screen_time,
          "How Many New Clothes Monthly": dbRecord.new_clothes,
          "How Long Internet Daily Hour": dbRecord.internet_hours,
          "Energy efficiency": dbRecord.energy_efficiency,
          "Recycling": dbRecord.recycling,
          "Cooking_With": dbRecord.cooking_with
        })
      });
      if (response.ok) {
        const fullPred = await response.json();
        setLatestPrediction(fullPred);
      }
    } catch (e) {
      console.error("Error reconstructing latest prediction", e);
    }
  };

  const getRatingMessage = (rating) => {
    switch (rating) {
      case 'Low':
        return '🌱 Outstanding! You are living an eco-friendly lifestyle.';
      case 'Medium':
        return '👍 Solid effort. A few simple adjustments can reduce your footprint further.';
      case 'High':
        return '⚠️ Moderate environmental impact. Try adopting some sustainable habits.';
      case 'Critical':
        return '🚨 Critical carbon levels. Urgent action recommended to reduce footprint.';
      default:
        return 'Welcome! Complete your first scan to calculate your score.';
    }
  };

  // Welcome page if no prediction done yet
  if (!loading && stats.count === 0) {
    return (
      <div className="empty-state animate-slide">
        <div className="empty-icon">🌍</div>
        <h2 className="empty-title">Start Your Carbon-Neutral Journey</h2>
        <p className="empty-desc">
          Measure, track, and optimize your environmental footprint. Submit your daily habits to get personalized AI reduction guides.
        </p>
        <button 
          className="btn btn-primary"
          style={{ marginTop: '1rem' }}
          onClick={() => setActiveTab('calculator')}
        >
          Calculate Footprint ⚡
        </button>
      </div>
    );
  }

  return (
    <div className="animate-slide">
      <div className="tab-header">
        <h1 className="tab-title">Carbon Overview</h1>
        <p className="tab-subtitle">Real-time lifestyle tracking & environmental analytics</p>
      </div>

      {/* Stats row */}
      <div className="stats-grid">
        <StatCard 
          icon="📊" 
          title="Total Scans" 
          value={stats.count} 
          subtitle="Predictions saved" 
          color="#10B981" 
        />
        <StatCard 
          icon="🌱" 
          title="Latest Footprint" 
          value={`${stats.latest_emission} kg`} 
          subtitle="CO₂ / Year" 
          color={latestPrediction ? latestPrediction.rating_color : '#3B82F6'} 
        />
        <StatCard 
          icon="⚡" 
          title="Average Emission" 
          value={`${stats.avg_emission} kg`} 
          subtitle="CO₂ / Year" 
          color="#F59E0B" 
        />
        <StatCard 
          icon="🏆" 
          title="Best Record" 
          value={`${stats.min_emission} kg`} 
          subtitle="Lowest emission score" 
          color="#8B5CF6" 
        />
      </div>

      <div className="dashboard-grid">
        {/* Left column */}
        <div className="dashboard-left">
          {latestPrediction && (
            <div className="glass-card hero-card">
              <div className="hero-content">
                <span 
                  className="hero-badge"
                  style={{ 
                    backgroundColor: `${latestPrediction.rating_color}22`,
                    color: latestPrediction.rating_color,
                    border: `1px solid ${latestPrediction.rating_color}44`
                  }}
                >
                  {latestPrediction.rating} Footprint
                </span>
                <h2 className="hero-title">{getRatingMessage(latestPrediction.rating)}</h2>
                <p className="hero-desc">{latestPrediction.percentile_message}</p>
                <div className="hero-stats">
                  <span className="hero-number">{latestPrediction.predicted_carbon_emission}</span>
                  <span className="hero-unit">kg CO₂e / year</span>
                </div>
              </div>
            </div>
          )}

          {/* Recent History Table */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#34D399' }}>Recent Scans</h3>
            <div className="history-table-container" style={{ margin: 0 }}>
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Transport</th>
                    <th>Diet</th>
                    <th>Emission</th>
                  </tr>
                </thead>
                <tbody>
                  {recentHistory.map((item) => (
                    <tr key={item.id}>
                      <td>{new Date(item.created_at).toLocaleDateString()}</td>
                      <td>{item.transport}</td>
                      <td>{item.diet}</td>
                      <td style={{ fontWeight: 600 }}>{item.predicted_emission} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="dashboard-right">
          {/* Donut Chart */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', color: '#34D399', textAlign: 'center' }}>
              Footprint Breakdown
            </h3>
            {latestPrediction && latestPrediction.breakdown ? (
              <DonutChart 
                data={latestPrediction.breakdown.categories} 
                centerValue={`${Math.round(latestPrediction.predicted_carbon_emission)}`}
                centerLabel="kg CO₂e"
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748b' }}>
                Reconstructing chart breakdown...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
