// Predefined categories for the expense tracker
import { Category } from '../types';

export const PREDEFINED_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', icon: '🍕', color: '#FF7043', isCustom: false, isActive: true },
  { id: 'transport', name: 'Transportation', icon: '🚗', color: '#29B6F6', isCustom: false, isActive: true },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#AB47BC', isCustom: false, isActive: true },
  { id: 'bills', name: 'Bills & Utilities', icon: '💡', color: '#FFD600', isCustom: false, isActive: true },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#FFCA28', isCustom: false, isActive: true },
  { id: 'healthcare', name: 'Healthcare', icon: '🏥', color: '#66BB6A', isCustom: false, isActive: true },
  { id: 'business', name: 'Business', icon: '💼', color: '#8D6E63', isCustom: false, isActive: true },
  { id: 'education', name: 'Education', icon: '🎓', color: '#42A5F5', isCustom: false, isActive: true },
  { id: 'others', name: 'Others', icon: '💰', color: '#BDBDBD', isCustom: false, isActive: true },
];
