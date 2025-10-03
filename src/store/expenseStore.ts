// Zustand store for expenses
import { create } from 'zustand';
import { STORAGE_KEYS, getData, setData } from '../services/storage';
import { Expense } from '../types';

// Simple ID generator for React Native
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

interface ExpenseState {
  expenses: Expense[];
  loadExpenses: () => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateExpense: (expense: Expense) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  loadExpenses: async () => {
    const data = await getData(STORAGE_KEYS.EXPENSES);
    set({ expenses: data || [] });
  },
  addExpense: async (expense) => {
    const newExpense: Expense = {
      ...expense,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [newExpense, ...get().expenses];
    set({ expenses: updated });
    await setData(STORAGE_KEYS.EXPENSES, updated);
  },
  updateExpense: async (expense) => {
    const updated = get().expenses.map(e => e.id === expense.id ? { ...expense, updatedAt: new Date().toISOString() } : e);
    set({ expenses: updated });
    await setData(STORAGE_KEYS.EXPENSES, updated);
  },
  deleteExpense: async (id) => {
    const updated = get().expenses.filter(e => e.id !== id);
    set({ expenses: updated });
    await setData(STORAGE_KEYS.EXPENSES, updated);
  },
}));
