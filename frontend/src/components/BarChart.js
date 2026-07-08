import React from 'react';

function BarChart({ data, maxValue }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b' }}>
        No historical data yet. Submit a prediction to view trends!
      </div>
    );
  }

  // Determine max value for percentage calculation
  const calculatedMax = maxValue || Math.max(...data.map(d => d.value), 100);

  return (
    <div className="bar-chart-container animate-fade">
      <div className="bar-chart-plot">
        {data.map((item, index) => {
          // Scale height proportionally, minimum 5% so it's always slightly visible
          const heightPercent = Math.max((item.value / calculatedMax) * 100, 5);
          
          return (
            <div key={index} className="bar-wrapper">
              <div className="bar-tooltip">
                {item.value.toLocaleString()} kg CO₂
              </div>
              <div 
                className="bar-fill" 
                style={{ 
                  height: `${heightPercent}%`,
                  background: item.color || 'linear-gradient(to top, #10b981, #34d399)'
                }}
              />
              <div className="bar-axis-label">{item.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BarChart;
