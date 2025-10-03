import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryPieChart } from '@/src/components/charts/CategoryPieChart';
import { PeriodSelector } from '@/src/components/common/PeriodSelector';
import { SummaryCard } from '@/src/components/common/SummaryCard';
import { COLORS, SPACING, TYPOGRAPHY } from '@/src/constants/theme';
import { useCategoryStore } from '@/src/store/categoryStore';
import { useExpenseStore } from '@/src/store/expenseStore';
import { isInDateRange } from '@/src/utils/dateUtils';

export default function StatsScreen() {
  const router = useRouter();
  const expenses = useExpenseStore((state) => state.expenses);
  const categories = useCategoryStore((state) => state.categories);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      switch (selectedPeriod) {
        case 'week':
          return isInDateRange(expense.date, 'week');
        case 'month':
          return isInDateRange(expense.date, 'month');
        case 'year':
          // For year, we'll show all expenses for now
          return true;
        default:
          return true;
      }
    });
  }, [expenses, selectedPeriod]);

  const summaryData = useMemo(() => {
    const total = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const average = filteredExpenses.length > 0 ? total / filteredExpenses.length : 0;
    const highest = filteredExpenses.length > 0 ? Math.max(...filteredExpenses.map(e => e.amount)) : 0;
    const transactionCount = filteredExpenses.length;

    return { total, average, highest, transactionCount };
  }, [filteredExpenses]);

  const categoryData = useMemo(() => {
    const categoryTotals = new Map<string, number>();
    
    filteredExpenses.forEach(expense => {
      const current = categoryTotals.get(expense.category) || 0;
      categoryTotals.set(expense.category, current + expense.amount);
    });

    return Array.from(categoryTotals.entries())
      .map(([categoryId, total]) => {
        const category = categories.find(c => c.id === categoryId);
        return {
          value: total,
          color: category?.color || COLORS.primary,
          text: `$${total.toFixed(2)}`,
          category: category?.name || 'Unknown',
          categoryId: categoryId,
        };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 8); // Show top 8 categories
  }, [filteredExpenses, categories]);

  const handleCategoryPress = (categoryId: string) => {
    router.push({
      pathname: '/expense-details',
      params: { categoryId }
    });
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'week':
        return 'This Week';
      case 'month':
        return 'This Month';
      case 'year':
        return 'This Year';
      default:
        return 'All Time';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Statistics</Text>
          <Text style={styles.subtitle}>Analyze your spending patterns</Text>
        </View>

        <View style={styles.content}>
          <PeriodSelector
            selectedPeriod={selectedPeriod}
            onPeriodChange={setSelectedPeriod}
          />

          <View style={styles.summarySection}>
            <Text style={styles.sectionTitle}>{getPeriodLabel()} Summary</Text>
            <SummaryCard 
              title="Total Spent" 
              amount={summaryData.total} 
              icon="💰" 
              color={COLORS.primary} 
            />
            <SummaryCard 
              title="Average per Transaction" 
              amount={summaryData.average} 
              icon="📊" 
              color={COLORS.secondary} 
            />
            <SummaryCard 
              title="Highest Expense" 
              amount={summaryData.highest} 
              icon="📈" 
              color={COLORS.accent} 
            />
            <SummaryCard 
              title="Total Transactions" 
              amount={summaryData.transactionCount} 
              icon="🧾" 
              color={COLORS.success} 
              isCurrency={false}
            />
          </View>

          <CategoryPieChart 
            data={categoryData}
            title={`${getPeriodLabel()} Spending by Category`}
            onCategoryPress={handleCategoryPress}
          />

          {filteredExpenses.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No expenses found</Text>
              <Text style={styles.emptySubtext}>
                Add some expenses to see your statistics
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  content: {
    paddingHorizontal: SPACING.lg,
  },
  summarySection: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xl,
    marginTop: SPACING.lg,
  },
  emptyText: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  emptySubtext: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
