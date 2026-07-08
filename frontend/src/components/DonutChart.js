import React from 'react';

function DonutChart({ data, centerValue, centerLabel }) {
  if (!data || data.length === 0) {
    return <div className="donut-chart-container">No breakdown data available</div>;
  }

  // Sort descending by percentage
  const sortedData = [...data].sort((a, b) => b.percentage - a.percentage);

  // Generate conic gradient string
  let currentAccumulator = 0;
  const gradientStops = sortedData.map((item) => {
    const start = currentAccumulator;
    currentAccumulator += item.percentage;
    const end = currentAccumulator;
    return `${item.color} ${start.toFixed(1)}% ${end.toFixed(1)}%`;
  });

  const conicGradientString = `conic-gradient(${gradientStops.join(', ')})`;

  return (
    <div className="donut-chart-container animate-fade">
      <div className="donut-chart-wrapper">
        <div 
          className="donut-chart-render" 
          style={{ background: conicGradientString }}
        >
          <div className="donut-chart-hole">
            <span className="donut-center-value">{centerValue}</span>
            <span className="donut-center-label">{centerLabel}</span>
          </div>
        </div>
      </div>
      
      <div className="donut-legend">
        {sortedData.map((item, index) => (
          <div key={index} className="donut-legend-item">
            <span 
              className="donut-dot" 
              style={{ backgroundColor: item.color }}
            />
            <span style={{ marginRight: '4px' }}>{item.icon}</span>
            <span style={{ fontWeight: '500', color: '#f8fafc' }}>
              {item.name}:
            </span>
            <span style={{ marginLeft: 'auto', color: '#94a3b8' }}>
              {item.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DonutChart;
