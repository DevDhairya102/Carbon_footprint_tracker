import React, { useState, useEffect } from 'react';
import ProgressBar from './ProgressBar';
import { API_BASE_URL } from '../config';

function GoalTracker({ latestPrediction }) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: '',
    target_emission: '',
    deadline: ''
  });
  
  // Update mode states
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/goals`);
      if (res.ok) {
        const data = await res.json();
        setGoals(data.goals || []);
      }
    } catch (e) {
      console.error("Error fetching goals:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!newGoal.title || !newGoal.target_emission || !newGoal.deadline) return;

    // Use latest prediction as current emission if available, otherwise default to a reasonable baseline
    const startingValue = latestPrediction ? latestPrediction.predicted_carbon_emission : 2500;

    try {
      const res = await fetch(`${API_BASE_URL}/goals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newGoal.title,
          target_emission: Number(newGoal.target_emission),
          deadline: newGoal.deadline,
          current_emission: startingValue,
          user_id: 'default'
        })
      });

      if (res.ok) {
        setNewGoal({ title: '', target_emission: '', deadline: '' });
        setShowAddForm(false);
        fetchGoals();
      }
    } catch (e) {
      alert("Could not save new goal.");
    }
  };

  const handleUpdateCurrent = async (goalId) => {
    if (!editValue || isNaN(editValue)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/goals/${goalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_emission: Number(editValue)
        })
      });

      if (res.ok) {
        setEditingId(null);
        setEditValue('');
        fetchGoals();
      }
    } catch (e) {
      alert("Failed to update goal progression.");
    }
  };

  const handleDeleteGoal = async (goalId) => {
    if (!window.confirm("Are you sure you want to delete this goal?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/goals/${goalId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchGoals();
      }
    } catch (e) {
      alert("Goal deletion failed.");
    }
  };

  // Unlocks achievement badges as current is closer or below target
  const getBadgeStatus = (current, target) => {
    const currentNum = Number(current);
    const targetNum = Number(target);
    
    if (currentNum <= targetNum) return { u25: true, u50: true, u75: true, u100: true };
    
    // progress ratio
    const progress = (targetNum / currentNum) * 100;
    
    return {
      u25: progress >= 25,
      u50: progress >= 50,
      u75: progress >= 75,
      u100: progress >= 100
    };
  };

  const getDaysRemaining = (deadline) => {
    const today = new Date();
    const targetDate = new Date(deadline);
    const timeDiff = targetDate.getTime() - today.getTime();
    const days = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return days > 0 ? `${days} days left` : 'Expired';
  };

  return (
    <div className="animate-slide">
      <div className="goals-header">
        <div>
          <h1 className="tab-title">Goal Tracker</h1>
          <p className="tab-subtitle">Set emission reduction goals and unlock eco-achievements</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddForm(true)}
        >
          Create Goal 🎯
        </button>
      </div>

      {/* Add goal Modal */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Create Reduction Goal</h2>
              <button className="modal-close" onClick={() => setShowAddForm(false)}>×</button>
            </div>
            
            <form onSubmit={handleAddGoal} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="input-group">
                <label>Goal Description / Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Reduce Transport Footprint"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Target Annual Emission (kg CO₂)</label>
                <input 
                  type="number" 
                  className="form-input" 
                  placeholder="e.g. 1500"
                  value={newGoal.target_emission}
                  onChange={(e) => setNewGoal({ ...newGoal, target_emission: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Target Deadline</label>
                <input 
                  type="date" 
                  className="form-input"
                  value={newGoal.deadline}
                  onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
                Set Goal 🚀
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Goals Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>Loading your goals...</div>
      ) : goals.length === 0 ? (
        <div className="empty-state glass-card">
          <div className="empty-icon">🎯</div>
          <h2 className="empty-title">No Goals Configured</h2>
          <p className="empty-desc">
            Define carbon saving goals to challenge yourself and build environment-friendly lifestyle habits.
          </p>
          <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
            Set First Goal ⚡
          </button>
        </div>
      ) : (
        <div className="goals-grid">
          {goals.map((goal) => {
            const badges = getBadgeStatus(goal.current_emission, goal.target_emission);
            
            return (
              <div key={goal.id} className="glass-card goal-card animate-fade">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 className="goal-title">{goal.title}</h3>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '0.35rem 0.5rem', fontSize: '0.75rem' }}
                    onClick={() => handleDeleteGoal(goal.id)}
                  >
                    🗑️
                  </button>
                </div>

                <div className="goal-dates">
                  📅 Deadline: {new Date(goal.deadline).toLocaleDateString()} ({getDaysRemaining(goal.deadline)})
                </div>

                <ProgressBar 
                  current={goal.current_emission} 
                  target={goal.target_emission} 
                  label={`Target: ${goal.target_emission} kg / Current: ${goal.current_emission} kg`}
                  color={goal.completed ? '#10B981' : '#F59E0B'}
                />

                {/* Achievements row */}
                <div className="goal-actions">
                  <div className="goal-badges-row">
                    <span 
                      className={`goal-badge-icon ${badges.u25 ? 'unlocked' : ''}`} 
                      title="25% Milestone achieved"
                    >
                      🥉
                    </span>
                    <span 
                      className={`goal-badge-icon ${badges.u50 ? 'unlocked' : ''}`} 
                      title="50% Milestone achieved"
                    >
                      🥈
                    </span>
                    <span 
                      className={`goal-badge-icon ${badges.u75 ? 'unlocked' : ''}`} 
                      title="75% Milestone achieved"
                    >
                      🥇
                    </span>
                    <span 
                      className={`goal-badge-icon ${badges.u100 ? 'unlocked' : ''}`} 
                      title="Goal fully completed!"
                    >
                      🏆
                    </span>
                  </div>

                  {editingId === goal.id ? (
                    <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                      <input 
                        type="number"
                        className="form-input"
                        style={{ width: '90px', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                        placeholder="New kg..."
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                      />
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                        onClick={() => handleUpdateCurrent(goal.id)}
                      >
                        ✓
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                        onClick={() => setEditingId(null)}
                      >
                        ✗
                      </button>
                    </div>
                  ) : (
                    <button 
                      className="btn btn-secondary"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                      onClick={() => {
                        setEditingId(goal.id);
                        setEditValue(goal.current_emission);
                      }}
                    >
                      Update Progress 🔄
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default GoalTracker;
