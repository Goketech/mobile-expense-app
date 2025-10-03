import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/src/components/common/Card';
import { FloatingActionButton } from '@/src/components/common/FloatingActionButton';
import { SummaryCard } from '@/src/components/common/SummaryCard';
import { COLORS, SPACING, TYPOGRAPHY } from '@/src/constants/theme';
import { useCategoryStore } from '@/src/store/categoryStore';
import { useExpenseStore } from '@/src/store/expenseStore';
import { Expense } from '@/src/types';
import { formatCurrency, formatDate, isInDateRange } from '@/src/utils/dateUtils';

export default function HomeScreen() {
  const router = useRouter();
  const expenses = useExpenseStore((state) => state.expenses);
  const categories = useCategoryStore((state) => state.categories);

  const summaryData = useMemo(() => {
    const today = expenses.filter(expense => isInDateRange(expense.date, 'today'));
    const thisWeek = expenses.filter(expense => isInDateRange(expense.date, 'week'));
    const thisMonth = expenses.filter(expense => isInDateRange(expense.date, 'month'));

    const thisMonthTotal = thisMonth.reduce((sum, expense) => sum + expense.amount, 0);

    // Previous month for MoM
    const now = new Date();
    const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const lastMonth = expenses.filter(exp => {
      const d = new Date(exp.date);
      return d >= prevMonth && d <= prevMonthEnd;
    });
    const lastMonthTotal = lastMonth.reduce((sum, exp) => sum + exp.amount, 0);
    const momChange = lastMonthTotal === 0 ? 100 : ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100;

    // Average daily spend this month
    const dayOfMonth = now.getDate();
    const avgDaily = dayOfMonth > 0 ? thisMonthTotal / dayOfMonth : 0;

    // Top category this month
    const categoryTotals = new Map<string, number>();
    thisMonth.forEach(exp => {
      categoryTotals.set(exp.category, (categoryTotals.get(exp.category) || 0) + exp.amount);
    });
    let topCategoryId: string | undefined;
    let topCategoryTotal = 0;
    categoryTotals.forEach((val, key) => {
      if (val > topCategoryTotal) {
        topCategoryTotal = val;
        topCategoryId = key;
      }
    });

    return {
      today: today.reduce((sum, expense) => sum + expense.amount, 0),
      week: thisWeek.reduce((sum, expense) => sum + expense.amount, 0),
      month: thisMonthTotal,
      average: thisMonth.length > 0 ? thisMonthTotal / thisMonth.length : 0,
      avgDaily,
      momChange,
      topCategoryId,
      topCategoryTotal,
    };
  }, [expenses]);

  const recentExpenses = useMemo(() => {
    return expenses.slice(0, 10);
  }, [expenses]);

  const getCategoryById = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId);
  };

  const renderExpenseItem = ({ item }: { item: Expense }) => {
    const category = getCategoryById(item.category);
    
    return (
      <View style={styles.expenseItem}>
        <View style={styles.expenseLeft}>
          <Text style={styles.categoryIcon}>{category?.icon || '💰'}</Text>
          <View style={styles.expenseDetails}>
            <Text style={styles.expenseTitle}>{item.title}</Text>
            <Text style={styles.expenseCategory}>{category?.name || 'Unknown'}</Text>
          </View>
        </View>
        <View style={styles.expenseRight}>
          <Text style={styles.expenseAmount}>{formatCurrency(item.amount)}</Text>
          <Text style={styles.expenseDate}>{formatDate(item.date, 'MMM dd')}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Expense Tracker</Text>
          <Text style={styles.subtitle}>Track your daily expenses</Text>
        </View>

        <View style={styles.summarySection}>
          <SummaryCard 
            title="Today" 
            amount={summaryData.today} 
            icon="📅" 
            color={COLORS.primary}
            onPress={() => router.push({ pathname: '/expense-details', params: { period: 'today' } })}
          />
          <SummaryCard 
            title="This Week" 
            amount={summaryData.week} 
            icon="📊" 
            color={COLORS.secondary}
            onPress={() => router.push({ pathname: '/expense-details', params: { period: 'week' } })}
          />
          <SummaryCard 
            title="This Month" 
            amount={summaryData.month} 
            icon="📈" 
            color={COLORS.accent}
            onPress={() => router.push({ pathname: '/expense-details', params: { period: 'month' } })}
          />
          <SummaryCard 
            title="Daily Average" 
            amount={summaryData.average} 
            icon="⚡" 
            color={COLORS.success} 
          />
          {summaryData.topCategoryId && (
            <SummaryCard
              title={`Top Category`}
              amount={summaryData.topCategoryTotal}
              icon="🏆"
              color={COLORS.primary}
              onPress={() => router.push({ pathname: '/expense-details', params: { categoryId: summaryData.topCategoryId } })}
            />
          )}
          <SummaryCard
            title="MoM Change"
            amount={Number(summaryData.momChange.toFixed(1))}
            icon="📈"
            color={summaryData.momChange >= 0 ? COLORS.accent : COLORS.success}
            isCurrency={false}
            suffix="%"
          />
          <SummaryCard
            title="Avg Daily (This Month)"
            amount={summaryData.avgDaily}
            icon="🗓️"
            color={COLORS.secondary}
          />
        </View>

        <Card title="Recent Expenses" style={styles.recentExpensesCard}>
          {recentExpenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No expenses yet</Text>
              <Text style={styles.emptySubtext}>Tap the + button to add your first expense</Text>
            </View>
          ) : (
            <FlatList
              data={recentExpenses}
              keyExtractor={(item) => item.id}
              renderItem={renderExpenseItem}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </Card>
      </ScrollView>

      <FloatingActionButton 
        onPress={() => router.push('/add-expense')}
        icon="add"
      />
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
  summarySection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  recentExpensesCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xl,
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
  expenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  expenseLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseTitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '500',
  },
  expenseCategory: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  expenseRight: {
    alignItems: 'flex-end',
  },
  expenseAmount: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '600',
  },
  expenseDate: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
