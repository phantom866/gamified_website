import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { LayoutDashboard, Route as RouteIcon, CircleDollarSign, Target, Trophy, RotateCcw, Settings, Menu, X } from 'lucide-react';
import { motion } from 'framer-motion';

const TopNavigation = () => {
  const startup = useAppStore(state => state.startup);
  const xp = useAppStore(state => state.gamification.xp);
  const level = useAppStore(state => state.gamification.level);
  const resetApp = useAppStore(state => state.resetApp);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all your progress? This cannot be undone.")) {
      resetApp();
      navigate('/onboarding');
    }
  };

  return (
    <motion.header 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex items-center justify-between w-full p-4 mb-6 glass-panel rounded-2xl"
    >
      <div className="flex items-center gap-6">
        <div className="flex flex-col">
          <span className="text-xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent-teal to-accent-purple">
            {startup ? startup.name : 'StartupOS'}
          </span>
          <span className="text-xs text-white/50">{startup?.stage?.toUpperCase() || 'STAGE'}</span>
        </div>

        <nav className="hidden md:flex items-center gap-2 bg-white/5 p-1 rounded-lg">
          <NavLink to="/dashboard" className={({ isActive }) => `flex items-center gap-2 px-4 py-2 rounded-md transition-all ${isActive ? 'bg-white/10 text-accent-teal glow-teal' : 'text-white/70 hover:text-white'}`}>
            <LayoutDashboard size={16} />
            <span className="font-mono text-sm">Dashboard</span>
          </NavLink>
          <NavLink to="/roadmap" className={({ isActive }) => `flex items-center gap-2 px-4 py-2 rounded-md transition-all ${isActive ? 'bg-white/10 text-accent-purple glow-purple' : 'text-white/70 hover:text-white'}`}>
            <RouteIcon size={16} />
            <span className="font-mono text-sm">Roadmap</span>
          </NavLink>
          <NavLink to="/finances" className={({ isActive }) => `flex items-center gap-2 px-4 py-2 rounded-md transition-all ${isActive ? 'bg-white/10 text-amber-300 shadow-[0_0_15px_rgba(252,211,77,0.3)]' : 'text-white/70 hover:text-white'}`}>
            <CircleDollarSign size={16} />
            <span className="font-mono text-sm">Finances</span>
          </NavLink>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={handleReset}
          className="flex items-center justify-center p-2 rounded-full bg-white/5 border border-white/10 text-white/50 hover:text-red-400 hover:border-red-400/50 hover:bg-red-400/10 transition-colors"
          title="Reset All Progress"
        >
          <Settings size={16} />
        </button>

        <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/10 hidden md:flex">
          <Trophy size={16} className="text-gold" />
          <div className="flex flex-col">
            <span className="text-xs font-mono text-gold">LVL {level}</span>
            <div className="w-24 h-1.5 bg-black/50 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-gold to-yellow-200 transition-all duration-1000"
                style={{ width: `${(xp % 1000) / 10}%` }}
              />
            </div>
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="md:hidden p-2 bg-white/5 rounded-lg text-white"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="absolute top-[80px] left-4 right-4 bg-[#0A0F1E] border border-white/10 rounded-2xl p-4 flex flex-col gap-2 z-50 md:hidden shadow-xl">
          <NavLink to="/dashboard" onClick={() => setMobileMenuOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-white/10 text-accent-teal glow-teal' : 'text-white/70 hover:bg-white/5'}`}>
            <LayoutDashboard size={18} />
            <span className="font-mono text-base">Dashboard</span>
          </NavLink>
          <NavLink to="/roadmap" onClick={() => setMobileMenuOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-white/10 text-accent-purple glow-purple' : 'text-white/70 hover:bg-white/5'}`}>
            <RouteIcon size={18} />
            <span className="font-mono text-base">Roadmap</span>
          </NavLink>
          <NavLink to="/finances" onClick={() => setMobileMenuOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-white/10 text-amber-300' : 'text-white/70 hover:bg-white/5'}`}>
            <CircleDollarSign size={18} />
            <span className="font-mono text-base">Finances</span>
          </NavLink>
          
          <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
            <span className="text-white/50 text-sm font-mono">Current Level: LVL {level} ({xp} XP)</span>
          </div>
        </div>
      )}
    </motion.header>
  );
};

export default TopNavigation;
