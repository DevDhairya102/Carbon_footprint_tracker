import React from 'react';

function StatCard({ icon, title, value, subtitle, color = '#10B981' }) {
  // Translate colors to standard RGBA shadows
  const getGlowStyle = () => {
    return {
      boxShadow: `0 8px 32px -5px rgba(0, 0, 0, 0.3), 0 0 15px ${color}1A`,
      borderLeft: `4px solid ${color}`
    };
  };

  return (
    <div className="glass-card stat-card" style={getGlowStyle()}>
      <div 
        className="stat-icon-wrapper" 
        style={{ backgroundColor: `${color}1A`, color: color }}
      >
        {icon}
      </div>
      <div className="stat-info">
        <span className="stat-title">{title}</span>
        <span className="stat-value">{value}</span>
        {subtitle && <span className="stat-subtitle">{subtitle}</span>}
      </div>
    </div>
  );
}

export default StatCard;
