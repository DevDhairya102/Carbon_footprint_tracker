import React from 'react';

function ProgressBar({ current, target, color = '#10B981', label }) {
  // Reduction goal: progress increases as current emission goes down towards target
  // Formula: target / current, capped at 100%
  const percentage = current <= target 
    ? 100 
    : Math.min(Math.max(Math.round((target / Math.max(current, 1)) * 100), 0), 100);

  return (
    <div className="progress-bar-container">
      <div className="progress-bar-label">
        <span>{label}</span>
        <span style={{ color: color }}>{percentage}% Achieved</span>
      </div>
      <div className="progress-bar-track">
        <div 
          className="progress-bar-fill" 
          style={{ 
            width: `${percentage}%`,
            background: `linear-gradient(90deg, ${color}, #34d399)`,
            boxShadow: `0 0 8px ${color}4D`
          }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;
