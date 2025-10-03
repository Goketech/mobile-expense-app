import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCategoryStore } from '@/src/store/categoryStore';
import { useExpenseStore } from '@/src/store/expenseStore';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const loadExpenses = useExpenseStore((state) => state.loadExpenses);
  const loadCategories = useCategoryStore((state) => state.loadCategories);

  useEffect(() => {
    // Initialize data stores
    loadExpenses();
    loadCategories();
  }, [loadExpenses, loadCategories]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="expense-details" options={{ headerShown: false }} />
        <Stack.Screen name="add-category" options={{ headerShown: false }} />
        <Stack.Screen name="add-expense" options={{ presentation: 'modal', title: 'Add Expense' }} />
        <Stack.Screen name="edit-expense" options={{ presentation: 'modal', title: 'Edit Expense' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
