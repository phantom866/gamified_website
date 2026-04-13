import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppState, Expense, Milestone, Revenue, StartupData, Message } from '../types';

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      startup: null,
      finances: {
        mrr: 0,
        expenses: [],
        revenues: [],
      },
      roadmap: [],
      gamification: {
        xp: 0,
        level: 1,
        badges: [],
        streak: 0,
      },
      chatHistory: [],

      setStartupData: (data: StartupData) => set({ startup: data }),

      addExpense: (expenseData) => set((state) => {
        const newExpense: Expense = {
          ...expenseData,
          id: Math.random().toString(36).substr(2, 9),
        };
        const newExpenses = [...state.finances.expenses, newExpense];
        
        return {
          finances: {
            ...state.finances,
            expenses: newExpenses,
          }
        };
      }),

      addRevenue: (revenueData) => set((state) => {
        const newRevenue: Revenue = {
          ...revenueData,
          id: Math.random().toString(36).substr(2, 9),
        };
        const newRevenues = [...state.finances.revenues, newRevenue];
        
        // Calculate abstract MRR based on recurring revenues over the past month
        // Simplifying for gamification: total recurring revenue
        const mrr = newRevenues
          .filter(r => r.recurring)
          .reduce((sum, r) => sum + r.amount, 0);

        return {
          finances: {
            ...state.finances,
            revenues: newRevenues,
            mrr,
          }
        };
      }),

      setRoadmap: (roadmap: Milestone[]) => set({ roadmap }),

      completeMilestone: (id: string) => set((state) => ({
        roadmap: state.roadmap.map(m => m.id === id ? { ...m, completed: true } : m)
      })),

      completeSubtask: (milestoneId: string, subtaskId: string) => set((state) => ({
        roadmap: state.roadmap.map(m => {
          if (m.id === milestoneId) {
            const updatedSubtasks = m.subtasks.map(s => s.id === subtaskId ? { ...s, completed: true } : s);
            const allCompleted = updatedSubtasks.every(s => s.completed);
            return {
              ...m,
              subtasks: updatedSubtasks,
              completed: allCompleted || m.completed // Auto-complete milestone if all subtasks are done
            };
          }
          return m;
        })
      })),

      addXP: (amount: number) => set((state) => {
        const thresholds = [0, 500, 1500, 4000, 10000];
        const ranks = ['Ideator', 'Builder', 'Operator', 'Scaler', 'Unicorn'];
        const newXp = state.gamification.xp + amount;
        let newLevel = 1;
        for (let i = thresholds.length - 1; i >= 0; i--) {
          if (newXp >= thresholds[i]) { newLevel = i + 1; break; }
        }
        const leveledUp = newLevel > state.gamification.level;
        return {
          gamification: {
            ...state.gamification,
            xp: newXp,
            level: newLevel,
            leveledUp, // temp flag consumed by UI
            newRank: leveledUp ? ranks[newLevel - 1] : state.gamification.newRank,
          }
        };
      }),

      addMessage: (message: Message) => set((state) => ({
        chatHistory: [...state.chatHistory, message]
      })),

      setChatHistory: (messages: Message[]) => set({ chatHistory: messages }),
      
      reset: () => set({
        startup: null,
        finances: { mrr: 0, expenses: [], revenues: [] },
        roadmap: [],
        gamification: { xp: 0, level: 1, badges: [], streak: 0 },
        chatHistory: [],
      }),
      resetApp: () => set({
        startup: null,
        finances: { mrr: 0, expenses: [], revenues: [] },
        roadmap: [],
        gamification: { xp: 0, level: 1, badges: [], streak: 0 },
        chatHistory: [],
      }),
    }),
    {
      name: 'startupos-storage',
    }
  )
);
