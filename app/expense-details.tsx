import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../src/constants/theme';
import { useCategoryStore } from '../src/store/categoryStore';
import { useExpenseStore } from '../src/store/expenseStore';
import { formatDate } from '../src/utils/dateUtils';
import { formatCurrency } from '../src/utils/formatters';

export default function ExpenseDetailsScreen() {
  const router = useRouter();
  const { categoryId, period } = useLocalSearchParams();
  const { expenses, deleteExpense } = useExpenseStore();
  const { categories } = useCategoryStore();

  const category = categories.find(c => c.id === categoryId);
  
  // Filter expenses by category and period
  const filteredExpenses = expenses.filter(expense => {
    if (categoryId && expense.category !== categoryId) return false;
    
    if (period) {
      const expenseDate = new Date(expense.date);
      const now = new Date();
      
      switch (period) {
        case 'today':
          return expenseDate.toDateString() === now.toDateString();
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return expenseDate >= weekAgo;
        case 'month':
          return expenseDate.getMonth() === now.getMonth() && 
                 expenseDate.getFullYear() === now.getFullYear();
        default:
          return true;
      }
    }
    
    return true;
  });

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const handleEdit = (expense: any) => {
    router.push({
      pathname: '/edit-expense',
      params: { id: expense.id }
    });
  };

  const handleDelete = (expense: any) => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteExpense(expense.id)
        }
      ]
    );
  };

  const renderExpenseItem = ({ item }: { item: any }) => {
    const expenseCategory = categories.find(c => c.id === item.category);
    
    return (
      <View style={styles.expenseItem}>
        <View style={styles.expenseMain}>
          <View style={styles.expenseInfo}>
            <View style={[styles.categoryIndicator, { backgroundColor: expenseCategory?.color }]} />
            <View style={styles.expenseDetails}>
              <Text style={styles.expenseTitle}>{item.title}</Text>
              <Text style={styles.expenseCategory}>{expenseCategory?.name}</Text>
              <Text style={styles.expenseDate}>{formatDate(item.date)}</Text>
              {item.notes && <Text style={styles.expenseNotes}>{item.notes}</Text>}
            </View>
          </View>
          <Text style={styles.expenseAmount}>{formatCurrency(item.amount)}</Text>
        </View>
        <View style={styles.expenseActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => handleEdit(item)}
          >
            <Ionicons name="pencil" size={16} color={COLORS.primary} />
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash" size={16} color={COLORS.error} />
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>
            {category ? category.name : 'All Expenses'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {filteredExpenses.length} expenses • {formatCurrency(totalAmount)}
          </Text>
        </View>
      </View>

      <FlatList
        data={filteredExpenses}
        keyExtractor={(item) => item.id}
        renderItem={renderExpenseItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>No expenses found</Text>
            <Text style={styles.emptySubtext}>
              {category ? `No expenses in ${category.name} category` : 'No expenses for this period'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    paddingTop: 60,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: SPACING.xs,
    marginRight: SPACING.md,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  listContainer: {
    padding: SPACING.lg,
  },
  expenseItem: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.sm,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  expenseMain: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  expenseInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  categoryIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: SPACING.sm,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: 2,
  },
  expenseCategory: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  expenseDate: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  expenseNotes: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: 4,
  },
  expenseAmount: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  expenseActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: SPACING.xs,
    flex: 0.48,
    justifyContent: 'center',
  },
  editButton: {
    backgroundColor: '#E3F2FD', // Light blue background
  },
  deleteButton: {
    backgroundColor: '#FFEBEE', // Light red background
  },
  editButtonText: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
  deleteButtonText: {
    ...TYPOGRAPHY.body,
    color: COLORS.error,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyText: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textSecondary,
    marginTop: SPACING.lg,
  },
  emptySubtext: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
});