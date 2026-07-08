import React from 'react';

function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'calculator', label: 'Calculator', icon: '📊' },
    { id: 'sandbox', label: 'Scenario Sandbox', icon: '🧪' },
    { id: 'goals', label: 'Goal Tracker', icon: '🎯' },
    { id: 'history', label: 'History & Trends', icon: '📈' },
    { id: 'recommendations', label: 'AI Recommendations', icon: '💡' }
  ];

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-logo">
          <span>🌱</span> CarbonAI
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="sidebar-nav-item-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar-footer">
        <p>🌍 Every action counts</p>
        <p style={{ marginTop: '0.25rem', fontSize: '0.7rem' }}>v2.0.0</p>
      </div>
    </aside>
  );
}

export default Sidebar;
