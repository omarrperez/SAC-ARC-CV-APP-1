
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import IdentityPage from './components/IdentityPage';
import DashboardPage from './components/DashboardPage';
import ARIFormPage from './components/ARIFormPage';
import ARCVFormPage from './components/ARCVFormPage';
import ThemeToggle from './components/ThemeToggle';
import ChatBot from './components/ChatBot';

const App: React.FC = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <HashRouter>
      <div className="min-h-screen">
        <ThemeToggle isDark={isDark} toggle={() => setIsDark(!isDark)} />
        <Routes>
          <Route path="/" element={<IdentityPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/ari" element={<ARIFormPage />} />
          <Route path="/arcv" element={<ARCVFormPage />} />
        </Routes>
        <ChatBot />
      </div>
    </HashRouter>
  );
};

export default App;
