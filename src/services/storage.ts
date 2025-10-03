// AsyncStorage service utility
import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  EXPENSES: '@expense_tracker_expenses',
  CATEGORIES: '@expense_tracker_categories',
  SETTINGS: '@expense_tracker_settings',
  USER_PROFILE: '@expense_tracker_user',
};

export const getData = async (key: string) => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (e) {
    return null;
  }
};

export const setData = async (key: string, value: any) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
};
