import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/src/components/common/Button';
import { CategoryPicker } from '@/src/components/forms/CategoryPicker';
import { DatePicker } from '@/src/components/forms/DatePicker';
import { InputField } from '@/src/components/forms/InputField';
import { COLORS, SPACING, TYPOGRAPHY } from '@/src/constants/theme';
import { useCategoryStore } from '@/src/store/categoryStore';
import { useExpenseStore } from '@/src/store/expenseStore';
import { Category, Expense } from '@/src/types';
import { sanitizeAmount } from '@/src/utils/formatters';
import { validateCategory, validateExpenseAmount, validateExpenseTitle } from '@/src/utils/validation';

export default function EditExpenseScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const expenses = useExpenseStore((state) => state.expenses);
  const updateExpense = useExpenseStore((state) => state.updateExpense);
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);
  const categories = useCategoryStore((state) => state.categories);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | undefined>();
  const [date, setDate] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [loading, setLoading] = useState(false);
  const [expense, setExpense] = useState<Expense | null>(null);

  useEffect(() => {
    if (id) {
      const foundExpense = expenses.find(e => e.id === id);
      if (foundExpense) {
        setExpense(foundExpense);
        setTitle(foundExpense.title);
        setAmount(foundExpense.amount.toString());
        setDate(new Date(foundExpense.date));
        setNotes(foundExpense.notes || '');
        
        const category = categories.find(c => c.id === foundExpense.category);
        setSelectedCategory(category);
      }
    }
  }, [id, expenses, categories]);

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    const titleValidation = validateExpenseTitle(title);
    if (!titleValidation.isValid) {
      newErrors.title = titleValidation.error!;
    }

    const amountValidation = validateExpenseAmount(amount);
    if (!amountValidation.isValid) {
      newErrors.amount = amountValidation.error!;
    }

    const categoryValidation = validateCategory(selectedCategory?.id || '');
    if (!categoryValidation.isValid) {
      newErrors.category = categoryValidation.error!;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm() || !expense) return;

    setLoading(true);
    try {
      await updateExpense({
        ...expense,
        title: title.trim(),
        amount: parseFloat(amount),
        category: selectedCategory!.id,
        date: date.toISOString().split('T')[0],
        notes: notes.trim(),
      });

      Alert.alert('Success', 'Expense updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update expense. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            if (expense) {
              await deleteExpense(expense.id);
              router.back();
            }
          }
        }
      ]
    );
  };

  const handleCancel = () => {
    router.back();
  };

  const handleAmountChange = (text: string) => {
    const sanitized = sanitizeAmount(text);
    setAmount(sanitized);
    
    if (errors.amount) {
      setErrors(prev => ({ ...prev, amount: '' }));
    }
  };

  if (!expense) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Edit Expense</Text>
          <Text style={styles.subtitle}>Update your expense details</Text>
        </View>

        <View style={styles.form}>
          <InputField
            label="Title *"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (errors.title) {
                setErrors(prev => ({ ...prev, title: '' }));
              }
            }}
            placeholder="e.g., Coffee, Lunch, Gas"
            error={errors.title}
          />

          <InputField
            label="Amount *"
            value={amount}
            onChangeText={handleAmountChange}
            placeholder="0.00"
            keyboardType="numeric"
            error={errors.amount}
          />

          <CategoryPicker
            label="Category *"
            selectedCategory={selectedCategory}
            categories={categories}
            onSelectCategory={(category) => {
              setSelectedCategory(category);
              if (errors.category) {
                setErrors(prev => ({ ...prev, category: '' }));
              }
            }}
            error={errors.category}
          />

          <DatePicker
            label="Date *"
            value={date}
            onDateChange={setDate}
          />

          <InputField
            label="Notes (Optional)"
            value={notes}
            onChangeText={setNotes}
            placeholder="Add any additional notes..."
            multiline
          />
        </View>
      </ScrollView>

      <View style={styles.buttonContainer}>
        <Button
          title="Delete"
          variant="danger"
          onPress={handleDelete}
          style={styles.deleteButton}
        />
        <Button
          title="Cancel"
          variant="outline"
          onPress={handleCancel}
          style={styles.cancelButton}
        />
        <Button
          title={loading ? "Saving..." : "Save Changes"}
          onPress={handleSave}
          disabled={loading}
          style={styles.saveButton}
        />
      </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  header: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  form: {
    paddingHorizontal: SPACING.lg,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  deleteButton: {
    flex: 1,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 2,
  },
});
