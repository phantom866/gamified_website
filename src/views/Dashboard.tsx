import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store';
import { Trophy, Activity, Target, Zap, TrendingUp, Plus } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const mockChartData = [
  { name: 'Jan', value: 400 },
  { name: 'Feb', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Apr', value: 800 },
  { name: 'May', value: 1200 },
];

const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    className={`glass-panel rounded-2xl p-6 border border-white/5 hover:border-accent-teal/50 transition-colors ${className}`}
  >
    {children}
  </motion.div>
);

const Dashboard = () => {
  const startup = useAppStore(state => state.startup);
  const finances = useAppStore(state => state.finances);
  const gamification = useAppStore(state => state.gamification);
  const roadmap = useAppStore(state => state.roadmap);
  const setRoadmap = useAppStore(state => state.setRoadmap);
  const addExpense = useAppStore(state => state.addExpense);
  const addXP = useAppStore(state => state.addXP);

  const expenses = finances.expenses;
  const revenues = finances.revenues;
  const burnRate = expenses.reduce((s, e) => s + e.amount, 0);
  const runway = burnRate > 0 ? Math.round(finances.mrr / burnRate * 12) : 99;

  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState({ category: '', amount: '', recurring: false });
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [milestoneForm, setMilestoneForm] = useState({ title: '', description: '', month: 1, category: 'Product' });
  const [xpToast, setXpToast] = useState<{amount: number, id: number} | null>(null);

  const triggerToast = (amount: number) => {
    setXpToast({ amount, id: Date.now() });
    setTimeout(() => setXpToast(null), 1500);
  };

  const handleLogExpense = () => {
    if (!expenseForm.category || !expenseForm.amount) return;
    addExpense({
      category: expenseForm.category,
      amount: Number(expenseForm.amount),
      date: new Date().toISOString().split('T')[0],
      recurring: expenseForm.recurring
    });
    addXP(10);
    triggerToast(10);
    setShowExpenseModal(false);
    setExpenseForm({ category: '', amount: '', recurring: false });
  };

  const handleAddMilestone = () => {
    if (!milestoneForm.title) return;
    const newMilestone = {
      id: Math.random().toString(36).substr(2, 9),
      ...milestoneForm,
      category: milestoneForm.category as 'Product' | 'Growth' | 'Finance' | 'Team' | 'Legal',
      completed: false,
      subtasks: []
    };
    setRoadmap([...roadmap, newMilestone]);
    addXP(50);
    triggerToast(50);
    setShowMilestoneModal(false);
    setMilestoneForm({ title: '', description: '', month: 1, category: 'Product' });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full h-full pb-20 overflow-y-auto pr-2"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
        
        {/* Startup Score / Rank */}
        <motion.div variants={itemVariants}>
          <Card className="h-full flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
              <Trophy size={100} className="text-gold" />
            </div>
            <div>
              <h3 className="text-white/50 font-mono text-sm mb-1 flex items-center gap-2"><Trophy size={14}/> FOUNDER RANK</h3>
              <div className="text-3xl font-heading font-bold text-gold glow-gold inline-block">LVL {gamification.level}</div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>XP: {gamification.xp}</span>
                <span>NEXT: {gamification.level * 1000}</span>
              </div>
              <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-gold to-yellow-200" 
                  style={{ width: `${(gamification.xp % 1000) / 10}%` }} 
                />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Finance Pulse */}
        <motion.div variants={itemVariants}>
          <Card className="h-full flex flex-col justify-between">
            <div>
              <h3 className="text-white/50 font-mono text-sm mb-1 flex items-center gap-2"><Activity size={14}/> FINANCE PULSE</h3>
              <div className="text-3xl font-heading font-bold">${finances.mrr.toLocaleString()}</div>
              <div className="text-xs text-accent-teal mt-1">Monthly Recurring Revenue</div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div>
                <div className="text-white/50 text-xs">Runway</div>
                <div className="font-mono text-lg">{runway} mos</div>
              </div>
              <div>
                <div className="text-white/50 text-xs">Burn Rate</div>
                <div className="font-mono text-lg text-danger">-${burnRate.toLocaleString()}</div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* AI Insight */}
        <motion.div variants={itemVariants}>
          <Card className="h-full flex flex-col justify-between border-accent-purple/30 bg-accent-purple/5">
            <div>
              <h3 className="text-accent-purple font-mono text-sm mb-2 flex items-center gap-2"><Zap size={14}/> AI INSIGHT</h3>
              <p className="text-sm leading-relaxed">
                "Based on your current MRR growth, prioritizing the MVP launch by next month could extend your runway by avoiding unnecessary pre-launch marketing spend."
              </p>
            </div>
            <div className="mt-4 text-xs text-white/40 font-mono text-right">
              — Claude Advisor
            </div>
          </Card>
        </motion.div>

        {/* Growth Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="h-[300px] flex flex-col">
            <h3 className="text-white/50 font-mono text-sm mb-4 flex items-center gap-2"><TrendingUp size={14}/> GROWTH TRAJECTORY</h3>
            <div className="flex-1 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockChartData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00F5D4" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00F5D4" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0A0F1E', borderColor: 'rgba(255,255,255,0.1)' }}
                    itemStyle={{ color: '#00F5D4' }}
                  />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.1)" />
                  <YAxis stroke="rgba(255,255,255,0.1)" />
                  <Area type="monotone" dataKey="value" stroke="#00F5D4" fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants}>
          <Card className="h-[300px] flex flex-col">
            <h3 className="text-white/50 font-mono text-sm mb-4 flex items-center gap-2"><Target size={14}/> QUICK ACTIONS</h3>
            <div className="flex flex-col gap-3 flex-1">
              <button onClick={() => setShowExpenseModal(true)} className="flex items-center gap-3 w-full p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-left group">
                <div className="w-8 h-8 rounded-full bg-accent-teal/20 flex items-center justify-center text-accent-teal group-hover:scale-110 transition-transform">
                  <Plus size={16} />
                </div>
                <div>
                  <div className="font-bold text-sm">Log Expense</div>
                  <div className="text-xs text-white/50 font-mono">+10 XP</div>
                </div>
              </button>
              <button onClick={() => setShowMilestoneModal(true)} className="flex items-center gap-3 w-full p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-left group">
                <div className="w-8 h-8 rounded-full bg-accent-purple/20 flex items-center justify-center text-accent-purple group-hover:scale-110 transition-transform">
                  <Plus size={16} />
                </div>
                <div>
                  <div className="font-bold text-sm">Add Milestone</div>
                  <div className="text-xs text-white/50 font-mono">+50 XP</div>
                </div>
              </button>
            </div>
          </Card>
        </motion.div>

      </div>

      {/* Modals */}
      <AnimatePresence>
        {showExpenseModal && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-[#0a0f1e] p-6 rounded-2xl w-[350px] border border-white/10">
              <h3 className="text-lg font-bold mb-4 font-heading">Log Expense</h3>
              <input type="text" placeholder="Category" value={expenseForm.category} onChange={e => setExpenseForm({...expenseForm, category: e.target.value})} className="w-full bg-white/5 p-3 rounded-lg mb-3 outline-none" />
              <input type="number" placeholder="Amount ($)" value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} className="w-full bg-white/5 p-3 rounded-lg mb-3 outline-none" />
              <label className="flex items-center gap-2 mb-6 text-sm text-white/70">
                <input type="checkbox" checked={expenseForm.recurring} onChange={e => setExpenseForm({...expenseForm, recurring: e.target.checked})} /> Recurring monthly
              </label>
              <div className="flex gap-3">
                <button onClick={() => setShowExpenseModal(false)} className="flex-1 py-2 text-white/50 hover:text-white">Cancel</button>
                <button onClick={handleLogExpense} className="flex-1 py-2 bg-accent-teal text-black font-bold rounded-lg hover:bg-emerald-400">Save</button>
              </div>
            </div>
          </motion.div>
        )}
        {showMilestoneModal && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-[#0a0f1e] p-6 rounded-2xl w-[350px] border border-white/10">
              <h3 className="text-lg font-bold mb-4 font-heading">Add Milestone</h3>
              <input type="text" placeholder="Title" value={milestoneForm.title} onChange={e => setMilestoneForm({...milestoneForm, title: e.target.value})} className="w-full bg-white/5 p-3 rounded-lg mb-3 outline-none" />
              <input type="text" placeholder="Description" value={milestoneForm.description} onChange={e => setMilestoneForm({...milestoneForm, description: e.target.value})} className="w-full bg-white/5 p-3 rounded-lg mb-3 outline-none" />
              <select value={milestoneForm.category} onChange={e => setMilestoneForm({...milestoneForm, category: e.target.value})} className="w-full bg-white/5 p-3 rounded-lg mb-3 outline-none text-white">
                <option value="Product">Product</option>
                <option value="Growth">Growth</option>
                <option value="Finance">Finance</option>
                <option value="Team">Team</option>
                <option value="Legal">Legal</option>
              </select>
              <input type="number" placeholder="Month (1-6)" value={milestoneForm.month} onChange={e => setMilestoneForm({...milestoneForm, month: Number(e.target.value)})} className="w-full bg-white/5 p-3 rounded-lg mb-6 outline-none" />
              <div className="flex gap-3">
                <button onClick={() => setShowMilestoneModal(false)} className="flex-1 py-2 text-white/50 hover:text-white">Cancel</button>
                <button onClick={handleAddMilestone} className="flex-1 py-2 bg-accent-purple text-white font-bold rounded-lg hover:bg-fuchsia-500">Save</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {xpToast && (
          <motion.div 
            key={xpToast.id}
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed bottom-24 left-1/2 bg-gold/20 border border-gold/50 text-gold px-6 py-3 rounded-full font-heading font-bold text-lg shadow-[0_0_15px_rgba(255,215,0,0.3)] z-50 pointer-events-none"
          >
            +{xpToast.amount} XP
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Dashboard;
