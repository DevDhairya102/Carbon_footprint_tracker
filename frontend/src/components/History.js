import React, { useState, useEffect } from 'react';
import BarChart from './BarChart';
import StatCard from './StatCard';
import { API_BASE_URL } from '../config';

function History({ setActiveTab }) {
  const [historyList, setHistoryList] = useState([]);
  const [stats, setStats] = useState({
    count: 0,
    avg_emission: 0,
    min_emission: 0,
    max_emission: 0,
    latest_emission: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchHistoryAndStats = async () => {
    try {
      setLoading(true);
      const histRes = await fetch(`${API_BASE_URL}/history?limit=50`);
      if (histRes.ok) {
        const histData = await histRes.json();
        setHistoryList(histData.predictions || []);
      }
      
      const statsRes = await fetch(`${API_BASE_URL}/stats`);
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (e) {
      console.error("Error loading history panel:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryAndStats();
  }, []);

  const getRatingBadgeClass = (emission) => {
    if (emission < 1000) return { label: 'Low', color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)' };
    if (emission < 2000) return { label: 'Medium', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)' };
    if (emission < 3000) return { label: 'High', color: '#F97316', bg: 'rgba(249, 115, 22, 0.15)' };
    return { label: 'Critical', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)' };
  };

  // Convert list to chart inputs (max last 10 entries for visual aesthetics, reversed to put oldest first)
  const getChartData = () => {
    const subset = [...historyList].slice(0, 10).reverse();
    return subset.map((item) => {
      const ratingInfo = getRatingBadgeClass(item.predicted_emission);
      return {
        label: new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        value: item.predicted_emission,
        color: `linear-gradient(to top, ${ratingInfo.color}, #34d399)`
      };
    });
  };

  if (!loading && historyList.length === 0) {
    return (
      <div className="empty-state glass-card animate-slide">
        <div className="empty-icon">📈</div>
        <h2 className="empty-title">History Empty</h2>
        <p className="empty-desc">
          You haven't saved any carbon footprint predictions yet. Complete a calculation and save it to begin tracking your history.
        </p>
        <button className="btn btn-primary" onClick={() => setActiveTab('calculator')}>
          Start Calculator ⚡
        </button>
      </div>
    );
  }

  return (
    <div className="animate-slide">
      <div className="tab-header">
        <h1 className="tab-title">History & Trends</h1>
        <p className="tab-subtitle">Analyze carbon progression patterns and lifestyle modifications over time</p>
      </div>

      {/* Summary stats widgets */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <StatCard 
          icon="📅" 
          title="Total Scans" 
          value={stats.count} 
          subtitle="Saved records" 
          color="#3B82F6" 
        />
        <StatCard 
          icon="⚡" 
          title="Average Footprint" 
          value={`${stats.avg_emission} kg`} 
          subtitle="Annual footprint average" 
          color="#F59E0B" 
        />
        <StatCard 
          icon="🌱" 
          title="Optimal Score" 
          value={`${stats.min_emission} kg`} 
          subtitle="Historical record low" 
          color="#10B981" 
        />
        <StatCard 
          icon="🔥" 
          title="Peak Score" 
          value={`${stats.max_emission} kg`} 
          subtitle="Historical record high" 
          color="#EF4444" 
        />
      </div>

      {/* BarChart Trends Visualizer */}
      <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#34d399' }}>Emission Progression Timeline (Last 10 Scans)</h3>
        {loading ? (
          <div style={{ height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>Loading chart data...</div>
        ) : (
          <BarChart data={getChartData()} />
        )}
      </div>

      {/* History table list */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#34d399' }}>Saved Calculation Logs</h3>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading history...</div>
        ) : (
          <div className="history-table-container" style={{ margin: 0 }}>
            <table className="history-table">
              <thead>
                <tr>
                  <th>Calculation Date</th>
                  <th>Transport Mode</th>
                  <th>Diet Preference</th>
                  <th>Home Heating</th>
                  <th>Predicted Emission</th>
                  <th>Impact Level</th>
                </tr>
              </thead>
              <tbody>
                {historyList.map((item) => {
                  const ratingInfo = getRatingBadgeClass(item.predicted_emission);
                  return (
                    <tr key={item.id}>
                      <td>{new Date(item.created_at).toLocaleString()}</td>
                      <td style={{ textTransform: 'capitalize' }}>🚗 {item.transport}</td>
                      <td style={{ textTransform: 'capitalize' }}>🥗 {item.diet}</td>
                      <td style={{ textTransform: 'capitalize' }}>⚡ {item.heating}</td>
                      <td style={{ fontWeight: 700 }}>{item.predicted_emission.toLocaleString()} kg CO₂e</td>
                      <td>
                        <span 
                          className="badge-label" 
                          style={{ backgroundColor: ratingInfo.bg, color: ratingInfo.color }}
                        >
                          {ratingInfo.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default History;
