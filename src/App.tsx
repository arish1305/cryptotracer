import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { TraceProvider } from './context/TraceContext';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import WalletTrace from './pages/WalletTrace';
import RiskAnalytics from './pages/RiskAnalytics';
import Reports from './pages/Reports';

function App() {
  return (
    <ThemeProvider>
      <TraceProvider>
        <Router>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <Navigation />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/trace" element={<WalletTrace />} />
              <Route path="/analytics" element={<RiskAnalytics />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </div>
        </Router>
      </TraceProvider>
    </ThemeProvider>
  );
}

export default App;