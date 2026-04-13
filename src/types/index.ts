export interface StartupData {
  name: string;
  problem: string;
  stage: 'idea' | 'mvp' | 'revenue' | 'scaling';
  monthlyRevenue: string;
  teamSize: number;
  goals: string[];
  challenge: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  date: string;
  recurring: boolean;
  label?: string;
}

export interface Revenue {
  id: string;
  source: string;
  amount: number;
  date: string;
  recurring: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  month: number;
  subtasks: { id: string; title: string; completed: boolean }[];
  category: 'Product' | 'Growth' | 'Finance' | 'Team' | 'Legal';
  completed: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AppState {
  startup: StartupData | null;
  finances: {
    mrr: number;
    expenses: Expense[];
    revenues: Revenue[];
  };
  roadmap: Milestone[];
  gamification: {
    xp: number;
    level: number;
    badges: string[];
    streak: number;
    leveledUp?: boolean;
    newRank?: string;
  };
  chatHistory: Message[];
  
  // Actions
  setStartupData: (data: StartupData) => void;
  addExpense: (e: Omit<Expense, 'id'>) => void;
  addRevenue: (r: Omit<Revenue, 'id'>) => void;
  setRoadmap: (roadmap: Milestone[]) => void;
  completeMilestone: (id: string) => void;
  completeSubtask: (milestoneId: string, subtaskId: string) => void;
  addXP: (amount: number) => void;
  addMessage: (message: Message) => void;
  setChatHistory: (messages: Message[]) => void;
  reset: () => void;
  resetApp: () => void;
}
