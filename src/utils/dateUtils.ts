// Date utility functions
import { endOfDay, endOfMonth, endOfWeek, format, isThisMonth, isThisWeek, isToday, startOfDay, startOfMonth, startOfWeek } from 'date-fns';

export const formatDate = (date: string | Date, formatStr: string = 'MMM dd, yyyy'): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, formatStr);
};

export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const getDateRanges = () => {
  const now = new Date();
  
  return {
    today: {
      start: startOfDay(now),
      end: endOfDay(now),
    },
    thisWeek: {
      start: startOfWeek(now),
      end: endOfWeek(now),
    },
    thisMonth: {
      start: startOfMonth(now),
      end: endOfMonth(now),
    },
  };
};

export const isInDateRange = (date: string, range: 'today' | 'week' | 'month'): boolean => {
  const dateObj = new Date(date);
  
  switch (range) {
    case 'today':
      return isToday(dateObj);
    case 'week':
      return isThisWeek(dateObj);
    case 'month':
      return isThisMonth(dateObj);
    default:
      return false;
  }
};

export const getTodayString = (): string => {
  return format(new Date(), 'yyyy-MM-dd');
};
