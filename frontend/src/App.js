import React, { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Calculator from './components/Calculator';
import Sandbox from './components/Sandbox';
import GoalTracker from './components/GoalTracker';
import History from './components/History';
import Recommendations from './components/Recommendations';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [latestPrediction, setLatestPrediction] = useState(null);

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            setActiveTab={setActiveTab} 
            latestPrediction={latestPrediction}
            setLatestPrediction={setLatestPrediction}
          />
        );
      case 'calculator':
        return (
          <Calculator 
            setLatestPrediction={setLatestPrediction} 
            latestPrediction={latestPrediction}
            setActiveTab={setActiveTab}
          />
        );
      case 'sandbox':
        return (
          <Sandbox 
            latestPrediction={latestPrediction}
            setLatestPrediction={setLatestPrediction}
            setActiveTab={setActiveTab}
          />
        );
      case 'goals':
        return <GoalTracker latestPrediction={latestPrediction} />;
      case 'history':
        return <History setActiveTab={setActiveTab} />;
      case 'recommendations':
        return (
          <Recommendations 
            latestPrediction={latestPrediction} 
            setActiveTab={setActiveTab}
          />
        );
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">
        {renderActiveTab()}
      </main>
    </div>
  );
}

export default App;
