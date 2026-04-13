import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../store';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { CircleDollarSign, TrendingDown, TrendingUp, AlertTriangle } from 'lucide-react';
import { Expense, Revenue } from '../types';

const mockFinanceData = [
  { month: 'Jan', revenue: 4000, expenses: 2400 },
  { month: 'Feb', revenue: 3000, expenses: 1398 },
  { month: 'Mar', revenue: 2000, expenses: 9800 },
  { month: 'Apr', revenue: 2780, expenses: 3908 },
  { month: 'May', revenue: 1890, expenses: 4800 },
  { month: 'Jun', revenue: 2390, expenses: 3800 },
];

const MetricCard = ({ title, value, subtext, icon: Icon, isGood }: any) => (
  <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between h-[140px] border border-white/5">
    <div className="flex justify-between items-start">
      <h3 className="text-white/50 text-xs font-mono">{title}</h3>
      <Icon size={16} className={isGood ? 'text-accent-teal' : 'text-danger'} />
    </div>
    <div>
      <div className="text-3xl font-heading font-bold">{value}</div>
      <div className={`text-xs mt-1 ${isGood ? 'text-accent-teal' : 'text-danger'}`}>{subtext}</div>
    </div>
  </div>
);

const Finances = () => {
  const finances = useAppStore(state => state.finances);
  const addExpense = useAppStore(state => state.addExpense);
  const addRevenue = useAppStore(state => state.addRevenue);

  const [activeTab, setActiveTab] = useState<'expenses' | 'revenue'>('expenses');

  const addXP = useAppStore(state => state.addXP);
  const startup = useAppStore(state => state.startup);
  
  const totalExpenses = finances.expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalRevenue = finances.revenues.reduce((sum, r) => sum + r.amount, 0);
  const burnRate = totalExpenses;
  const mrr = finances.mrr || totalRevenue;
  const runway = burnRate > 0 ? Math.round(mrr / burnRate * 12) : 99;
  const arr = mrr * 12;

  const [analysis, setAnalysis] = useState<{healthScore: number, assessment: string, risks: string[], recommendations: string[]} | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [newExpense, setNewExpense] = useState({ category: '', amount: '', recurring: false });

  const fetchAnalysis = async () => {
    if (!startup) return;
    setAnalysisLoading(true);
    try {
      const res = await fetch('/api/analyze-finances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ finances, startup })
      });
      const data = await res.json();
      setAnalysis(data);
    } catch(e) { console.error(e); }
    finally { setAnalysisLoading(false); }
  };

  useEffect(() => { fetchAnalysis(); }, []);

  const handleSaveExpense = () => {
    if (!newExpense.category || !newExpense.amount) return;
    addExpense({
      category: newExpense.category,
      amount: Number(newExpense.amount),
      date: new Date().toISOString().split('T')[0],
      recurring: newExpense.recurring
    });
    addXP(10);
    setShowExpenseForm(false);
    setNewExpense({ category: '', amount: '', recurring: false });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full h-full pb-20 overflow-y-auto pr-2"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard 
            title="MRR" 
            value={`$${mrr.toLocaleString()}`} 
            subtext="Monthly Recurring Revenue" 
            icon={TrendingUp} 
            isGood={true} 
          />
          <MetricCard 
            title="ARR" 
            value={`$${arr.toLocaleString()}`} 
            subtext="Annualized Revenue" 
            icon={CircleDollarSign} 
            isGood={true} 
          />
          <MetricCard 
            title="BURN RATE" 
            value={`-$${burnRate.toLocaleString()}`} 
            subtext="Monthly avg" 
            icon={TrendingDown} 
            isGood={false} 
          />
          <MetricCard 
            title="RUNWAY" 
            value={`${runway} mos`} 
            subtext="Based on current burn" 
            icon={AlertTriangle} 
            isGood={runway > 6} 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Chart */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5 h-[400px] flex flex-col">
            <h3 className="text-white/50 text-sm font-mono mb-4">REVENUE VS EXPENSES</h3>
            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockFinanceData}>
                  <XAxis dataKey="month" stroke="rgba(255,255,255,0.2)" />
                  <YAxis stroke="rgba(255,255,255,0.2)" />
                  <Tooltip contentStyle={{ backgroundColor: '#0A0F1E', borderColor: 'rgba(255,255,255,0.1)' }} />
                  <Line type="monotone" dataKey="revenue" stroke="#00F5D4" strokeWidth={3} dot={{ fill: '#00F5D4', r: 4 }} />
                  <Line type="monotone" dataKey="expenses" stroke="#FF6B6B" strokeWidth={3} dot={{ fill: '#FF6B6B', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Analysis */}
          <div className="glass-panel p-6 rounded-2xl border border-amber-500/30 bg-amber-500/5">
            <h3 className="text-amber-500 text-sm font-mono mb-4 flex items-center gap-2">
              <AlertTriangle size={16} /> AI FINANCIAL ANALYSIS
            </h3>
            {analysisLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-amber-500/20 rounded w-3/4"></div>
                <div className="h-4 bg-amber-500/20 rounded w-full"></div>
                <div className="h-4 bg-amber-500/20 rounded w-5/6"></div>
              </div>
            ) : analysis ? (
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center bg-black/20 p-2 rounded border border-white/5">
                  <strong>Health Score:</strong>
                  <span className={`font-mono font-bold ${analysis.healthScore > 70 ? 'text-accent-teal' : analysis.healthScore > 40 ? 'text-gold' : 'text-danger'}`}>{analysis.healthScore}/100</span>
                </div>
                <p>
                  <strong>Assessment:</strong> {analysis.assessment}
                </p>
                <div>
                  <strong>Top Risks:</strong>
                  <ul className="list-disc pl-4 mt-1 text-white/70 space-y-1">
                    {analysis.risks.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
                <div>
                  <strong>Recommendations:</strong>
                  <ul className="list-disc pl-4 mt-1 text-white/70 space-y-1">
                    {analysis.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              </div>
            ) : (
               <div className="text-white/50 text-sm italic">Analysis unavailable. Check connection.</div>
            )}
            <button onClick={fetchAnalysis} className="mt-6 w-full py-2 bg-amber-500/20 text-amber-500 rounded-lg font-mono text-xs hover:bg-amber-500 hover:text-black transition-colors">
              Refresh Analysis
            </button>
          </div>

        </div>

        {/* Action Tables */}
        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
          <div className="flex border-b border-white/10">
            <button 
              className={`flex-1 py-4 text-sm font-mono transition-colors ${activeTab === 'expenses' ? 'bg-white/10 text-white' : 'text-white/50 hover:bg-white/5'}`}
              onClick={() => setActiveTab('expenses')}
            >
              EXPENSE LOG
            </button>
            <button 
              className={`flex-1 py-4 text-sm font-mono transition-colors ${activeTab === 'revenue' ? 'bg-white/10 text-white' : 'text-white/50 hover:bg-white/5'}`}
              onClick={() => setActiveTab('revenue')}
            >
              REVENUE LOG
            </button>
          </div>

          <div className="p-6">
            <div className="flex justify-end mb-4">
              <button 
                onClick={() => activeTab === 'expenses' ? setShowExpenseForm(true) : null}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-mono transition-colors"
              >
                + ADD {activeTab === 'expenses' ? 'EXPENSE' : 'REVENUE'}
              </button>
            </div>

            <table className="w-full text-sm text-left">
              <thead className="text-xs text-white/50 uppercase font-mono border-b border-white/10">
                <tr>
                  <th className="px-6 py-3">Category/Source</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Recurring</th>
                </tr>
              </thead>
              <tbody>
                {showExpenseForm && activeTab === 'expenses' && (
                  <tr className="border-b border-white/5 bg-white/5">
                    <td className="px-6 py-4">
                      <input type="text" placeholder="Category" className="bg-black/20 text-white px-2 py-1 rounded outline-none w-full text-xs" value={newExpense.category} onChange={e => setNewExpense({...newExpense, category: e.target.value})} />
                    </td>
                    <td className="px-6 py-4">
                      <input type="number" placeholder="Amount" className="bg-black/20 text-white px-2 py-1 rounded outline-none w-full text-xs" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})} />
                    </td>
                    <td className="px-6 py-4 text-white/50">Today</td>
                    <td className="px-6 py-4 flex items-center gap-4">
                      <input type="checkbox" checked={newExpense.recurring} onChange={e => setNewExpense({...newExpense, recurring: e.target.checked})} />
                      <button onClick={handleSaveExpense} className="text-accent-teal hover:text-white font-mono text-xs">SAVE</button>
                      <button onClick={() => setShowExpenseForm(false)} className="text-white/50 hover:text-white font-mono text-xs">CANCEL</button>
                    </td>
                  </tr>
                )}
                {(activeTab === 'expenses' ? finances.expenses : finances.revenues).map((item: any, i) => (
                  <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-6 py-4">{item.category || item.source}</td>
                    <td className={`px-6 py-4 font-mono ${activeTab === 'expenses' ? 'text-danger' : 'text-accent-teal'}`}>
                      ${item.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-white/50">{item.date}</td>
                    <td className="px-6 py-4">{item.recurring ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
                {(activeTab === 'expenses' ? finances.expenses : finances.revenues).length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-white/30 italic">
                      No {activeTab} logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default Finances;
