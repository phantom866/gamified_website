import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from './store';
import Onboarding from './views/Onboarding';
import Dashboard from './views/Dashboard';
import Roadmap from './views/Roadmap';
import Finances from './views/Finances';
import AIAdvisorPanel from './components/AIAdvisorPanel';
import TopNavigation from './components/TopNavigation';
import BackgroundAnimation from './components/BackgroundAnimation';
import { motion, AnimatePresence } from 'framer-motion';

const LevelUpOverlay = () => {
  const gamification = useAppStore(state => state.gamification);
  
  useEffect(() => {
    if (gamification.leveledUp) {
      const t = setTimeout(() => {
        useAppStore.setState(state => ({
          gamification: { ...state.gamification, leveledUp: false }
        }));
      }, 2500);
      return () => clearTimeout(t);
    }
  }, [gamification.leveledUp]);

  return (
    <AnimatePresence>
      {gamification.leveledUp && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 backdrop-blur-md pointer-events-none"
        >
          <motion.div 
            initial={{ y: 50 }}
            animate={{ y: 0 }}
            className="text-6xl md:text-8xl font-heading font-bold text-gold glow-gold mb-6"
          >
            LEVEL UP!
          </motion.div>
          <div className="text-2xl md:text-4xl font-mono text-white/80 border border-gold/30 px-8 py-4 rounded-2xl bg-gold/10">
            Rank: <span className="text-accent-teal glow-teal font-bold">{gamification.newRank}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const startup = useAppStore(state => state.startup);
  if (!startup) {
    return <Navigate to="/onboarding" replace />;
  }
  return <>{children}</>;
};

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const isOnboarding = location.pathname === '/onboarding';

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-base text-white font-sans selection:bg-accent-purple/30">
      {/* 3D Background layer */}
      <div className="absolute inset-0 z-0">
        <BackgroundAnimation isOnboarding={isOnboarding} />
      </div>

      {/* UI Layer */}
      <div className={`relative z-10 w-full h-full flex flex-col ${isOnboarding ? '' : 'p-4 md:p-6'}`}>
        {!isOnboarding && <TopNavigation />}
        <main className="flex-1 w-full h-full relative">
          {children}
        </main>
      </div>

      {/* Global AI Chat Panel */}
      {!isOnboarding && <AIAdvisorPanel />}
      <LevelUpOverlay />
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/roadmap" element={<ProtectedRoute><Roadmap /></ProtectedRoute>} />
          <Route path="/finances" element={<ProtectedRoute><Finances /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}

export default App;
