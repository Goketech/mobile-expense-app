// Zustand store for categories
import { create } from 'zustand';
import { PREDEFINED_CATEGORIES } from '../constants/categories';
import { STORAGE_KEYS, getData, setData } from '../services/storage';
import { Category } from '../types';

// Simple ID generator for React Native
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

interface CategoryState {
  categories: Category[];
  loadCategories: () => Promise<void>;
  addCategory: (category: Omit<Category, 'id' | 'isCustom' | 'isActive'>) => Promise<void>;
  updateCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  loadCategories: async () => {
    let data = await getData(STORAGE_KEYS.CATEGORIES);
    if (!data) {
      data = PREDEFINED_CATEGORIES;
      await setData(STORAGE_KEYS.CATEGORIES, data);
    }
    set({ categories: data });
  },
  addCategory: async (category) => {
    try {
      const newCategory: Category = {
        ...category,
        id: generateId(),
        isCustom: true,
        isActive: true,
      };
      const updated = [...get().categories, newCategory];
      set({ categories: updated });
      const success = await setData(STORAGE_KEYS.CATEGORIES, updated);
      if (!success) {
        throw new Error('Failed to save category to storage');
      }
    } catch (error) {
      console.error('Category Store Error:', error);
      throw error;
    }
  },
  updateCategory: async (category) => {
    const updated = get().categories.map(c => c.id === category.id ? { ...category } : c);
    set({ categories: updated });
    await setData(STORAGE_KEYS.CATEGORIES, updated);
  },
  deleteCategory: async (id) => {
    const updated = get().categories.map(c => c.id === id ? { ...c, isActive: false } : c);
    set({ categories: updated });
    await setData(STORAGE_KEYS.CATEGORIES, updated);
  },
}));
